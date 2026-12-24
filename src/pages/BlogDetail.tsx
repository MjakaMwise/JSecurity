import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, User, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useArticles } from "@/lib/articles";
import RichText from "@/components/RichText";
import BackgroundBoxes from "@/components/aceternity/BackgroundBoxes";

/** While the server has not answered we cannot know whether an article exists. */
const MISSING: Partial<Record<string, { title: string; text: string }>> = {
  loading: { title: "Loading…", text: "The article is on its way." },
  failed: { title: "Article Not Loaded", text: "This article could not be loaded. Please check your connection and try again." },
};

const BlogDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { articles, status, retry } = useArticles();
  const post = articles.find((one) => one.id === id);

  usePageMeta({
    title: `${post ? post.title : MISSING[status]?.title ?? "Article not found"} | ${site.name}`,
    description: post?.excerpt,
    noindex: !post,
  });

  if (!post) {
    return (
      <div className="pt-16">
        <section className="relative section-padding text-center overflow-hidden" style={{ background: "#07122E" }}>
          <BackgroundBoxes />
          <div className="container mx-auto max-w-3xl relative z-10">
            <h1 className="text-4xl font-display font-black mb-4" style={{ color: "#FFFFFF" }}>
              {MISSING[status]?.title ?? "Post Not Found"}
            </h1>
            <p className="mb-6" style={{ color: "#B0BED1" }}>{MISSING[status]?.text ?? "The blog post you're looking for doesn't exist."}</p>
            {status === "failed" && (
              <Button onClick={retry} style={{ background: "#00D4FF", color: "#07122E" }} className="font-semibold mr-3">Try Again</Button>
            )}
            <Button asChild style={{ background: "#00D4FF", color: "#07122E" }} className="font-semibold">
              <Link to="/blog">← Back to Blog</Link>
            </Button>
          </div>
        </section>
      </div>
    );
  }

  // Get related posts (same category, different post)
  const relatedPosts = articles
    .filter((p) => p.category === post.category && p.id !== post.id)
    .slice(0, 3);

  return (
    <div className="pt-16" style={{ background: "#0D1B45" }}>
      {/* Back Button */}
      <div className="sticky top-16 z-40 border-b" style={{ background: "rgba(13, 27, 69, 0.95)", borderColor: "rgba(0,212,255,0.1)" }}>
        <div className="container mx-auto px-4 py-3">
          <Link
            to="/blog"
            className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-cyan-400"
            style={{ color: "#008CBF" }}
          >
            <ArrowLeft size={16} />
            Back to Blog
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="section-padding" style={{ background: "#07122E" }}>
        <div className="container mx-auto max-w-3xl">
          <div className="mb-6">
            <span className="badge-pill inline-block mb-4">{post.category}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-black leading-tight mb-6" style={{ color: "#FFFFFF" }}>
            {post.title}
          </h1>

          {/* Metadata */}
          <div className="flex flex-wrap gap-6 mb-8 pb-8 border-b" style={{ borderColor: "rgba(0,212,255,0.15)" }}>
            <div className="flex items-center gap-2" style={{ color: "#008CBF" }}>
              <User size={16} />
              <span className="text-sm">{post.author}</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: "#008CBF" }}>
              <Calendar size={16} />
              <span className="text-sm">Updated {post.date}</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: "#008CBF" }}>
              <Clock size={16} />
              <span className="text-sm">{post.readTime} read</span>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-8">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-3 py-1.5 rounded-full font-medium"
                style={{ background: "rgba(0,212,255,0.1)", color: "#00D4FF" }}
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Excerpt */}
          <p className="text-lg font-light leading-relaxed mb-8" style={{ color: "#B0BED1" }}>
            {post.excerpt}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding">
        <div className="container mx-auto max-w-3xl">
          {post.html !== undefined ? (
            <article className="site-prose" dangerouslySetInnerHTML={{ __html: post.html }} />
          ) : (
            <RichText text={post.text} />
          )}

          {/* Sources */}
          {post.sources.length > 0 && (
            <div className="site-prose mt-10">
              <h2>Sources</h2>
              <ul>
                {post.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Post Footer */}
          <div className="mt-16 pt-8 border-t" style={{ borderColor: "rgba(0,212,255,0.15)" }}>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex-1">
                <p className="text-sm mb-2" style={{ color: "#B0BED1" }}>
                  <strong>Author:</strong> {post.author}
                </p>
                <p className="text-sm" style={{ color: "#B0BED1" }}>
                  <strong>Category:</strong> {post.category}
                </p>
              </div>
              <Button asChild style={{ background: "#00D4FF", color: "#07122E" }} className="font-semibold">
                <Link to="/blog">← Back to Blog</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="section-padding" style={{ background: "#0F2050" }}>
          <div className="container mx-auto max-w-3xl">
            <h2 className="text-2xl font-display font-black mb-8" style={{ color: "#FFFFFF" }}>
              Related Articles
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPosts.map((relatedPost) => (
                <div
                  key={relatedPost.id}
                  className="relative rounded-lg p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group"
                  style={{
                    background: "#07122E",
                    border: "1px solid rgba(0,212,255,0.12)",
                  }}
                >
                  <span className="badge-pill text-[10px] mb-3 inline-block">{relatedPost.category}</span>
                  <h3 className="text-sm font-display font-bold mb-2 leading-tight group-hover:text-cyan-400 transition-colors" style={{ color: "#FFFFFF" }}>
                    <Link to={`/blog/${relatedPost.id}`} className="after:absolute after:inset-0">{relatedPost.title}</Link>
                  </h3>
                  <p className="text-xs mb-3 leading-relaxed" style={{ color: "#B0BED1" }}>
                    {relatedPost.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-xs" style={{ color: "#008CBF" }}>
                    <span>{relatedPost.author}</span>
                    <span>{relatedPost.readTime} read</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default BlogDetail;
