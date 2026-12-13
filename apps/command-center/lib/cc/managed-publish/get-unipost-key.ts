import "server-only";

export function getUniPostKey() {
  return process.env.CC_UNIPOST_API_KEY?.trim() || undefined;
}
