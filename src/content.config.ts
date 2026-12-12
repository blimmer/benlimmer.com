import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

import { blogSource } from "src/blogPosts";

const content = z.object({
  title: z.string(),
  description: z.string(),
  tldr: z.string().optional(),
});

const blog = defineCollection({
  loader: glob(blogSource),
  schema: content.extend({
    tags: z.array(z.string()).optional(),
    overrideLastModified: z
      .union([z.iso.datetime({ offset: true, precision: 0 }), z.iso.datetime({ offset: true, precision: 3 })])
      .optional(),
    archive: z.boolean().optional(),
  }),
});

const portfolio = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/portfolio" }),
  schema: content,
});

export const collections = { blog, portfolio };
