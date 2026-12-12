import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import expressiveCode from "astro-expressive-code";
import { defineConfig } from "astro/config";
import { parseFrontmatter } from "astro/markdown";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { blogSlug, blogSource } from "./src/blog";
import { lastModifiedTimePlugin } from "./src/mdast/lastModifiedTime";

// https://astro.build/config
export default defineConfig({
  site: "https://benlimmer.com",
  output: "static",
  prefetch: { prefetchAll: true },

  vite: {
    plugins: [tailwindcss()],
    define: {
      "import.meta.env.GITHUB_BRANCH": JSON.stringify(process.env.GITHUB_BRANCH || ""),
    },
  },

  build: {
    assets: "_assets",
  },

  image: {
    layout: "constrained",
    responsiveStyles: true,
  },

  integrations: [
    expressiveCode({ themes: ["github-dark"] }),
    mdx(),
    sitemap({
      filter: filterArchivedPostsFromSitemap,
    }),
  ],

  markdown: {
    processor: satteri({ mdastPlugins: [lastModifiedTimePlugin] }),
  },
});

// Astro collections are unavailable in the sitemap integration.
let archivedPaths: Set<string> | undefined;

function filterArchivedPostsFromSitemap(page: string) {
  archivedPaths ??= getArchivedPaths();
  return !archivedPaths.has(decodeURI(new URL(page).pathname).replace(/\/$/, ""));
}

function getArchivedPaths() {
  const { base, pattern } = blogSource;
  const paths = new Set<string>();
  for (const file of globSync(pattern, { cwd: base })) {
    const { frontmatter } = parseFrontmatter(readFileSync(path.join(base, file), "utf8"));
    if (frontmatter.archive !== true) continue;
    const id = blogSource.generateId({ entry: file, data: frontmatter });
    paths.add(`/blog/${blogSlug(id)}`);
  }
  return paths;
}
