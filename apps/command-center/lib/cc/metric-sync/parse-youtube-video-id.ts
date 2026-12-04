/** Return the video id in a YouTube watch, Shorts or `youtu.be` link, or `undefined` when `url` is not one. */
export function parseYoutubeVideoId(url: string) {
  return /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
    .exec(url)
    ?.at(1);
}
