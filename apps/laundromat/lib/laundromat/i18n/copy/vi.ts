import type { RoomSoundGroup } from "@/lib/laundromat/audio/room-sound-groups";
import type { GarmentKind } from "@/lib/laundromat/first-visit/bedroom-config";
import type { LaundromatCopy } from "@/lib/laundromat/i18n/laundromat-copy";
import type { LeaveEntryFailureReason } from "@/lib/laundromat/notebook/describe-leave-failure";
import type { MachineKind } from "@/lib/laundromat/scene-config";
import type { TvStationId } from "@/lib/laundromat/tv/tv-state";

type Machine = { kind: MachineKind; number: number };

export const vi = {
  locale: "vi",
  decorations: {
    "lantern-pair": { label: "Chơi đàn cổ tranh với đèn lồng" },
    "goat-cut": { label: "Nghe dê giấy kêu" },
    kumquat: { label: "Lắc cây quất" },
    "christmas-tree": { label: "Cây thông Noel: bật đèn" },
    present: { label: "Hộp quà: lắc nhẹ" },
    stockings: { label: "Tất Noel: rung chuông" },
    snowflakes: { label: "Bông tuyết giấy: xoay một vòng" },
    poinsettia: { label: "Trạng nguyên: chạm nhẹ" },
    snowman: { label: "Người tuyết: chạm nhẹ" },
    skeleton: { label: "Bộ xương: chào một tiếng" },
    pumpkin: { label: "Bí ngô: chạm nhẹ" },
    ghost: { label: "Ma nhỏ: nói ù" },
  },
  languageName: "Tiếng Việt",
  site: {
    name: "laundro.cafe",
    title: "laundro.cafe: hẹn giờ tập trung ấm cúng trong tiệm giặt, cùng lofi",
    description:
      "Giặt đồ như một bộ hẹn giờ tập trung trong một tiệm giặt yên tĩnh. Giặt, sấy, tập trung, lofi, cà phê, cuốn sổ cho người lạ, hoặc chỉ ngồi thả hồn. Miễn phí, không cần đăng ký.",
    intro:
      "Một tiệm giặt yên tĩnh trong trình duyệt của bạn. Chạy máy giặt hoặc máy sấy từ 5 đến 60 phút làm bộ hẹn giờ tập trung và nhận thông báo khi xong, mở các kênh lo-fi trên TV, pha một tách cà phê và viết tay một lời nhắn trong cuốn sổ chung. Sổ viết kín sẽ được xếp lên kệ.",
    keywords: [
      "tiệm giặt",
      "hẹn giờ tập trung",
      "pomodoro",
      "lofi",
      "nhạc làm việc",
      "học cùng",
      "ấm cúng",
      "sổ chung",
    ],
    inspiredBy: "lấy cảm hứng từ",
    openGraphLocale: "vi_VN",
    shareImage: {
      headline: "một tiệm giặt yên tĩnh trong trình duyệt của bạn.",
      subline:
        "giặt, sấy, tập trung, lofi, cà phê, cuốn sổ cho người lạ, hoặc chỉ ngồi thả hồn",
    },
  },
  toolbar: {
    soundOn: "đang bật tiếng",
    soundOff: "đang tắt tiếng",
    language: "Ngôn ngữ",
    settings: "cài đặt",
    builtBy: {
      beforeClaude: "được làm với ❤️ bởi Li Yuxuan & ",
      afterClaude: "",
    },
    updateAvailable: "tải lại để vào tiệm giặt đã cập nhật",
  },
  otherApps: {
    heading: "ứng dụng khác",
  },
  themes: {
    heading: "chủ đề",
    seasonal: "theo mùa",
    seasonalOn: "Đổi vào các dịp đặc biệt",
    seasonalOff: "Giữ chủ đề bạn đã chọn",
    hint: "Chọn chủ đề",
    names: {
      "chinese-new-year": "Tết Nguyên đán Trung Quốc",
      classic: "mặc định",
      light: "vải lanh",
      halloween: "halloween",
      christmas: "giáng sinh",
    },
  },
  settings: {
    heading: "cài đặt",
    rendering: "hiển thị",
    renderingHint:
      "bản nhẹ bỏ ánh sáng dịu, cây đung đưa và hiệu ứng phóng to vào sổ tay và bảng tin. hữu ích trên máy chậm hoặc khi bộ nhớ sắp đầy.",
    qualityAuto: "tự động",
    qualityAutoHint: (o: { quality: string }) =>
      `dùng ${o.quality} trên máy này`,
    qualityFull: "đầy đủ",
    qualityFullHint: "mọi ánh sáng và chuyển động",
    qualityLite: "nhẹ",
    qualityLiteHint: "nhẹ hơn cho bộ nhớ và pin",
    close: "đóng",
    closeHint: "esc để đóng",
    notebook: "sổ",
    translateTo: "dịch sang",
    translateAuto: (o: { language: string }) => `tự động · ${o.language}`,
    autoTranslate: "tự động dịch",
    autoTranslateStates: { on: "bật", off: "tắt" },
    temperature: "nhiệt độ",
    weather: "thời tiết",
    placeLabel: "vị trí thời tiết",
    placePlaceholder: "tìm thành phố",
    placeLive: "trực tiếp",
    placeNearYou: "gần bạn",
    placeSearching: "đang tìm…",
    placeNoResults: "không tìm thấy nơi nào",
    conditionLabel: "bầu trời",
    conditionLive: "thời tiết trực tiếp",
    weatherHint:
      "thời tiết trực tiếp được ước tính từ địa chỉ IP của bạn nên đôi khi có thể sai. chọn một thành phố hoặc bầu trời để tự đặt. đơn vị nhiệt độ theo nơi đó cho đến khi bạn tự chọn.",
    roomSounds: "âm thanh trong tiệm",
    roomSoundsHint:
      "âm thanh từ tiệm và những người trong đó. tắt hay vặn nhỏ một âm chỉ thay đổi cho riêng bạn.",
    roomSoundsAllOn: "bật hết",
    roomSoundsAllOff: "tắt hết",
    roomSoundOn: "bật",
    roomSoundOff: "tắt",
    roomSoundVolume: (o: { sound: string }) => `âm lượng ${o.sound}`,
    roomMix: {
      play: "phát bản phối của tiệm",
      playing: "đang phát bản phối",
      playLabel: "phát bản phối của tiệm theo mức của bạn",
      stopLabel: "dừng bản phối của tiệm",
    },
    ticket: {
      heading: "phiếu giặt",
      hint: "in một phiếu để giữ cài đặt của bạn thành một tệp nhỏ và sao chép liên kết tới chúng. mở liên kết, hoặc nạp tệp vào đây, trên bất kỳ máy nào để lấy lại.",
      print: "in",
      insert: "nạp",
      printLabel:
        "in phiếu giặt, lưu cài đặt của bạn vào một tệp và sao chép liên kết tới chúng",
      insertLabel: "nạp phiếu giặt, tải cài đặt của bạn từ một tệp",
      ready: "sẵn sàng",
      printing: "đang in…",
      saved: "đã lưu",
      linkCopied: "đã sao chép",
      linkLabel: "liên kết tới phiếu giặt của bạn",
      copyLink: "sao chép",
      copied: "đã sao chép",
      linkHint:
        "mở liên kết này trên máy khác để mang cài đặt của bạn sang đó.",
      reading: "đang đọc…",
      loaded: "đã tải",
      unreadable: "phiếu lỗi",
      title: "phiếu giặt",
      number: (o: { number: string }) => `số ${o.number}`,
      tv: (o: { percent: number }) => `tv ${o.percent}%`,
    },
    roomSound: {
      machines: { label: "máy móc", hint: "máy giặt và máy sấy đang quay" },
      "shop-bell": { label: "chuông cửa", hint: "reo khi có người bước vào" },
      unloading: {
        label: "lấy đồ",
        hint: "tiếng chốt cửa khi ai đó lấy đồ giặt",
      },
      coffee: {
        label: "cà phê",
        hint: "tiếng sôi lục bục khi pha và tiếng bíp khi xong",
      },
      tv: { label: "nhiễu tv", hint: "tiếng rè của tv không có tín hiệu" },
      lamp: { label: "đèn", hint: "đèn chập chờn khi bật và kêu tách khi tắt" },
      weather: { label: "thời tiết", hint: "mưa và sấm ngoài cửa sổ" },
    } satisfies { [group in RoomSoundGroup]: { label: string; hint: string } },
  },
  tabDone: "xong",
  readoutDone: "xong",
  matWelcome: "chào mừng",
  machine: {
    name: (machine: Machine) =>
      `${machine.kind === "washer" ? "Máy giặt" : "Máy sấy"} ${machine.number}`,
    freeLabel: (o: { name: string }) => `${o.name}, đang trống`,
    freeTooltip: (o: { name: string }) => `${o.name} · trống`,
    loadedLabel: (o: { name: string }) => `${o.name}, đã có đồ, sẵn sàng chạy`,
    loadedTooltip: (o: { name: string }) => `${o.name} · đã có đồ`,
    runningLabel: (o: { name: string; kind: MachineKind; remaining: string }) =>
      `${o.name}, đang ${o.kind === "washer" ? "giặt" : "sấy"}, còn ${o.remaining}`,
    runningTooltip: (o: { kind: MachineKind; time: string }) =>
      `đang ${o.kind === "washer" ? "giặt" : "sấy"} · xong lúc ${o.time}`,
    doneLabel: (o: { name: string }) => `${o.name}, xong rồi, lấy đồ ra nhé`,
    doneTooltip: (o: { name: string }) => `${o.name} · xong`,
    othersRunningLabel: (o: {
      name: string;
      kind: MachineKind;
      remaining: string;
    }) =>
      `${o.name}, đang ${o.kind === "washer" ? "giặt" : "sấy"} đồ của người khác, còn ${o.remaining}`,
    othersRunningTooltip: (o: { kind: MachineKind; time: string }) =>
      `người khác đang ${o.kind === "washer" ? "giặt" : "sấy"} · xong lúc ${o.time}`,
    othersLoadedLabel: (o: { name: string }) =>
      `${o.name}, có đồ giặt của người khác bên trong`,
    othersLoadedTooltip: (o: { name: string }) =>
      `${o.name} · đồ của người khác, chưa chạy`,
    othersDoneLabel: (o: { name: string }) =>
      `${o.name}, đồ của người khác đã xong`,
    othersDoneTooltip: (o: { name: string }) =>
      `${o.name} · của người khác, xong`,
    doneNotificationTitle: (o: { name: string }) => `${o.name} · xong`,
    doneNotificationBody: (o: { kind: MachineKind }) =>
      o.kind === "washer"
        ? "lấy đồ ra và chọn một máy sấy"
        : "đồ của bạn đã khô",
  },
  machineControl: {
    controlInUseLabel: (o: {
      name: string;
      control: "dial" | "start" | "door";
    }) =>
      `${o.control === "dial" ? "Núm xoay" : o.control === "start" ? "Nút bắt đầu" : "Cửa"} ${o.name}, người khác đang dùng`,
    othersRunningTooltip: (o: { kind: MachineKind; time: string }) =>
      `lượt ${o.kind === "washer" ? "giặt" : "sấy"} của người khác · xong lúc ${o.time}`,
    othersLoadedTooltip: "đồ giặt của người khác · chưa chạy",
    othersDoneTooltip: "đồ của người khác · đang chờ chủ",
    doneAt: (o: { time: string }) => `xong lúc ${o.time}`,
    dialLabel: (o: { name: string; minutes: number }) =>
      `Chu trình ${o.name}, ${o.minutes} phút`,
    dialTooltip: (o: { minutes: number; nextMinutes: number }) =>
      `xoay · ${o.minutes} phút → ${o.nextMinutes} phút`,
    startLabel: (o: {
      name: string;
      kind: MachineKind;
      minutes: number;
      canNotify: boolean;
    }) =>
      `Nút bắt đầu ${o.name}, ${o.kind === "washer" ? "giặt" : "sấy"} ${o.minutes} phút${o.canNotify ? ", báo cho bạn khi xong" : ""}`,
    startTooltip: (o: {
      kind: MachineKind;
      minutes: number;
      canNotify: boolean;
    }) =>
      `bắt đầu · ${o.kind === "washer" ? "giặt" : "sấy"} ${o.minutes} phút${o.canNotify ? " · sẽ báo bạn" : ""}`,
    remindLabel: (o: { name: string; kind: MachineKind }) =>
      `${o.name}, nhắc mình khi ${o.kind === "washer" ? "giặt" : "sấy"} xong`,
    remindTooltip: (o: { doneAt: string }) => `nhắc mình · ${o.doneAt}`,
    runningStartLabel: (o: {
      name: string;
      reminderOn: boolean;
      doneAt: string;
    }) =>
      `Nút bắt đầu ${o.name}, ${o.reminderOn ? "đã bật nhắc, " : ""}${o.doneAt}`,
    reminderOnTooltip: (o: { doneAt: string }) => `đã bật nhắc · ${o.doneAt}`,
    idleStartLabel: (o: { name: string }) => `Nút bắt đầu ${o.name}`,
    loadFirstTooltip: "bỏ đồ vào trước đã",
    needsWashingTooltip: "giặt trước đã",
    alreadyWashedTooltip: "đã giặt rồi · giờ sấy",
    alreadyDryTooltip: "đã khô rồi · mang về nhà",
    elsewhereLoadedTooltip: (o: { name: string }) =>
      `đồ của bạn đang chờ ở ${o.name}`,
    elsewhereRunningTooltip: (o: { kind: MachineKind }) =>
      o.kind === "washer"
        ? "quần áo của bạn vẫn đang giặt"
        : "quần áo của bạn vẫn đang sấy",
    elsewhereDoneTooltip: (o: { name: string }) =>
      `đồ của bạn xong rồi · ở ${o.name}`,
    runningDoorTooltip: (o: { kind: MachineKind; doneAt: string }) =>
      `đang ${o.kind === "washer" ? "giặt" : "sấy"} · ${o.doneAt}`,
    doneDoorTooltip: "mở cửa · lấy đồ ra",
    loadedDoorTooltip: "mở cửa · lấy đồ ra lại",
    loadableDoorTooltip: "bỏ đồ vào",
    doorLabel: (o: { name: string }) => `Cửa ${o.name}`,
    doorLabelWithHint: (o: { name: string; hint: string }) =>
      `Cửa ${o.name}, ${o.hint}`,
  },
  entranceMat: {
    readyLabel: (o: { laundry: "wet" | "folded" }) =>
      `Thảm chào mừng, mang đồ ${o.laundry === "folded" ? "đã khô" : "đã giặt"} về nhà`,
    readyTooltip: "về nhà · mang đồ sạch theo",
    awayLabel: "Thảm chùi chân, về nhà và để đồ lại trong máy",
    awayTooltip: "về nhà · đồ vẫn ở trong máy",
    wetLabel: "Thảm chùi chân, về nhà với đồ còn ướt",
    wetTooltip: "về nhà · quần áo vẫn còn ướt",
    dirtyLabel: "Thảm chùi chân, cho quần áo vào máy giặt trước khi về nhà",
    dirtyTooltip: "giặt trước đã · cho quần áo vào máy giặt",
  },
  laundryBasket: {
    labels: {
      empty: "Giỏ đồ giặt, trống",
      dirty: "Giỏ đồ giặt, quần áo cần giặt",
      wet: "Giỏ đồ giặt, quần áo ướt cần sấy",
      folded: "Giỏ đồ giặt, quần áo sạch và khô",
    },
    tooltips: {
      empty: "giỏ · trống",
      dirty: "đồ bẩn · cho vào máy giặt",
      wet: "đồ ướt · cho vào máy sấy",
      folded: "sạch và khô · sẵn sàng về nhà",
    },
  },
  coffee: {
    machineLabel: "Máy pha cà phê",
    brewingMachineLabel: "Máy pha cà phê, đang pha",
    brewingTooltip: "đang pha…",
    idleSwitchLabel: "Công tắc máy pha cà phê, pha một tách",
    idleSwitchTooltip: "pha một tách",
    brewingSwitchLabel: "Công tắc máy pha cà phê, đang pha",
    readyMachineLabel: "Máy pha cà phê, bình còn cà phê",
    readyMachineTooltip: "cà phê xong rồi",
    topUpSwitchLabel: "Công tắc máy pha cà phê, pha thêm cho đầy bình",
    topUpSwitchTooltip: "pha thêm cho đầy",
    fullSwitchLabel: "Công tắc máy pha cà phê, bình đã đầy",
    fullSwitchTooltip: "bình đầy · rót một tách trước đã",
    emptyFlaskLabel: "Bình cà phê, trống",
    emptyFlaskTooltip: "bình đã hết",
    brewingFlaskLabel: "Bình cà phê, đang pha",
    othersBrewingMachineLabel: "Máy pha cà phê, người khác đang pha",
    othersBrewingSwitchLabel: "Công tắc máy pha cà phê, người khác đang pha",
    othersBrewingFlaskLabel: "Bình cà phê, người khác đang pha",
    othersBrewingTooltip: (o: { time: string }) =>
      `người khác đang pha · xong lúc ${o.time}`,
    pourLabel: "Bình cà phê, rót một tách",
    pourTooltip: "rót một tách",
    cupFullFlaskLabel: "Bình cà phê, uống hết tách trước đã",
    cupFullFlaskTooltip: "uống hết tách trước đã",
    fullCupLabel: "Tách cà phê, uống",
    fullCupTooltip: "uống",
    emptyCupLabel: "Tách cà phê, trống",
    emptyCupTooltip: "tách trống",
  },
  plant: {
    label: "Chậu cây, chạm vào cỏ",
    tooltip: "chạm vào cỏ",
    blessings: [
      "công đức",
      "may mắn",
      "phúc lộc",
      "bình yên",
      "niềm vui",
      "sức khỏe",
      "ngủ ngon",
      "đồ sạch thơm",
      "cà phê nóng",
      "tập trung",
      "nắng ấm",
      "tin vui",
    ],
    blessing: (o: { count: number; word: string }) => `${o.word} +${o.count}`,
  },
  toyBox: {
    closedLabel: "Hộp đồ chơi ghi 1955, mở hộp đồ chơi “Đây là tương lai”",
    closedTooltip: "mở hộp đồ chơi “Đây là tương lai”",
    setLabel: "Xe bay đồ chơi, chơi",
    setTooltip: "chơi",
  },
  instantCamera: {
    objectLabel: "Máy ảnh chụp lấy liền, chụp ảnh",
    objectTooltip: "chụp ảnh",
    toolbar: "chụp ảnh",
    viewfinderLabel:
      "Khung ngắm. Kéo để căn khung ảnh, kéo một góc để đổi kích thước, nhấn Enter để chụp.",
    hint: "kéo để căn khung · kéo một góc để đổi kích thước",
    snapFailed: "ảnh chưa ra được · thử lại nhé",
    putDown: "đặt xuống",
    shutter: "Chụp ảnh",
    portrait: "dọc",
    landscape: "ngang",
    turnToLandscape: "Xoay máy ảnh sang ngang",
    turnToPortrait: "Xoay máy ảnh sang dọc",
    cardLabel: "Ảnh của bạn",
    photoAlt: "Ảnh chụp lấy liền của bạn",
    notePlaceholder: "viết một ghi chú nhỏ…",
    noteLabel: "Ghi chú trên ảnh",
    retake: "chụp lại",
    copy: "sao chép",
    done: "xong",
    copied: "đã sao chép ảnh",
    copyFailed: "không sao chép được ảnh ở đây",
    shareOn: (o: { platform: string }) => `Chia sẻ lên ${o.platform}`,
    share: "chia sẻ",
    shareLabel: "Chia sẻ ảnh",
    more: "thêm",
    moreLabel: "Các cách chia sẻ khác",
    download: "tải về",
    downloadLabel: "Tải ảnh về",
    downloaded: "đã tải ảnh về",
    shareText: "chụp tại laundro.cafe",
    handoff: {
      copiedTitle: "Đã sao chép ảnh",
      savedTitle: "Đã lưu ảnh",
      opening: (o: { platform: string; seconds: number }) =>
        `Mở ${o.platform} sau ${o.seconds}…`,
      pasteInPost: { before: "Dán ảnh vào bài đăng bằng ", after: "." },
      pasteInChat: {
        before: "Chọn một cuộc trò chuyện, rồi dán ảnh bằng ",
        after: ".",
      },
      pasteInNewPost: {
        before: "Bắt đầu một bài đăng, rồi dán ảnh bằng ",
        after: ".",
      },
      pickFromDownloads: (o: { file: string }) =>
        `Nhấp Tạo, rồi chọn ${o.file} trong mục tải xuống.`,
      blocked: "Trình duyệt đã chặn tab mới.",
      openNow: (o: { platform: string }) => `Mở ${o.platform} ngay`,
      open: (o: { platform: string }) => `Mở ${o.platform}`,
      cancel: "Hủy",
      pasteReminder: (o: { platform: string; keys: string }) =>
        `đã sao chép ảnh · dán vào ${o.platform} bằng ${o.keys}`,
      savedReminder: (o: { platform: string }) =>
        `đã lưu ảnh · thêm vào ${o.platform} bằng nút tạo`,
    },
    mastodon: {
      ask: "mastodon cần biết máy chủ của bạn",
      server: "máy chủ của bạn",
      post: "đăng",
    },
  },
  board: {
    label: "Bảng tin, có gì mới ở tiệm giặt",
    tooltip: "có gì mới",
    eyebrow: "bảng tin",
    heading: "có gì mới",
    subtitle: "Những thay đổi nhỏ ở tiệm giặt, mới nhất ở trên.",
    updated: (o: { date: string }) => `cập nhật ${o.date}`,
    footer: "luôn mở cửa, 24/7",
    close: "đóng",
    closeHint: "esc để đóng",
    tags: {
      opening: "khai trương",
      tv: "tv",
      notebook: "sổ tay",
      languages: "ngôn ngữ",
      room: "tiệm",
      coffee: "cà phê",
      window: "cửa sổ",
      light: "ánh sáng",
      board: "bảng tin",
    },
    updates: {
      "chinese-new-year-station": {
        title: "radio Tết Nguyên đán Trung Quốc",
        body: "Bật TV trong chủ đề Tết Nguyên đán Trung Quốc để nghe nhạc lo-fi của hanamoni.",
      },
      "chinese-new-year": {
        title: "tết nguyên đán trung quốc",
        body: "Chọn chủ đề Tết Nguyên đán Trung Quốc và chạm vào cây quất để các bao lì xì đung đưa. Chạm vào chú dê giấy trên cửa sổ để nghe tiếng kêu.",
      },
      "christmas-theme": {
        title: "giáng sinh trong hai căn phòng",
        body: "Chọn Giáng sinh từ nút chủ đề hoặc bật Theo mùa để chủ đề thay đổi theo dịp lễ. Khi chọn chủ đề Giáng sinh, bật TV để xem lò sưởi Giáng sinh phát trực tiếp; chạm vào cây thông, hộp quà và tất để nhận bất ngờ nho nhỏ.",
      },
      "visitor-bookshelf": {
        title: "tủ sách khách giới thiệu",
        body: "Chiếc tủ dưới máy pha cà phê giờ đã thành tủ sách. Giới thiệu một cuốn bạn yêu kèm lời nhắn, và thả tim cho những cuốn bạn cũng muốn đọc.",
      },
      "notebook-translation": {
        title: "đọc lời nhắn bằng ngôn ngữ của bạn",
        body: "Chạm “dịch” trên một lời nhắn để đọc bằng ngôn ngữ của bạn, hoặc bật tự động dịch trong cài đặt để dịch mọi lời nhắn bạn mở.",
      },
      "dreamcore-station": {
        title: "kênh dreamcore trên tv",
        body: "Xoay nút dò kênh qua vũ trụ sâu thẳm để nghe đài dreamcore với nhạc ambient êm dịu, vang vọng.",
      },
      "halloween-theme": {
        title: "halloween trong hai căn phòng",
        body: "Chọn Halloween từ nút chủ đề hoặc bật Theo mùa để chủ đề thay đổi theo dịp lễ. Khi chọn chủ đề Halloween, bật TV để nghe đài nhạc Halloween phát trực tiếp; chạm vào đồ trang trí để nhận bất ngờ nho nhỏ.",
      },
      "light-appearance": {
        title: "căn phòng màu vải lanh",
        body: "Chọn Vải lanh bằng nút chủ đề để có tường ấm hơn và các nút màu giấy. Bật Theo mùa để đổi vào các dịp đặc biệt, hoặc giữ chủ đề của bạn.",
      },
      "tip-coin-machine": {
        title: "để lại tiền tip ở máy xu",
        body: "Nếu muốn ủng hộ laundro.cafe, bạn có thể để lại một khoản tip nhỏ ở máy xu cạnh quầy. Đồng xu của bạn rơi vào hũ và máy in cho bạn một token. Thả nó vào máy giặt hoặc máy sấy để mở tiệc giặt hoặc tiệc sấy cho mọi người trong phòng cùng xem. Cảm ơn bạn đã ủng hộ.",
      },
      "instant-camera": {
        title: "chụp ảnh căn phòng",
        body: "Cầm chiếc máy ảnh chụp lấy liền trên ghế đẩu hoặc trên giường, căn khung bất kỳ góc nào trong phòng rồi bấm chụp. Viết một ghi chú ngắn lên tấm ảnh in, rồi chia sẻ hoặc sao chép để gửi cho bạn bè.",
      },
      "notebook-doodles": {
        title: "vẽ vào sổ",
        body: "Chuyển bút của sổ từ viết sang vẽ và để lại một hình vẽ nhỏ cho người đến sau. Bất kỳ ai trong tiệm giặt đang mở sổ đều thấy hình vẽ tự hiện dần trên trang.",
      },
      "weather-anywhere": {
        title: "chọn thời tiết bên ngoài",
        body: "Trong cài đặt, chọn một thành phố để xem thời tiết ở đó qua cửa sổ và trên bảng, hoặc tự chọn bầu trời. Mặc định vẫn là thời tiết trực tiếp.",
      },
      "room-sound-mixer": {
        title: "tự phối âm thanh trong tiệm",
        body: "Mỗi âm thanh trong tiệm giờ có thanh trượt riêng trong phần cài đặt, để tiếng mưa to hơn và tiếng máy nhỏ hơn. Phát bản phối của tiệm để nghe tất cả cùng lúc, và in một phiếu giặt để giữ cài đặt của bạn hoặc mang sang máy khác.",
      },
      "weather-panel": {
        title: "thời tiết, trong và ngoài",
        body: "Một bảng phía trên cửa sổ cho biết thời tiết nơi bạn ở, kèm nhiệt độ cao nhất, thấp nhất hôm nay và chất lượng không khí. Cửa sổ cũng cho thấy điều đó, mưa, tuyết, sương mù hay giông bão, kèm âm thanh. Thành phố của bạn được đoán đại khái từ kết nối. Khi không khí trở nên kém, máy lọc không khí ở góc sẽ bật lên.",
      },
      "room-sound-dials": {
        title: "chọn âm thanh bạn nghe",
        body: "Phần cài đặt giờ có một núm vặn cho từng âm thanh trong tiệm, từ máy giặt đến chuông cửa. Tắt những âm bạn không muốn nghe. Với người khác, tiệm vẫn như cũ.",
      },
      "home-mid-wash": {
        title: "về nhà khi máy đang chạy",
        body: "Bước lên thảm chùi chân để về nhà trong lúc máy đang giặt. Đồ ướt về nhà trong giỏ, đồ khô nằm trên giường.",
      },
      "bedroom-curtains": {
        title: "rèm và đèn mới ở nhà",
        body: "Bấm vào rèm hoặc đèn trong phòng. Giờ cả hai căn phòng sáng lên và tối đi theo mặt trời, mặt trăng và đèn.",
      },
      "settings-lite": {
        title: "cài đặt và chế độ nhẹ",
        body: "Bánh răng trên thanh công cụ mở phần cài đặt. Chọn chế độ nhẹ trên máy chậm để tiết kiệm bộ nhớ và pin.",
      },
      "door-bell": {
        title: "chuông trên cửa",
        body: "Một chiếc chuông nhỏ reo khi bạn bước vào, và mỗi khi có người khác đến.",
      },
      "whats-new-board": {
        title: "bảng tin cho điều mới",
        body: "Tấm bảng này cho biết có gì mới. Ban ngày lặng như giấy, ban đêm sáng đèn.",
      },
      "twelve-stations": {
        title: "mười hai kênh trên tv",
        body: "Bảy đài lofi mới lấp đầy nút dò kênh, từ phòng tự học đến vũ trụ sâu thẳm.",
      },
      "page-drag": {
        title: "kéo để lật trang",
        body: "Kéo ở bất kỳ đâu dọc mép ngoài của trang để lật.",
      },
      "window-light": {
        title: "nắng qua khung cửa sổ",
        body: "Ánh nắng chạm tới máy giặt và sàn nhà, và ấm lên lúc bình minh và hoàng hôn.",
      },
      "shared-coffee": {
        title: "chung một ấm cà phê",
        body: "Tối đa bảy người có thể rót từ cùng một bình.",
      },
      "street-view": {
        title: "con phố bên ngoài",
        body: "Cửa sổ nhìn ra phố, dưới nắng hay ánh trăng.",
      },
      "tube-counter": {
        title: "ai đang ở đây",
        body: "Các ống đèn trên tường sau đếm mọi người trong tiệm, kể cả bạn.",
      },
      "coffee-counter": {
        title: "cà phê trên quầy",
        body: "Pha một ấm, rót một tách và nhâm nhi khi đồ đang quay.",
      },
      "shared-machines": {
        title: "người khác cũng đang giặt",
        body: "Xem người khác đang dùng máy nào. Đồ của họ vẫn ở nguyên chỗ khi bạn cho đồ vào.",
      },
      "eighteen-languages": {
        title: "mở cửa bằng 18 ngôn ngữ",
        body: "Cả tiệm giặt nói ngôn ngữ của bạn. Đổi từ quả địa cầu ở góc.",
      },
      "shared-notebook": {
        title: "sổ tay cho người lạ",
        body: "Để lại lời nhắn cho người đến sau. Sổ đầy sẽ lên kệ.",
      },
      "lofi-tv": {
        title: "lofi trên tv",
        body: "Bật tv để nghe radio lofi, có núm dò kênh và âm lượng.",
      },
      opening: {
        title: "laundro.cafe khai trương",
        body: "Một tiệm giặt yên tĩnh trong trình duyệt: giặt, sấy, tập trung 5 đến 60 phút.",
      },
    },
  },
  tubeDisplay: {
    label: (o: { count: number }) =>
      `Bộ đếm đèn ống, ${o.count === 1 ? "chỉ có bạn ở đây" : `${o.count} người ở đây`}`,
    tooltip: (o: { count: number }) =>
      o.count === 1 ? "chỉ có bạn ở đây" : `${o.count} người ở đây`,
    offLabel: "Bộ đếm đèn ống, tắt",
    offTooltip: "tắt",
  },
  airPurifier: {
    label: (o: { aqi: number }) => `Máy lọc không khí, đang chạy, AQI ${o.aqi}`,
    tooltip: "máy lọc không khí · đang lọc",
    offLabel: "Máy lọc không khí, tắt",
    offTooltip: "tắt",
  },
  weatherPanel: {
    conditions: {
      sunny: "nắng",
      clear: "trời quang",
      cloudy: "nhiều mây",
      fog: "sương mù",
      rain: "mưa",
      snow: "tuyết",
      thunder: "giông",
    },
    outside: "bên ngoài",
    high: "C",
    low: "T",
    label: (o: { temperature: string; condition: string; place: string }) =>
      `Bảng thời tiết, ${o.temperature} ${o.condition}, ${o.place}`,
    tooltip: (o: { temperature: string; condition: string; place: string }) =>
      `${o.temperature} · ${o.condition} · ${o.place}`,
    aqi: "AQI",
    aqiBands: {
      good: "tốt",
      moderate: "trung bình",
      sensitive: "kém với người nhạy cảm",
      unhealthy: "kém",
      veryUnhealthy: "rất kém",
      hazardous: "nguy hại",
    },
    airLabel: (o: { aqi: number; band: string }) =>
      `chất lượng không khí ${o.band}, AQI ${o.aqi}`,
    airTooltip: (o: { aqi: number; band: string }) => `không khí ${o.band}`,
    offLabel: "Bảng thời tiết, chưa có số đo",
    offTooltip: "chưa có số đo",
  },
  tv: {
    stations: {
      "chinese-new-year": "Tết Nguyên đán Trung Quốc",
      halloween: "halloween",
      christmas: "giáng sinh",
      "rainy-cafe": "quán cà phê ngày mưa",
      "piano-night": "đêm piano",
      "late-wash": "mẻ giặt khuya",
      "tape-hiss": "tiếng rè băng",
      "city-at-3am": "phố lúc 3 giờ sáng",
      "study-hall": "phòng tự học",
      "smoky-jazz": "jazz khói",
      fireplace: "lò sưởi",
      "neon-tokyo": "tokyo đèn neon",
      "string-quartet": "tứ tấu đàn dây",
      "porch-guitar": "guitar hiên nhà",
      "deep-space": "vũ trụ sâu thẳm",
      dreamcore: "dreamcore",
    } satisfies { [id in TvStationId]: string },
    station: (o: { channel: string; name: string }) =>
      `kênh ${o.channel} · ${o.name}`,
    offLabel: "TV, tắt",
    offTooltip: "tv · tắt",
    onLabel: (o: { station: string }) => `TV, đang bật, ${o.station}`,
    screenOnLabel: (o: { station: string }) =>
      `Màn hình TV, ${o.station}, xem trên YouTube`,
    screenOnTooltip: "xem trên YouTube ↗",
    screenOffLabel: "Màn hình TV, đang tắt, bật lên",
    turnOn: "bật",
    tunerLabel: (o: { station: string }) => `Kênh TV, ${o.station}`,
    tunerTooltip: (o: { nextName: string }) => `kênh tiếp theo · ${o.nextName}`,
    volumeLabel: (o: { percent: number }) => `Âm lượng TV, ${o.percent}%`,
    volumeTooltip: (o: { percent: number }) => `âm lượng · ${o.percent}%`,
    powerOnLabel: "Nguồn TV, đang bật, tắt đi",
    turnOff: "tắt",
    powerOffLabel: "Nguồn TV, đang tắt, bật lên",
    noSignal: "mất sóng",
  },
  shelf: {
    loadingLabel: "Kệ, đang tìm những cuốn sổ đã viết kín",
    loadingTooltip: "đang xem kệ…",
    offlineLabel: "Kệ, hiện đang ngoại tuyến",
    offlineTooltip: "kệ hiện đang ngoại tuyến",
    emptyLabel: "Kệ, chưa có cuốn sổ nào viết kín",
    emptyTooltip: "chưa có cuốn sổ nào viết kín",
    readyLabel: "Xem kệ sổ đã viết kín",
    bookCount: (o: { count: number }) => `${o.count} cuốn sổ đã viết kín`,
    bookLabel: (o: { number: number; span: string; entries: string }) =>
      `Mở sổ số ${o.number}, ${o.span}, ${o.entries}`,
    entryCount: (o: { count: number }) => `${o.count} lời nhắn`,
  },
  bookshelf: {
    loadingLabel: "Tủ sách, đang xem sách được giới thiệu",
    loadingTooltip: "đang xem tủ sách…",
    offlineLabel: "Tủ sách, đang ngoại tuyến",
    offlineTooltip: "tủ sách đang ngoại tuyến",
    emptyTooltip: "tủ sách chưa có cuốn nào",
    readyLabel: "Xem tủ sách gồm những cuốn khách giới thiệu",
    readyTooltip: "sách khách giới thiệu",
    rows: { loved: "được yêu thích nhất", fresh: "mới về" },
    holder: (o: { row: string; page: number; pageCount: number }) =>
      `${o.row} · ${o.page}/${o.pageCount}`,
    previousPage: (o: { row: string }) => `Trang trước của ${o.row}`,
    nextPage: (o: { row: string }) => `Trang sau của ${o.row}`,
    bookLabel: (o: { title: string; authors: string; loves: string }) =>
      `${o.title}, ${o.authors}, ${o.loves}`,
    loves: (o: { count: number }) => `${o.count} trái tim`,
    bookTooltip: (o: { title: string; authors: string }) =>
      `${o.title} · ${o.authors}`,
    recommend: "giới thiệu một cuốn sách",
    recommendFirst: "giới thiệu cuốn sách đầu tiên",
    close: "đóng",
    card: {
      dialogLabel: (o: { title: string }) => `${o.title}, thẻ sách`,
      previousBook: "Cuốn trước",
      nextBook: "Cuốn sau",
      position: (o: { row: string; index: number; count: number }) =>
        `${o.row} · ${o.index}/${o.count}`,
      love: "mình cũng thích",
      loved: "bạn đã thích cuốn này",
      findOn: (o: { catalogue: string }) => `tìm trên ${o.catalogue}`,
      catalogues: { openlibrary: "Open Library", googlebooks: "Google Books" },
      addedByHand: "được thêm thủ công",
      notesHeading: (o: { count: number }) =>
        `vì sao khách giới thiệu (${o.count})`,
      aVisitor: "một vị khách",
      loadingNotes: "đang đọc lời nhắn…",
      notesOffline: "lời nhắn đang ngoại tuyến",
      translate: "dịch",
      translating: "đang dịch…",
      showOriginal: "xem bản gốc",
      showTranslation: "xem bản dịch",
      translateFailed: "chưa dịch được · lát nữa thử lại nhé",
      report: "báo cáo",
      reported: "đã báo cáo",
      loveFailed: "chưa lưu được trái tim · lát nữa thử lại nhé",
    },
    reportDialog: {
      title: "Báo cáo lời nhắn này?",
      body: "Báo cáo giúp tủ sách luôn là một nơi tử tế.",
      reasonLabel: "lý do (không bắt buộc)",
      reasonPlaceholder: "lời nhắn này có vấn đề gì?",
      cancel: "hủy",
      confirm: "báo cáo",
    },
    form: {
      dialogLabel: "Giới thiệu một cuốn sách",
      title: "giới thiệu một cuốn sách",
      searchIntro: "tìm cuốn sách · tên sách, tác giả và bìa sẽ được điền sẵn",
      searchLabel: "Tìm cuốn sách",
      searchPlaceholder: "tên sách, tác giả hoặc ISBN",
      searching: "đang tìm…",
      noResults: "không có kết quả trong danh mục",
      searchOffline: "danh mục đang ngoại tuyến",
      onShelf: (o: { loves: string }) => `đã có trên kệ · ${o.loves}`,
      addByHand: "không tìm thấy? thêm thủ công",
      manualTitle: "thêm sách thủ công",
      titleLabel: "tên sách",
      subtitleLabel: "tên phụ (không bắt buộc)",
      authorsLabel: "tác giả",
      next: "tiếp",
      back: "quay lại",
      noteLabel: "vì sao nên đọc cuốn này?",
      notePlaceholder: "một hai dòng · cuốn sách cho bạn điều gì?",
      signOffLabel: "ký tên (không bắt buộc)",
      signOffPlaceholder: "Linh, Đà Nẵng",
      merge: (o: { loves: string }) =>
        `đã có trên kệ với ${o.loves} · lời nhắn của bạn sẽ ở cùng những lời khác và được tính là trái tim của bạn`,
      rules:
        "không chèn liên kết · từ ngữ thô tục sẽ bị che · khách khác có thể đọc bằng ngôn ngữ của họ",
      submit: "đặt lên kệ",
      submitMerge: "thêm lời nhắn của tôi",
      placing: "đang đặt…",
      placed: (o: { title: string }) => `${o.title} đã lên kệ sách mới về`,
      merged: (o: { title: string }) =>
        `lời nhắn của bạn đã được thêm vào ${o.title}`,
      failures: {
        empty_body: "viết một dòng về lý do bạn giới thiệu",
        body_too_long: "dài quá · tối đa 140 ký tự",
        sign_off_too_long: "phần ký tên dài quá",
        contains_link:
          "không chèn liên kết · liên kết của cuốn sách sẽ được thêm sẵn",
        rate_limited: "mỗi hai phút một lời giới thiệu · lát nữa thử lại nhé",
        invalid_book: "không thêm được cuốn này · thử tìm lại",
        missing_visitor: "có lỗi xảy ra · thử lại nhé",
        offline: "tủ sách đang ngoại tuyến · lát nữa thử lại nhé",
      },
    },
  },
  notebook: {
    objectLabel: "Mở cuốn sổ",
    objectTooltip: "lời nhắn từ người lạ",
    number: (o: { number: number }) => `Số ${o.number}`,
    dialogLabel: (o: { number: number }) => `Sổ số ${o.number}`,
    daySpan: (o: { from: string; to: string }) => `${o.from} – ${o.to}`,
    since: (o: { day: string }) => `từ ${o.day}`,
    insideCover: "bìa trong",
    insideCoverAndPage: (o: { page: number }) => `bìa trong · tr. ${o.page}`,
    page: (o: { page: number }) => `tr. ${o.page}`,
    pages: (o: { left: number; right: number }) => `tr. ${o.left}–${o.right}`,
    pageButtonLabel: (o: { page: number }) =>
      `Trang ${o.page}, chuyển sang trang khác`,
    previousPage: "Trang trước",
    nextPage: "Trang sau",
    scrubberLabel: "Trang",
    goToPage: "đến trang",
    pageInputLabel: (o: { pageCount: number }) =>
      `Số trang, từ 1 đến ${o.pageCount}`,
    report: "báo cáo",
    reported: "đã báo cáo",
    beKind: "Hãy tử tế với nhau nhé.",
    chineseFont: "phông chữ tiếng Trung",
    entryHidden: "Ghi chú đã bị ẩn",
    reportRule: (o: { count: number }) =>
      `Ghi chú bị ${o.count} người báo cáo sẽ bị xóa vĩnh viễn.`,
    reportDialog: {
      title: "Báo cáo lời nhắn này?",
      body: "Báo cáo giúp cuốn sổ luôn là một nơi tử tế.",
      reasonLabel: "lý do (không bắt buộc)",
      reasonPlaceholder: "lời nhắn này có vấn đề gì?",
      cancel: "hủy",
      confirm: "báo cáo",
    },
    opening: "đang mở sổ…",
    missing: (o: { number: number }) => `không có sổ số ${o.number}`,
    full: (o: { number: number }) => `sổ số ${o.number} đã kín · chỉ đọc`,
    someoneWritingInNotebook: "có người đang viết vào sổ · chờ đến lượt bạn",
    someoneWriting: "có người đang viết · chờ đến lượt bạn",
    comeBackToWrite: "hai phút nữa quay lại để viết thêm một lời nhắn nhé",
    startsNext: (o: { number: number }) =>
      `lời nhắn này mở đầu sổ số ${o.number}`,
    writePrompt: "viết một lời nhắn cho người đến sau",
    writePromptBeforeKeys: "viết một lời nhắn cho người đến sau · ",
    writePromptAfterKeys: " để lưu",
    textareaLabel: "Viết lời nhắn vào sổ",
    notifyWhenFree: "báo mình khi đến lượt",
    notifyPending: "sẽ báo bạn",
    saveNote: "lưu lời nhắn",
    saveDoodle: "lưu hình vẽ",
    penModeLabel: "Bút",
    penModes: { write: "viết", draw: "vẽ" },
    drawPrompt: "vẽ gì đó cho người đến sau",
    doodleMoved: (o: { page: number }) =>
      `trang này hết chỗ · đang vẽ ở tr. ${o.page}`,
    doodleBookFull: "sổ này không còn chỗ để vẽ · viết lời nhắn thay nhé",
    inkFull: "hết chỗ cho mực · lưu lại hoặc hoàn tác",
    someoneDrawingInNotebook: "có người đang vẽ vào sổ · chờ đến lượt bạn",
    translate: "dịch",
    translating: "đang dịch…",
    showOriginal: "xem bản gốc",
    readAll: "đọc hết",
    closeTranslation: "đóng",
    translateFailed: "chưa dịch được · lát nữa thử lại nhé",
    translateToggle: (o: { language: string }) =>
      `dịch lời nhắn sang ${o.language}`,
    showingTranslated: (o: { language: string }) =>
      `lời nhắn bằng ${o.language}`,
    showingOriginal: "lời nhắn như bản gốc",
    translatingNotes: (o: { language: string }) =>
      `đang dịch lời nhắn sang ${o.language}…`,
    padLabel: "Chỗ vẽ trong sổ",
    drawingNow: "đang vẽ…",
    someoneDrawingNow: "có người đang vẽ…",
    undo: "hoàn tác",
    clear: "xóa",
    savingNote: "đang lưu…",
    close: "đóng",
    freeNotificationTitle: "cuốn sổ đã rảnh",
    freeNotificationBody: "đến lượt bạn viết",
    leaveFailures: {
      offline: "sổ hiện đang ngoại tuyến · lời nhắn của bạn vẫn ở đây",
      rate_limited: "mỗi hai phút một lời nhắn · lát nữa thử lại nhé",
      contains_link: "không được để liên kết trong sổ",
      too_long: "dài quá so với cuốn sổ · rút gọn một chút",
      sign_off_too_long: "phần ký tên dài quá",
      empty_body: "viết gì đó trước đã",
      unknown: "có lỗi xảy ra · thử lại nhé",
    } satisfies { [reason in LeaveEntryFailureReason]: string },
  },
  firstVisit: {
    garments: {
      tee: "áo phông",
      jeans: "quần jean",
      sweater: "áo len",
      towel: "khăn tắm",
      socks: "tất",
      shirt: "áo sơ mi",
    } satisfies { [kind in GarmentKind]: string },
    garmentLabel: (o: { garment: string }) => `Bỏ ${o.garment} vào giỏ`,
    basketEmpty: "ném quần áo dưới sàn vào đây",
    basketPartial: (o: { count: number; total: number }) =>
      `${o.count}/${o.total} đã vào giỏ · bỏ thêm, hoặc ra cửa`,
    basketFull: "đủ cả rồi · ra cửa thôi",
    basketWet: "quần áo vẫn còn ướt · sấy ở tiệm giặt",
    lampOffTooltip: "tắt đèn",
    lampOnTooltip: "bật đèn",
    lampOffLabel: "Tắt đèn",
    lampOnLabel: "Bật đèn",
    curtainCloseTooltip: "kéo rèm lại",
    curtainOpenTooltip: "kéo rèm ra",
    curtainCloseLabel: "Kéo rèm lại",
    curtainOpenLabel: "Kéo rèm ra",
    bedTooltip: "đi ngủ",
    bedLabel: "Đi ngủ",
    goodNight: "Chúc ngủ ngon",
    notSleepy: "hết muốn ngủ rồi",
    doorReadyTooltip: "mang ra tiệm giặt",
    doorWaitingTooltip: "nhặt đồ trước đã",
    doorAwayTooltip: "quay lại tiệm giặt · đồ đang ở trong máy",
    doorAwayLabel: "Quay lại tiệm giặt, đồ vẫn còn trong máy",
    doorReadyLabel: "Mang giỏ ra tiệm giặt",
    doorWaitingLabel: "Cửa ra tiệm giặt, nhặt đồ trước đã",
    justListen: "chỉ nghe thôi →",
  },
  tip: {
    machineLabel: "Máy xu, để lại tiền tip",
    machineTooltip: "để lại tiền tip",
    machineScreenIdle: "TIP",
    machineScreenThanks: "CẢM ƠN",
    jarLoadingLabel: "Hũ tip",
    jarLoadingTooltip: "hũ tip",
    jarLabel: (o: { count: number }) => `Hũ tip, bên trong có ${o.count} token`,
    jarTooltip: (o: { count: number }) => `${o.count} token trong hũ`,
    dialogLabel: "Máy xu",
    close: "Đóng",
    screen: {
      pick: "bỏ xu vào",
      custom: "nhập số tiền",
      checkout: (o: { amount: string }) => `tip ${o.amount}`,
      waiting: "đang chờ thanh toán",
      notPaid: "thanh toán chưa xong",
      dropping: "đang nhả token",
      token: "cảm ơn bạn",
      restore: "nhập mã token",
      checking: "đang đọc mã",
      notFound: "không tìm thấy mã",
      misread: "kiểm tra lại mã",
      offline: "thử lại sau nhé",
    },
    note: "cảm ơn bạn!",
    pitch:
      "Mỗi lần tip in ra một token. Thả nó vào máy giặt hoặc máy sấy để mở tiệc giặt hoặc tiệc sấy cho mọi người ở đây cùng xem. Đồng xu càng lớn, dùng càng nhiều lần.",
    coinLabel: (o: { amount: string; uses: number }) =>
      `Tip ${o.amount}, token dùng được ${o.uses} lần`,
    coinUses: (o: { count: number }) => `${o.count} lần`,
    usesLeft: (o: { left: number; total: number }) =>
      `còn ${o.left}/${o.total} lần`,
    leftNotice: (o: { left: number }) =>
      o.left === 0
        ? "đó là lần dùng cuối của nó"
        : `token này còn dùng được ${o.left} lần`,
    other: "số tiền khác",
    otherLabel: "Số tiền khác",
    insert: "bỏ vào",
    secure: "thanh toán an toàn qua stripe",
    haveCode: "bạn có mã token?",
    change: "đổi",
    testMode: "chế độ thử · không có tiền nào được chuyển",
    orPayWith: "hoặc",
    pay: (o: { amount: string }) => `Trả ${o.amount}`,
    processing: "Đang xử lý",
    unavailable: "Máy xu đang nghỉ. Bạn thử lại sau một lát nhé.",
    waitingForBank: "Đang chờ ngân hàng của bạn",
    waitingNote: "Bạn có thể đóng cửa sổ này. Token sẽ rơi vào túi của bạn.",
    poweredBy: "Powered by stripe",
    receiptKind: "token tip",
    receiptNumber: (o: { number: string }) => `số ${o.number}`,
    receiptCode: "mã token",
    receiptNote: "cảm ơn bạn đã ủng hộ",
    keepCode: "Giữ lại mã để mang token này sang thiết bị khác.",
    copyLink: "sao chép",
    copied: "đã sao chép",
    save: "lưu",
    done: "Xong",
    restore: "khôi phục",
    back: "quay lại",
    pocketLabel: (o: { number: number }) => `token số ${o.number}`,
    pocketHeading: "token của bạn",
    dropInMachine: "thả vào một máy",
    dropInMachineHint:
      "Thả nó vào máy giặt hoặc máy sấy để mở tiệc giặt hoặc tiệc sấy cho mọi người ở đây cùng xem.",
    usedOn: (o: { date: string }) => `đã dùng trong máy · ${o.date}`,
    holdHint: "chạm vào máy giặt hoặc máy sấy",
    viewCoin: (o: { number: number }) => `Xem token số ${o.number}`,
    turnCoin: "Lật đồng xu",
    coinNumberCaption: "số",
    coinBackNote: "cảm ơn",
    coinRim: "cảm ơn",
    trayHeading: "hũ tip",
    traySummary: (o: { count: number; isShining: boolean }) =>
      `${o.count} token trong hũ${o.isShining ? " · token của bạn lấp lánh" : ""}`,
    trayHint: "chạm vào token của bạn để dùng",
    trayPitch:
      "Để lại tip ở máy xu để nhận một token. Thả nó vào máy giặt hoặc máy sấy để mở tiệc giặt cho mọi người ở đây cùng xem.",
    trayLeaveTip: "để lại tip",
    receiptDescription: (o: { code: string; link: string }) =>
      `Cảm ơn bạn đã gửi tiền tip cho laundro.cafe! Mã token của bạn: ${o.code}; nếu mất token, bạn có thể khôi phục trên bất kỳ thiết bị nào qua ${o.link}.`,
    copyCode: "Sao chép mã",
    codeCopied: "Đã sao chép mã",
    trayCoinLabel: (o: { number: number; date: string; isOwn: boolean }) =>
      `Đồng xu ${o.number}, ${o.date}${o.isOwn ? ", của bạn, nhìn kỹ hơn" : ""}`,
  },
} satisfies LaundromatCopy;
