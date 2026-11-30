type CcOriginRequest = {
  headers: Headers;
  nextUrl: { origin: string; protocol: string };
};

export function getCcRequestOrigin(request: CcOriginRequest) {
  const host = request.headers.get("host");
  if (
    host === null ||
    !/^(?:[a-z0-9.-]+|\[[a-f0-9:]+\])(?::\d+)?$/i.test(host)
  ) {
    return request.nextUrl.origin;
  }

  const origin = `${request.nextUrl.protocol}//${host}`;
  return URL.canParse(origin) ? new URL(origin).origin : request.nextUrl.origin;
}
