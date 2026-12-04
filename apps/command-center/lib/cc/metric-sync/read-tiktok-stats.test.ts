import assert from "node:assert/strict";
import { test } from "node:test";

import { readTiktokStats } from "./read-tiktok-stats";

const html = `<html><script id="__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">${JSON.stringify(
  {
    __DEFAULT_SCOPE__: {
      "webapp.video-detail": {
        itemInfo: {
          itemStruct: {
            id: "7704834703446117662",
            stats: { collectCount: "2229" },
            statsV2: {
              diggCount: "19500",
              shareCount: "2110",
              commentCount: "4759",
              playCount: "875400",
              collectCount: "2229",
              repostCount: "0",
            },
          },
        },
      },
    },
  }
)}</script></html>`;

test("reads the video's stats from the rehydration JSON", () => {
  assert.deepEqual(readTiktokStats({ html, videoId: "7704834703446117662" }), {
    views: 875_400,
    likes: 19_500,
    comments: 4759,
    shares: 2110,
    saves: 2229,
  });
});

test("returns undefined for another video or a page without the JSON", () => {
  assert.equal(readTiktokStats({ html, videoId: "1" }), undefined);
  assert.equal(
    readTiktokStats({ html: "<html>Access denied</html>", videoId: "1" }),
    undefined
  );
});
