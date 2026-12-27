import { format, parse } from "date-fns";
import { partition } from "lodash";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChangelogHeaderCarousel } from "@/app/apps/[app_id]/changelogs/[version]/changelog-header-carousel";
import { JoodleMedia } from "@/app/apps/[app_id]/changelogs/[version]/joodle-media";
import { getChangelogHeaderImages } from "@/app/apps/changelog-header-images";
import { getAppById } from "@/app/apps/data";
import { openGraph } from "@/app/metadata";
import { MDXContent } from "@/components/mdx-content";
import { DEFAULT_LOCALE, type Locale, resolveLocale } from "@/lib/i18n";
import { slugify } from "@/lib/utils";

import { changelogs } from "#site/content";

function formatDate(dateString: string): string {
  try {
    // Try parsing date in format YYYY-M-D or YYYY-MM-DD
    const parsed = parse(dateString, "yyyy-M-d", new Date());
    return format(parsed, "MMMM d, yyyy");
  } catch {
    return dateString;
  }
}

type Props = {
  searchParams: Promise<{ locale?: string | string[] }>;
  params: Promise<{
    app_id: string;
    version: string;
  }>;
};

function getChangelogByAppIdAndVersion(appId: string, version: string) {
  return changelogs.find(
    (changelog) =>
      changelog.appId === appId &&
      changelog.version === version &&
      changelog.locale === DEFAULT_LOCALE
  );
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const app = getAppById(params.app_id);
  const changelog = getChangelogByAppIdAndVersion(
    params.app_id,
    params.version
  );

  if (!app || !changelog) return {};

  const title = `Version ${changelog.displayVersion} | ${app.name} Changelog`;
  const description = `What's new in ${app.name} version ${changelog.displayVersion}. Released on ${formatDate(changelog.date)}. View the latest features, improvements, and bug fixes.`;
  const url = `https://liyuxuan.dev/apps/${params.app_id}/changelogs/${params.version}`;

  // Use header image for OG if available, otherwise fall back to app's OG images
  const ogImages = app.ogImages;
  const twitterImages = app.ogImagesTwitter;

  return {
    title,
    description,
    category: "Apps",
    applicationName: app.name,
    keywords: [
      ...(app.keywords ?? []),
      "changelog",
      "release notes",
      "version history",
      "updates",
      "what's new",
      `version ${changelog.displayVersion}`,
    ],
    icons: [app.icon.light, app.icon.dark],
    alternates: {
      canonical: url,
    },
    openGraph: {
      ...openGraph,
      title,
      description,
      images: ogImages,
      url,
      type: "article",
      publishedTime: changelog.date,
    },
    twitter: {
      card: "summary_large_image",
      creator: "@xmliszt",
      creatorId: "1704579643",
      title,
      description,
      images: twitterImages,
      siteId: `1704579643-apps-${params.app_id}-changelog-${params.version}`,
      site: url,
    },
  };
}

export async function generateStaticParams() {
  return changelogs
    .filter((changelog) => changelog.locale === DEFAULT_LOCALE)
    .map((changelog) => ({
      app_id: changelog.appId,
      version: changelog.version,
    }));
}

const labels = {
  en: ["What’s New", "Version"],
  fr: ["Nouveautés", "Version"],
  ja: ["新機能", "バージョン"],
  ko: ["새로운 기능", "버전"],
  tr: ["Yenilikler", "Sürüm"],
  "zh-Hans": ["更新内容", "版本"],
  "zh-Hant": ["更新內容", "版本"],
} satisfies { [_key in Locale]: [string, string] };

export default async function ChangelogDetailPage(props: Props) {
  const params = await props.params;
  const app = getAppById(params.app_id);
  const changelog = getChangelogByAppIdAndVersion(
    params.app_id,
    params.version
  );

  if (!app || !changelog) notFound();

  const headerImages = getChangelogHeaderImages({
    appId: params.app_id,
    version: changelog.version,
  });

  if (params.app_id === "joodle") {
    const requested = (await props.searchParams).locale;
    const locale = resolveLocale(
      Array.isArray(requested) ? requested.at(0) : requested
    );
    const release =
      changelogs.find(
        (entry) =>
          entry.appId === app.id &&
          entry.version === params.version &&
          entry.locale === locale
      ) ?? changelog;
    const language = resolveLocale(release.locale);
    const [whatsNew, version] = labels[language];
    const date = parse(release.date, "yyyy-M-d", new Date());
    const title = release.title ?? `Joodle ${release.displayVersion}`;
    const [sectionImages, topImages] = partition(
      headerImages,
      ({ devices }) => devices && release.mediaIds.includes(devices.id)
    );

    function JoodleSectionMedia(props: { id: string; alt?: string }) {
      const image = sectionImages.find(
        ({ devices }) => devices?.id === props.id
      );
      if (!image) return null;
      return (
        <div className="not-prose my-5">
          <JoodleMedia
            images={[{ ...image, alt: props.alt ?? image.alt }]}
            title={title}
            inline
          />
        </div>
      );
    }

    return (
      <article
        lang={language}
        className="bg-background text-foreground -mt-10 -ml-5 flex w-[calc(100%+2.5rem)] flex-col gap-y-5 rounded-[32px] px-3 py-4 [font-family:ui-rounded,system-ui,sans-serif] antialiased [--joodle:#418ad3] md:-mt-4 md:-ml-6 md:w-[calc(100%+3rem)] md:p-6 dark:[--joodle:#81bdff]"
      >
        <Link
          href="/apps/joodle/changelogs"
          className="focus-visible:outline-foreground flex min-h-11 w-fit items-center gap-x-2 rounded-md text-sm font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <ArrowLeft size={17} aria-hidden />
          {whatsNew}
        </Link>
        <header className="flex flex-col gap-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium tabular-nums">
            <span className="rounded-full bg-[var(--joodle)]/20 px-3 py-1 text-xs font-bold uppercase">
              {version} {release.displayVersion}
            </span>
            <time
              className="text-foreground/70"
              dateTime={format(date, "yyyy-MM-dd")}
            >
              {date.toLocaleDateString(language, { dateStyle: "long" })}
            </time>
          </div>
          <h1
            id={slugify(title)}
            className="m-0 scroll-mt-20 text-[clamp(1.75rem,4vw,2.125rem)] leading-[1.16] font-bold tracking-tight text-balance"
          >
            {title}
          </h1>
        </header>
        {topImages.length > 0 && (
          <JoodleMedia images={topImages} title={title} />
        )}
        <div className="prose prose-stone dark:prose-invert text-foreground prose-p:my-3 max-w-none text-[17px] leading-[1.55] [&>*:first-child]:mt-0">
          <MDXContent code={release.body} components={{ JoodleSectionMedia }} />
        </div>
      </article>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="pb-4">
        <Link href={`/apps/${params.app_id}/changelogs`} className="group">
          <div className="flex items-center gap-2 text-sm">
            <ArrowLeft
              size={18}
              className="group-hover:animate-wobble-horizontal"
            />
            Back to Changelogs
          </div>
        </Link>
      </div>

      <div className="space-y-2">
        <h1 className="text-muted-foreground text-sm font-medium tracking-tight">
          {formatDate(changelog.date)} ⋅ VERSION {changelog.displayVersion}
        </h1>
      </div>

      {headerImages && headerImages.length > 0 && (
        <ChangelogHeaderCarousel
          images={headerImages}
          alt={`Version ${changelog.displayVersion} header`}
        />
      )}

      <article className="prose prose-stone dark:prose-invert max-w-none">
        <MDXContent code={changelog.body} />
      </article>
    </div>
  );
}
