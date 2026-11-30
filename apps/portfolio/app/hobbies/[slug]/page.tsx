import { Metadata } from "next";
import { notFound } from "next/navigation";

import { ShadowSubtitle } from "@/app/[slug]/shadow-subtitle";
import { openGraph } from "@/app/metadata";
import { TOCLoader } from "@/components/custom/toc/toc-loader";
import { MDXContent } from "@/components/mdx-content";

import { fetchHobbyItemSections } from "./fetch-hobby-item-sections";
import { HobbyItemSections } from "./hobby-item-sections";

import { hobbies } from "#site/content";

export const revalidate = 3600;
export const dynamic = "force-static";

type HobbyProps = {
  params: Promise<{ slug: string }>;
};

const STRUCTURED_HOBBY_SLUGS = new Set(["films", "reading"]);
const DATABASE_HOBBY_SLUGS = new Set([...STRUCTURED_HOBBY_SLUGS, "photography"]);

function getHobbyBySlug(slug: string) {
  return hobbies.find((hobby) => hobby.slug === slug);
}

export async function generateMetadata(props: HobbyProps): Promise<Metadata> {
  const params = await props.params;
  const hobby = getHobbyBySlug(params.slug);
  if (hobby == null) return {};
  return {
    title: hobby.title + (hobby.subtitle ? ` | ${hobby.subtitle}` : ""),
    description: hobby.synopsis,
    alternates: { canonical: `https://liyuxuan.dev/hobbies/${hobby.slug}` },
    openGraph: {
      ...openGraph,
      title: `Li Yuxuan | hobbies | ${hobby.title}`,
      description: hobby.synopsis,
    },
  };
}

export async function generateStaticParams() {
  return hobbies
    .filter((hobby) => !DATABASE_HOBBY_SLUGS.has(hobby.slug))
    .map((hobby) => ({ slug: hobby.slug }));
}

export default async function HobbyPage(props: HobbyProps) {
  const params = await props.params;
  const hobby = getHobbyBySlug(params.slug);
  if (hobby == null) return notFound();

  const shouldRenderStructuredItems = STRUCTURED_HOBBY_SLUGS.has(hobby.slug);
  const sections = shouldRenderStructuredItems
    ? await fetchHobbyItemSections(hobby.slug)
    : [];

  return (
    <article className="prose prose-stone dark:prose-invert">
      <h1 className="group relative isolate">
        <a id="top" className="invisible relative -top-16 block"></a>
        {hobby.title}
        {hobby.subtitle && <ShadowSubtitle>{hobby.subtitle}</ShadowSubtitle>}
      </h1>
      <p>{hobby.synopsis}</p>
      <hr className="my-6" />

      {shouldRenderStructuredItems ? (
        <HobbyItemSections sections={sections} />
      ) : (
        <MDXContent code={hobby.body} />
      )}

      {!shouldRenderStructuredItems && (
        <TOCLoader toc={hobby.toc} showToc={true} />
      )}
    </article>
  );
}
