import assert from "node:assert/strict";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import * as archived from "@/app/cards/_archive/build/handlers.mjs";
import { GET } from "@/app/cards/[version]/[code]/route";

const [folder, ...names] = process.argv.slice(2);
for (const name of names) {
  const original = await import(pathToFileURL(join(folder, name + ".mjs")));
  const version = name.slice(1);
  for (const code of [
    "010011101",
    "921122211",
    "632000000",
    "240211111",
    "000000000",
    "943322232",
    "01001110",
    "010011191",
    "z10011101",
  ]) {
    const request = new Request(
      "https://paws.garden/cards/" + version + "/" + code
    );
    const context = { params: Promise.resolve({ version, code }) };
    const expected = await original.GET(request, context);
    const bytes = Buffer.from(await expected.arrayBuffer());
    for (const handler of [archived[name], GET]) {
      const actual = await handler(request, context);
      assert.equal(actual.status, expected.status, request.url);
      assert.deepEqual([...actual.headers], [...expected.headers], request.url);
      const jpeg = Buffer.from(await actual.arrayBuffer());
      assert.ok(jpeg.equals(bytes), request.url);
    }
  }
  process.stdout.write(name + " matches its release\n");
}
