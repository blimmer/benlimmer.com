import assert from "node:assert/strict";
import { test } from "node:test";
import { blogSlug, blogSource, paginatePosts, preparePosts } from "./blog.ts";

test("the collection and sitemap use the same dated paths for files, directories, and explicit slugs", () => {
  for (const entry of ["2021-06-25-gRPC.md", "2021-06-25-grpc/index.mdx", "2021-06-25-gRPC!.mdx"]) {
    const id = blogSource.generateId({ entry, data: {} });
    assert.equal(blogSlug(id), "2021/06/25/grpc");
  }
  const id = blogSource.generateId({ entry: "renamed.mdx", data: { slug: "2021-06-25-original" } });
  assert.equal(blogSlug(id), "2021/06/25/original");
});

test("orders dated posts newest first and publishes at Denver midnight", () => {
  const [summer, winter] = preparePosts([{ id: "2021-01-29-winter" }, { id: "2021-06-25-summer-post" }]);
  assert.equal(summer.slug, "2021/06/25/summer-post");
  assert.equal(summer.publishedOn, "June 25, 2021");
  assert.equal(summer.date.toInstant().toString(), "2021-06-25T06:00:00Z");
  assert.equal(winter.date.toInstant().toString(), "2021-01-29T07:00:00Z");
});

test("rejects malformed post IDs and impossible dates", () => {
  assert.throws(() => preparePosts([{ id: "undated" }]), /YYYY-MM-DD/);
  assert.throws(() => preparePosts([{ id: "2021-02-29-winter" }]), RangeError);
});

test("pagination skips archived posts but keeps their routes", () => {
  const newest = { data: { archive: false } };
  const archived = { data: { archive: true } };
  const oldest = { data: {} };
  const pages = paginatePosts([newest, archived, oldest]);
  assert.equal(pages.length, 3);
  assert.equal(pages.find(({ post }) => post === newest)?.prevPost, oldest);
  assert.equal(pages.find(({ post }) => post === oldest)?.nextPost, newest);
  assert.deepEqual(
    pages.find(({ post }) => post === archived),
    { post: archived, prevPost: undefined, nextPost: undefined },
  );
});

test("a single active post has no neighbors", () => {
  const post = { data: {} };
  assert.deepEqual(paginatePosts([post]), [{ post, prevPost: undefined, nextPost: undefined }]);
});
