import type { RoomSoundGroup } from "@/lib/laundromat/audio/room-sound-groups";
import type { LaundromatCopy } from "@/lib/laundromat/i18n/laundromat-copy";
import type { MachineKind } from "@/lib/laundromat/scene-config";

export const it = {
  locale: "it",
  decorations: {
    "lantern-pair": { label: "Suona il guzheng con la lanterna" },
    "goat-cut": { label: "Ascolta il belato della capra di carta" },
    kumquat: { label: "Scuoti il kumquat" },
    "christmas-tree": { label: "Albero di Natale: accendilo" },
    present: { label: "Regalo: scuotilo un po'" },
    stockings: { label: "Calze: falle tintinnare" },
    snowflakes: { label: "Fiocchi di carta: falli girare" },
    poinsettia: { label: "Stella di Natale: dai un colpetto" },
    snowman: { label: "Pupazzo di neve: dai un colpetto" },
    skeleton: { label: "Scheletro: saluta" },
    pumpkin: {
      label: "Zucca: dai un colpetto",
    },
    ghost: { label: "Fantasmino: fai bu" },
  },
  languageName: "Italiano",
  site: {
    name: "laundro.cafe",
    title: "laundro.cafe: un timer di concentrazione accogliente, con lofi",
    description:
      "Fai il bucato come timer di concentrazione in una lavanderia tranquilla. Lavare, asciugare, concentrarsi, lofi, caffè, un quaderno per sconosciuti o semplicemente staccare. Gratis, senza registrazione.",
    intro:
      "Una lavanderia tranquilla nel tuo browser. Avvia una lavatrice o un'asciugatrice da 5 a 60 minuti come timer di concentrazione e ricevi una notifica quando ha finito, ascolta stazioni lo-fi in TV, preparati un caffè e lascia un biglietto scritto a mano nel quaderno condiviso. I quaderni pieni finiscono sullo scaffale.",
    keywords: [
      "lavanderia",
      "timer di concentrazione",
      "pomodoro",
      "lofi",
      "musica per lavorare",
      "studia con me",
      "accogliente",
      "quaderno condiviso",
    ],
    inspiredBy: "ispirato a",
    openGraphLocale: "it_IT",
    shareImage: {
      headline: "una lavanderia tranquilla nel tuo browser.",
      subline:
        "lavare, asciugare, concentrarsi, lofi, caffè, un quaderno per sconosciuti o semplicemente staccare",
    },
  },
  toolbar: {
    soundOn: "audio attivo",
    soundOff: "audio disattivato",
    language: "Lingua",
    settings: "impostazioni",
    builtBy: {
      beforeClaude: "fatto con ❤️ da Li Yuxuan e ",
      afterClaude: "",
    },
    updateAvailable: "ricarica per la lavanderia aggiornata",
  },
  otherApps: {
    heading: "altre app",
  },
  themes: {
    heading: "temi",
    seasonal: "stagionale",
    seasonalOn: "Cambia per le occasioni speciali",
    seasonalOff: "Mantiene il tema scelto",
    hint: "Scegli un tema",
    names: {
      "chinese-new-year": "Capodanno cinese",
      classic: "predefinito",
      light: "lino",
      halloween: "halloween",
      christmas: "natale",
    },
  },
  settings: {
    heading: "impostazioni",
    rendering: "resa grafica",
    renderingHint:
      "lite toglie la luce morbida, l'ondeggiare della pianta e lo zoom sul quaderno e sulla bacheca. aiuta sui dispositivi più lenti o con poca memoria.",
    qualityAuto: "auto",
    qualityAutoHint: (o: { quality: string }) =>
      `usa ${o.quality} su questo dispositivo`,
    qualityFull: "completa",
    qualityFullHint: "tutta la luce e il movimento",
    qualityLite: "lite",
    qualityLiteHint: "più leggera per memoria e batteria",
    close: "chiudi",
    closeHint: "esc per chiudere",
    notebook: "quaderno",
    translateTo: "traduci in",
    translateAuto: (o: { language: string }) => `auto · ${o.language}`,
    autoTranslate: "traduzione automatica",
    autoTranslateStates: { on: "sì", off: "no" },
    temperature: "temperatura",
    weather: "meteo",
    placeLabel: "luogo del meteo",
    placePlaceholder: "cerca una città",
    placeLive: "dal vivo",
    placeNearYou: "vicino a te",
    placeSearching: "ricerca…",
    placeNoResults: "nessun luogo trovato",
    conditionLabel: "cielo",
    conditionLive: "meteo dal vivo",
    weatherHint:
      "il meteo dal vivo è stimato dal tuo indirizzo IP, quindi a volte può sbagliare. scegli una città o un cielo per impostarlo tu. l'unità di temperatura segue il luogo finché non ne scegli una.",
    roomSounds: "suoni della sala",
    roomSoundsHint:
      "i suoni della sala e delle persone che ci sono. spegnerne o abbassarne uno lo cambia solo per te.",
    roomSoundsAllOn: "tutti accesi",
    roomSoundsAllOff: "tutti spenti",
    roomSoundOn: "on",
    roomSoundOff: "off",
    roomSoundVolume: (o: { sound: string }) => `volume: ${o.sound}`,
    roomMix: {
      play: "ascolta il mix della sala",
      playing: "suona il tuo mix",
      playLabel: "ascolta il mix della sala ai tuoi livelli",
      stopLabel: "ferma il mix della sala",
    },
    ticket: {
      heading: "tagliando della lavanderia",
      hint: "stampa un tagliando per tenere le tue impostazioni in un piccolo file e copiare un link alle impostazioni. apri il link, o inserisci il file qui, su qualsiasi dispositivo per riaverle.",
      print: "stampa",
      insert: "inserisci",
      printLabel:
        "stampa un tagliando della lavanderia, che salva le tue impostazioni in un file e copia un link alle impostazioni",
      insertLabel:
        "inserisci un tagliando della lavanderia, che carica le tue impostazioni da un file",
      ready: "pronto",
      printing: "stampa…",
      saved: "salvato",
      linkCopied: "link copiato",
      linkLabel: "link al tuo tagliando della lavanderia",
      copyLink: "copia link",
      copied: "copiato",
      linkHint:
        "apri questo link su un altro dispositivo per portarci le tue impostazioni.",
      reading: "lettura…",
      loaded: "caricato",
      unreadable: "non valido",
      title: "tagliando della lavanderia",
      number: (o: { number: string }) => `n. ${o.number}`,
      tv: (o: { percent: number }) => `tv ${o.percent}%`,
    },
    roomSound: {
      machines: {
        label: "macchine",
        hint: "lavatrici e asciugatrici che girano",
      },
      "shop-bell": { label: "campanello", hint: "suona quando entra qualcuno" },
      unloading: {
        label: "svuotamento",
        hint: "un chiavistello quando qualcuno ritira il bucato",
      },
      coffee: {
        label: "caffè",
        hint: "il gorgoglio dell'infusione e il bip quando è pronto",
      },
      tv: { label: "fruscio tv", hint: "il fruscio della tv senza segnale" },
      lamp: {
        label: "lampada",
        hint: "la lampada che sfarfalla accendendosi e scatta spegnendosi",
      },
      weather: {
        label: "meteo",
        hint: "pioggia e tuoni fuori dalla finestra",
      },
    } satisfies { [group in RoomSoundGroup]: { label: string; hint: string } },
  },
  tabDone: "finito",
  readoutDone: "fine",
  matWelcome: "benvenuti",
  machine: {
    name: (machine: { kind: MachineKind; number: number }) =>
      `${machine.kind === "washer" ? "Lavatrice" : "Asciugatrice"} ${machine.number}`,
    freeLabel: (o: { name: string }) => `${o.name}, libera`,
    freeTooltip: (o: { name: string }) => `${o.name} · libera`,
    loadedLabel: (o: { name: string }) =>
      `${o.name}, caricata, pronta a partire`,
    loadedTooltip: (o: { name: string }) => `${o.name} · caricata`,
    runningLabel: (o: { name: string; kind: MachineKind; remaining: string }) =>
      `${o.name}, ${o.kind === "washer" ? "in lavaggio" : "in asciugatura"}, mancano ${o.remaining}`,
    runningTooltip: (o: { kind: MachineKind; time: string }) =>
      `${o.kind === "washer" ? "in lavaggio" : "in asciugatura"} · finisce alle ${o.time}`,
    doneLabel: (o: { name: string }) =>
      `${o.name}, finito, tira fuori il bucato`,
    doneTooltip: (o: { name: string }) => `${o.name} · finito`,
    othersRunningLabel: (o: {
      name: string;
      kind: MachineKind;
      remaining: string;
    }) =>
      `${o.name}, ${o.kind === "washer" ? "sta lavando" : "sta asciugando"} il bucato di qualcun altro, mancano ${o.remaining}`,
    othersRunningTooltip: (o: { kind: MachineKind; time: string }) =>
      `qualcun altro sta ${o.kind === "washer" ? "lavando" : "asciugando"} · finisce alle ${o.time}`,
    othersLoadedLabel: (o: { name: string }) =>
      `${o.name}, c'è il bucato di qualcun altro`,
    othersLoadedTooltip: (o: { name: string }) =>
      `${o.name} · bucato di qualcun altro, non avviato`,
    othersDoneLabel: (o: { name: string }) =>
      `${o.name}, il bucato di qualcun altro è pronto`,
    othersDoneTooltip: (o: { name: string }) =>
      `${o.name} · di qualcun altro, finito`,
    doneNotificationTitle: (o: { name: string }) => `${o.name} · finito`,
    doneNotificationBody: (o: { kind: MachineKind }) =>
      o.kind === "washer"
        ? "tira fuori il bucato e scegli un'asciugatrice"
        : "il tuo bucato è asciutto",
  },
  machineControl: {
    controlInUseLabel: (o: {
      name: string;
      control: "dial" | "start" | "door";
    }) =>
      `${o.name}, ${{ dial: "manopola", start: "tasto di avvio", door: "oblò" }[o.control]}: lo sta usando qualcun altro`,
    othersRunningTooltip: (o: { kind: MachineKind; time: string }) =>
      `${o.kind === "washer" ? "lavaggio" : "asciugatura"} di qualcun altro · finisce alle ${o.time}`,
    othersLoadedTooltip: "bucato di qualcun altro · non ancora avviato",
    othersDoneTooltip: "bucato di qualcun altro · aspetta il suo proprietario",
    doneAt: (o: { time: string }) => `finisce alle ${o.time}`,
    dialLabel: (o: { name: string; minutes: number }) =>
      `${o.name}, programma, ${o.minutes} minuti`,
    dialTooltip: (o: { minutes: number; nextMinutes: number }) =>
      `gira · ${o.minutes} min → ${o.nextMinutes} min`,
    startLabel: (o: {
      name: string;
      kind: MachineKind;
      minutes: number;
      canNotify: boolean;
    }) =>
      `${o.name}, avvia, ${o.kind === "washer" ? "lavaggio" : "asciugatura"} di ${o.minutes} minuti${o.canNotify ? ", ti avvisa quando ha finito" : ""}`,
    startTooltip: (o: {
      kind: MachineKind;
      minutes: number;
      canNotify: boolean;
    }) =>
      `avvia · ${o.kind === "washer" ? "lavaggio" : "asciugatura"} di ${o.minutes} min${o.canNotify ? " · ti avvisa" : ""}`,
    remindLabel: (o: { name: string; kind: MachineKind }) =>
      `${o.name}, avvisami quando finisce ${o.kind === "washer" ? "il lavaggio" : "l'asciugatura"}`,
    remindTooltip: (o: { doneAt: string }) => `avvisami · ${o.doneAt}`,
    runningStartLabel: (o: {
      name: string;
      reminderOn: boolean;
      doneAt: string;
    }) =>
      `${o.name}, avvia, ${o.reminderOn ? "promemoria attivo, " : ""}${o.doneAt}`,
    reminderOnTooltip: (o: { doneAt: string }) =>
      `promemoria attivo · ${o.doneAt}`,
    idleStartLabel: (o: { name: string }) => `${o.name}, avvia`,
    loadFirstTooltip: "prima carica il bucato",
    needsWashingTooltip: "prima lavalo",
    alreadyWashedTooltip: "già lavato · ora asciugalo",
    alreadyDryTooltip: "già asciutto · portalo a casa",
    elsewhereLoadedTooltip: (o: { name: string }) =>
      `il tuo bucato ti aspetta in ${o.name}`,
    elsewhereRunningTooltip: (o: { kind: MachineKind }) =>
      o.kind === "washer"
        ? "i tuoi vestiti si stanno ancora lavando"
        : "i tuoi vestiti si stanno ancora asciugando",
    elsewhereDoneTooltip: (o: { name: string }) =>
      `il tuo bucato è pronto · in ${o.name}`,
    runningDoorTooltip: (o: { kind: MachineKind; doneAt: string }) =>
      `${o.kind === "washer" ? "in lavaggio" : "in asciugatura"} · ${o.doneAt}`,
    doneDoorTooltip: "apri l'oblò · tira fuori il bucato",
    loadedDoorTooltip: "apri l'oblò · riprendi il bucato",
    loadableDoorTooltip: "carica il bucato",
    doorLabel: (o: { name: string }) => `${o.name}, oblò`,
    doorLabelWithHint: (o: { name: string; hint: string }) =>
      `${o.name}, oblò, ${o.hint}`,
  },
  entranceMat: {
    readyLabel: (o: { laundry: "wet" | "folded" }) =>
      `Zerbino, porta a casa il tuo bucato ${o.laundry === "folded" ? "asciutto" : "lavato"}`,
    readyTooltip: "torna a casa · porta con te il bucato pulito",
    awayLabel: "Zerbino, torna a casa e lascia il bucato nella macchina",
    awayTooltip: "torna a casa · il bucato resta nella macchina",
    wetLabel: "Zerbino, torna a casa con il bucato bagnato",
    wetTooltip: "torna a casa · i vestiti sono ancora bagnati",
    dirtyLabel:
      "Zerbino, metti i vestiti in una lavatrice prima di tornare a casa",
    dirtyTooltip: "prima lavali · metti i vestiti in una lavatrice",
  },
  laundryBasket: {
    labels: {
      empty: "Cesto della biancheria, vuoto",
      dirty: "Cesto della biancheria, panni da lavare",
      wet: "Cesto della biancheria, panni bagnati da asciugare",
      folded: "Cesto della biancheria, panni puliti e asciutti",
    },
    tooltips: {
      empty: "cesto · vuoto",
      dirty: "panni sporchi · in lavatrice",
      wet: "panni bagnati · nell'asciugatrice",
      folded: "puliti e asciutti · pronti per tornare a casa",
    },
  },
  coffee: {
    machineLabel: "Macchina del caffè",
    brewingMachineLabel: "Macchina del caffè, il caffè sta uscendo",
    brewingTooltip: "sta uscendo…",
    idleSwitchLabel: "Interruttore della macchina del caffè, fai un caffè",
    idleSwitchTooltip: "fai un caffè",
    brewingSwitchLabel:
      "Interruttore della macchina del caffè, il caffè sta uscendo",
    readyMachineLabel: "Macchina del caffè, c'è caffè nella caraffa",
    readyMachineTooltip: "il caffè è pronto",
    topUpSwitchLabel:
      "Interruttore della macchina del caffè, riempi la caraffa",
    topUpSwitchTooltip: "riempi la caraffa",
    fullSwitchLabel:
      "Interruttore della macchina del caffè, la caraffa è piena",
    fullSwitchTooltip: "la caraffa è piena · versa prima una tazza",
    emptyFlaskLabel: "Caraffa del caffè, vuota",
    emptyFlaskTooltip: "la caraffa è vuota",
    brewingFlaskLabel: "Caraffa del caffè, il caffè sta uscendo",
    othersBrewingMachineLabel:
      "Macchina del caffè, qualcun altro sta facendo il caffè",
    othersBrewingSwitchLabel:
      "Interruttore della macchina del caffè, qualcun altro sta facendo il caffè",
    othersBrewingFlaskLabel:
      "Caraffa del caffè, qualcun altro sta facendo il caffè",
    othersBrewingTooltip: (o: { time: string }) =>
      `qualcun altro sta facendo il caffè · finisce alle ${o.time}`,
    pourLabel: "Caraffa del caffè, versa una tazza",
    pourTooltip: "versa una tazza",
    cupFullFlaskLabel: "Caraffa del caffè, finisci prima la tua tazza",
    cupFullFlaskTooltip: "finisci prima la tazza",
    fullCupLabel: "Tazza di caffè, bevi",
    fullCupTooltip: "bevi",
    emptyCupLabel: "Tazza di caffè, vuota",
    emptyCupTooltip: "tazza vuota",
  },
  plant: {
    label: "Pianta, tocca l'erba",
    tooltip: "tocca l'erba",
    blessings: [
      "fortuna",
      "prosperità",
      "calma",
      "gioia",
      "salute",
      "sonni tranquilli",
      "bucato pulito",
      "caffè caldo",
      "concentrazione",
      "gentilezza",
      "sole",
      "belle notizie",
    ],
    blessing: (o: { count: number; word: string }) => `+${o.count} ${o.word}`,
  },
  toyBox: {
    closedLabel:
      "Scatola giocattolo con scritto 1955, apri la scatola giocattolo di “È il futuro”",
    closedTooltip: "apri la scatola giocattolo di “È il futuro”",
    setLabel: "Auto volante giocattolo, gioca",
    setTooltip: "gioca",
  },
  instantCamera: {
    objectLabel: "Fotocamera istantanea, scatta una foto",
    objectTooltip: "scatta una foto",
    toolbar: "scatta una foto",
    viewfinderLabel:
      "Mirino. Trascina per inquadrare la foto, trascina un angolo per ridimensionarla, premi Invio per scattarla.",
    hint: "trascina per inquadrare · tira un angolo per ridimensionare",
    snapFailed: "la foto non è venuta · riprova",
    putDown: "posa",
    shutter: "Scatta la foto",
    portrait: "verticale",
    landscape: "orizzontale",
    turnToLandscape: "Ruota la fotocamera in orizzontale",
    turnToPortrait: "Ruota la fotocamera in verticale",
    cardLabel: "La tua foto",
    photoAlt: "La tua foto istantanea",
    notePlaceholder: "scrivi una piccola nota…",
    noteLabel: "Nota sulla foto",
    retake: "rifai",
    copy: "copia",
    done: "fatto",
    copied: "foto copiata",
    copyFailed: "qui non è stato possibile copiare la foto",
    shareOn: (o: { platform: string }) => `Condividi su ${o.platform}`,
    share: "condividi",
    shareLabel: "Condividi la foto",
    more: "altro",
    moreLabel: "Altri modi per condividere",
    download: "scarica",
    downloadLabel: "Scarica la foto",
    downloaded: "foto scaricata",
    shareText: "scattata su laundro.cafe",
    handoff: {
      copiedTitle: "Foto copiata",
      savedTitle: "Foto salvata",
      opening: (o: { platform: string; seconds: number }) =>
        `Apro ${o.platform} tra ${o.seconds}…`,
      pasteInPost: { before: "Incolla la foto nel tuo post con ", after: "." },
      pasteInChat: {
        before: "Scegli una chat, poi incolla la foto con ",
        after: ".",
      },
      pasteInNewPost: {
        before: "Inizia un post, poi incolla la foto con ",
        after: ".",
      },
      pickFromDownloads: (o: { file: string }) =>
        `Fai clic su Crea, poi scegli ${o.file} dai tuoi download.`,
      blocked: "Il browser ha trattenuto la nuova scheda.",
      openNow: (o: { platform: string }) => `Apri ${o.platform} ora`,
      open: (o: { platform: string }) => `Apri ${o.platform}`,
      cancel: "Annulla",
      pasteReminder: (o: { platform: string; keys: string }) =>
        `foto copiata · incollala su ${o.platform} con ${o.keys}`,
      savedReminder: (o: { platform: string }) =>
        `foto salvata · aggiungila su ${o.platform} con crea`,
    },
    mastodon: {
      ask: "mastodon deve sapere qual è il tuo server",
      server: "il tuo server",
      post: "pubblica",
    },
  },
  board: {
    label: "Bacheca, le novità della lavanderia",
    tooltip: "novità",
    eyebrow: "bacheca",
    heading: "novità",
    subtitle: "Piccoli cambiamenti in lavanderia, i più recenti per primi.",
    updated: (o: { date: string }) => `aggiornato il ${o.date}`,
    footer: "sempre aperto, 24/7",
    close: "chiudi",
    closeHint: "esc per chiudere",
    tags: {
      opening: "apertura",
      tv: "tv",
      notebook: "quaderno",
      languages: "lingue",
      room: "sala",
      coffee: "caffè",
      window: "finestra",
      light: "luce",
      board: "bacheca",
    },
    updates: {
      "chinese-new-year-station": {
        title: "radio del Capodanno cinese",
        body: "Con il tema Capodanno cinese, accendi la TV per ascoltare i ritmi lo-fi di hanamoni.",
      },
      "chinese-new-year": {
        title: "capodanno cinese",
        body: "Scegli il tema Capodanno cinese e tocca il kumquat per far oscillare le buste rosse. Tocca la capra di carta sulla finestra per sentirla belare.",
      },
      "christmas-theme": {
        title: "natale nelle stanze",
        body: "Scegli Natale dal pulsante dei temi oppure attiva Stagionale per seguire le ricorrenze. Con il tema Natale, accendi la TV per un camino natalizio in diretta; tocca l'albero, i regali e le calze per una piccola sorpresa.",
      },
      "visitor-bookshelf": {
        title: "una libreria di libri consigliati",
        body: "Il mobile sotto la macchina del caffè ora è una libreria. Consiglia un libro che ami con un biglietto e dai un cuore a quelli che leggeresti anche tu.",
      },
      "notebook-translation": {
        title: "leggi i biglietti nella tua lingua",
        body: "Tocca «traduci» su un biglietto per leggerlo nella tua lingua, o attiva la traduzione automatica nelle impostazioni per tradurre ogni biglietto che apri.",
      },
      "dreamcore-station": {
        title: "un canale dreamcore in tv",
        body: "Gira la manopola oltre lo spazio profondo per una radio dreamcore di musica ambient morbida ed echeggiante.",
      },
      "halloween-theme": {
        title: "halloween nelle stanze",
        body: "Scegli Halloween dal pulsante dei temi oppure attiva Stagionale per seguire le ricorrenze. Con il tema Halloween, accendi la TV per ascoltare una stazione di musica di Halloween in diretta; tocca le decorazioni per una piccola sorpresa.",
      },
      "light-appearance": {
        title: "una stanza color lino",
        body: "Scegli Lino dal pulsante dei temi per pareti più calde e comandi color carta. Attiva Stagionale per seguire le occasioni speciali oppure mantieni il tuo tema.",
      },
      "tip-coin-machine": {
        title: "lascia una mancia alla macchina a gettoni",
        body: "Se ti va di sostenere laundro.cafe, lascia una piccola mancia alla macchina a gettoni vicino al bancone. La tua moneta cade nel barattolo e la macchina ti stampa un gettone. Infilalo in una lavatrice o in un'asciugatrice per un lavaggio in festa o un'asciugatura in festa che tutti nella stanza possono vedere. Grazie per il tuo sostegno.",
      },
      "instant-camera": {
        title: "scatta una foto della stanza",
        body: "Prendi la fotocamera istantanea dallo sgabello o dal letto, inquadra un angolo qualsiasi della stanza e scatta. Scrivi una breve nota sulla stampa, poi condividila o copiala per mandarla a un amico.",
      },
      "notebook-doodles": {
        title: "disegna nel quaderno",
        body: "Passa la penna del quaderno da scrivi a disegna e lascia un piccolo disegno a chi arriva dopo. Chiunque sia in lavanderia con il quaderno aperto lo vede disegnarsi da solo sulla pagina.",
      },
      "weather-anywhere": {
        title: "scegli il tempo fuori",
        body: "Nelle impostazioni scegli una città per vederne il meteo dalla finestra e sul pannello, oppure scegli tu il cielo. Di base resta il meteo dal vivo.",
      },
      "room-sound-mixer": {
        title: "mixa la sala a modo tuo",
        body: "Ogni suono della sala nelle impostazioni ora ha il suo cursore, così la pioggia può essere più forte e le macchine più piano. Ascolta il mix della sala per sentirli insieme, e stampa un tagliando della lavanderia per tenere le tue impostazioni o portarle su un altro dispositivo.",
      },
      "weather-panel": {
        title: "il meteo, dentro e fuori",
        body: "Un pannello sopra la finestra mostra il meteo dove sei, con la massima e la minima di oggi e la qualità dell'aria. Anche le finestre lo mostrano, pioggia, neve, nebbia o temporale, con il suono giusto. La tua città è una stima approssimativa dalla tua connessione. Quando l'aria diventa dannosa, un purificatore si accende nell'angolo.",
      },
      "room-sound-dials": {
        title: "scegli quali suoni sentire",
        body: "Nelle impostazioni ora c'è una manopola per ogni suono della sala, dalle macchine al campanello. Spegni quelli che preferisci non sentire. Per gli altri la sala resta uguale.",
      },
      "home-mid-wash": {
        title: "torna a casa mentre lava",
        body: "Passa sullo zerbino per tornare a casa mentre il bucato va. I vestiti bagnati tornano nel cesto, quelli asciutti finiscono sul letto.",
      },
      "bedroom-curtains": {
        title: "tende e una nuova lampada a casa",
        body: "Clicca sulle tende o sulla lampada della tua stanza. Ora entrambe le stanze si schiariscono e si scuriscono con il sole, la luna e le lampade.",
      },
      "settings-lite": {
        title: "impostazioni e una modalità leggera",
        body: "L'ingranaggio nella barra apre le impostazioni. Passa alla modalità leggera sui dispositivi lenti per risparmiare memoria e batteria.",
      },
      "door-bell": {
        title: "un campanello sulla porta",
        body: "Un campanellino suona quando entri, e ogni volta che arriva qualcun altro.",
      },
      "whats-new-board": {
        title: "una bacheca delle novità",
        body: "Questo espositore mostra le novità. Di giorno è come carta, di notte si illumina.",
      },
      "twelve-stations": {
        title: "dodici canali in tv",
        body: "Sette nuove radio lofi riempiono la manopola, dall'aula studio allo spazio profondo.",
      },
      "page-drag": {
        title: "sfoglia trascinando",
        body: "Trascina in qualsiasi punto del bordo esterno di una pagina per girarla.",
      },
      "window-light": {
        title: "il sole dalla finestra",
        body: "La luce del giorno arriva alle macchine e al pavimento, e si scalda all'alba e al tramonto.",
      },
      "shared-coffee": {
        title: "una caffettiera per tutti",
        body: "Fino a sette persone si servono dalla stessa caraffa.",
      },
      "street-view": {
        title: "la strada fuori",
        body: "La finestra dà sulla strada, illuminata dal sole o dalla luna.",
      },
      "tube-counter": {
        title: "chi c'è",
        body: "I tubi sulla parete di fondo contano tutti quelli in lavanderia, te compreso.",
      },
      "coffee-counter": {
        title: "caffè sul bancone",
        body: "Prepara una caffettiera, versati una tazza e bevila mentre il bucato gira.",
      },
      "shared-machines": {
        title: "altri fanno il bucato",
        body: "Guarda quali macchine usano gli altri. Il loro bucato resta al suo posto quando carichi il tuo.",
      },
      "eighteen-languages": {
        title: "aperto in 18 lingue",
        body: "Tutta la lavanderia parla la tua lingua. Cambiala dal globo nell'angolo.",
      },
      "shared-notebook": {
        title: "un quaderno per sconosciuti",
        body: "Lascia un biglietto a chi arriva dopo. I quaderni pieni vanno sullo scaffale.",
      },
      "lofi-tv": {
        title: "lofi in tv",
        body: "Accendi la tv per la radio lofi, con manopola dei canali e del volume.",
      },
      opening: {
        title: "apre laundro.cafe",
        body: "Una lavanderia tranquilla nel browser: lava, asciuga, concentrati da 5 a 60 minuti.",
      },
    },
  },
  tubeDisplay: {
    label: (o: { count: number }) =>
      `Contatore a valvole, ${o.count === 1 ? "solo tu qui" : `${o.count} persone qui`}`,
    tooltip: (o: { count: number }) =>
      o.count === 1 ? "solo tu qui" : `${o.count} persone qui`,
    offLabel: "Contatore a valvole, spento",
    offTooltip: "spento",
  },
  airPurifier: {
    label: (o: { aqi: number }) => `Purificatore d'aria, acceso, AQI ${o.aqi}`,
    tooltip: "purificatore d'aria · pulisce l'aria",
    offLabel: "Purificatore d'aria, spento",
    offTooltip: "spento",
  },
  weatherPanel: {
    conditions: {
      sunny: "soleggiato",
      clear: "sereno",
      cloudy: "nuvoloso",
      fog: "nebbia",
      rain: "pioggia",
      snow: "neve",
      thunder: "temporale",
    },
    outside: "fuori",
    high: "max",
    low: "min",
    label: (o: { temperature: string; condition: string; place: string }) =>
      `Pannello meteo, ${o.temperature} ${o.condition}, ${o.place}`,
    tooltip: (o: { temperature: string; condition: string; place: string }) =>
      `${o.temperature} · ${o.condition} · ${o.place}`,
    aqi: "AQI",
    aqiBands: {
      good: "buona",
      moderate: "discreta",
      sensitive: "dannosa per i sensibili",
      unhealthy: "dannosa",
      veryUnhealthy: "molto dannosa",
      hazardous: "pericolosa",
    },
    airLabel: (o: { aqi: number; band: string }) =>
      `qualità dell'aria ${o.band}, AQI ${o.aqi}`,
    airTooltip: (o: { aqi: number; band: string }) => `aria ${o.band}`,
    offLabel: "Pannello meteo, nessuna lettura",
    offTooltip: "ancora nessuna lettura",
  },
  tv: {
    stations: {
      "chinese-new-year": "Capodanno cinese",
      halloween: "halloween",
      christmas: "natale",
      "rainy-cafe": "caffè sotto la pioggia",
      "piano-night": "notte al piano",
      "late-wash": "bucato a tarda ora",
      "tape-hiss": "fruscio di nastro",
      "city-at-3am": "la città alle 3 di notte",
      "study-hall": "aula studio",
      "smoky-jazz": "jazz fumoso",
      fireplace: "caminetto",
      "neon-tokyo": "tokyo al neon",
      "string-quartet": "quartetto d'archi",
      "porch-guitar": "chitarra in veranda",
      "deep-space": "spazio profondo",
      dreamcore: "dreamcore",
    },
    station: (o: { channel: string; name: string }) =>
      `can. ${o.channel} · ${o.name}`,
    offLabel: "TV, spenta",
    offTooltip: "tv · spenta",
    onLabel: (o: { station: string }) => `TV, accesa, ${o.station}`,
    screenOnLabel: (o: { station: string }) =>
      `Schermo della TV, ${o.station}, guarda su YouTube`,
    screenOnTooltip: "guarda su YouTube ↗",
    screenOffLabel: "Schermo della TV, spento, accendi",
    turnOn: "accendi",
    tunerLabel: (o: { station: string }) => `Canale della TV, ${o.station}`,
    tunerTooltip: (o: { nextName: string }) =>
      `stazione successiva · ${o.nextName}`,
    volumeLabel: (o: { percent: number }) => `Volume della TV, ${o.percent}%`,
    volumeTooltip: (o: { percent: number }) => `volume · ${o.percent}%`,
    powerOnLabel: "Accensione della TV, accesa, spegni",
    turnOff: "spegni",
    powerOffLabel: "Accensione della TV, spenta, accendi",
    noSignal: "nessun segnale",
  },
  shelf: {
    loadingLabel: "Scaffale, cerco i quaderni pieni",
    loadingTooltip: "do un'occhiata allo scaffale…",
    offlineLabel: "Scaffale, offline al momento",
    offlineTooltip: "lo scaffale è offline al momento",
    emptyLabel: "Scaffale, ancora nessun quaderno pieno",
    emptyTooltip: "ancora nessun quaderno pieno",
    readyLabel: "Guarda lo scaffale dei quaderni pieni",
    bookCount: (o: { count: number }) =>
      o.count === 1 ? "1 quaderno pieno" : `${o.count} quaderni pieni`,
    bookLabel: (o: { number: number; span: string; entries: string }) =>
      `Apri il quaderno n. ${o.number}, ${o.span}, ${o.entries}`,
    entryCount: (o: { count: number }) =>
      `${o.count} ${o.count === 1 ? "biglietto" : "biglietti"}`,
  },
  bookshelf: {
    loadingLabel: "Libreria, cerca libri consigliati",
    loadingTooltip: "guardo la libreria…",
    offlineLabel: "Libreria, offline al momento",
    offlineTooltip: "la libreria è offline al momento",
    emptyTooltip: "ancora nessun libro nella libreria",
    readyLabel: "Guarda la libreria dei libri consigliati dai visitatori",
    readyTooltip: "libri consigliati dai visitatori",
    rows: { loved: "i più amati", fresh: "nuovi arrivi" },
    holder: (o: { row: string; page: number; pageCount: number }) =>
      `${o.row} · ${o.page}/${o.pageCount}`,
    previousPage: (o: { row: string }) => `Pagina precedente di ${o.row}`,
    nextPage: (o: { row: string }) => `Pagina successiva di ${o.row}`,
    bookLabel: (o: { title: string; authors: string; loves: string }) =>
      `${o.title}, di ${o.authors}, ${o.loves}`,
    loves: (o: { count: number }) =>
      o.count === 1 ? "1 cuore" : `${o.count} cuori`,
    bookTooltip: (o: { title: string; authors: string }) =>
      `${o.title} · ${o.authors}`,
    recommend: "consiglia un libro",
    recommendFirst: "consiglia il primo libro",
    close: "chiudi",
    card: {
      dialogLabel: (o: { title: string }) => `${o.title}, scheda del libro`,
      previousBook: "Libro precedente",
      nextBook: "Libro successivo",
      position: (o: { row: string; index: number; count: number }) =>
        `${o.row} · ${o.index} di ${o.count}`,
      love: "è piaciuto anche a me",
      loved: "ti è piaciuto",
      findOn: (o: { catalogue: string }) => `trovalo su ${o.catalogue}`,
      catalogues: { openlibrary: "Open Library", googlebooks: "Google Books" },
      addedByHand: "aggiunto a mano",
      notesHeading: (o: { count: number }) =>
        `perché i visitatori lo consigliano (${o.count})`,
      aVisitor: "un visitatore",
      loadingNotes: "leggo i biglietti…",
      notesOffline: "i biglietti sono offline al momento",
      translate: "traduci",
      translating: "traduzione…",
      showOriginal: "mostra originale",
      showTranslation: "mostra traduzione",
      translateFailed: "impossibile tradurre ora · riprova tra poco",
      report: "segnala",
      reported: "segnalato",
      loveFailed: "il tuo cuore non è stato salvato · riprova tra poco",
    },
    reportDialog: {
      title: "Segnalare questo biglietto?",
      body: "Le segnalazioni aiutano a mantenere la libreria un posto gentile.",
      reasonLabel: "motivo (facoltativo)",
      reasonPlaceholder: "cosa c'è che non va?",
      cancel: "annulla",
      confirm: "segnala",
    },
    form: {
      dialogLabel: "Consiglia un libro",
      title: "consiglia un libro",
      searchIntro:
        "cerca il libro · titolo, autore e copertina li inseriamo noi",
      searchLabel: "Trova il libro",
      searchPlaceholder: "titolo, autore o ISBN",
      searching: "cerco…",
      noResults: "nessun risultato nei cataloghi",
      searchOffline: "i cataloghi sono offline al momento",
      onShelf: (o: { loves: string }) => `sullo scaffale · ${o.loves}`,
      addByHand: "non lo trovi? aggiungilo a mano",
      manualTitle: "aggiungi un libro a mano",
      titleLabel: "titolo",
      subtitleLabel: "sottotitolo (facoltativo)",
      authorsLabel: "autore",
      next: "avanti",
      back: "indietro",
      noteLabel: "perché qualcuno dovrebbe leggerlo?",
      notePlaceholder: "una o due righe · cosa ti ha dato?",
      signOffLabel: "firma (facoltativa)",
      signOffPlaceholder: "Giulia, Bologna",
      merge: (o: { loves: string }) =>
        `già sullo scaffale con ${o.loves} · il tuo biglietto si unisce agli altri e conta come il tuo cuore`,
      rules:
        "niente link · le parolacce vengono coperte · gli altri visitatori possono leggerlo nella loro lingua",
      submit: "mettilo sullo scaffale",
      submitMerge: "aggiungi il mio biglietto",
      placing: "lo sistemo…",
      placed: (o: { title: string }) =>
        `${o.title} è sullo scaffale delle novità`,
      merged: (o: { title: string }) =>
        `il tuo biglietto è stato aggiunto a ${o.title}`,
      failures: {
        empty_body: "scrivi una riga sul perché lo consigli",
        body_too_long: "troppo lungo · al massimo 140 caratteri",
        sign_off_too_long: "la firma è troppo lunga",
        contains_link: "niente link · il link del libro lo aggiungiamo noi",
        rate_limited: "un consiglio ogni due minuti · riprova tra poco",
        invalid_book: "quel libro non si può aggiungere · cerca di nuovo",
        missing_visitor: "qualcosa è andato storto · riprova",
        offline: "la libreria è offline al momento · riprova tra poco",
      },
    },
  },
  notebook: {
    objectLabel: "Apri il quaderno",
    objectTooltip: "biglietti di sconosciuti",
    number: (o: { number: number }) => `n. ${o.number}`,
    dialogLabel: (o: { number: number }) => `Quaderno n. ${o.number}`,
    daySpan: (o: { from: string; to: string }) => `${o.from} – ${o.to}`,
    since: (o: { day: string }) => `dal ${o.day}`,
    insideCover: "risguardo",
    insideCoverAndPage: (o: { page: number }) => `risguardo · p. ${o.page}`,
    page: (o: { page: number }) => `p. ${o.page}`,
    pages: (o: { left: number; right: number }) => `pp. ${o.left}–${o.right}`,
    pageButtonLabel: (o: { page: number }) =>
      `Pagina ${o.page}, vai a un'altra pagina`,
    previousPage: "Pagina precedente",
    nextPage: "Pagina successiva",
    scrubberLabel: "Pagina",
    goToPage: "vai alla pagina",
    pageInputLabel: (o: { pageCount: number }) =>
      `Numero di pagina, da 1 a ${o.pageCount}`,
    report: "segnala",
    reported: "segnalato",
    beKind: "Siate gentili gli uni con gli altri.",
    chineseFont: "font cinese",
    entryHidden: "Voce nascosta",
    reportRule: (o: { count: number }) =>
      `Una nota segnalata da ${o.count} persone viene rimossa per sempre.`,
    reportDialog: {
      title: "Segnalare questo biglietto?",
      body: "Le segnalazioni aiutano a mantenere il quaderno un posto gentile.",
      reasonLabel: "motivo (facoltativo)",
      reasonPlaceholder: "cosa c'è che non va?",
      cancel: "annulla",
      confirm: "segnala",
    },
    opening: "apro il quaderno…",
    missing: (o: { number: number }) => `non esiste il quaderno n. ${o.number}`,
    full: (o: { number: number }) =>
      `il quaderno n. ${o.number} è pieno · solo lettura`,
    someoneWritingInNotebook:
      "qualcuno sta scrivendo nel quaderno · aspetta il tuo turno",
    someoneWriting: "qualcuno sta scrivendo adesso · aspetta il tuo turno",
    comeBackToWrite: "torna tra due minuti per scriverne un altro",
    startsNext: (o: { number: number }) =>
      `questo biglietto apre il quaderno n. ${o.number}`,
    writePrompt: "scrivi un biglietto per la prossima persona",
    writePromptBeforeKeys: "scrivi un biglietto per la prossima persona · ",
    writePromptAfterKeys: " per salvarlo",
    textareaLabel: "Scrivi un biglietto nel quaderno",
    notifyWhenFree: "avvisami quando è libero",
    notifyPending: "ti avviseremo",
    saveNote: "salva il mio biglietto",
    saveDoodle: "salva il mio disegno",
    penModeLabel: "Penna",
    penModes: { write: "scrivi", draw: "disegna" },
    drawPrompt: "disegna qualcosa per la prossima persona",
    doodleMoved: (o: { page: number }) =>
      `non c'è più spazio su questa pagina · disegni a p. ${o.page}`,
    doodleBookFull:
      "non c'è spazio per un disegno in questo quaderno · scrivi un biglietto",
    inkFull: "non c'è più spazio per l'inchiostro · salva o annulla",
    someoneDrawingInNotebook:
      "qualcuno sta disegnando nel quaderno · aspetta il tuo turno",
    translate: "traduci",
    translating: "traduzione…",
    showOriginal: "mostra originale",
    readAll: "leggi tutto",
    closeTranslation: "chiudi",
    translateFailed: "impossibile tradurre ora · riprova tra poco",
    translateToggle: (o: { language: string }) =>
      `traduci i biglietti in ${o.language}`,
    showingTranslated: (o: { language: string }) =>
      `biglietti in ${o.language}`,
    showingOriginal: "biglietti come sono stati scritti",
    translatingNotes: (o: { language: string }) =>
      `traduzione dei biglietti in ${o.language}…`,
    padLabel: "Spazio per disegnare nel quaderno",
    drawingNow: "stai disegnando…",
    someoneDrawingNow: "qualcuno sta disegnando…",
    undo: "annulla",
    clear: "cancella",
    savingNote: "salvataggio…",
    close: "chiudi",
    freeNotificationTitle: "il quaderno è libero",
    freeNotificationBody: "tocca a te scrivere",
    leaveFailures: {
      offline: "il quaderno è offline al momento · il tuo biglietto resta qui",
      rate_limited: "un biglietto ogni due minuti · riprova tra poco",
      contains_link: "niente link nel quaderno",
      too_long: "troppo lungo per il quaderno · accorcialo un po'",
      sign_off_too_long: "la firma è troppo lunga",
      empty_body: "prima scrivi qualcosa",
      unknown: "qualcosa è andato storto · riprova",
    },
  },
  firstVisit: {
    garments: {
      tee: "maglietta",
      jeans: "jeans",
      sweater: "maglione",
      towel: "asciugamano",
      socks: "calzini",
      shirt: "camicia",
    },
    garmentLabel: (o: { garment: string }) => `Metti nel cesto: ${o.garment}`,
    basketEmpty: "butta qui i vestiti sparsi sul pavimento",
    basketPartial: (o: { count: number; total: number }) =>
      `${o.count} su ${o.total} dentro · aggiungine altri o vai alla porta`,
    basketFull: "tutto dentro · vai alla porta",
    basketWet: "i vestiti sono ancora bagnati · asciugali in lavanderia",
    lampOffTooltip: "spegni la lampada",
    lampOnTooltip: "accendi la lampada",
    lampOffLabel: "Spegni la lampada",
    lampOnLabel: "Accendi la lampada",
    curtainCloseTooltip: "chiudi le tende",
    curtainOpenTooltip: "apri le tende",
    curtainCloseLabel: "Chiudi le tende",
    curtainOpenLabel: "Apri le tende",
    bedTooltip: "andare a dormire",
    bedLabel: "Andare a dormire",
    goodNight: "Buonanotte",
    notSleepy: "non ho più sonno",
    doorReadyTooltip: "portalo in lavanderia",
    doorWaitingTooltip: "prima raccogli il bucato",
    doorAwayTooltip: "torna in lavanderia · il bucato è nella macchina",
    doorAwayLabel: "Torna in lavanderia, il bucato è ancora nella macchina",
    doorReadyLabel: "Porta il cesto in lavanderia",
    doorWaitingLabel: "Porta della lavanderia, prima raccogli il bucato",
    justListen: "ascolta e basta →",
  },
  tip: {
    machineLabel: "Macchina a gettoni, lascia una mancia",
    machineTooltip: "lascia una mancia",
    machineScreenIdle: "MANCE",
    machineScreenThanks: "GRAZIE",
    jarLoadingLabel: "Barattolo delle mance",
    jarLoadingTooltip: "barattolo delle mance",
    jarLabel: (o: { count: number }) =>
      `Barattolo delle mance, ${o.count} ${o.count === 1 ? "gettone" : "gettoni"} all'interno`,
    jarTooltip: (o: { count: number }) =>
      `${o.count} ${o.count === 1 ? "gettone" : "gettoni"} nel barattolo`,
    dialogLabel: "Macchina a gettoni",
    close: "Chiudi",
    screen: {
      pick: "inserisci moneta",
      custom: "digita l'importo",
      checkout: (o: { amount: string }) => `mancia di ${o.amount}`,
      waiting: "attesa pagamento",
      notPaid: "pagamento non riuscito",
      dropping: "gettone in uscita",
      token: "grazie",
      restore: "digita il codice",
      checking: "leggo il codice",
      notFound: "codice non trovato",
      misread: "controlla il codice",
      offline: "riprova più tardi",
    },
    note: "grazie!",
    pitch:
      "Ogni mancia stampa un gettone. Infilalo in una lavatrice o in un'asciugatrice per un lavaggio in festa o un'asciugatura in festa che tutti qui possono vedere. Monete più grandi, più usi.",
    coinLabel: (o: { amount: string; uses: number }) =>
      `Mancia di ${o.amount}, un gettone da ${o.uses} ${o.uses === 1 ? "uso" : "usi"}`,
    coinUses: (o: { count: number }) =>
      `${o.count} ${o.count === 1 ? "uso" : "usi"}`,
    usesLeft: (o: { left: number; total: number }) =>
      `${o.left} su ${o.total} ${o.left === 1 ? "rimasto" : "rimasti"}`,
    leftNotice: (o: { left: number }) =>
      o.left === 0
        ? "era il suo ultimo uso"
        : `a questo gettone ${o.left === 1 ? "resta 1 uso" : `restano ${o.left} usi`}`,
    other: "altro importo",
    otherLabel: "Altro importo",
    insert: "inserisci",
    secure: "pagamento sicuro con stripe",
    haveCode: "hai un codice gettone?",
    change: "cambia",
    testMode: "modalità test · nessun soldo si muove",
    orPayWith: "o",
    pay: (o: { amount: string }) => `Paga ${o.amount}`,
    processing: "Elaborazione",
    unavailable: "La macchina a gettoni sta riposando. Riprova tra un po'.",
    waitingForBank: "In attesa della tua banca",
    waitingNote: "Puoi chiudere qui. Il tuo gettone finirà in tasca.",
    poweredBy: "Powered by stripe",
    receiptKind: "gettone mancia",
    receiptNumber: (o: { number: string }) => `n. ${o.number}`,
    receiptCode: "codice gettone",
    receiptNote: "grazie per il sostegno",
    keepCode:
      "Conserva il codice per portare questo gettone su un altro dispositivo.",
    copyLink: "copia link",
    copied: "copiato",
    save: "salva",
    done: "Fatto",
    restore: "ripristina",
    back: "indietro",
    pocketLabel: (o: { number: number }) => `gettone n. ${o.number}`,
    pocketHeading: "i tuoi gettoni",
    dropInMachine: "infilalo in una macchina",
    dropInMachineHint:
      "Infilalo in una lavatrice o in un'asciugatrice per un lavaggio in festa o un'asciugatura in festa che tutti qui possono vedere.",
    usedOn: (o: { date: string }) => `usato in una macchina · ${o.date}`,
    holdHint: "tocca una lavatrice o un'asciugatrice",
    viewCoin: (o: { number: number }) => `Guarda il gettone n. ${o.number}`,
    turnCoin: "Gira la moneta",
    coinNumberCaption: "n.",
    coinBackNote: "grazie",
    coinRim: "grazie",
    trayHeading: "barattolo delle mance",
    traySummary: (o: { count: number; isShining: boolean }) =>
      `${o.count} ${o.count === 1 ? "gettone" : "gettoni"} nel barattolo${o.isShining ? " · i tuoi brillano" : ""}`,
    trayHint: "tocca il tuo gettone per usarlo",
    trayPitch:
      "Lascia una mancia alla macchina delle monete per un gettone. Infilalo in una lavatrice o in un'asciugatrice per un lavaggio in festa che tutti qui possono vedere.",
    trayLeaveTip: "lascia una mancia",
    receiptDescription: (o: { code: string; link: string }) =>
      `Grazie per la tua mancia a laundro.cafe! Il tuo codice gettone: ${o.code}; se perdi il gettone, puoi ripristinarlo su qualsiasi dispositivo da ${o.link}.`,
    copyCode: "Copia codice",
    codeCopied: "Codice copiato",
    trayCoinLabel: (o: { number: number; date: string; isOwn: boolean }) =>
      `Moneta ${o.number}, ${o.date}${o.isOwn ? ", la tua, guarda da vicino" : ""}`,
  },
} satisfies LaundromatCopy;
