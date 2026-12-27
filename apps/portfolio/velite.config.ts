import { format } from "date-fns";
import rehypePrettyCode from "rehype-pretty-code";
import { visit } from "unist-util-visit";
import { defineCollection, defineConfig, s } from "velite";

import { formatDisplayVersion } from "./lib/format-display-version";
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "./lib/i18n";

const slugify = (input: string) =>
  input
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

const APP_CONTENT_LOCALES = SUPPORTED_LOCALES;
const DEFAULT_APP_CONTENT_LOCALE = DEFAULT_LOCALE;

const count = s
  .object({ total: s.number(), posts: s.number() })
  .default({ total: 0, posts: 0 });

const meta = s
  .object({
    title: s.string().optional(),
    description: s.string().optional(),
    keywords: s.array(s.string()).optional(),
  })
  .default({});

const options = defineCollection({
  name: "Options",
  pattern: "options/index.yml",
  single: true,
  schema: s.object({
    name: s.string().max(20),
    title: s.string().max(99),
    description: s.string().max(999).optional(),
    keywords: s.array(s.string()),
    author: s.object({
      name: s.string(),
      email: s.string().email(),
      url: s.string().url(),
    }),
  }),
});

const tags = defineCollection({
  name: "Tag",
  pattern: "tags/index.yml",
  schema: s
    .object({
      name: s.string().max(20),
      slug: s.slug("tag"),
      cover: s.image().optional(),
      description: s.string().max(999).optional(),
      count,
    })
    .transform((data) => ({ ...data, permalink: `/${data.slug}` })),
});

const pages = defineCollection({
  name: "Page",
  pattern: "pages/**/*.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      subtitle: s.string().max(999).optional(),
      slug: s.slug("page"),
      body: s.mdx(),
      toc: s.toc({
        prefix: "anchor:",
      }),
      showToc: s.boolean().default(true),
      ogDescription: s.string().max(999).optional(),
    })
    .transform((data, { meta }) => ({
      ...data,
      permalink: `/${data.slug}`,
      path: meta.path,
    })),
});

const posts = defineCollection({
  name: "Post",
  pattern: "posts/**/*.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      slug: s.slug("post"),
      date: s.isodate(),
      updated: s.isodate().optional(),
      cover: s.image().optional(),
      video: s.file().optional(),
      description: s.string().max(999).optional(),
      draft: s.boolean().default(false),
      featured: s.boolean().default(false),
      tags: s.array(s.string()).default([]),
      meta: meta,
      toc: s.toc({
        prefix: "anchor:",
      }),
      metadata: s.metadata(),
      excerpt: s.excerpt({
        length: 200,
      }),
      content: s.mdx(),
    })
    .transform((data) => ({ ...data, permalink: `/posts/${data.slug}` })),
});

const focus = defineCollection({
  name: "Focus",
  pattern: "focus/**/*.mdx",
  schema: s
    .object({
      title: s.string().max(99).optional(),
      slug: s.slug("focus").optional(),
      month: s.number().min(1).max(12),
      year: s.number().min(1970).max(2100),
      updated: s.isodate().optional(),
      cover: s.string(),
      description: s.string().max(999).optional(),
      draft: s.boolean().default(false),
      featured: s.boolean().default(false),
      meta: meta,
      toc: s.toc({
        prefix: "anchor:",
      }),
      metadata: s.metadata(),
      content: s.mdx(),
    })
    .transform((data) => ({
      ...data,
      title: `${format(new Date(data.year, data.month - 1), "LLLL yyyy")} Focus`,
      slug: `${data.year}-${data.month}`,
      permalink: `/focus/${data.year}-${data.month}`,
    })),
});

const hobbies = defineCollection({
  name: "Hobbies",
  pattern: "hobbies/**/*.mdx",
  schema: s
    .object({
      title: s.string().max(99),
      subtitle: s.string().max(999).optional(),
      slug: s.slug("hobbies"),
      synopsis: s.string().max(999),
      coverImageUrl: s.string(),
      coverImageAlt: s.string().max(99),
      body: s.mdx(),
      toc: s.toc({
        prefix: "anchor:",
      }),
      showToc: s.boolean().default(true),
    })
    .transform((data) => ({
      ...data,
      permalink: `/hobbies/${data.slug}`,
    })),
});

const apps = defineCollection({
  name: "Apps",
  pattern: "apps/**/*.mdx",
  schema: s
    .object({
      title: s.string().max(99).default("Privacy Policy"),
      subtitle: s.string().max(999).optional(),
      appId: s.string().max(99),
      slug: s.slug(),
      body: s.mdx(),
      toc: s.toc({
        prefix: "anchor:",
      }),
    })
    .transform((data) => {
      return {
        ...data,
        permalink: `/apps/${data.appId}/${data.slug}`,
      };
    }),
});

const abouts = defineCollection({
  name: "Abouts",
  pattern: "apps/**/about.md",
  schema: s
    .object({
      title: s.string().max(99),
      description: s.string().max(999).optional(),
      coverAlt: s.string().max(199).optional(),
      body: s.mdx(),
    })
    .transform((data, { meta }) => {
      const path = (meta.path as string).replace(/\\/g, "/");

      const segments = path.split("/").filter(Boolean);
      const appsIndex = segments.lastIndexOf("apps");

      const appId = segments.at(appsIndex + 1) ?? "";
      const localeSegment = segments.at(appsIndex + 2) ?? "";
      const locale = (APP_CONTENT_LOCALES as readonly string[]).includes(
        localeSegment
      )
        ? localeSegment
        : DEFAULT_APP_CONTENT_LOCALE;

      return {
        ...data,
        appId,
        locale,
        permalink:
          locale === DEFAULT_APP_CONTENT_LOCALE
            ? `/apps/${appId}/about`
            : `/apps/${appId}/about/${locale}`,
      };
    }),
});

const changelogs = defineCollection({
  name: "Changelogs",
  pattern: "apps/**/changelogs/*.md",
  schema: s
    .object({ body: s.raw() })
    .transform(({ body }, { meta }) => {
      if (!String(meta.path).replaceAll("\\", "/").includes("apps/joodle/")) {
        return { body };
      }
      const heading = body.match(/^\s*### +(.+?)\s*(?:\n|$)/);
      return {
        title: heading?.[1].replace(/^\*\*(.+)\*\*$/, "$1"),
        body: body.slice(heading?.[0].length ?? 0).replace(/^### /gm, "## "),
        mediaIds: [...body.matchAll(/^\[joodle:media (\S+)\]:/gm)].map(
          ([, id]) => id
        ),
      };
    })
    .pipe(
      s.object({
        title: s.string().optional(),
        body: s.mdx({
          remarkPlugins: [
            // Turns `[joodle:media <id>]: # "Alt text"` lines, which Markdown drops, into components.
            () => (tree) => {
              visit(tree, "definition", (node) => {
                const id = node.label.match(/^joodle:media (\S+)$/)?.[1];
                if (!id) return;
                node.type = "mdxJsxFlowElement";
                node.name = "JoodleSectionMedia";
                node.attributes = [
                  { type: "mdxJsxAttribute", name: "id", value: id },
                  { type: "mdxJsxAttribute", name: "alt", value: node.title },
                ];
                node.children = [];
              });
            },
          ],
        }),
        mediaIds: s.array(s.string()).default([]),
      })
    )
    .transform((data, { meta }) => {
      const path = (meta.path as string).replace(/\\/g, "/");

      const segments = path.split("/").filter(Boolean);
      const appsIndex = segments.lastIndexOf("apps");
      const changelogsIndex = segments.lastIndexOf("changelogs");

      let appId = "";
      let locale = DEFAULT_APP_CONTENT_LOCALE;
      let filename = "";

      if (appsIndex !== -1 && changelogsIndex > appsIndex) {
        appId = segments.at(appsIndex + 1) ?? "";
        filename = (segments.at(changelogsIndex + 1) ?? "").replace(
          /\.(md|mdx)$/i,
          ""
        );

        if (changelogsIndex - appsIndex >= 3) {
          const localeSegment = segments.at(appsIndex + 2) ?? "";
          if (
            (APP_CONTENT_LOCALES as readonly string[]).includes(localeSegment)
          ) {
            locale = localeSegment;
          }
        }
      }

      // Extract version and date from filename: <version>_<date>
      const [version, date] = filename.split("_");

      return {
        ...data,
        appId,
        locale,
        version,
        displayVersion: formatDisplayVersion(version),
        date: date,
        slug: version,
        permalink: `/apps/${appId}/changelogs/${version}`,
      };
    }),
});

const faqs = defineCollection({
  name: "Faqs",
  pattern: "apps/**/faqs/**/*.md",
  schema: s
    .object({
      id: s.string(),
      title: s.string(),
      order: s.number(),
      body: s.mdx(),
    })
    .transform((data, { meta }) => {
      const path = (meta.path as string).replace(/\\/g, "/");

      const segments = path.split("/").filter(Boolean);
      const appsIndex = segments.lastIndexOf("apps");
      const faqsIndex = segments.lastIndexOf("faqs");

      let appId = "";
      let locale = DEFAULT_APP_CONTENT_LOCALE;
      let sectionId = "";

      if (appsIndex !== -1 && faqsIndex > appsIndex) {
        appId = segments.at(appsIndex + 1) ?? "";
        sectionId = segments.at(faqsIndex + 1) ?? "";

        if (faqsIndex - appsIndex >= 3) {
          const localeSegment = segments.at(appsIndex + 2) ?? "";
          if (
            (APP_CONTENT_LOCALES as readonly string[]).includes(localeSegment)
          ) {
            locale = localeSegment;
          }
        }
      }

      return {
        ...data,
        appId,
        locale,
        sectionId,
        permalink: `/apps/${appId}/faqs#${data.id}`,
      };
    }),
});

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: {
    options,
    tags,
    pages,
    posts,
    focus,
    hobbies,
    apps,
    abouts,
    changelogs,
    faqs,
  },
  mdx: {
    rehypePlugins: [
      () => (tree) => {
        visit(tree, (node) => {
          if (node?.type === "element" && node?.tagName === "pre") {
            const [codeEl] = node.children;

            if (codeEl.tagName !== "code") return;

            node.raw = codeEl.children?.[0].value;
          }
        });
      },
      [
        rehypePrettyCode,
        { theme: { light: "vitesse-light", dark: "vitesse-dark" } },
      ],
      () => (tree) => {
        visit(tree, (node) => {
          if (node?.type === "element" && node?.tagName === "figure") {
            if (!("data-rehype-pretty-code-figure" in node.properties)) {
              return;
            }

            for (const child of node.children) {
              if (child.tagName === "pre") {
                child.properties["raw"] = node.raw;
              }
            }
          }
        });
      },
    ],
  },
  prepare: ({ tags, posts }) => {
    // filter out drafts in production
    const docs = posts.filter(
      (i) => process.env.NODE_ENV !== "production" || !i.draft
    );

    // prepare and update tags for each post
    const tagsFromDoc = Array.from(
      new Set(docs.map((item) => item.tags).flat())
    ).filter((i) => tags.find((j) => j.name === i) == null);
    tags.push(
      ...tagsFromDoc.map((name) => ({
        name,
        slug: slugify(name),
        permalink: "",
        count: { total: 0, posts: 0 },
      }))
    );
    tags.forEach((i) => {
      i.count.posts = posts.filter((j) => j.tags.includes(i.name)).length;
      i.count.total = i.count.posts;
      i.permalink = `tags/${i.slug}`;
    });

    // return false // return false to prevent velite from writing data to disk
  },
});
