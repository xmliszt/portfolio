import fs from "fs";
import { NextResponse } from "next/server";
import path from "path";

import { formatDisplayVersion } from "@/lib/format-display-version";
import { getLocalizedContentPath, resolveLocale } from "@/lib/i18n";

import { getChangelogHeaderImageUrls } from "./get-changelog-header-image-urls";

type ChangelogIndexEntry = {
  version: string;
  displayVersion: string;
  date: string;
  headerImageURL: string[] | null;
};

// GET /api/changelogs - Returns the changelog index
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedLocale = searchParams.get("locale");
  const effectiveLocale = resolveLocale(requestedLocale);
  try {
    const contentPath = getLocalizedContentPath("joodle", effectiveLocale);
    const changelogsDir = path.join(contentPath, "changelogs");

    // Check if directory exists
    if (!fs.existsSync(changelogsDir)) {
      return NextResponse.json({ changelogs: [] });
    }

    const files = fs
      .readdirSync(changelogsDir)
      .filter((f) => f.endsWith(".md"));

    const changelogs = files
      .flatMap((filename): ChangelogIndexEntry[] => {
        // Parse filename: 1.0.61_2025-12-30.md
        const baseName = filename.replace(".md", "");
        const [version, date] = baseName.split("_");

        if (!version || !date) {
          console.warn(`Invalid changelog filename format: ${filename}`);
          return [];
        }

        return [
          {
            version,
            displayVersion: formatDisplayVersion(version),
            date,
            headerImageURL: getChangelogHeaderImageUrls({
              version,
              requestUrl: request.url,
            }),
          },
        ];
      })
      // Sort by version (newest first)
      .sort((a, b) => compareVersions(b.version, a.version));

    return NextResponse.json(
      { changelogs },
      {
        headers: {
          "Content-Language": effectiveLocale,
          "Cache-Control": "s-maxage=86400, stale-while-revalidate=86400",
          Vary: "Accept-Encoding, locale",
        },
      }
    );
  } catch (error) {
    console.error("Error reading changelogs:", error);
    return NextResponse.json(
      { error: "Failed to load changelogs" },
      { status: 500 }
    );
  }
}

function compareVersions(v1: string, v2: string): number {
  const v1Parts = v1.split(".").map(Number);
  const v2Parts = v2.split(".").map(Number);

  for (let i = 0; i < Math.max(v1Parts.length, v2Parts.length); i++) {
    const p1 = v1Parts[i] || 0;
    const p2 = v2Parts[i] || 0;
    if (p1 < p2) return -1;
    if (p1 > p2) return 1;
  }
  return 0;
}
