export type TvState = { on: boolean; station: number; volumePercent: number };

export type TvEvent =
  | { type: "power" }
  | { type: "tune"; step: 1 | -1 }
  | { type: "volume"; step: 1 | -1 };

export const TUNER_DETENTS = 13;

export const TV_STATION_IDS = [
  "rainy-cafe",
  "piano-night",
  "late-wash",
  "tape-hiss",
  "city-at-3am",
  "study-hall",
  "smoky-jazz",
  "fireplace",
  "neon-tokyo",
  "string-quartet",
  "porch-guitar",
  "deep-space",
  "dreamcore",
  "halloween",
  "christmas",
  "chinese-new-year",
] as const;

export type TvStationId = (typeof TV_STATION_IDS)[number];

export type TvStation = {
  id: TvStationId;
  videoId: string;
  /** Length of a recorded video; `undefined` for a live stream. */
  lengthSeconds?: number;
  channel: string;
  placeholder: boolean;
};

export type TvSettings = {
  stations: TvStation[];
  volumeStepPercent: number;
};
