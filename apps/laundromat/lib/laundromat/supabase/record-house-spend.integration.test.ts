import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { test } from "node:test";

const connectionString = process.env.LAUNDROMAT_TEST_DATABASE_URL;

test(
  "a house spend shows as a golden charge without a jar coin or a tip use",
  { skip: !connectionString, timeout: 12_000 },
  async () => {
    assert.ok(connectionString);
    assert.ok(
      ["localhost", "127.0.0.1", "[::1]"].includes(
        new URL(connectionString).hostname
      )
    );
    const { createAppDatabase } = await import(
      "@portfolio/shared/create-app-database"
    );
    const { listGoldenSpends } = await import("./list-golden-spends");
    const { listJarCoins } = await import("./list-jar-coins");
    const { recordHouseSpend } = await import("./record-house-spend");
    const { spendTip } = await import("./spend-tip");
    const client = createAppDatabase(connectionString);
    const sessionId = `cs_house_fixture_${randomUUID()}`;
    const tokenHash = randomBytes(32).toString("hex");
    const houseAttempt = randomUUID();
    const tipAttempt = randomUUID();
    const since = new Date(Date.now() - 60_000);

    try {
      await client`
        select laundro_cafe.fulfill_tip(${sessionId}, 200, ${tokenHash}, null, 2)
      `;
      const jarBefore = await listJarCoins({ client });

      await recordHouseSpend({
        client,
        attempt: houseAttempt,
        machineId: "washer",
      });
      await recordHouseSpend({
        client,
        attempt: houseAttempt,
        machineId: "dryer",
      });

      assert.deepEqual(
        await listJarCoins({ client }),
        jarBefore,
        "A house spend should not add a coin to the jar"
      );
      assert.deepEqual(
        (
          await listGoldenSpends({ client, attempts: [houseAttempt], since })
        ).map(({ attempt, machineId }) => ({ attempt, machineId })),
        [{ attempt: houseAttempt, machineId: "washer" }],
        "A house spend should be a golden charge, kept on its first machine"
      );
      const spent = await spendTip({
        client,
        tokenHash,
        attempt: tipAttempt,
        machineId: "washer",
      });
      assert.equal(spent.kind, "spent");
      assert.equal(
        "usesLeft" in spent ? spent.usesLeft : undefined,
        1,
        "A house spend should not use up a tip"
      );
    } finally {
      await client`
        delete from laundro_cafe.tip_spends
        where attempt in ${client([houseAttempt, tipAttempt])}
      `;
      await client`delete from laundro_cafe.tips where session_id = ${sessionId}`;
      await client.end();
    }
  }
);
