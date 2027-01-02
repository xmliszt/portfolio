import type { LoopName, SoundName } from "./sound-names";

export type SoundSample =
  | {
      kind: "generated";
      prompt: string;
      durationSeconds: number;
      promptInfluence: number;
      gain: number;
      lengthMs?: number;
    }
  | { kind: "recorded"; sourceUrl: string; gain: number }
  | { kind: "synthesized" };

export const SOUND_SAMPLE_BASE_PATH = "/sounds/laundromat";

export const SOUND_SAMPLES = {
  "skeleton-shy": {
    kind: "generated",
    prompt:
      "A tiny friendly Halloween skeleton bashfully rattling its bones, three delicate dry hollow bone clicks with a small rising wooden squeak, playful and gentle, close-up foley, no music, no speech, no background noise",
    durationSeconds: 1.2,
    promptInfluence: 0.6,
    gain: 0.6,
  },
  "pumpkin-tap": {
    kind: "generated",
    prompt:
      "One playful hollow pumpkin knock followed by a soft rubbery wobble and two smaller hollow wooden plops, warm and rounded, cute Halloween prop foley, no music, no speech, no background noise",
    durationSeconds: 1.1,
    promptInfluence: 0.6,
    gain: 0.65,
  },
  "ghost-boo": {
    kind: "generated",
    prompt:
      "A tiny friendly cartoon ghost saying one soft breathy woo, airy rising then falling pitch with a delicate cloth flutter, cute and gentle, no scary scream, no music, isolated sound effect",
    durationSeconds: 1.4,
    promptInfluence: 0.6,
    gain: 0.2,
  },

  "lantern-guzheng": {
    kind: "generated",
    prompt: "A short, soft chord progression played on a solo Chinese guzheng",
    durationSeconds: 2.5,
    promptInfluence: 0.6,
    gain: 0.35,
  },
  "sheep-bleat": {
    kind: "generated",
    prompt:
      "Dry close field recording, a single gentle real sheep bleating baa, nasal and quavering, immediately begins, one short distinct baa with a descending pitch and natural soft tail. Fully isolated in silence, no other sounds, no speech or music.",
    durationSeconds: 1.1,
    promptInfluence: 0.6,
    gain: 0.32,
  },
  "tree-lights": {
    kind: "generated",
    prompt:
      "A bright, joyful rising sparkle of glockenspiel and sleigh bells, like Christmas tree lights twinkling on one after another, ending on a shimmering magical chime, festive and happy, clean, no speech, no background noise",
    durationSeconds: 1.6,
    promptInfluence: 0.6,
    gain: 0.45,
  },
  "bedroom-tree-chime": {
    kind: "generated",
    prompt:
      "A short cheerful twinkle of three rising celesta notes with a light sprinkle of tiny jingle bells, a little Christmas tree lighting up, sweet and festive, gentle, no speech, no background noise",
    durationSeconds: 1.2,
    promptInfluence: 0.6,
    gain: 0.35,
  },
  "present-hop": {
    kind: "generated",
    prompt:
      "A playful bouncy gift box hop: a quick bright jingle of sleigh bells as it jumps, a soft boing-like cardboard thump on landing at 0.4 seconds, then a tiny second bounce with a last little bell jingle, cheerful cartoon Christmas foley, no speech, no background noise",
    durationSeconds: 1.0,
    promptInfluence: 0.6,
    gain: 0.6,
  },
  "stocking-jingle": {
    kind: "generated",
    prompt:
      "A merry shake of small sleigh bells on a swinging Christmas stocking, lively jingling that rings out bright and happy then settles, festive, close-up, no speech, no background noise",
    durationSeconds: 1.1,
    promptInfluence: 0.6,
    gain: 0.4,
  },
  "snowflake-flutter": {
    kind: "generated",
    prompt:
      "Magical twinkling wind chimes and a soft glittering shimmer, like paper snowflakes twirling and sparkling in the air, light, airy and festive, no speech, no background noise",
    durationSeconds: 1.0,
    promptInfluence: 0.6,
    gain: 0.5,
  },
  "poinsettia-rustle": {
    kind: "generated",
    prompt:
      "A quick leafy rustle followed by a bright cheerful two-note handbell ding, a happy Christmas plant greeting, festive and warm, close-up, no speech, no background noise",
    durationSeconds: 0.9,
    promptInfluence: 0.6,
    gain: 0.55,
  },
  "snowman-wobble": {
    kind: "generated",
    prompt:
      "A cute playful snowman wobbling: three bouncy cartoon boing wobbles getting smaller, sprinkled with tiny jingle bells and a happy glockenspiel bloop at the end, festive and funny, no speech, no background noise",
    durationSeconds: 1.0,
    promptInfluence: 0.6,
    gain: 0.55,
  },

  "door-latch-open": {
    kind: "generated",
    prompt:
      "Front-loading washing machine door latch releasing, a plastic click then the round glass door popping open, close-up, dry, no room echo",
    durationSeconds: 1,
    promptInfluence: 0.6,
    gain: 0.8,
  },
  "door-latch-close": {
    kind: "generated",
    prompt:
      "Front-loading washing machine round glass door pushed shut, firm plastic latch click, close-up, dry",
    durationSeconds: 1,
    promptInfluence: 0.6,
    gain: 0.8,
  },
  "start-button": {
    kind: "generated",
    prompt:
      "Pressing a chunky plastic start button on a laundromat washing machine, single mechanical click with a soft electronic beep",
    durationSeconds: 0.6,
    promptInfluence: 0.6,
    gain: 0.7,
  },
  "knob-click": {
    kind: "generated",
    prompt:
      "Single detent click of a plastic rotary dial on a washing machine turned one notch, very short, close-up",
    durationSeconds: 0.5,
    promptInfluence: 0.7,
    gain: 0.6,
  },
  "coffee-switch": {
    kind: "generated",
    prompt:
      "Flipping a small rocker power switch on a kitchen appliance, single plastic click, close-up",
    durationSeconds: 0.5,
    promptInfluence: 0.7,
    gain: 0.7,
  },
  "page-flip": {
    kind: "generated",
    prompt:
      "Turning one paper page of a small notebook, soft paper rustle, close-up, quiet room",
    durationSeconds: 0.8,
    promptInfluence: 0.6,
    gain: 0.8,
  },
  "notebook-open": {
    kind: "generated",
    prompt:
      "Opening a small hardcover notebook on a wooden table, cover flap and soft paper settle",
    durationSeconds: 1,
    promptInfluence: 0.6,
    gain: 0.8,
  },
  "collect-laundry": {
    kind: "generated",
    prompt:
      "Grabbing a soft armful of cotton clothes and dropping them into a woven laundry basket, fabric rustle and soft thud",
    durationSeconds: 1.2,
    promptInfluence: 0.5,
    gain: 0.8,
  },
  "done-ding": { kind: "synthesized" },
  "room-door-open": {
    kind: "generated",
    prompt:
      "Wooden bedroom door handle turned and the door swinging open with a gentle hinge creak, indoor apartment",
    durationSeconds: 2,
    promptInfluence: 0.5,
    gain: 0.8,
  },
  "door-locked": {
    kind: "generated",
    prompt:
      "Trying the handle of a locked wooden bedroom door, a short metallic rattle of the lever against the latch, door does not open, close-up, dry",
    durationSeconds: 0.8,
    promptInfluence: 0.7,
    gain: 0.8,
  },
  "tv-static": {
    kind: "generated",
    prompt:
      "Old CRT television changing channels, a short burst of white noise static and crackle, then silence",
    durationSeconds: 0.6,
    promptInfluence: 0.6,
    gain: 0.5,
  },
  "coffee-brew-done": {
    kind: "recorded",
    sourceUrl: "https://freesound.org/people/madracha/sounds/833816/",
    gain: 0.8,
  },
  "notebook-free": { kind: "synthesized" },
  "sliding-door": {
    kind: "generated",
    prompt:
      "Automatic glass sliding door of a small convenience store opening with a soft motor whoosh, and a gentle two-tone electronic entry chime",
    durationSeconds: 2.5,
    promptInfluence: 0.5,
    gain: 0.7,
    lengthMs: 1200,
  },
  "lamp-flicker": {
    kind: "recorded",
    sourceUrl: "https://freesound.org/people/mmaruska/sounds/232447/",
    gain: 0.6,
  },
  "lamp-off": { kind: "synthesized" },
  "coffee-beep": {
    kind: "generated",
    prompt:
      "Single short electronic beep of a kitchen coffee maker turning on, clean high tone, close-up",
    durationSeconds: 0.5,
    promptInfluence: 0.7,
    gain: 0.5,
  },
  "coffee-pour": {
    kind: "generated",
    prompt:
      "Pouring hot coffee from a glass coffee pot into a ceramic mug, short liquid pour with a rising pitch as the mug fills, close-up, quiet room",
    durationSeconds: 1.5,
    promptInfluence: 0.6,
    gain: 0.7,
  },
  "coffee-sip": {
    kind: "generated",
    prompt:
      "One person taking a slow sip of hot coffee from a ceramic mug, a soft slurp and a quiet swallow, then the mug set down gently on a wooden table, close-up, dry",
    durationSeconds: 1.5,
    promptInfluence: 0.6,
    gain: 0.7,
  },
  "touch-grass": {
    kind: "generated",
    prompt:
      "A hand brushing through the leaves of a small potted houseplant, soft leafy rustle, close-up, quiet room",
    durationSeconds: 1,
    promptInfluence: 0.6,
    gain: 0.7,
  },
  "shop-bell": {
    kind: "generated",
    prompt:
      "Small brass shop bell hanging on a wooden shop door, jingling a few bright ding-a-ling rings as the door swings open, then ringing out, close-up, no voices, no footsteps",
    durationSeconds: 2,
    promptInfluence: 0.6,
    gain: 0.7,
  },
  "thunder-rumble": {
    kind: "generated",
    prompt:
      "One roll of distant thunder heard from inside a shop through a closed window, low muffled rumble rising and fading, no rain",
    durationSeconds: 5,
    promptInfluence: 0.5,
    gain: 0.6,
  },
  "printer-feed": { kind: "synthesized" },
  "toy-box-open": { kind: "synthesized" },
  "toy-box-launch": { kind: "synthesized" },
  "toy-car-launch": { kind: "synthesized" },
  "toy-thruster": { kind: "synthesized" },
  "toy-hover-jets": { kind: "synthesized" },
  "camera-shutter": { kind: "synthesized" },
  "camera-eject": { kind: "synthesized" },
  "crayon-scratch": { kind: "synthesized" },
  "coin-insert": {
    kind: "generated",
    prompt:
      "Single coin dropped into a laundromat coin machine slot: a small metallic tick, a quick rattle down a metal chute, a soft mechanical clunk, then a muffled thud into a metal cash box, close-mic, dry",
    durationSeconds: 1.2,
    promptInfluence: 0.6,
    gain: 0.8,
  },
  "token-drop": {
    kind: "generated",
    prompt:
      "A single brass token drops from a machine into a metal return tray: a soft mechanical kachunk, a short slide, then two bouncing metallic clinks that ring out and settle, warm and dry, close-up",
    durationSeconds: 1.2,
    promptInfluence: 0.6,
    gain: 0.7,
  },
  "jar-coin": {
    kind: "generated",
    prompt:
      "A single coin dropped into a glass jar half full of coins: a soft glassy tink, then a small muffled clatter of coins settling, intimate close-mic, dry",
    durationSeconds: 0.7,
    promptInfluence: 0.7,
    gain: 0.6,
  },
  "tip-chime": {
    kind: "generated",
    prompt:
      "Cozy lo-fi thank-you chime: three soft kalimba notes rising gently, warm tape saturation, short airy reverb, calm and sweet, not arcade or casino",
    durationSeconds: 1.5,
    promptInfluence: 0.6,
    gain: 0.45,
  },
  "washer-running": {
    kind: "generated",
    prompt:
      "Front-loading washing machine running a wash cycle in a quiet laundromat, drum turning, water sloshing, low motor hum, steady",
    durationSeconds: 20,
    promptInfluence: 0.4,
    gain: 0.4,
  },
  "dryer-running": {
    kind: "generated",
    prompt:
      "Commercial tumble dryer running in a laundromat, steady low rumble and soft clothes tumbling, warm air fan, steady",
    durationSeconds: 20,
    promptInfluence: 0.4,
    gain: 0.4,
  },
  "coffee-brewing": {
    kind: "recorded",
    sourceUrl: "https://freesound.org/people/madracha/sounds/833816/",
    gain: 0.7,
  },
  "tv-no-signal": {
    kind: "generated",
    prompt:
      "Old CRT television with no signal, steady soft white noise static hiss",
    durationSeconds: 10,
    promptInfluence: 0.6,
    gain: 0.25,
  },
  "rain-outside": {
    kind: "generated",
    prompt:
      "Steady rain heard from inside a quiet shop by a window, individual raindrops tapping on the glass and splashing in puddles on the street, soft hiss of rain, no thunder, no wind, steady",
    durationSeconds: 20,
    promptInfluence: 0.5,
    gain: 0.35,
  },
  "printer-motor": { kind: "synthesized" },
} satisfies { [name in SoundName | LoopName]: SoundSample };
