import type { RoomSoundGroup } from "@/lib/laundromat/audio/room-sound-groups";
import type { LaundromatCopy } from "@/lib/laundromat/i18n/laundromat-copy";
import type { MachineKind } from "@/lib/laundromat/scene-config";

export const es = {
  locale: "es",
  decorations: {
    "lantern-pair": { label: "Tocar el guzheng con el farol" },
    "goat-cut": { label: "Oír balar a la cabra de papel" },
    kumquat: { label: "Agitar el kumquat" },
    "christmas-tree": { label: "Árbol de Navidad: enciéndelo" },
    present: { label: "Regalo: agítalo un poco" },
    stockings: { label: "Calcetines: hazlos sonar" },
    snowflakes: { label: "Copos de papel: hazlos girar" },
    poinsettia: { label: "Flor de Pascua: toca aquí" },
    snowman: { label: "Muñeco de nieve: toca aquí" },
    skeleton: { label: "Esqueleto: saluda" },
    pumpkin: { label: "Calabaza: toca aquí" },
    ghost: { label: "Fantasma: di bu" },
  },
  languageName: "Español",
  site: {
    name: "laundro.cafe",
    title: "laundro.cafe: un temporizador de concentración acogedor con lofi",
    description:
      "Haz la colada como temporizador de concentración en una lavandería tranquila. Lavar, secar, concentrarte, lofi, café, un cuaderno para desconocidos o simplemente desconectar. Gratis, sin registro.",
    intro:
      "Una lavandería tranquila en tu navegador. Pon una lavadora o una secadora de 5 a 60 minutos como temporizador de concentración y recibe un aviso cuando termine, escucha emisoras lo-fi en la tele, prepárate un café y deja una nota escrita a mano en el cuaderno compartido. Los cuadernos llenos van a la estantería.",
    keywords: [
      "lavandería",
      "temporizador de concentración",
      "pomodoro",
      "lofi",
      "música para trabajar",
      "estudia conmigo",
      "acogedor",
      "cuaderno compartido",
    ],
    inspiredBy: "inspirado en",
    openGraphLocale: "es_ES",
    shareImage: {
      headline: "una lavandería tranquila en tu navegador.",
      subline:
        "lavar, secar, concentrarte, lofi, café, un cuaderno para desconocidos o simplemente desconectar",
    },
  },
  toolbar: {
    soundOn: "sonido activado",
    soundOff: "sonido desactivado",
    language: "Idioma",
    settings: "ajustes",
    builtBy: {
      beforeClaude: "hecho con ❤️ por Li Yuxuan y ",
      afterClaude: "",
    },
    updateAvailable: "recarga para la lavandería actualizada",
  },
  otherApps: {
    heading: "otras apps",
  },
  themes: {
    heading: "temas",
    seasonal: "estacional",
    seasonalOn: "Cambia en ocasiones especiales",
    seasonalOff: "Conserva el tema elegido",
    hint: "Elige un tema",
    names: {
      "chinese-new-year": "Año Nuevo chino",
      classic: "predeterminado",
      light: "lino",
      halloween: "halloween",
      christmas: "navidad",
    },
  },
  settings: {
    heading: "ajustes",
    rendering: "gráficos",
    renderingHint:
      "lite quita la luz suave, el vaivén de la planta y el zoom hacia el cuaderno y el tablón. ayuda en dispositivos más lentos o con poca memoria.",
    qualityAuto: "auto",
    qualityAutoHint: (o: { quality: string }) =>
      `en este dispositivo: ${o.quality}`,
    qualityFull: "completo",
    qualityFullHint: "toda la luz y el movimiento",
    qualityLite: "lite",
    qualityLiteHint: "más ligero para la memoria y la batería",
    close: "cerrar",
    closeHint: "esc para cerrar",
    notebook: "cuaderno",
    translateTo: "traducir a",
    translateAuto: (o: { language: string }) => `auto · ${o.language}`,
    autoTranslate: "traducción automática",
    autoTranslateStates: { on: "sí", off: "no" },
    temperature: "temperatura",
    weather: "tiempo",
    placeLabel: "ubicación del tiempo",
    placePlaceholder: "busca una ciudad",
    placeLive: "en vivo",
    placeNearYou: "cerca de ti",
    placeSearching: "buscando…",
    placeNoResults: "no se encontraron lugares",
    conditionLabel: "cielo",
    conditionLive: "tiempo en vivo",
    weatherHint:
      "el tiempo en vivo se calcula a partir de tu dirección IP, así que a veces puede fallar. elige una ciudad o un cielo para fijarlo tú. la unidad de temperatura sigue al lugar hasta que elijas una.",
    roomSounds: "sonidos de la sala",
    roomSoundsHint:
      "sonidos de la sala y de la gente que hay en ella. si apagas o bajas uno, solo cambia para ti.",
    roomSoundsAllOn: "todo encendido",
    roomSoundsAllOff: "todo apagado",
    roomSoundOn: "enc.",
    roomSoundOff: "apag.",
    roomSoundVolume: (o: { sound: string }) => `volumen: ${o.sound}`,
    roomMix: {
      play: "escuchar la mezcla de la sala",
      playing: "suena tu mezcla",
      playLabel: "escuchar la mezcla de la sala a tus niveles",
      stopLabel: "parar la mezcla de la sala",
    },
    ticket: {
      heading: "resguardo de lavandería",
      hint: "imprime un resguardo para guardar tus ajustes en un archivo pequeño y copiar un enlace a ellos. abre el enlace, o inserta el archivo aquí, en cualquier dispositivo para recuperarlos.",
      print: "imprimir",
      insert: "insertar",
      printLabel:
        "imprimir un resguardo de lavandería, que guarda tus ajustes en un archivo y copia un enlace a ellos",
      insertLabel:
        "insertar un resguardo de lavandería, que carga tus ajustes desde un archivo",
      ready: "listo",
      printing: "imprimiendo…",
      saved: "guardado",
      linkCopied: "link copiado",
      linkLabel: "enlace a tu resguardo de lavandería",
      copyLink: "copiar enlace",
      copied: "copiado",
      linkHint:
        "abre este enlace en otro dispositivo para llevar tus ajustes allí.",
      reading: "leyendo…",
      loaded: "cargado",
      unreadable: "no válido",
      title: "resguardo de lavandería",
      number: (o: { number: string }) => `n.º ${o.number}`,
      tv: (o: { percent: number }) => `tele ${o.percent}%`,
    },
    roomSound: {
      machines: { label: "máquinas", hint: "lavadoras y secadoras girando" },
      "shop-bell": { label: "campanilla", hint: "suena cuando entra alguien" },
      unloading: {
        label: "recogida",
        hint: "un pestillo cuando alguien saca su ropa",
      },
      coffee: {
        label: "café",
        hint: "el borboteo al hacer café y el pitido de listo",
      },
      tv: {
        label: "estática de la tele",
        hint: "el siseo de la tele sin señal",
      },
      lamp: {
        label: "lámpara",
        hint: "la lámpara parpadea al encenderse y hace clic al apagarse",
      },
      weather: {
        label: "tiempo",
        hint: "lluvia y truenos al otro lado de la ventana",
      },
    } satisfies { [group in RoomSoundGroup]: { label: string; hint: string } },
  },
  tabDone: "listo",
  readoutDone: "listo",
  matWelcome: "bienvenidos",
  machine: {
    name: (machine: { kind: MachineKind; number: number }) =>
      `${machine.kind === "washer" ? "Lavadora" : "Secadora"} ${machine.number}`,
    freeLabel: (o: { name: string }) => `${o.name}, libre`,
    freeTooltip: (o: { name: string }) => `${o.name} · libre`,
    loadedLabel: (o: { name: string }) =>
      `${o.name}, cargada, lista para empezar`,
    loadedTooltip: (o: { name: string }) => `${o.name} · cargada`,
    runningLabel: (o: { name: string; kind: MachineKind; remaining: string }) =>
      `${o.name}, ${o.kind === "washer" ? "lavando" : "secando"}, quedan ${o.remaining}`,
    runningTooltip: (o: { kind: MachineKind; time: string }) =>
      `${o.kind === "washer" ? "lavando" : "secando"} · termina a las ${o.time}`,
    doneLabel: (o: { name: string }) => `${o.name}, lista, saca tu ropa`,
    doneTooltip: (o: { name: string }) => `${o.name} · lista`,
    othersRunningLabel: (o: {
      name: string;
      kind: MachineKind;
      remaining: string;
    }) =>
      `${o.name}, ${o.kind === "washer" ? "lavando" : "secando"} la ropa de otra persona, quedan ${o.remaining}`,
    othersRunningTooltip: (o: { kind: MachineKind; time: string }) =>
      `otra persona está ${o.kind === "washer" ? "lavando" : "secando"} · termina a las ${o.time}`,
    othersLoadedLabel: (o: { name: string }) =>
      `${o.name}, tiene la ropa de otra persona`,
    othersLoadedTooltip: (o: { name: string }) =>
      `${o.name} · ropa de otra persona, sin empezar`,
    othersDoneLabel: (o: { name: string }) =>
      `${o.name}, la ropa de otra persona está lista`,
    othersDoneTooltip: (o: { name: string }) =>
      `${o.name} · de otra persona, lista`,
    doneNotificationTitle: (o: { name: string }) => `${o.name} · lista`,
    doneNotificationBody: (o: { kind: MachineKind }) =>
      o.kind === "washer"
        ? "saca tu ropa y elige una secadora"
        : "tu ropa ya está seca",
  },
  machineControl: {
    controlInUseLabel: (o: {
      name: string;
      control: "dial" | "start" | "door";
    }) =>
      `${o.name}, ${{ dial: "selector", start: "botón de inicio", door: "puerta" }[o.control]}: lo está usando otra persona`,
    othersRunningTooltip: (o: { kind: MachineKind; time: string }) =>
      `${o.kind === "washer" ? "lavado" : "secado"} de otra persona · termina a las ${o.time}`,
    othersLoadedTooltip: "ropa de otra persona · aún sin empezar",
    othersDoneTooltip: "ropa de otra persona · esperando a su dueño",
    doneAt: (o: { time: string }) => `termina a las ${o.time}`,
    dialLabel: (o: { name: string; minutes: number }) =>
      `${o.name}, programa, ${o.minutes} minutos`,
    dialTooltip: (o: { minutes: number; nextMinutes: number }) =>
      `girar · ${o.minutes} min → ${o.nextMinutes} min`,
    startLabel: (o: {
      name: string;
      kind: MachineKind;
      minutes: number;
      canNotify: boolean;
    }) =>
      `${o.name}, iniciar, ${o.kind === "washer" ? "lavado" : "secado"} de ${o.minutes} minutos${o.canNotify ? ", te avisa al terminar" : ""}`,
    startTooltip: (o: {
      kind: MachineKind;
      minutes: number;
      canNotify: boolean;
    }) =>
      `iniciar · ${o.kind === "washer" ? "lavado" : "secado"} de ${o.minutes} min${o.canNotify ? " · te avisa" : ""}`,
    remindLabel: (o: { name: string; kind: MachineKind }) =>
      `${o.name}, avísame cuando termine el ${o.kind === "washer" ? "lavado" : "secado"}`,
    remindTooltip: (o: { doneAt: string }) => `avísame · ${o.doneAt}`,
    runningStartLabel: (o: {
      name: string;
      reminderOn: boolean;
      doneAt: string;
    }) =>
      `${o.name}, iniciar, ${o.reminderOn ? "aviso activado, " : ""}${o.doneAt}`,
    reminderOnTooltip: (o: { doneAt: string }) =>
      `aviso activado · ${o.doneAt}`,
    idleStartLabel: (o: { name: string }) => `${o.name}, iniciar`,
    loadFirstTooltip: "primero mete la ropa",
    needsWashingTooltip: "lávala primero",
    alreadyWashedTooltip: "ya está lavada · ahora a secar",
    alreadyDryTooltip: "ya está seca · llévatela a casa",
    elsewhereLoadedTooltip: (o: { name: string }) =>
      `tu ropa te espera en ${o.name}`,
    elsewhereRunningTooltip: (o: { kind: MachineKind }) =>
      o.kind === "washer"
        ? "tu ropa todavía se está lavando"
        : "tu ropa todavía se está secando",
    elsewhereDoneTooltip: (o: { name: string }) =>
      `tu ropa está lista · en ${o.name}`,
    runningDoorTooltip: (o: { kind: MachineKind; doneAt: string }) =>
      `${o.kind === "washer" ? "lavando" : "secando"} · ${o.doneAt}`,
    doneDoorTooltip: "abrir la puerta · sacar la ropa",
    loadedDoorTooltip: "abrir la puerta · volver a sacar la ropa",
    loadableDoorTooltip: "meter la ropa",
    doorLabel: (o: { name: string }) => `${o.name}, puerta`,
    doorLabelWithHint: (o: { name: string; hint: string }) =>
      `${o.name}, puerta, ${o.hint}`,
  },
  entranceMat: {
    readyLabel: (o: { laundry: "wet" | "folded" }) =>
      `Felpudo, llévate tu ropa ${o.laundry === "folded" ? "seca" : "lavada"} a casa`,
    readyTooltip: "volver a casa · llévate la ropa limpia",
    awayLabel: "Felpudo, vuelve a casa y deja la ropa en la máquina",
    awayTooltip: "volver a casa · tu ropa se queda en la máquina",
    wetLabel: "Felpudo, vuelve a casa con la ropa mojada",
    wetTooltip: "volver a casa · la ropa sigue mojada",
    dirtyLabel: "Felpudo, mete la ropa en una lavadora antes de volver a casa",
    dirtyTooltip: "lávala primero · mete la ropa en una lavadora",
  },
  laundryBasket: {
    labels: {
      empty: "Cesto de la ropa, vacío",
      dirty: "Cesto de la ropa, ropa para lavar",
      wet: "Cesto de la ropa, ropa mojada para secar",
      folded: "Cesto de la ropa, ropa limpia y seca",
    },
    tooltips: {
      empty: "cesto · vacío",
      dirty: "ropa sucia · a una lavadora",
      wet: "ropa mojada · a una secadora",
      folded: "limpia y seca · lista para volver a casa",
    },
  },
  coffee: {
    machineLabel: "Cafetera",
    brewingMachineLabel: "Cafetera, preparando café",
    brewingTooltip: "preparando…",
    idleSwitchLabel: "Interruptor de la cafetera, preparar un café",
    idleSwitchTooltip: "preparar un café",
    brewingSwitchLabel: "Interruptor de la cafetera, preparando café",
    readyMachineLabel: "Cafetera, hay café en la jarra",
    readyMachineTooltip: "el café está listo",
    topUpSwitchLabel: "Interruptor de la cafetera, rellenar la jarra",
    topUpSwitchTooltip: "rellenar la jarra",
    fullSwitchLabel: "Interruptor de la cafetera, la jarra está llena",
    fullSwitchTooltip: "la jarra está llena · sirve una taza primero",
    emptyFlaskLabel: "Jarra de café, vacía",
    emptyFlaskTooltip: "la jarra está vacía",
    brewingFlaskLabel: "Jarra de café, preparando café",
    othersBrewingMachineLabel: "Cafetera, otra persona está preparando café",
    othersBrewingSwitchLabel:
      "Interruptor de la cafetera, otra persona está preparando café",
    othersBrewingFlaskLabel: "Jarra de café, otra persona está preparando café",
    othersBrewingTooltip: (o: { time: string }) =>
      `otra persona está preparando café · termina a las ${o.time}`,
    pourLabel: "Jarra de café, servir una taza",
    pourTooltip: "servir una taza",
    cupFullFlaskLabel: "Jarra de café, termina tu taza primero",
    cupFullFlaskTooltip: "termina tu taza primero",
    fullCupLabel: "Taza de café, beber",
    fullCupTooltip: "beber",
    emptyCupLabel: "Taza de café, vacía",
    emptyCupTooltip: "taza vacía",
  },
  plant: {
    label: "Planta, tocar pasto",
    tooltip: "tocar pasto",
    blessings: [
      "suerte",
      "fortuna",
      "calma",
      "alegría",
      "salud",
      "buen sueño",
      "ropa limpia",
      "café caliente",
      "concentración",
      "bondad",
      "sol",
      "buenas noticias",
    ],
    blessing: (o: { count: number; word: string }) => `+${o.count} ${o.word}`,
  },
  toyBox: {
    closedLabel:
      "Caja de juguete con el año 1955, abrir la caja de juguete de “Es el futuro”",
    closedTooltip: "abrir la caja de juguete de “Es el futuro”",
    setLabel: "Coche volador de juguete, jugar",
    setTooltip: "jugar",
  },
  instantCamera: {
    objectLabel: "Cámara instantánea, hacer una foto",
    objectTooltip: "hacer una foto",
    toolbar: "hacer una foto",
    viewfinderLabel:
      "Visor. Arrastra para encuadrar la foto, arrastra una esquina para cambiar su tamaño y pulsa Intro para hacerla.",
    hint: "arrastra para encuadrar · tira de una esquina para cambiar el tamaño",
    snapFailed: "la foto no salió · inténtalo de nuevo",
    putDown: "dejar",
    shutter: "Hacer la foto",
    portrait: "vertical",
    landscape: "horizontal",
    turnToLandscape: "Girar la cámara en horizontal",
    turnToPortrait: "Girar la cámara en vertical",
    cardLabel: "Tu foto",
    photoAlt: "Tu foto instantánea",
    notePlaceholder: "escribe una notita…",
    noteLabel: "Nota en la foto",
    retake: "repetir",
    copy: "copiar",
    done: "listo",
    copied: "foto copiada",
    copyFailed: "aquí no se pudo copiar la foto",
    shareOn: (o: { platform: string }) => `Compartir en ${o.platform}`,
    share: "compartir",
    shareLabel: "Compartir la foto",
    more: "más",
    moreLabel: "Más formas de compartir",
    download: "descargar",
    downloadLabel: "Descargar la foto",
    downloaded: "foto descargada",
    shareText: "foto hecha en laundro.cafe",
    handoff: {
      copiedTitle: "Foto copiada",
      savedTitle: "Foto guardada",
      opening: (o: { platform: string; seconds: number }) =>
        `Abriendo ${o.platform} en ${o.seconds}…`,
      pasteInPost: {
        before: "Pega la foto en tu publicación con ",
        after: ".",
      },
      pasteInChat: { before: "Elige un chat y pega la foto con ", after: "." },
      pasteInNewPost: {
        before: "Empieza una publicación y pega la foto con ",
        after: ".",
      },
      pickFromDownloads: (o: { file: string }) =>
        `Haz clic en Crear y elige ${o.file} en tus descargas.`,
      blocked: "Tu navegador ha frenado la nueva pestaña.",
      openNow: (o: { platform: string }) => `Abrir ${o.platform} ahora`,
      open: (o: { platform: string }) => `Abrir ${o.platform}`,
      cancel: "Cancelar",
      pasteReminder: (o: { platform: string; keys: string }) =>
        `foto copiada · pégala en ${o.platform} con ${o.keys}`,
      savedReminder: (o: { platform: string }) =>
        `foto guardada · añádela en ${o.platform} con crear`,
    },
    mastodon: {
      ask: "mastodon necesita saber cuál es tu servidor",
      server: "tu servidor",
      post: "publicar",
    },
  },
  board: {
    label: "Tablón, novedades de la lavandería",
    tooltip: "novedades",
    eyebrow: "tablón de anuncios",
    heading: "novedades",
    subtitle: "Pequeños cambios en la lavandería, los más recientes primero.",
    updated: (o: { date: string }) => `actualizado el ${o.date}`,
    footer: "siempre abierto, 24/7",
    close: "cerrar",
    closeHint: "esc para cerrar",
    tags: {
      opening: "apertura",
      tv: "tv",
      notebook: "cuaderno",
      languages: "idiomas",
      room: "sala",
      coffee: "café",
      window: "ventana",
      light: "luz",
      board: "tablón",
    },
    updates: {
      "chinese-new-year-station": {
        title: "radio de Año Nuevo chino",
        body: "En el tema Año Nuevo chino, enciende la tele para escuchar ritmos lo-fi de hanamoni.",
      },
      "chinese-new-year": {
        title: "año nuevo chino",
        body: "Elige el tema Año Nuevo chino y toca el kumquat para mover los sobres rojos. Toca la cabra de papel de la ventana para oírla balar.",
      },
      "christmas-theme": {
        title: "navidad en las habitaciones",
        body: "Elige Navidad en el botón de temas o activa Temporada para seguir la celebración. Con Navidad seleccionado, enciende la tele para ver una chimenea navideña en directo; toca el árbol, los regalos y los calcetines para descubrir una pequeña sorpresa.",
      },
      "visitor-bookshelf": {
        title: "una estantería de recomendaciones",
        body: "El mueble bajo la cafetera ahora es una estantería. Recomienda un libro que te encante con una nota y dales un corazón a los que tú también leerías.",
      },
      "notebook-translation": {
        title: "lee las notas en tu idioma",
        body: "Toca «traducir» en una nota para leerla en tu idioma, o activa la traducción automática en los ajustes para traducir cada nota que abras.",
      },
      "dreamcore-station": {
        title: "una emisora dreamcore en la tele",
        body: "Gira el dial más allá del espacio profundo para escuchar una radio dreamcore de música ambiental suave y resonante.",
      },
      "halloween-theme": {
        title: "halloween en las habitaciones",
        body: "Elige Halloween en el botón de temas o activa Temporada para seguir la celebración. Con Halloween seleccionado, enciende la tele para escuchar una emisora de música de Halloween en directo; toca los adornos para descubrir una pequeña sorpresa.",
      },
      "light-appearance": {
        title: "una habitación de lino",
        body: "Elige Lino con el botón de temas para paredes más cálidas y controles de color papel. Activa Estacional para seguir las ocasiones especiales o conserva tu tema.",
      },
      "tip-coin-machine": {
        title: "deja una propina en la máquina de monedas",
        body: "Si te apetece apoyar laundro.cafe, deja una pequeña propina en la máquina de monedas junto al mostrador. Tu moneda cae en el frasco y la máquina te imprime una ficha. Échala en una lavadora o secadora para un lavado de fiesta o un secado de fiesta que todos en la sala puedan ver. Gracias por tu apoyo.",
      },
      "instant-camera": {
        title: "haz una foto del lugar",
        body: "Coge la cámara instantánea del taburete o de la cama, encuadra cualquier rincón y dispara. Escribe una nota corta en la foto impresa y luego compártela o cópiala para mandársela a un amigo.",
      },
      "notebook-doodles": {
        title: "dibuja en el cuaderno",
        body: "Cambia la pluma del cuaderno de escribir a dibujar y deja un pequeño dibujo para quien llegue después. Cualquiera en la lavandería con el cuaderno abierto ve cómo se dibuja solo en la página.",
      },
      "weather-anywhere": {
        title: "elige el tiempo de afuera",
        body: "En los ajustes, elige una ciudad para ver su tiempo por la ventana y en el panel, o elige tú el cielo. Por defecto sigue siendo el tiempo en vivo.",
      },
      "room-sound-mixer": {
        title: "mezcla la sala a tu gusto",
        body: "Cada sonido de la sala tiene ahora su propio control deslizante en los ajustes, para que la lluvia suene más fuerte y las máquinas más bajo. Escucha la mezcla de la sala para oírlos juntos e imprime un resguardo de lavandería para guardar tus ajustes o llevarlos a otro dispositivo.",
      },
      "weather-panel": {
        title: "el tiempo, dentro y fuera",
        body: "Un panel sobre la ventana muestra el tiempo donde estás, con la máxima y la mínima de hoy y la calidad del aire. Las ventanas también lo muestran, lluvia, nieve, niebla o tormenta, con su sonido. Tu ciudad se calcula a grandes rasgos a partir de tu conexión. Cuando el aire se vuelve dañino, un purificador se enciende en la esquina.",
      },
      "room-sound-dials": {
        title: "elige qué sonidos oyes",
        body: "Los ajustes tienen ahora un dial para cada sonido de la sala, desde las máquinas hasta la campanilla. Apaga los que no quieras oír. Para los demás, la sala sigue igual.",
      },
      "home-mid-wash": {
        title: "vuelve a casa mientras lava",
        body: "Pisa el felpudo para volver a casa mientras se lava tu ropa. La ropa mojada viaja en el cesto y la seca acaba en la cama.",
      },
      "bedroom-curtains": {
        title: "cortinas y una lámpara nueva en casa",
        body: "Haz clic en las cortinas o en la lámpara de tu cuarto. Las dos habitaciones ahora se iluminan y oscurecen con el sol, la luna y las lámparas.",
      },
      "settings-lite": {
        title: "ajustes y un modo ligero",
        body: "El engranaje de la barra abre los ajustes. Cambia a ligero en dispositivos lentos para ahorrar memoria y batería.",
      },
      "door-bell": {
        title: "una campanilla en la puerta",
        body: "Una campanilla suena cuando entras, y cada vez que entra alguien más.",
      },
      "whats-new-board": {
        title: "un tablón de novedades",
        body: "Este soporte muestra lo nuevo. De día descansa como papel y de noche se ilumina.",
      },
      "twelve-stations": {
        title: "doce canales en la tele",
        body: "Siete radios lofi nuevas llenan el dial, de la sala de estudio al espacio profundo.",
      },
      "page-drag": {
        title: "pasa páginas arrastrando",
        body: "Arrastra desde cualquier punto del borde exterior de una página para pasarla.",
      },
      "window-light": {
        title: "sol por la ventana",
        body: "La luz del día llega a las máquinas y al suelo, y se vuelve cálida al amanecer y al atardecer.",
      },
      "shared-coffee": {
        title: "comparte una cafetera",
        body: "Hasta siete personas pueden servirse de la misma jarra.",
      },
      "street-view": {
        title: "la calle de afuera",
        body: "La ventana da a la calle, iluminada por el sol o la luna.",
      },
      "tube-counter": {
        title: "quién está aquí",
        body: "Los tubos de la pared del fondo cuentan a todos en la lavandería, tú incluido.",
      },
      "coffee-counter": {
        title: "café en el mostrador",
        body: "Prepara una cafetera, sírvete una taza y tómala mientras gira la ropa.",
      },
      "shared-machines": {
        title: "otros lavando",
        body: "Mira qué máquinas usan los demás. Su ropa se queda en su sitio cuando cargas la tuya.",
      },
      "eighteen-languages": {
        title: "abierto en 18 idiomas",
        body: "Toda la lavandería habla tu idioma. Cámbialo desde el globo de la esquina.",
      },
      "shared-notebook": {
        title: "un cuaderno para desconocidos",
        body: "Deja una nota para quien llegue después. Los cuadernos llenos van a la estantería.",
      },
      "lofi-tv": {
        title: "lofi en la tele",
        body: "Enciende la tele para escuchar radio lofi, con dial y perilla de volumen.",
      },
      opening: {
        title: "abre laundro.cafe",
        body: "Una lavandería tranquila en tu navegador: lava, seca y concéntrate de 5 a 60 minutos.",
      },
    },
  },
  tubeDisplay: {
    label: (o: { count: number }) =>
      `Contador de tubos, ${o.count === 1 ? "solo tú aquí" : `${o.count} personas aquí`}`,
    tooltip: (o: { count: number }) =>
      o.count === 1 ? "solo tú aquí" : `${o.count} personas aquí`,
    offLabel: "Contador de tubos, apagado",
    offTooltip: "apagado",
  },
  airPurifier: {
    label: (o: { aqi: number }) =>
      `Purificador de aire, encendido, AQI ${o.aqi}`,
    tooltip: "purificador de aire · limpiando el aire",
    offLabel: "Purificador de aire, apagado",
    offTooltip: "apagado",
  },
  weatherPanel: {
    conditions: {
      sunny: "soleado",
      clear: "despejado",
      cloudy: "nublado",
      fog: "niebla",
      rain: "lluvia",
      snow: "nieve",
      thunder: "tormenta",
    },
    outside: "afuera",
    high: "máx",
    low: "mín",
    label: (o: { temperature: string; condition: string; place: string }) =>
      `Panel del tiempo, ${o.temperature} ${o.condition}, ${o.place}`,
    tooltip: (o: { temperature: string; condition: string; place: string }) =>
      `${o.temperature} · ${o.condition} · ${o.place}`,
    aqi: "AQI",
    aqiBands: {
      good: "buena",
      moderate: "moderada",
      sensitive: "dañina para sensibles",
      unhealthy: "dañina",
      veryUnhealthy: "muy dañina",
      hazardous: "peligrosa",
    },
    airLabel: (o: { aqi: number; band: string }) =>
      `calidad del aire ${o.band}, AQI ${o.aqi}`,
    airTooltip: (o: { aqi: number; band: string }) => `aire ${o.band}`,
    offLabel: "Panel del tiempo, sin lectura",
    offTooltip: "aún sin lectura",
  },
  tv: {
    stations: {
      "chinese-new-year": "Año Nuevo chino",
      halloween: "halloween",
      christmas: "navidad",
      "rainy-cafe": "café con lluvia",
      "piano-night": "noche de piano",
      "late-wash": "colada tardía",
      "tape-hiss": "siseo de cinta",
      "city-at-3am": "la ciudad a las 3 a. m.",
      "study-hall": "sala de estudio",
      "smoky-jazz": "jazz humeante",
      fireplace: "chimenea",
      "neon-tokyo": "tokio de neón",
      "string-quartet": "cuarteto de cuerda",
      "porch-guitar": "guitarra en el porche",
      "deep-space": "espacio profundo",
      dreamcore: "dreamcore",
    },
    station: (o: { channel: string; name: string }) =>
      `c. ${o.channel} · ${o.name}`,
    offLabel: "Tele, apagada",
    offTooltip: "tele · apagada",
    onLabel: (o: { station: string }) => `Tele, encendida, ${o.station}`,
    screenOnLabel: (o: { station: string }) =>
      `Pantalla de la tele, ${o.station}, ver en YouTube`,
    screenOnTooltip: "ver en YouTube ↗",
    screenOffLabel: "Pantalla de la tele, apagada, encender",
    turnOn: "encender",
    tunerLabel: (o: { station: string }) => `Canal de la tele, ${o.station}`,
    tunerTooltip: (o: { nextName: string }) =>
      `siguiente emisora · ${o.nextName}`,
    volumeLabel: (o: { percent: number }) =>
      `Volumen de la tele, ${o.percent} %`,
    volumeTooltip: (o: { percent: number }) => `volumen · ${o.percent} %`,
    powerOnLabel: "Botón de encendido de la tele, encendida, apagar",
    turnOff: "apagar",
    powerOffLabel: "Botón de encendido de la tele, apagada, encender",
    noSignal: "sin señal",
  },
  shelf: {
    loadingLabel: "Estantería, buscando cuadernos llenos",
    loadingTooltip: "mirando la estantería…",
    offlineLabel: "Estantería, sin conexión por ahora",
    offlineTooltip: "la estantería está sin conexión por ahora",
    emptyLabel: "Estantería, todavía no hay cuadernos llenos",
    emptyTooltip: "todavía no hay cuadernos llenos",
    readyLabel: "Mirar la estantería de cuadernos llenos",
    bookCount: (o: { count: number }) =>
      o.count === 1 ? "1 cuaderno lleno" : `${o.count} cuadernos llenos`,
    bookLabel: (o: { number: number; span: string; entries: string }) =>
      `Abrir el cuaderno n.º ${o.number}, ${o.span}, ${o.entries}`,
    entryCount: (o: { count: number }) =>
      `${o.count} ${o.count === 1 ? "nota" : "notas"}`,
  },
  bookshelf: {
    loadingLabel: "Estantería, buscando libros recomendados",
    loadingTooltip: "mirando la estantería…",
    offlineLabel: "Estantería, sin conexión ahora mismo",
    offlineTooltip: "la estantería no tiene conexión ahora mismo",
    emptyTooltip: "todavía no hay libros en la estantería",
    readyLabel: "Mirar la estantería de libros que recomiendan los visitantes",
    readyTooltip: "libros que recomiendan los visitantes",
    rows: { loved: "los más queridos", fresh: "recién llegados" },
    holder: (o: { row: string; page: number; pageCount: number }) =>
      `${o.row} · ${o.page}/${o.pageCount}`,
    previousPage: (o: { row: string }) => `Página anterior de ${o.row}`,
    nextPage: (o: { row: string }) => `Página siguiente de ${o.row}`,
    bookLabel: (o: { title: string; authors: string; loves: string }) =>
      `${o.title}, de ${o.authors}, ${o.loves}`,
    loves: (o: { count: number }) =>
      o.count === 1 ? "1 corazón" : `${o.count} corazones`,
    bookTooltip: (o: { title: string; authors: string }) =>
      `${o.title} · ${o.authors}`,
    recommend: "recomendar un libro",
    recommendFirst: "recomendar el primer libro",
    close: "cerrar",
    card: {
      dialogLabel: (o: { title: string }) => `${o.title}, ficha del libro`,
      previousBook: "Libro anterior",
      nextBook: "Libro siguiente",
      position: (o: { row: string; index: number; count: number }) =>
        `${o.row} · ${o.index} de ${o.count}`,
      love: "a mí también me encantó",
      loved: "te encantó",
      findOn: (o: { catalogue: string }) => `buscarlo en ${o.catalogue}`,
      catalogues: { openlibrary: "Open Library", googlebooks: "Google Books" },
      addedByHand: "añadido a mano",
      notesHeading: (o: { count: number }) =>
        `por qué lo recomiendan los visitantes (${o.count})`,
      aVisitor: "un visitante",
      loadingNotes: "leyendo las notas…",
      notesOffline: "las notas no tienen conexión ahora mismo",
      translate: "traducir",
      translating: "traduciendo…",
      showOriginal: "ver original",
      showTranslation: "ver traducción",
      translateFailed: "no se puede traducir ahora · inténtalo pronto",
      report: "denunciar",
      reported: "denunciada",
      loveFailed: "no se pudo guardar tu corazón · inténtalo pronto",
    },
    reportDialog: {
      title: "¿Denunciar esta nota?",
      body: "Las denuncias ayudan a que la estantería siga siendo un lugar amable.",
      reasonLabel: "motivo (opcional)",
      reasonPlaceholder: "¿qué tiene de malo?",
      cancel: "cancelar",
      confirm: "denunciar",
    },
    form: {
      dialogLabel: "Recomendar un libro",
      title: "recomendar un libro",
      searchIntro:
        "busca el libro · nosotros ponemos el título, el autor y la portada",
      searchLabel: "Buscar el libro",
      searchPlaceholder: "título, autor o ISBN",
      searching: "buscando…",
      noResults: "nada en los catálogos",
      searchOffline: "los catálogos no tienen conexión ahora mismo",
      onShelf: (o: { loves: string }) => `en la estantería · ${o.loves}`,
      addByHand: "¿no lo encuentras? añádelo a mano",
      manualTitle: "añadir un libro a mano",
      titleLabel: "título",
      subtitleLabel: "subtítulo (opcional)",
      authorsLabel: "autor",
      next: "siguiente",
      back: "atrás",
      noteLabel: "¿por qué debería leerlo alguien?",
      notePlaceholder: "una o dos líneas · ¿qué te dio?",
      signOffLabel: "firma (opcional)",
      signOffPlaceholder: "Lucía, Sevilla",
      merge: (o: { loves: string }) =>
        `ya está en la estantería con ${o.loves} · tu nota se suma a las demás y cuenta como tu corazón`,
      rules:
        "sin enlaces · las palabrotas se tapan · otros visitantes pueden leerla en su idioma",
      submit: "ponerlo en la estantería",
      submitMerge: "añadir mi nota",
      placing: "colocando…",
      placed: (o: { title: string }) =>
        `${o.title} está en la balda de novedades`,
      merged: (o: { title: string }) => `tu nota se añadió a ${o.title}`,
      failures: {
        empty_body: "escribe una línea sobre por qué lo recomiendas",
        body_too_long: "demasiado larga · 140 caracteres como máximo",
        sign_off_too_long: "la firma es demasiado larga",
        contains_link: "sin enlaces · el enlace del libro se añade solo",
        rate_limited: "una recomendación cada dos minutos · inténtalo pronto",
        invalid_book: "no se puede añadir ese libro · busca de nuevo",
        missing_visitor: "algo salió mal · inténtalo de nuevo",
        offline:
          "la estantería no tiene conexión ahora mismo · inténtalo pronto",
      },
    },
  },
  notebook: {
    objectLabel: "Abrir el cuaderno",
    objectTooltip: "notas de desconocidos",
    number: (o: { number: number }) => `n.º ${o.number}`,
    dialogLabel: (o: { number: number }) => `Cuaderno n.º ${o.number}`,
    daySpan: (o: { from: string; to: string }) => `${o.from} – ${o.to}`,
    since: (o: { day: string }) => `desde el ${o.day}`,
    insideCover: "contracubierta",
    insideCoverAndPage: (o: { page: number }) =>
      `contracubierta · p. ${o.page}`,
    page: (o: { page: number }) => `p. ${o.page}`,
    pages: (o: { left: number; right: number }) => `pp. ${o.left}–${o.right}`,
    pageButtonLabel: (o: { page: number }) =>
      `Página ${o.page}, ir a otra página`,
    previousPage: "Página anterior",
    nextPage: "Página siguiente",
    scrubberLabel: "Página",
    goToPage: "ir a la página",
    pageInputLabel: (o: { pageCount: number }) =>
      `Número de página, del 1 al ${o.pageCount}`,
    report: "denunciar",
    reported: "denunciada",
    beKind: "Por favor, sé amable con los demás.",
    chineseFont: "fuente china",
    entryHidden: "Entrada oculta",
    reportRule: (o: { count: number }) =>
      `Una nota denunciada por ${o.count} personas se elimina para siempre.`,
    reportDialog: {
      title: "¿Denunciar esta nota?",
      body: "Las denuncias ayudan a que el cuaderno siga siendo un lugar amable.",
      reasonLabel: "motivo (opcional)",
      reasonPlaceholder: "¿qué tiene de malo?",
      cancel: "cancelar",
      confirm: "denunciar",
    },
    opening: "abriendo el cuaderno…",
    missing: (o: { number: number }) => `no existe el cuaderno n.º ${o.number}`,
    full: (o: { number: number }) =>
      `el cuaderno n.º ${o.number} está lleno · solo lectura`,
    someoneWritingInNotebook:
      "alguien está escribiendo en el cuaderno · espera tu turno",
    someoneWriting: "alguien está escribiendo ahora · espera tu turno",
    comeBackToWrite: "vuelve en dos minutos para escribir otra",
    startsNext: (o: { number: number }) =>
      `esta nota abre el cuaderno n.º ${o.number}`,
    writePrompt: "escribe una nota para la próxima persona",
    writePromptBeforeKeys: "escribe una nota para la próxima persona · ",
    writePromptAfterKeys: " para guardarla",
    textareaLabel: "Escribir una nota en el cuaderno",
    notifyWhenFree: "avísame cuando esté libre",
    notifyPending: "te avisaremos",
    saveNote: "guardar mi nota",
    saveDoodle: "guardar mi dibujo",
    penModeLabel: "Pluma",
    penModes: { write: "escribir", draw: "dibujar" },
    drawPrompt: "dibuja algo para la próxima persona",
    doodleMoved: (o: { page: number }) =>
      `no queda espacio en esta página · dibujando en la p. ${o.page}`,
    doodleBookFull:
      "no hay espacio para un dibujo en este cuaderno · mejor escribe una nota",
    inkFull: "no queda espacio para más tinta · guárdalo o deshaz",
    someoneDrawingInNotebook:
      "alguien está dibujando en el cuaderno · espera tu turno",
    translate: "traducir",
    translating: "traduciendo…",
    showOriginal: "ver original",
    readAll: "leer todo",
    closeTranslation: "cerrar",
    translateFailed: "no se puede traducir ahora · inténtalo pronto",
    translateToggle: (o: { language: string }) =>
      `traducir las notas a ${o.language}`,
    showingTranslated: (o: { language: string }) => `notas en ${o.language}`,
    showingOriginal: "notas tal como se escribieron",
    translatingNotes: (o: { language: string }) =>
      `traduciendo las notas a ${o.language}…`,
    padLabel: "Espacio para dibujar en el cuaderno",
    drawingNow: "dibujando…",
    someoneDrawingNow: "alguien está dibujando…",
    undo: "deshacer",
    clear: "borrar",
    savingNote: "guardando…",
    close: "cerrar",
    freeNotificationTitle: "el cuaderno está libre",
    freeNotificationBody: "te toca escribir",
    leaveFailures: {
      offline:
        "el cuaderno está sin conexión por ahora · tu nota se queda aquí",
      rate_limited: "una nota cada dos minutos · vuelve a intentarlo pronto",
      contains_link: "nada de enlaces en el cuaderno",
      too_long: "demasiado larga para el cuaderno · acórtala un poco",
      sign_off_too_long: "la firma es demasiado larga",
      empty_body: "escribe algo primero",
      unknown: "algo salió mal · inténtalo de nuevo",
    },
  },
  firstVisit: {
    garments: {
      tee: "camiseta",
      jeans: "vaqueros",
      sweater: "jersey",
      towel: "toalla",
      socks: "calcetines",
      shirt: "camisa",
    },
    garmentLabel: (o: { garment: string }) => `Echar al cesto: ${o.garment}`,
    basketEmpty: "echa aquí la ropa del suelo",
    basketPartial: (o: { count: number; total: number }) =>
      `${o.count} de ${o.total} dentro · añade más o ve a la puerta`,
    basketFull: "todo dentro · ve a la puerta",
    basketWet: "la ropa sigue mojada · sécala en la lavandería",
    lampOffTooltip: "apagar la lámpara",
    lampOnTooltip: "encender la lámpara",
    lampOffLabel: "Apagar la lámpara",
    lampOnLabel: "Encender la lámpara",
    curtainCloseTooltip: "cerrar las cortinas",
    curtainOpenTooltip: "abrir las cortinas",
    curtainCloseLabel: "Cerrar las cortinas",
    curtainOpenLabel: "Abrir las cortinas",
    bedTooltip: "irse a dormir",
    bedLabel: "Irse a dormir",
    goodNight: "Buenas noches",
    notSleepy: "ya no quiero dormir",
    doorReadyTooltip: "llevarlo a la lavandería",
    doorWaitingTooltip: "primero recoge tu ropa",
    doorAwayTooltip: "volver a la lavandería · tu ropa está en la máquina",
    doorAwayLabel: "Volver a la lavandería, tu ropa sigue en la máquina",
    doorReadyLabel: "Llevar el cesto a la lavandería",
    doorWaitingLabel: "Puerta a la lavandería, primero recoge tu ropa",
    justListen: "solo escuchar →",
  },
  tip: {
    machineLabel: "Máquina de monedas, deja una propina",
    machineTooltip: "deja una propina",
    machineScreenIdle: "PROPINA",
    machineScreenThanks: "GRACIAS",
    jarLoadingLabel: "Frasco de propinas",
    jarLoadingTooltip: "frasco de propinas",
    jarLabel: (o: { count: number }) =>
      `Frasco de propinas, ${o.count} ${o.count === 1 ? "ficha" : "fichas"} dentro`,
    jarTooltip: (o: { count: number }) =>
      `${o.count} ${o.count === 1 ? "ficha" : "fichas"} en el frasco`,
    dialogLabel: "Máquina de monedas",
    close: "Cerrar",
    screen: {
      pick: "inserta una moneda",
      custom: "teclea el importe",
      checkout: (o: { amount: string }) => `propina de ${o.amount}`,
      waiting: "esperando el pago",
      notPaid: "el pago no se completó",
      dropping: "soltando la ficha",
      token: "gracias",
      restore: "teclea el código",
      checking: "leyendo el código",
      notFound: "código no encontrado",
      misread: "revisa el código",
      offline: "prueba más tarde",
    },
    note: "¡gracias!",
    pitch:
      "Cada propina imprime una ficha. Échala en una lavadora o secadora para un lavado de fiesta o un secado de fiesta que todos aquí puedan ver. Monedas más grandes, más usos.",
    coinLabel: (o: { amount: string; uses: number }) =>
      `Propina de ${o.amount}, una ficha de ${o.uses} ${o.uses === 1 ? "uso" : "usos"}`,
    coinUses: (o: { count: number }) =>
      `${o.count} ${o.count === 1 ? "uso" : "usos"}`,
    usesLeft: (o: { left: number; total: number }) =>
      `${o.left === 1 ? "queda" : "quedan"} ${o.left} de ${o.total}`,
    leftNotice: (o: { left: number }) =>
      o.left === 0
        ? "ese fue su último uso"
        : `a esta ficha le ${o.left === 1 ? "queda 1 uso" : `quedan ${o.left} usos`}`,
    other: "otro importe",
    otherLabel: "Otro importe",
    insert: "insertar",
    secure: "pago seguro con stripe",
    haveCode: "¿tienes un código de ficha?",
    change: "cambiar",
    testMode: "modo de prueba · no se mueve dinero",
    orPayWith: "o",
    pay: (o: { amount: string }) => `Pagar ${o.amount}`,
    processing: "Procesando",
    unavailable:
      "La máquina de monedas está descansando. Vuelve a intentarlo en un rato.",
    waitingForBank: "Esperando a tu banco",
    waitingNote: "Puedes cerrar esto. Tu ficha llegará a tu bolsillo.",
    poweredBy: "Powered by stripe",
    receiptKind: "ficha de propina",
    receiptNumber: (o: { number: string }) => `n.º ${o.number}`,
    receiptCode: "código de ficha",
    receiptNote: "gracias por tu apoyo",
    keepCode: "Guarda el código para llevar esta ficha a otro dispositivo.",
    copyLink: "copiar enlace",
    copied: "copiado",
    save: "guardar",
    done: "Listo",
    restore: "recuperar",
    back: "volver",
    pocketLabel: (o: { number: number }) => `ficha n.º ${o.number}`,
    pocketHeading: "tus fichas",
    dropInMachine: "échala en una máquina",
    dropInMachineHint:
      "Échala en una lavadora o secadora para un lavado de fiesta o un secado de fiesta que todos aquí puedan ver.",
    usedOn: (o: { date: string }) => `usada en una máquina · ${o.date}`,
    holdHint: "toca una lavadora o secadora",
    viewCoin: (o: { number: number }) => `Mirar la ficha n.º ${o.number}`,
    turnCoin: "Dar la vuelta a la moneda",
    coinNumberCaption: "n.º",
    coinBackNote: "gracias",
    coinRim: "gracias",
    trayHeading: "frasco de propinas",
    traySummary: (o: { count: number; isShining: boolean }) =>
      `${o.count} ${o.count === 1 ? "ficha" : "fichas"} en el frasco${o.isShining ? " · las tuyas brillan" : ""}`,
    trayHint: "toca tu ficha para usarla",
    trayPitch:
      "Deja una propina en la máquina de monedas y llévate una ficha. Échala en una lavadora o secadora para un lavado de fiesta que todos aquí puedan ver.",
    trayLeaveTip: "dejar una propina",
    receiptDescription: (o: { code: string; link: string }) =>
      `¡Gracias por tu propina a laundro.cafe! Tu código de ficha: ${o.code}; si pierdes tu ficha, puedes recuperarla en cualquier dispositivo en ${o.link}.`,
    copyCode: "Copiar código",
    codeCopied: "Código copiado",
    trayCoinLabel: (o: { number: number; date: string; isOwn: boolean }) =>
      `Moneda ${o.number}, ${o.date}${o.isOwn ? ", la tuya, mírala de cerca" : ""}`,
  },
} satisfies LaundromatCopy;
