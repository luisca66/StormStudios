import { Link } from "@/i18n/navigation";
import type { MDXContent } from "@/lib/mdx";

export function RelatedPosts({ posts, locale }: { posts: MDXContent[]; locale: string }) {
  if (posts.length === 0) return null;
  return (
    <nav aria-labelledby="relacionados" className="mt-16">
      <h2 id="relacionados" className="ss-serif mb-5" style={{ fontSize: "1.5rem", color: "#f0eeff" }}>
        {locale === "es" ? "Sigue leyendo" : "Keep reading"}
      </h2>
      <ul className="flex flex-col gap-3">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={{ pathname: "/blog/[slug]", params: { slug: post.slug } }}
              className="ss-glass block rounded-xl p-5 transition-colors hover:border-violet-400/50"
            >
              <span className="ss-serif block" style={{ fontSize: "1.1rem", color: "#f0eeff", lineHeight: 1.35 }}>
                {post.frontmatter.title}
              </span>
              {post.frontmatter.date && (
                <time dateTime={post.frontmatter.date} className="ss-mono text-xs block mt-2" style={{ color: "var(--ss-muted)" }}>
                  {new Date(post.frontmatter.date).toLocaleDateString(locale === "es" ? "es-MX" : "en-US", {
                    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
                  })}
                </time>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
