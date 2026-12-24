import type { MDXContent } from "@/lib/mdx";

const DAY_MS = 86_400_000;

/**
 * Artículos más afines por etiquetas. Una etiqueta pesa más cuanto menos
 * artículos la llevan («AP Super» dice más que «novedades»); a igual afinidad,
 * gana el de fecha más cercana.
 */
export function getRelatedPosts(posts: MDXContent[], slug: string, limit = 3): MDXContent[] {
  const current = posts.find((post) => post.slug === slug);
  if (!current) return [];

  const usage = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.frontmatter.tags ?? []) usage.set(tag, (usage.get(tag) ?? 0) + 1);
  }
  const currentTags = new Set(current.frontmatter.tags ?? []);
  const time = (post: MDXContent) => (post.frontmatter.date ? Date.parse(post.frontmatter.date) : 0);

  return posts
    .filter((post) => post.slug !== slug)
    .map((post) => ({
      post,
      affinity: (post.frontmatter.tags ?? [])
        .filter((tag) => currentTags.has(tag))
        .reduce((sum, tag) => sum + Math.log(posts.length / usage.get(tag)!), 0),
      days: Math.abs(time(post) - time(current)) / DAY_MS,
    }))
    .sort((a, b) => b.affinity - a.affinity || a.days - b.days)
    .slice(0, limit)
    .map(({ post }) => post);
}
