import { createHash, timingSafeEqual } from "node:crypto";

const MIN_HOUSE_KEY_LENGTH = 32;

function digest(text: string) {
  return createHash("sha256").update(text).digest();
}

/** Return `true` if `key` equals `houseKey`; `false` when they differ or `houseKey` is unset or shorter than `MIN_HOUSE_KEY_LENGTH`. */
export function isHouseKey(options: {
  key: string;
  houseKey: string | undefined;
}) {
  const { key, houseKey } = options;
  if (houseKey === undefined || houseKey.length < MIN_HOUSE_KEY_LENGTH) {
    return false;
  }
  return timingSafeEqual(digest(key), digest(houseKey));
}
