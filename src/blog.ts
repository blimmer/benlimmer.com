import { getCollection } from "astro:content";
import { preparePosts } from "src/blogPosts";

export async function getAllBlogPosts() {
  return preparePosts(await getCollection("blog"));
}

export type BlogPost = Awaited<ReturnType<typeof getAllBlogPosts>>[number];

export async function getActiveBlogPosts() {
  return (await getAllBlogPosts()).filter((post) => !post.data.archive);
}
