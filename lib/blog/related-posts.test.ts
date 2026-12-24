import { describe, expect, it } from "vitest";
import { getBlogPosts, type MDXContent } from "@/lib/mdx";
import { findBlogTranslationBySlug } from "@/data/seo/blog-post-translations";
import { getRelatedPosts } from "./related-posts";

const post = (slug: string, date: string, tags: string[]) =>
  ({ slug, content: "", frontmatter: { title: slug, date, tags } }) as MDXContent;

describe("getRelatedPosts", () => {
  it("prefers rare shared tags over common ones, then the closest date", () => {
    const posts = [
      post("actual", "2026-12-06", ["novedades", "AP Super"]),
      post("comun-lejano", "2026-05-01", ["novedades"]),
      post("comun-cercano", "2026-12-01", ["novedades"]),
      post("raro", "2026-01-01", ["AP Super"]),
      post("nada", "2026-12-05", ["otra"]),
    ];
    expect(getRelatedPosts(posts, "actual").map((p) => p.slug)).toEqual(["raro", "comun-cercano", "comun-lejano"]);
  });

  it("gives every real post three others, the same ones in both languages", async () => {
    const [es, en] = await Promise.all([getBlogPosts("es"), getBlogPosts("en")]);
    for (const { slug } of es) {
      const related = getRelatedPosts(es, slug).map((p) => p.slug);
      expect(new Set(related).size).toBe(3);
      expect(related).not.toContain(slug);
      const translated = findBlogTranslationBySlug("es", slug)!.slugs.en;
      expect(getRelatedPosts(en, translated).map((p) => findBlogTranslationBySlug("en", p.slug)?.key))
        .toEqual(related.map((s) => findBlogTranslationBySlug("es", s)?.key));
    }
  });
});
