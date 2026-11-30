const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Read the session ID from a token payload without verifying its signature. */
export function readAccessTokenSessionId(token: string) {
  const payload = token.split(".").at(1);
  if (payload === undefined) return undefined;
  try {
    const claims: unknown = JSON.parse(
      atob(payload.replaceAll("-", "+").replaceAll("_", "/"))
    );
    if (
      typeof claims !== "object" ||
      claims === null ||
      !("session_id" in claims) ||
      typeof claims.session_id !== "string" ||
      !UUID.test(claims.session_id)
    )
      return undefined;
    return claims.session_id.toLowerCase();
  } catch {
    return undefined;
  }
}
