export function getRedactionBox(options: {
  row: number;
  rowCount: number;
  pitch: number;
  settings: { marginTop: number; marginX: number; width: number };
}) {
  return {
    left: options.settings.marginX,
    top: options.settings.marginTop + options.row * options.pitch + 2,
    width: options.settings.width - options.settings.marginX * 2,
    height: options.rowCount * options.pitch - 4,
  };
}
