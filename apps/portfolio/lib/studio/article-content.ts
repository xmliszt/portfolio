import { getSchema, type JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { z } from "zod";

const href = z
  .string()
  .regex(/^(?:https?:\/\/|\/(?!\/)|#)[^\s\\<>"]*$/i)
  .refine(
    (url) => !/\p{Cc}/u.test(url) && URL.canParse(url, "https://liyuxuan.dev")
  );

export const articleExtensions = [
  StarterKit.configure({
    underline: false,
    link: {
      autolink: false,
      shouldAutoLink: () => false,
      openOnClick: false,
      HTMLAttributes: { target: null, rel: null, class: null },
      isAllowedUri: (url) => href.safeParse(url).success,
    },
  }),
];

export const articleSchema = getSchema(articleExtensions);

const mark = z.discriminatedUnion("type", [
  z.strictObject({ type: z.enum(["bold", "italic", "strike", "code"]) }),
  z.strictObject({
    type: z.literal("link"),
    attrs: z.strictObject({
      href,
      title: z.string().nullish(),
      target: z.null().optional(),
      rel: z.null().optional(),
      class: z.null().optional(),
    }),
  }),
]);

const language = z
  .string()
  .regex(/^[\w+#.-]+$/)
  .nullable();
const content = z.array(z.lazy((): z.ZodType<JSONContent> => node)).optional();
const node = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("text"),
    text: z.string(),
    marks: z.array(mark).optional(),
  }),
  z.strictObject({
    type: z.enum(["hardBreak", "horizontalRule"]),
    content: z.undefined().optional(),
  }),
  z.strictObject({
    type: z.enum(["paragraph", "blockquote", "bulletList", "listItem"]),
    content,
  }),
  z.strictObject({
    type: z.literal("orderedList"),
    attrs: z
      .strictObject({ start: z.int().positive(), type: z.null().optional() })
      .optional(),
    content,
  }),
  z.strictObject({
    type: z.literal("heading"),
    attrs: z.strictObject({ level: z.int().min(1).max(6) }),
    content,
  }),
  z.strictObject({
    type: z.literal("codeBlock"),
    attrs: z.strictObject({ language }),
    content,
  }),
]);

export const articleBody = z
  .strictObject({
    type: z.literal("doc"),
    content: z.array(node),
  })
  .refine((body) => {
    try {
      articleSchema.nodeFromJSON(body).check();
      return true;
    } catch {
      return false;
    }
  }, "Invalid article structure");

export const articleContent = z.strictObject({
  schemaVersion: z.literal(1),
  document: z.strictObject({ title: z.string(), body: articleBody }),
});
