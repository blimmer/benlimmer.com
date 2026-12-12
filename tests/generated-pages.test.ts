import { expect, test } from "@playwright/test";
import { globSync, readFileSync, statSync } from "node:fs";

test("generated pages have one main landmark and valid internal links", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "The generated HTML is identical across projects");
  const files = globSync("**/*", { cwd: "dist" }).filter((file) => statSync("dist/" + file).isFile());
  const pages = files.filter((file) => file.endsWith(".html"));
  expect(pages.length).toBeGreaterThan(0);

  const paths = new Set(files.map((file) => "/" + file));
  for (const file of pages) {
    const { mains, links } = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return {
          mains: doc.querySelectorAll("main").length,
          links: Array.from(doc.querySelectorAll("a[href]"), (link) => link.getAttribute("href")!),
        };
      },
      readFileSync("dist/" + file, "utf8"),
    );

    expect.soft(mains, file).toBe(1);
    const base = new URL(file, "https://benlimmer.com/");
    for (const href of new Set(links)) {
      const url = new URL(href, base);
      if (url.origin !== base.origin) continue;
      const path = decodeURIComponent(url.pathname).replace(/\/$/, "");
      expect.soft(paths.has(path) || paths.has(path + "/index.html"), `${file} links to ${href}`).toBe(true);
    }
  }
});
