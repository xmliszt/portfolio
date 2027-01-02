import type { VoiceOptions } from "./voice-options";

export function playSheepBleat(options: VoiceOptions) {
  const startS = options.context.currentTime;
  const voice = options.context.createOscillator();
  voice.type = "sawtooth";
  voice.frequency.setValueAtTime(300, startS);
  voice.frequency.linearRampToValueAtTime(420, startS + 0.08);
  voice.frequency.linearRampToValueAtTime(340, startS + 0.48);
  voice.frequency.linearRampToValueAtTime(225, startS + 0.72);

  const vibrato = options.context.createOscillator();
  vibrato.frequency.value = 8;
  const depth = options.context.createGain();
  depth.gain.value = 24;
  vibrato.connect(depth).connect(voice.frequency);

  const vowel = options.context.createBiquadFilter();
  vowel.type = "bandpass";
  vowel.frequency.setValueAtTime(650, startS);
  vowel.frequency.linearRampToValueAtTime(1150, startS + 0.09);
  vowel.Q.value = 2;
  const gain = options.context.createGain();
  gain.gain.setValueAtTime(0, startS);
  gain.gain.linearRampToValueAtTime(0.38 * options.volume, startS + 0.05);
  gain.gain.linearRampToValueAtTime(0.26 * options.volume, startS + 0.49);
  gain.gain.linearRampToValueAtTime(0, startS + 0.72);
  voice.connect(vowel).connect(gain).connect(options.destination);
  vibrato.start(startS);
  voice.start(startS);
  vibrato.stop(startS + 0.72);
  voice.stop(startS + 0.72);
  voice.onended = () => gain.disconnect();
}
