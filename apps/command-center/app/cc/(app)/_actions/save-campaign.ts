"use server";

import { revalidatePath } from "next/cache";

import { requireCcOwner } from "@/lib/cc/auth/require-cc-owner";
import type { CampaignRow } from "@/lib/cc/data/cc-rows";
import type { CcRow } from "@/lib/cc/data/cc-rows";
import { setFocusCookie } from "@/lib/cc/data/set-focus-cookie";
import { getCcDatabase } from "@/lib/cc/db/get-cc-database";
import { requireCcRow } from "@/lib/cc/db/require-cc-row";
import { deriveCampaignCode } from "@/lib/cc/derive-campaign-code";
import { isCampaignColor } from "@/lib/cc/is-campaign-color";
import { normaliseCampaignCode } from "@/lib/cc/normalise-campaign-code";
import { pickCampaignColor } from "@/lib/cc/pick-campaign-color";

type CampaignFields = Pick<
  CampaignRow,
  "name" | "link" | "starts_at" | "notes" | "code" | "color"
>;

/** Create a campaign (when `campaignId` is unset) and focus it, or update `campaignId` with `fields`, and return the saved campaign; a new campaign with an empty `code` gets one from its name, and one with an empty `color` gets the least used colour. */
export async function saveCampaign(options: {
  campaignId?: string;
  fields: CampaignFields;
}) {
  await requireCcOwner();
  const name = options.fields.name.trim();
  if (name === "") throw new Error("A campaign needs a name");
  const isNew = options.campaignId === undefined;
  if (isNew && options.fields.starts_at === null) {
    throw new Error("A new campaign needs a start date");
  }
  const code =
    options.fields.code.trim() === "" && isNew
      ? deriveCampaignCode(name)
      : normaliseCampaignCode(options.fields.code);
  if (code === undefined) {
    throw new Error("The code needs 2–4 letters or digits");
  }
  const sql = getCcDatabase();
  async function pickColor() {
    const data = await sql<Pick<CcRow<"campaigns">, "color">[]>`
      select color
      from command_center.campaigns
    `;
    return pickCampaignColor(data.map((row) => row.color));
  }
  const color = isCampaignColor(options.fields.color)
    ? options.fields.color
    : isNew
      ? await pickColor()
      : undefined;
  if (color === undefined) throw new Error("Pick a colour");
  const fields = { ...options.fields, name, code, color };
  const data = requireCcRow(
    options.campaignId === undefined
      ? await sql<CampaignRow[]>`
      insert into command_center.campaigns
        (name, link, starts_at, notes, code, color)
      values
        (${name}, ${fields.link}, ${fields.starts_at}, ${fields.notes}, ${code}, ${color})
      returning *
    `
      : await sql<CampaignRow[]>`
      update command_center.campaigns
      set name = ${name}, link = ${fields.link}, starts_at = ${fields.starts_at},
          notes = ${fields.notes}, code = ${code}, color = ${color}
      where id = ${options.campaignId}
      returning *
    `
  );
  if (isNew) await setFocusCookie(data.id);
  revalidatePath("/cc", "layout");
  return data;
}
