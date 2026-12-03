import assert from "node:assert/strict";
import { test } from "node:test";

import { isHouseKey } from "./is-house-key";

const HOUSE_KEY = "k3Jx9vQ2mL8pR4tW7yZ1aB5cD6eF0gH2";

test("accepts the house key", () => {
  assert.equal(isHouseKey({ key: HOUSE_KEY, houseKey: HOUSE_KEY }), true);
});

test("refuses a different key", () => {
  assert.equal(
    isHouseKey({ key: `${HOUSE_KEY}x`, houseKey: HOUSE_KEY }),
    false
  );
  assert.equal(isHouseKey({ key: "", houseKey: HOUSE_KEY }), false);
});

test("refuses every key when the house key is unset or short", () => {
  assert.equal(isHouseKey({ key: "", houseKey: undefined }), false);
  assert.equal(isHouseKey({ key: "", houseKey: "" }), false);
  assert.equal(isHouseKey({ key: "short", houseKey: "short" }), false);
});
