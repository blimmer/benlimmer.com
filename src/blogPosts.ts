import { Temporal } from "temporal-polyfill";

export const blogSource = { pattern: "**/*.{md,mdx}", base: "./src/content/blog" };

export function blogSlug(id: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})-(.+)$/.exec(id);
  if (!match) throw new Error(`Expected YYYY-MM-DD-title for blog post: ${id}`);
  return match.slice(1).join("/");
}

export function preparePosts<T extends { id: string }>(posts: T[]) {
  return posts
    .map((post) => {
      const slug = blogSlug(post.id);
      const date = Temporal.PlainDate.from(post.id.slice(0, 10)).toZonedDateTime("America/Denver");
      const publishedOn = date.toLocaleString("en-US", { dateStyle: "long" });
      return { ...post, slug, date, publishedOn };
    })
    .sort((a, b) => Temporal.ZonedDateTime.compare(b.date, a.date));
}

export function paginatePosts<T extends { data: { archive?: boolean } }>(posts: T[]) {
  const active = posts.filter((post) => !post.data.archive);
  const archived = posts.filter((post) => post.data.archive);
  return [
    ...active.map((post, index) => ({
      post,
      prevPost: active[index + 1],
      nextPost: active[index - 1],
    })),
    ...archived.map((post) => ({ post, prevPost: undefined, nextPost: undefined })),
  ];
}
