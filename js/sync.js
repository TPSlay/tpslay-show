/**
 * TPSLAY 2026 — Синхронизация TV-экрана и мобильных пультов (без бэкенда)
 *
 * Тройной резервированный транспорт:
 * 1. BroadcastChannel — мгновенно (0 мс) в одном браузере (удобно для тестов на одном ПК).
 * 2. MQTT over WSS (broker.emqx.io / broker.hivemq.com) — ~80 мс по интернету + retained state.
 * 3. ntfy.sh over HTTPS/WSS (порт 443) — работает даже если в Wi-Fi заблокированы порты 8084/8884.
 */

const TPSSync = (() => {
  const MQTT_BROKERS = [
    "wss://broker.emqx.io:8084/mqtt",
    "wss://broker.hivemq.com:8884/mqtt"
  ];

  function randomId(len = 6) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < len; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  function sanitizeRoom(room) {
    return String(room || "")
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, "")
      .slice(0, 16) || "TPS-" + randomId(4);
  }

  function generateRoomCode() {
    return "TPS-" + randomId(4);
  }

  function createSession({ role, room, onCommand, onState, onPresence, onStatusChange }) {
    const cleanRoom = sanitizeRoom(room);
    const clientId = `${role}-${randomId(8)}`;
    const seenIds = new Set();
    const seenOrder = [];
    let destroyed = false;

    const status = {
      mqtt: false,
      ntfy: false,
      brokerIndex: 0
    };

    const topicPrefix = `tpslay26/show/${cleanRoom}`;
    const mqttTopics = {
      cmd: `${topicPrefix}/cmd`,
      state: `${topicPrefix}/state`,
      presence: `${topicPrefix}/presence`
    };

    const ntfyRoomSlug = cleanRoom.toLowerCase().replace(/[^a-z0-9]/g, "");
    const ntfyCmdTopic = `tpslay26cmd_${ntfyRoomSlug}`;
    const ntfyStateTopic = `tpslay26state_${ntfyRoomSlug}`;

    let bc = null;
    let mqttClient = null;
    let ntfyWs = null;
    let ntfyReconnectTimer = null;
    let presenceTimer = null;
    let lastStateJson = "";
    let lastRemotePresenceTs = new Map();

    function notifyStatus() {
      if (destroyed) return;
      onStatusChange?.({
        connected: status.mqtt || status.ntfy,
        mqtt: status.mqtt,
        ntfy: status.ntfy,
        room: cleanRoom,
        clientId
      });
    }

    function markSeen(id) {
      if (!id) return false;
      if (seenIds.has(id)) return true;
      seenIds.add(id);
      seenOrder.push(id);
      if (seenOrder.length > 150) {
        const old = seenOrder.shift();
        seenIds.delete(old);
      }
      return false;
    }

    function handleIncomingEnvelope(raw, source) {
      if (destroyed) return;
      let msg;
      try {
        msg = typeof raw === "string" ? JSON.parse(raw) : raw;
      } catch {
        return;
      }
      if (!msg || typeof msg !== "object") return;
      if (msg.sender === clientId) return;
      if (msg.id && markSeen(msg.id)) return;

      if (msg.kind === "cmd" && role === "tv") {
        onCommand?.(msg.payload, msg, source);
      } else if (msg.kind === "state" && role === "remote") {
        onState?.(msg.payload, msg, source);
      } else if (msg.kind === "presence" && role === "tv") {
        lastRemotePresenceTs.set(msg.sender, Date.now());
        prunePresence();
      }
    }

    function prunePresence() {
      if (role !== "tv") return;
      const now = Date.now();
      for (const [sid, ts] of lastRemotePresenceTs.entries()) {
        if (now - ts > 25000) lastRemotePresenceTs.delete(sid);
      }
      onPresence?.(lastRemotePresenceTs.size);
    }

    // 1. BroadcastChannel (мгновенно для локальных вкладок одного браузера)
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel(`tpslay26_show_${cleanRoom}`);
        bc.onmessage = (e) => handleIncomingEnvelope(e.data, "local");
      } catch {
        bc = null;
      }
    }

    // 2. MQTT over WSS (основной быстрый транспорт + retained state)
    function connectMqtt(brokerIdx = 0) {
      if (destroyed || typeof window.mqtt === "undefined") return;
      status.brokerIndex = brokerIdx;
      const url = MQTT_BROKERS[brokerIdx % MQTT_BROKERS.length];

      try {
        mqttClient = window.mqtt.connect(url, {
          clientId: `tpslay_${clientId}_${Math.floor(Math.random() * 1000)}`,
          clean: true,
          reconnectPeriod: 2500,
          connectTimeout: 6000,
          keepalive: 20
        });
      } catch {
        scheduleMqttFailover(brokerIdx);
        return;
      }

      let everConnected = false;

      mqttClient.on("connect", () => {
        if (destroyed) return;
        everConnected = true;
        status.mqtt = true;
        notifyStatus();

        if (role === "tv") {
          mqttClient.subscribe([mqttTopics.cmd, mqttTopics.presence], { qos: 1 });
          if (lastStateJson) {
            mqttClient.publish(mqttTopics.state, lastStateJson, { qos: 1, retain: true });
          }
        } else {
          mqttClient.subscribe([mqttTopics.state], { qos: 1 });
          sendPresence();
        }
      });

      mqttClient.on("message", (_topic, payload) => {
        handleIncomingEnvelope(payload.toString(), "mqtt");
      });

      mqttClient.on("offline", () => {
        status.mqtt = false;
        notifyStatus();
      });

      mqttClient.on("close", () => {
        status.mqtt = false;
        notifyStatus();
        if (!everConnected && !destroyed) {
          try { mqttClient.end(true); } catch {}
          scheduleMqttFailover(brokerIdx);
        }
      });

      mqttClient.on("error", () => {
        status.mqtt = false;
        notifyStatus();
      });
    }

    function scheduleMqttFailover(prevIdx) {
      if (destroyed) return;
      setTimeout(() => {
        if (!destroyed && !status.mqtt) {
          connectMqtt((prevIdx + 1) % MQTT_BROKERS.length);
        }
      }, 1800);
    }

    // 3. ntfy.sh HTTPS/WSS (резервный канал на 443 порту)
    function connectNtfy() {
      if (destroyed) return;
      const listenTopic = role === "tv" ? ntfyCmdTopic : ntfyStateTopic;
      const sinceParam = role === "remote" ? "?since=10m" : "";
      const wsUrl = `wss://ntfy.sh/${listenTopic}/ws${sinceParam}`;

      try {
        ntfyWs = new WebSocket(wsUrl);
      } catch {
        scheduleNtfyReconnect();
        return;
      }

      ntfyWs.onopen = () => {
        if (destroyed) return;
        status.ntfy = true;
        notifyStatus();
      };

      ntfyWs.onmessage = (e) => {
        try {
          const packet = JSON.parse(e.data);
          if (packet.event === "message" && packet.message) {
            handleIncomingEnvelope(packet.message, "ntfy");
          }
        } catch {}
      };

      ntfyWs.onclose = () => {
        status.ntfy = false;
        notifyStatus();
        scheduleNtfyReconnect();
      };

      ntfyWs.onerror = () => {
        status.ntfy = false;
        notifyStatus();
      };
    }

    function scheduleNtfyReconnect() {
      if (destroyed) return;
      clearTimeout(ntfyReconnectTimer);
      ntfyReconnectTimer = setTimeout(() => {
        if (!destroyed) connectNtfy();
      }, 3000);
    }

    function postNtfy(topic, body) {
      if (destroyed) return;
      fetch(`https://ntfy.sh/${topic}`, {
        method: "POST",
        body
      }).catch(() => {});
    }

    function makeEnvelope(kind, payload) {
      return JSON.stringify({
        id: `${clientId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: clientId,
        kind,
        ts: Date.now(),
        payload
      });
    }

    function sendCommand(payload) {
      const json = makeEnvelope("cmd", payload);
      if (bc) {
        try { bc.postMessage(json); } catch {}
      }
      if (mqttClient && status.mqtt) {
        try { mqttClient.publish(mqttTopics.cmd, json, { qos: 1 }); } catch {}
      }
      postNtfy(ntfyCmdTopic, json);
    }

    function publishState(statePayload, { broadcastNtfy = true } = {}) {
      const json = makeEnvelope("state", statePayload);
      lastStateJson = json;
      if (bc) {
        try { bc.postMessage(json); } catch {}
      }
      if (mqttClient && status.mqtt) {
        try { mqttClient.publish(mqttTopics.state, json, { qos: 1, retain: true }); } catch {}
      }
      if (broadcastNtfy) {
        postNtfy(ntfyStateTopic, json);
      }
    }

    function sendPresence() {
      if (role !== "remote") return;
      const json = makeEnvelope("presence", { ping: true });
      if (bc) {
        try { bc.postMessage(json); } catch {}
      }
      if (mqttClient && status.mqtt) {
        try { mqttClient.publish(mqttTopics.presence, json, { qos: 0 }); } catch {}
      }
    }

    function handleVisibilityWake() {
      if (document.visibilityState !== "visible" || destroyed) return;
      if (!status.ntfy) connectNtfy();
      if (mqttClient && !status.mqtt) {
        try { mqttClient.reconnect(); } catch {}
      }
      if (role === "remote") {
        sendPresence();
        sendCommand({ type: "REQUEST_STATE" });
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityWake);
    window.addEventListener("online", handleVisibilityWake);

    if (role === "remote") {
      presenceTimer = setInterval(sendPresence, 8000);
    } else {
      presenceTimer = setInterval(prunePresence, 6000);
    }

    connectMqtt(0);
    connectNtfy();

    return {
      room: cleanRoom,
      clientId,
      sendCommand,
      publishState,
      destroy() {
        destroyed = true;
        clearTimeout(ntfyReconnectTimer);
        clearInterval(presenceTimer);
        document.removeEventListener("visibilitychange", handleVisibilityWake);
        window.removeEventListener("online", handleVisibilityWake);
        try { bc?.close(); } catch {}
        try { mqttClient?.end(true); } catch {}
        try { ntfyWs?.close(); } catch {}
      }
    };
  }

  return {
    createSession,
    generateRoomCode,
    sanitizeRoom
  };
})();
