/**
 * TPSLAY 2026 — 21st.dev Visual FX Engine (оптимизировано для Smart TV и ПК)
 * 1. Velaris — живой градиент на Simplex Noise (рендерится статично в буфер -> 0% нагрузки на GPU ТВ)
 * 2. Shader Lines — лучевой мозаичный WebGL-шейдер (активен только на заставке/победителе, ~20 FPS)
 * 3. HyperText Scramble — кибер-дешифровка заголовков
 */

const TPSFX = (() => {
  const VERTEX_SHADER = `
    attribute vec2 position;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
    }
  `;

  const VELARIS_FRAGMENT = `
    precision mediump float;
    uniform vec2 resolution;
    uniform float time;

    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

    float snoise(vec2 v) {
      const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
      vec2 i  = floor(v + dot(v, C.yy));
      vec2 x0 = v - i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
      vec4 x12 = x0.xyxy + C.xxzz;
      x12.xy -= i1;
      i = mod289(i);
      vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
      vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
      m = m * m;
      m = m * m;
      vec3 x = 2.0 * fract(p * C.www) - 1.0;
      vec3 h = abs(x) - 0.5;
      vec3 ox = floor(x + 0.5);
      vec3 a0 = x - ox;
      m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
      vec3 g;
      g.x = a0.x * x0.x + h.x * x0.y;
      g.yz = a0.yz * x12.xz + h.yz * x12.yw;
      return 130.0 * dot(m, g);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / resolution.xy;
      vec2 aspectUv = (gl_FragCoord.xy - 0.5 * resolution.xy) / min(resolution.x, resolution.y);

      float t = time * 0.14;
      float n1 = snoise(aspectUv * 1.15 + vec2(t * 0.6, -t * 0.4));
      float n2 = snoise(aspectUv * 1.85 + vec2(-t * 0.45 + n1 * 0.65, t * 0.5 + n1 * 0.5));
      float n3 = snoise(aspectUv * 0.75 + vec2(n2 * 0.55, -t * 0.3));

      float blendA = smoothstep(-0.65, 0.75, n1 * 0.5 + n2 * 0.5);
      float blendB = smoothstep(-0.4, 0.85, n3);

      vec3 colObsidian = vec3(0.025, 0.025, 0.035);
      vec3 colCrimson  = vec3(0.42, 0.035, 0.045);
      vec3 colEmber    = vec3(0.76, 0.11, 0.07);
      vec3 colAmber    = vec3(0.52, 0.16, 0.04);

      vec3 color = mix(colObsidian, colCrimson, blendA);
      color = mix(color, colEmber, pow(blendB, 2.2) * 0.55);
      color += colAmber * pow(max(0.0, n2 * n3), 2.0) * 0.4;

      float dist = length(uv - 0.5);
      float vignette = smoothstep(0.95, 0.2, dist);
      color *= (0.35 + 0.65 * vignette);

      gl_FragColor = vec4(max(color, 0.0), 1.0);
    }
  `;

  const SHADER_LINES_FRAGMENT = `
    precision mediump float;
    uniform vec2 resolution;
    uniform float time;
    uniform float u_intensity;

    float random(in float x) {
      return fract(sin(x) * 1e4);
    }

    void main(void) {
      vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);

      vec2 fMosaicScal = vec2(4.0, 2.0);
      vec2 vScreenSize = vec2(192.0, 192.0);
      uv.x = floor(uv.x * vScreenSize.x / fMosaicScal.x) / (vScreenSize.x / fMosaicScal.x);
      uv.y = floor(uv.y * vScreenSize.y / fMosaicScal.y) / (vScreenSize.y / fMosaicScal.y);

      float t = time * 0.06 + random(uv.x) * 0.35;
      float lineWidth = 0.0009;

      vec3 color = vec3(0.0);
      for (int j = 0; j < 3; j++) {
        for (int i = 0; i < 4; i++) {
          float fi = float(i);
          float fj = float(j);
          color[j] += lineWidth * (fi * fi) / max(0.005, abs(fract(t - 0.01 * fj + fi * 0.01) - length(uv)));
        }
      }

      float lum = (color[0] + color[1] + color[2]) / 3.0;
      vec3 rzdCol = vec3(
        color[0] * 1.45 + color[2] * 0.28,
        color[1] * 0.14 + pow(clamp(lum * 0.45, 0.0, 1.0), 3.0) * 0.72,
        color[2] * 0.16 + pow(clamp(lum * 0.45, 0.0, 1.0), 3.0) * 0.72
      );

      float vignette = smoothstep(1.85, 0.3, length(uv));
      rzdCol *= (0.4 + 0.6 * vignette) * u_intensity;

      gl_FragColor = vec4(rzdCol, 1.0);
    }
  `;

  let pausedForVideo = false;
  let shaderLinesState = null;

  function mountShader(canvas, fragmentSrc, options = {}) {
    if (!canvas) return null;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: "low-power"
    });
    if (!gl) return null;

    const state = {
      time: Math.random() * 10,
      speed: options.speed || 0.015,
      visible: options.startVisible !== false,
      staticOnce: Boolean(options.staticOnce),
      targetFps: options.targetFps || 24,
      targetIntensity: options.intensity ?? 0.0,
      currentIntensity: options.intensity ?? 0.0,
      contextLost: false,
      program: null,
      uRes: null,
      uTime: null,
      uIntensity: null
    };

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    function setupProgram() {
      const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, fragmentSrc);
      if (!vs || !fs) return false;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const posLoc = gl.getAttribLocation(prog, "position");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      state.program = prog;
      state.uRes = gl.getUniformLocation(prog, "resolution");
      state.uTime = gl.getUniformLocation(prog, "time");
      state.uIntensity = gl.getUniformLocation(prog, "u_intensity");
      return true;
    }

    if (!setupProgram()) return null;

    function drawFrame() {
      if (state.contextLost || !state.program) return;
      gl.uniform2f(state.uRes, canvas.width, canvas.height);
      gl.uniform1f(state.uTime, state.time);
      if (state.uIntensity) gl.uniform1f(state.uIntensity, state.currentIntensity);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    function resize() {
      if (state.contextLost) return;
      const scale = options.resolutionScale || 0.5;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(2, Math.floor(rect.width * scale));
      const h = Math.max(2, Math.floor(rect.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        drawFrame();
      }
    }

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      state.contextLost = true;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      state.contextLost = false;
      if (setupProgram()) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        drawFrame();
      }
    });

    resize();
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener("resize", resize);
    }

    drawFrame();

    if (!state.staticOnce) {
      let lastTs = 0;
      const frameInterval = 1000 / state.targetFps;

      function loop(ts) {
        requestAnimationFrame(loop);
        if (document.hidden || state.contextLost || pausedForVideo) return;
        if (!state.visible && state.currentIntensity < 0.01) return;
        if (ts - lastTs < frameInterval) return;
        lastTs = ts;
        state.currentIntensity += (state.targetIntensity - state.currentIntensity) * 0.16;
        state.time += state.speed;
        drawFrame();
      }
      requestAnimationFrame(loop);
    }

    return state;
  }

  const SCRAMBLE_CHARS = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789#%*+";

  function scrambleText(element, finalText, durationMs = 460) {
    if (!element) return;
    const text = String(finalText);
    const totalFrames = Math.max(8, Math.round(durationMs / 34));
    let frame = 0;

    if (element._scrambleTimer) clearInterval(element._scrambleTimer);

    element._scrambleTimer = setInterval(() => {
      frame++;
      const locked = Math.floor((frame / totalFrames) * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        if (text[i] === " ") out += " ";
        else if (i < locked) out += text[i];
        else out += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      element.textContent = out;
      if (frame >= totalFrames) {
        clearInterval(element._scrambleTimer);
        element.textContent = text;
      }
    }, 34);
  }

  function setVideoPlaying(isPlaying) {
    pausedForVideo = Boolean(isPlaying);
  }

  function setStageLines(active, intensity = 0.85) {
    const canvas = document.getElementById("stage-shader-canvas");
    if (canvas) {
      canvas.classList.toggle("is-active", Boolean(active));
    }
    if (shaderLinesState) {
      shaderLinesState.visible = Boolean(active);
      shaderLinesState.targetIntensity = active ? intensity : 0.0;
    }
  }

  function boot() {
    // Рисуем Velaris 1 раз на старте/ресайзе — красивый фон без постоянного расхода GPU
    mountShader(document.getElementById("velaris-bg-canvas"), VELARIS_FRAGMENT, {
      resolutionScale: 0.35,
      staticOnce: true,
      startVisible: true
    });

    // Shader Lines работает только на заставке/победителе в лёгком режиме 20 FPS
    shaderLinesState = mountShader(document.getElementById("stage-shader-canvas"), SHADER_LINES_FRAGMENT, {
      resolutionScale: 0.4,
      speed: 0.08,
      targetFps: 20,
      startVisible: false,
      intensity: 0.0
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  return {
    scrambleText,
    setVideoPlaying,
    setStageLines
  };
})();
