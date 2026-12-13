/** What publishing a post on its platform returned: the platform’s post ID and URL, a pending delivery, or a failure. */
export type PublishResult =
  | { kind: "ok"; platformPostId: string; url: string | undefined }
  | { kind: "pending" }
  | { kind: "error"; message: string };
