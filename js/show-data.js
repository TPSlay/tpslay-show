/**
 * TPSLAY 2026 — Данные для церемонии награждения (Экран показа)
 * Группа ТПС-108 | Партнёр: ОАО «РЖД»
 *
 * КАК ДОБАВЛЯТЬ ОСТАЛЬНЫЕ НОМИНАЦИИ И ВИДЕО:
 * 1. Скопируйте объект номинации в массив SHOW_NOMINATIONS.
 * 2. Для каждого номинанта можно указать:
 *    - photo: "assets/nominees/Имя.png" (если файла нет — подставится стильная заглушка с инициалами)
 *    - moments: массив прикольных моментов (видео или фото), которые будут переключаться с пульта:
 *        { type: "video", src: "assets/videos/clip1.mp4", title: "Подпись момента", caption: "Комментарий" }
 *        { type: "video", src: "assets/videos/circle.mp4", circle: true, title: "Кружок из ТГ" } // необязательно: круглая маска для 1:1
 *        { type: "image", src: "assets/gallery/meme1.jpg", title: "Скрин из чата", caption: "2026" }
 *    - Также поддерживается старый формат (video / videoTitle), он автоматически превратится в 1 момент.
 *    - winnerVideo / winnerPhoto (необязательно): отдельный ролик/фото, если у победителя есть особая реакция.
 */

const SHOW_CONFIG = {
  APP_TITLE: "TPSLAY 2026",
  SUBTITLE: "Официальная церемония награждения • ТПС-108",
  PARTNER_NAME: "ОАО «РЖД»",
  SEASON: "2026",
  // Если локального файла нет в папке assets/, автоматически пробуем подгрузить с основного сайта:
  ASSET_FALLBACK_BASE: "https://tpslay.github.io/tpslay-2026/",
  ROOM_STORAGE_KEY: "tpslay2026_show_room_id"
};

const SHOW_NOMINATIONS = [
  {
    "id": 1,
    "title": "Соня года",
    "badge": "Sleep Master",
    "description": "Легенда задних парт, способный уснуть под стук колёс и любую лекцию.",
    "icon": "moon",
    "nominees": [
      {
        "id": "nom_1_1",
        "name": "Виктор Бакалёв",
        "tagline": "Засыпает ещё до того, как лектор открыл презентацию",
        "photo": "assets/nominees/Bakalev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/bak_sonya.mp4",
            "title": "Сон в позе мыслителя",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_1_2",
        "name": "Бауржан Нурмашев",
        "tagline": "Спит с открытыми глазами и кивает в такт словам препода",
        "photo": "assets/nominees/Nurmashev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/nur_sonya.MP4",
            "title": "ахуеваю",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_1_3",
        "name": "Алексей Бурыкин",
        "tagline": "Просыпается ровно со звонком, даже если шла пара по высшей математике",
        "photo": "assets/nominees/Burikin.png",
        "moments": []
      },
      {
        "id": "nom_1_4",
        "name": "Дмитрий Стрельников",
        "tagline": "Приносит в аудиторию анатомическую подушку и плед",
        "photo": "assets/nominees/Strelnikov.png",
        "moments": []
      }
    ]
  },
  {
    "id": 2,
    "title": "Обжора года",
    "badge": "Food Lover",
    "description": "Главный ценитель столовой, буфета и перекусов на каждой паре.",
    "icon": "utensils",
    "nominees": [
      {
        "id": "nom_2_1",
        "name": "Кирилл Скрыпников",
        "tagline": "Знает точное расписание свежих сосисок в тесте до секунды",
        "photo": "assets/nominees/Skrypnikov.png",
        "moments": []
      },
      {
        "id": "nom_2_2",
        "name": "Максим Рыжов",
        "tagline": "Приносит на пары контейнер с тремя сменами блюд",
        "photo": "assets/nominees/Ryzhov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ryzh_objora.mp4",
            "title": "кушаю да нет",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_2_3",
        "name": "Дмитрий Воропаев",
        "tagline": "Слышит хруст пачки чипсов через две аудитории",
        "photo": "assets/nominees/Voropaev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/voropaev_obzhora.mov",
            "title": "ХАВАЮ.",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_2_4",
        "name": "Марсель Хисамов",
        "tagline": "Оставил в буфете половину стипендии за один семестр",
        "photo": "assets/nominees/Hisamov.png",
        "moments": []
      }
    ]
  },
  {
    "id": 3,
    "title": "Пиздабол года",
    "badge": "Fairy Tales",
    "description": "Мастер сказок, историй про «я завтра точно буду к первой паре» и невероятных легенд.",
    "icon": "ghost",
    "nominees": [
      {
        "id": "nom_3_1",
        "name": "Максим Владимиров",
        "tagline": "«Брат, я уже выхожу, через пять минут буду» (ещё спит)",
        "photo": "assets/nominees/Vladimirov.png",
        "moments": []
      },
      {
        "id": "nom_3_2",
        "name": "Дмитрий Воропаев",
        "tagline": "они пиздят",
        "photo": "assets/nominees/Voropaev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/voropaev_pizdabol.mov",
            "title": "они пиздят",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_3_3",
        "name": "Марсель Хисамов",
        "tagline": "Рассказывает такие истории, что даже препод заслушался",
        "photo": "assets/nominees/Hisamov.png",
        "moments": []
      },
      {
        "id": "nom_3_4",
        "name": "Олег Мясников",
        "tagline": "«Я не пил, я просто устал и глаза слипаются»",
        "photo": "assets/nominees/Myasnikov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/myas_pizdabol.mp4",
            "title": "да че вы наговариваете",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 4,
    "title": "Подлиза года",
    "badge": "Chief Diplomat",
    "description": "Мастер дипломатии и переговоров с преподавателями на высшем уровне.",
    "icon": "handshake",
    "nominees": [
      {
        "id": "nom_4_1",
        "name": "Артур Абызов",
        "tagline": "«А ваша статья 2008 года — это шедевр научной мысли!»",
        "photo": "assets/nominees/Abyzov.png",
        "moments": []
      },
      {
        "id": "nom_4_2",
        "name": "Марсель Хисамов",
        "tagline": "Первый вызывается стереть с доски и включить проектор",
        "photo": "assets/nominees/Hisamov.png",
        "moments": []
      },
      {
        "id": "nom_4_3",
        "name": "Кирилл Скрыпников",
        "tagline": "Знает клички всех кошек преподавателя по электромеханике",
        "photo": "assets/nominees/Skrypnikov.png",
        "moments": []
      },
      {
        "id": "nom_4_4",
        "name": "Кирилл Дергач",
        "tagline": "да чо вы я не подлиза",
        "photo": "assets/nominees/Dergach.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/der_podliza.mp4",
            "title": "да неее",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 5,
    "title": "Мажор года",
    "badge": "Luxury Vibe",
    "description": "Человек на роскошном движении, чьи покупки и вайб вызывают белую зависть.",
    "icon": "gem",
    "nominees": [
      {
        "id": "nom_5_1",
        "name": "Артур Абызов",
        "tagline": "Приезжает на пары на такси категории Ultima",
        "photo": "assets/nominees/Abyzov.png",
        "moments": []
      },
      {
        "id": "nom_5_2",
        "name": "Матвей Веснин",
        "tagline": "Каждый месяц новый гаджет с яблоком на крышке",
        "photo": "assets/nominees/Vesnin.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ves_major.mp4",
            "title": "на мопэде",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_5_3",
        "name": "Бауржан Нурмашев",
        "tagline": "Кофе только из спешелти-кофеен, обед — только в ресторанах",
        "photo": "assets/nominees/Nurmashev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/nur_major.mp4",
            "title": "проебал",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_5_4",
        "name": "Максим Рыжов",
        "tagline": "Вайб будущего топ-менеджера РЖД уже на третьем курсе",
        "photo": "assets/nominees/Ryzhov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ryzh_major.mp4",
            "title": "я купил",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 6,
    "title": "Мразь года",
    "badge": "Pure Menace",
    "description": "Главный токсик и тролль группы: мастер подколов, спойлеров и коварных подстав.",
    "icon": "skull",
    "nominees": [
      {
        "id": "nom_6_1",
        "name": "Максим Владимиров",
        "tagline": "Напомнил преподу спросить домашку, которую никто не сделал",
        "photo": "assets/nominees/Vladimirov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/vlad_mraz.mp4",
            "title": "ааа",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_6_2",
        "name": "Данил Соколов",
        "tagline": "Сдаёт лабораторную последним и забирает все оставшиеся варианты",
        "photo": "assets/nominees/Sokolov.png",
        "moments": []
      },
      {
        "id": "nom_6_3",
        "name": "Марсель Хисамов",
        "tagline": "это неправда я не мразь голосуйте в соколова",
        "photo": "assets/nominees/Hisamov.png",
        "moments": []
      },
      {
        "id": "nom_6_4",
        "name": "Максим Рыжов",
        "tagline": "Скидывает в чат ответы с ошибками и смотрит на реакцию",
        "photo": "assets/nominees/Ryzhov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ryzh_mraz.mp4",
            "title": "ебать я мразь",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 7,
    "title": "Сплетник года",
    "badge": "Insider 24/7",
    "description": "Главный инсайдер ТПС-108, который узнаёт все новости раньше деканата.",
    "icon": "message",
    "nominees": [
      {
        "id": "nom_7_1",
        "name": "Данил Соколов",
        "tagline": "Знает расписание сессии до того, как его составили на кафедре",
        "photo": "assets/nominees/Sokolov.png",
        "moments": []
      },
      {
        "id": "nom_7_2",
        "name": "Дмитрий Воропаев",
        "tagline": "Сеть информаторов по всем факультетам и общежитиям",
        "photo": "assets/nominees/Voropaev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/voropaev_spletnik.mov",
            "title": "сплетничаю))",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_7_3",
        "name": "Марсель Хисамов",
        "tagline": "«Девочки, вы сейчас упадёте, что мне только что рассказали…»",
        "photo": "assets/nominees/Hisamov.png",
        "moments": []
      },
      {
        "id": "nom_7_4",
        "name": "Сергей Шахов",
        "tagline": "Главный узел связи всех чатов и пересылок института",
        "photo": "assets/nominees/Shahov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/shah_spletnik.MOV",
            "title": "я так хочу...",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 8,
    "title": "Стиляга года",
    "badge": "Fashion Icon",
    "description": "Икона стиля группы: всегда безупречный внешний вид и лучшие образы.",
    "icon": "glasses",
    "nominees": [
      {
        "id": "nom_8_1",
        "name": "Артур Абызов",
        "tagline": "Коридоры универа — её личный подиум Paris Fashion Week",
        "photo": "assets/nominees/Abyzov.png",
        "moments": []
      },
      {
        "id": "nom_8_2",
        "name": "Кирилл Дергач",
        "tagline": "да сука я самый стильный",
        "photo": "assets/nominees/Dergach.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/der_stilyaga.mp4",
            "title": "посмотрите на меня",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_8_3",
        "name": "Сергей Шахов",
        "tagline": "Эстетика в деталях: украшения, парфюм и идеальный оверсайз",
        "photo": "assets/nominees/Shahov.png",
        "moments": []
      },
      {
        "id": "nom_8_4",
        "name": "Виктор Бакалев",
        "tagline": "Кастомный стритвир и самый свежий дроп кроссовок",
        "photo": "assets/nominees/Bakalev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/bak_stilyaga.mp4",
            "title": "oh yes baby",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 9,
    "title": "Пара года",
    "badge": "Best Duo",
    "description": "Самый гармоничный и запоминающийся дуэт нашей группы.",
    "icon": "heart",
    "nominees": [
      {
        "id": "nom_9_1",
        "name": "Дергач Кирилл & Максим Рыжов",
        "tagline": "Синхронное закатывание глаз на первой паре в субботу",
        "photo": "assets/nominees/Dergach_Ryzhov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ryzh_derg.mp4",
            "title": "fuck you",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_9_2",
        "name": "Павел Штакин & Сергей Шахов",
        "tagline": "Идеальный тандем по разделению конспектов и домашек",
        "photo": "assets/nominees/Shtakin_Shahov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/shtakin_shahov.mp4",
            "title": "на автомабайле",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_9_3",
        "name": "Дмитрий Стрельников & Матвей Веснин",
        "tagline": "Бро-союз, неразлучный со времен первой линейки первого курса",
        "photo": "assets/nominees/Strelnikov_Vesnin.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ves_str.mp4",
            "title": "дебил блять",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_9_4",
        "name": "Максим Рыжов & Кирилл Скрыпников",
        "tagline": "Главная романтическая интрига весеннего семестра",
        "photo": "assets/nominees/Ryzhov_Skrypnikov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ryzh_skr.mp4",
            "title": "мы",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 10,
    "title": "Еблан года",
    "badge": "Zero Logic",
    "description": "Человек, чьи гениальные решения и поступки не поддаются никаким законам физики и логики.",
    "icon": "alertTriangle",
    "nominees": [
      {
        "id": "nom_10_1",
        "name": "Алексей Бурыкин",
        "tagline": "Пришёл на пару не в тот корпус и понял это только к концу лекции",
        "photo": "assets/nominees/Burikin.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/bur_eblan.mp4",
            "title": "нет",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_10_2",
        "name": "Марсель Хисамов",
        "tagline": "Забыл выключить микрофон в зуме в самый неподходящий момент",
        "photo": "assets/nominees/Hisamov.png",
        "moments": []
      },
      {
        "id": "nom_10_3",
        "name": "Максим Владимиров",
        "tagline": "Поставил будильник на 07:00 вечера вместо утра и удивился",
        "photo": "assets/nominees/Vladimirov.png",
        "moments": []
      },
      {
        "id": "nom_10_4",
        "name": "Бауржан Нурмашев",
        "tagline": "Случайно удалил курсач за 5 минут до отправки и создал новый",
        "photo": "assets/nominees/Nurmashev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/nur_eblan.mp4",
            "title": "так получилось",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 11,
    "title": "Голос группы",
    "badge": "Big Voice",
    "description": "Самый громкий, узнаваемый или музыкальный голос, без которого не проходит ни один день.",
    "icon": "mic",
    "nominees": [
      {
        "id": "nom_11_1",
        "name": "Матвей Веснин",
        "tagline": "Бас, от которого вибрируют стекла в аудитории 402",
        "photo": "assets/nominees/Vesnin.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ves_golos.mp4",
            "title": "эта я паю",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_11_2",
        "name": "Дмитрий Стрельников",
        "tagline": "Слышно с любого конца коридора даже во время перемены",
        "photo": "assets/nominees/Strelnikov.png",
        "moments": []
      },
      {
        "id": "nom_11_3",
        "name": "Кирилл Дергач",
        "tagline": "я вокалист епта",
        "photo": "assets/nominees/Dergach.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/der_golos.mp4",
            "title": "оцените",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_11_4",
        "name": "Кирилл Скрыпников",
        "tagline": "Умеет одним выкриком вернуть внимание всей аудитории",
        "photo": "assets/nominees/Skrypnikov.png",
        "moments": []
      }
    ]
  },
  {
    "id": 12,
    "title": "Гений года",
    "badge": "Big Brain",
    "description": "Мозговой центр группы, спасающий всех на зачётах, экзаменах и сложных парах.",
    "icon": "cpu",
    "nominees": [
      {
        "id": "nom_12_1",
        "name": "Данил Соколов",
        "tagline": "Пишет расчёты тяги тепловоза в уме быстрее калькулятора",
        "photo": "assets/nominees/Sokolov.png",
        "moments": []
      },
      {
        "id": "nom_12_2",
        "name": "Кирилл Дергач",
        "tagline": "я гений вы нет лол",
        "photo": "assets/nominees/Dergach.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/der_geniy.mp4",
            "title": "да я ебу нахуй",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_12_3",
        "name": "Максим Владимиров",
        "tagline": "Решает задачу повышенной сложности пока препод чертит схему",
        "photo": "assets/nominees/Vladimirov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/vlad_geniy.mp4",
            "title": "storm",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_12_4",
        "name": "Павел Штакин",
        "tagline": "Тот самый человек, чьи голосовые с объяснениями слушают ночью перед экзаменом",
        "photo": "assets/nominees/Shtakin.png",
        "moments": []
      }
    ]
  },
  {
    "id": 13,
    "title": "Мем года",
    "badge": "Meme Generator",
    "description": "Человек-генератор локальных шуток, фраз и ситуаций, которые разошлись на цитаты.",
    "icon": "masks",
    "nominees": [
      {
        "id": "nom_13_1",
        "name": "Дмитрий Стрельников",
        "tagline": "Автор стикерпака, за который можно вылететь из института",
        "photo": "assets/nominees/Strelnikov.png",
        "moments": []
      },
      {
        "id": "nom_13_2",
        "name": "Матвей Веснин",
        "tagline": "Одной фразой срывает пары и отправляет всю группу под стол",
        "photo": "assets/nominees/Vesnin.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ves_mem.mp4",
            "title": "случайно",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_13_3",
        "name": "Максим Николаев",
        "tagline": "Превратил сдачу лабораторных по электровозам в стендап",
        "photo": "assets/nominees/Nikolaev.png",
        "moments": []
      },
      {
        "id": "nom_13_4",
        "name": "Максим Владимиров",
        "tagline": "Живой шаблон мема в любой жизненной ситуации",
        "photo": "assets/nominees/Vladimirov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/vlad_mem.mp4",
            "title": "я мем я мем дааа",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 14,
    "title": "Харизма года",
    "badge": "Main Character",
    "description": "Человек, который притягивает внимание и заряжает атмосферу в любой компании.",
    "icon": "flame",
    "nominees": [
      {
        "id": "nom_14_1",
        "name": "Максим Владимиров",
        "tagline": "Заходит в аудиторию как рок-звезда на стадион",
        "photo": "assets/nominees/Vladimirov.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/vlad_harizma.mp4",
            "title": "rockstar",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_14_2",
        "name": "Максим Николаев",
        "tagline": "Его смех эхом разносится по всему третьему этажу",
        "photo": "assets/nominees/Nikolaev.png",
        "moments": []
      },
      {
        "id": "nom_14_3",
        "name": "Кирилл Дергач",
        "tagline": "дааа хахахахаа чо вы",
        "photo": "assets/nominees/Dergach.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/der_harizma.mp4",
            "title": "жопа член пиися",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_14_4",
        "name": "Матвей Веснин",
        "tagline": "Обаяние 100-го уровня: даже строгие преподы улыбаются",
        "photo": "assets/nominees/Vesnin.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/ves_harizma.mp4",
            "title": "завожу",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 15,
    "title": "Фотограф года",
    "badge": "Archive King",
    "description": "Главный архивариус группы, у которого есть компромат и лучшие кадры со всех событий.",
    "icon": "camera",
    "nominees": [
      {
        "id": "nom_15_1",
        "name": "Кирилл Дергач",
        "tagline": "Снимет тебя так, что сразу поставишь на аватарку во всех соцсетях",
        "photo": "assets/nominees/Dergach.png",
        "moments": [
          {
            "type": "image",
            "src": "assets/gallery/der1.jpg",
            "title": "вайбек даа",
            "caption": "красотища вайб"
          },
          {
            "type": "image",
            "src": "assets/gallery/der2.jpg",
            "title": "мммм жопа",
            "caption": "классная жопа"
          }
        ]
      },
      {
        "id": "nom_15_2",
        "name": "Кирилл Скрыпников",
        "tagline": "Хранит 128 ГБ спящих одногруппников для шантажа перед дипломом",
        "photo": "assets/nominees/Skrypnikov.png",
        "moments": [
          {
            "type": "image",
            "src": "assets/gallery/skr1.jpg",
            "title": "дергач)",
            "caption": "скрытая фото"
          },
          {
            "type": "image",
            "src": "assets/gallery/skr2.jpeg",
            "title": "це я",
            "caption": "в каске"
          }
        ]
      },
      {
        "id": "nom_15_3",
        "name": "Дмитрий Воропаев",
        "tagline": "фото нахуй фотограф",
        "photo": "assets/nominees/Voropaev.png",
        "moments": [
          {
            "type": "image",
            "src": "assets/gallery/vor.png",
            "title": "СЛИВ БОРИСА",
            "caption": "Слив пузяки"
          },
          {
            "type": "image",
            "src": "assets/gallery/vor.jpg",
            "title": "чижоворопаев",
            "caption": "пародия чижов"
          }
        ]
      },
      {
        "id": "nom_15_4",
        "name": "Марсель Хисамов",
        "tagline": "Главный хроникёр сторис и кружочков в Telegram-чате группы",
        "photo": "assets/nominees/Hisamov.png",
        "moments": [
          {
            "type": "image",
            "src": "assets/gallery/his1.jpg",
            "title": "фоткаемся тиктоки",
            "caption": "стоим"
          },
          {
            "type": "image",
            "src": "assets/gallery/his2.jpg",
            "title": "с кентом",
            "caption": "даа"
          }
        ]
      }
    ]
  },
  {
    "id": 16,
    "title": "Перевоплощение года",
    "badge": "Total Upgrade",
    "description": "Самый яркий апгрейд, смена имиджа или раскрытие с совершенно новой стороны.",
    "icon": "sparkles",
    "nominees": [
      {
        "id": "nom_16_1",
        "name": "Алексей Бурыкин",
        "tagline": "От скромного парня с задней парты до души любой вечеринки",
        "photo": "assets/nominees/Burikin.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/bur_per.mp4",
            "title": "да",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      },
      {
        "id": "nom_16_2",
        "name": "Сергей Шахов",
        "tagline": "Кардинальная смена причёски, стиля и взгляда на жизнь",
        "photo": "assets/nominees/Shahov.png",
        "moments": []
      },
      {
        "id": "nom_16_3",
        "name": "Артур Абызов",
        "tagline": "Неожиданно начала закрывать все хвосты с первой попытки",
        "photo": "assets/nominees/Abyzov.png",
        "moments": []
      },
      {
        "id": "nom_16_4",
        "name": "Бауржан Нурмашев",
        "tagline": "Прокачался в качалке так, что парты трещат",
        "photo": "assets/nominees/Nurmashev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/nur_perevoploshenie.mp4",
            "title": "помаленечку",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  },
  {
    "id": 17,
    "title": "Завоз года",
    "badge": "Big Drop",
    "description": "Самый эпичный, неожиданный или легендарный поступок за весь учебный год.",
    "icon": "zap",
    "nominees": [
      {
        "id": "nom_17_1",
        "name": "Чижов OG",
        "tagline": "Человек-Завоз, в паре с Максимом Владимировым",
        "photo": "assets/nominees/og.png",
        "moments": []
      },
      {
        "id": "nom_17_2",
        "name": "Пузо Борисова",
        "tagline": "Спалил пузо на паре",
        "photo": "assets/nominees/boris.png",
        "moments": []
      },
      {
        "id": "nom_17_3",
        "name": "Дёмин Д.А. звонок с оператором МТС",
        "tagline": "Легендарный звонок с сотрудницей МТС",
        "photo": "assets/nominees/demin.png",
        "moments": []
      },
      {
        "id": "nom_17_4",
        "name": "Бауржан с огнетушителем",
        "tagline": "баур сам скажет нахуй",
        "photo": "assets/nominees/baur_ogn.png",
        "moments": []
      }
    ]
  },
  {
    "id": 18,
    "title": "TPS KING",
    "badge": "The Ultimate Crown",
    "description": "Главная награда премии: абсолютный король и легенда группы ТПС-108 в 2026 году.",
    "icon": "crown",
    "nominees": [
      {
        "id": "nom_18_1",
        "name": "Дмитрий Стрельников",
        "tagline": "Бессменный двигатель группы, душа компании и человек-оркестр",
        "photo": "assets/nominees/Strelnikov.png",
        "moments": []
      },
      {
        "id": "nom_18_2",
        "name": "Абызов Артур",
        "tagline": "Надежный как советский тепловоз 2ТЭ10М и верный друг",
        "photo": "assets/nominees/Abyzov.png",
        "moments": []
      },
      {
        "id": "nom_18_3",
        "name": "Павел Штакин",
        "tagline": "Король атмосферы и зачинщик всех лучших воспоминаний третьего курса",
        "photo": "assets/nominees/Shtakin.png",
        "moments": []
      },
      {
        "id": "nom_18_4",
        "name": "Дмитрий Воропаев",
        "tagline": "Абсолютный авторитет и главный харизматик потока",
        "photo": "assets/nominees/Voropaev.png",
        "moments": [
          {
            "type": "video",
            "src": "assets/video/voropaev_king.mov",
            "title": "Я КАРОЛЬ Я БОСС БЛЯТЬ!",
            "caption": "Архивный момент ТПС-108"
          }
        ]
      }
    ]
  }
];

/**
 * Нормализует список моментов кандидата (поддерживает и moments[], и video/videoTitle).
 */
function getNomineeMoments(nominee) {
  if (!nominee) return [];
  if (Array.isArray(nominee.moments) && nominee.moments.length > 0) {
    return nominee.moments.filter((m) => m && m.src);
  }
  if (nominee.video) {
    return [
      {
        type: "video",
        src: nominee.video,
        title: nominee.videoTitle || "Моменты номинанта",
        caption: ""
      }
    ];
  }
  return [];
}

/**
 * Возвращает fallback URL на основном сайте TPSLAY, если локальный файл не найден.
 */
function getFallbackAssetUrl(relativePath) {
  if (!relativePath || /^https?:\/\//i.test(relativePath) || /^data:/i.test(relativePath)) {
    return null;
  }
  const clean = String(relativePath).replace(/^\.?\//, "");
  return SHOW_CONFIG.ASSET_FALLBACK_BASE + clean;
}

/**
 * Генерирует SVG-аватар с инициалами в эстетике SLAY × РЖД, если фото ещё не загружено.
 */
function createInitialsAvatarDataUrl(name) {
  const parts = String(name || "TP").trim().split(/\s+/).filter(Boolean);
  let initials = "TP";
  if (parts.length >= 2) {
    initials = (parts[0][0] + parts[1][0]).toUpperCase();
  } else if (parts.length === 1) {
    initials = parts[0].slice(0, 2).toUpperCase();
  }
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="750" viewBox="0 0 600 750">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#191922"/>
          <stop offset="60%" stop-color="#111116"/>
          <stop offset="100%" stop-color="#3c080b"/>
        </linearGradient>
        <radialGradient id="glow" cx="50%" cy="38%" r="55%">
          <stop offset="0%" stop-color="#E21A1A" stop-opacity="0.34"/>
          <stop offset="100%" stop-color="#E21A1A" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="600" height="750" fill="url(#g)"/>
      <rect width="600" height="750" fill="url(#glow)"/>
      <circle cx="300" cy="310" r="145" fill="rgba(255,255,255,0.03)" stroke="rgba(226,26,26,0.45)" stroke-width="3"/>
      <text x="300" y="340" text-anchor="middle" font-family="Montserrat, Inter, Arial, sans-serif" font-weight="900" font-size="108" fill="#FFFFFF" letter-spacing="4">${initials}</text>
      <text x="300" y="545" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="22" fill="#9CA3AF" letter-spacing="6">TPSLAY 2026</text>
    </svg>
  `.trim();
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

/**
 * Генерирует 16:9 SVG-рамку видоискателя для фото-архива, если файл ещё не загружен.
 */
function createGalleryPlaceholderDataUrl(meta = {}) {
  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const title = esc(meta.title || "Кадр из архива");
  const author = esc(meta.author || "ТПС-108");
  const caption = esc(meta.caption || "TPSLAY 2026");
  const fileHint = esc(meta.src || "assets/gallery/photo_1.jpg");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0b0b10"/>
          <stop offset="55%" stop-color="#14141d"/>
          <stop offset="100%" stop-color="#2c090c"/>
        </linearGradient>
        <radialGradient id="spot" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stop-color="#E21A1A" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#E21A1A" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bg)"/>
      <rect width="1280" height="720" fill="url(#spot)"/>
      <path d="M90 130 V80 H140 M1190 130 V80 H1140 M90 590 V640 H140 M1190 590 V640 H1140" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-linecap="round"/>
      <circle cx="640" cy="300" r="68" fill="rgba(226,26,26,0.12)" stroke="rgba(226,26,26,0.65)" stroke-width="3"/>
      <circle cx="640" cy="300" r="24" fill="none" stroke="#FFFFFF" stroke-width="3"/>
      <circle cx="132" cy="112" r="7" fill="#E21A1A"/>
      <text x="150" y="119" font-family="Montserrat, Arial, sans-serif" font-weight="800" font-size="18" fill="#E4E4E7" letter-spacing="3">ARCHIVE • ${caption.toUpperCase()}</text>
      <text x="640" y="425" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="900" font-size="40" fill="#FFFFFF">${title}</text>
      <text x="640" y="476" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="24" fill="#FCA5A5">Фотограф: ${author}</text>
      <text x="640" y="595" text-anchor="middle" font-family="monospace" font-size="18" fill="#9CA3AF">Загрузите снимок в ${fileHint}</text>
    </svg>
  `.trim();
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const PRELOADED_BLOB_MAP = new Map();

/**
 * Возвращает предзагруженный blob: URL из RAM или исходный путь.
 */
function getCachedMediaUrl(src) {
  if (!src) return src;
  return PRELOADED_BLOB_MAP.get(src) || src;
}

/**
 * Привязывает умную подстановку изображения: RAM-кэш -> локально -> GitHub Pages -> SVG-заглушка.
 */
function applySmartImage(imgEl, src, fallbackName, galleryMeta = null) {
  if (!imgEl) return;
  const cached = getCachedMediaUrl(src);
  if (cached && cached.startsWith("blob:")) {
    imgEl.onerror = null;
    imgEl.src = cached;
    return;
  }
  imgEl.dataset.fallbackTried = "0";
  imgEl.onerror = () => {
    if (imgEl.dataset.fallbackTried === "0") {
      const fb = getFallbackAssetUrl(src);
      if (fb) {
        imgEl.dataset.fallbackTried = "1";
        imgEl.src = fb;
        return;
      }
    }
    imgEl.onerror = null;
    imgEl.src = galleryMeta
      ? createGalleryPlaceholderDataUrl({ ...galleryMeta, src })
      : createInitialsAvatarDataUrl(fallbackName);
  };
  imgEl.src = src || (galleryMeta ? createGalleryPlaceholderDataUrl(galleryMeta) : createInitialsAvatarDataUrl(fallbackName));
}

const SHOW_ICONS = {
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
  gem: '<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6"/><path d="M2 9h20"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 10h.01"/><path d="M12 10h.01"/><path d="M16 10h.01"/>',
  glasses: '<circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M14 15a2 2 0 0 0-4 0"/><path d="M2.5 13 5 7c.7-1.3 1.4-2 3-2"/><path d="M21.5 13 19 7c-.7-1.3-1.5-2-3-2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
  masks: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/>',
  ghost: '<path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 2.5L12 19l2.5 2.5L17 19l3 3V10a8 8 0 0 0-8-8z"/>',
  skull: '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="m12.5 17-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
  alertTriangle: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
};

function renderShowIcon(name, className = "show-icon") {
  const path = SHOW_ICONS[name] || SHOW_ICONS.sparkles;
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}
