import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, ExternalLink, Star } from "lucide-react";
import { animate, stagger } from "animejs";
import { Button } from "@/components/ui/button";
import AnimatedTabs from "@/components/aceternity/AnimatedTabs";
import InfiniteMovingCards from "@/components/aceternity/InfiniteMovingCards";
import { ratingSummary } from "@/content/reviews";
import { site } from "@/content/site";
import { usePageMeta } from "@/hooks/usePageMeta";
import { getConfirmedPlatforms, getReviewLinks, useReviews } from "@/lib/reviews";

const Stars = ({ count }: { count: number }) => (
  <div className="flex gap-0.5">
    {Array.from({ length: 5 }).map((_, i) => (
      <svg key={i} className="w-4 h-4" viewBox="0 0 24 24" fill={i < count ? "#FFD700" : "none"} stroke={i < count ? "#FFD700" : "#B0BED1"} strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ))}
  </div>
);

const Reviews = () => {
  const [active, setActive] = useState("All");
  const gridRef = useRef<HTMLDivElement>(null);
  const { reviews: confirmed, status } = useReviews();
  const platforms = getConfirmedPlatforms();
  const reviewLinks = getReviewLinks();
  const isEmpty = confirmed.length === 0 && platforms.length === 0 && !ratingSummary.confirmed;

  usePageMeta({
    title: `Client Reviews | ${site.name}`,
    description: `What clients say about ${site.name}.`,
    noindex: isEmpty,
  });

  // One quote alone cannot move in circles, so it is shown with the others.
  const featured = confirmed.filter((r) => r.featured);
  const showFeatured = featured.length > 1;
  const reviews = showFeatured ? confirmed.filter((r) => !r.featured) : confirmed;
  const services = [...new Set(reviews.map((r) => r.service))];
  const filtered = active === "All" ? reviews : reviews.filter((r) => r.service === active);

  useEffect(() => {
    if (gridRef.current) {
      const cards = gridRef.current.querySelectorAll(".review-card");
      cards.forEach((el) => {
        (el as HTMLElement).style.opacity = "0";
        (el as HTMLElement).style.transform = "translateY(20px)";
      });
      animate(cards, {
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 500,
        delay: stagger(60),
        ease: "outQuart",
      });
    }
  }, [active]);

  return (
    <div className="pt-16">
      {/* Hero */}
      <section className="section-padding text-center" style={{ background: "#07122E" }}>
        <div className="container mx-auto max-w-3xl">
          <span className="badge-pill mb-4 inline-block">CLIENT TESTIMONIALS</span>
          <h1 className="text-4xl md:text-5xl font-display font-black leading-[0.95] mb-4" style={{ color: "#FFFFFF" }}>
            What Our<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Clients Say.</em>
          </h1>
          {confirmed.length > 0 && (
            <p className="text-sm font-light leading-relaxed" style={{ color: "#B0BED1" }}>Every review here is published with the client's consent.</p>
          )}
          {isEmpty && status === "loading" && (
            <p role="status" className="text-sm font-light" style={{ color: "#B0BED1" }}>Loading the reviews…</p>
          )}
          {isEmpty && status !== "loading" && (
            <>
              <p className="text-sm font-light leading-relaxed mb-8" style={{ color: "#B0BED1" }}>
                {status === "failed"
                  ? "The reviews could not be loaded. Please try again later."
                  : "There are no client reviews here yet. We publish one only when the client has agreed to it."}
              </p>
              <Button asChild style={{ background: "#00D4FF", color: "#07122E" }}>
                <Link to="/#services">See Our Services</Link>
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Rating Summary */}
      {ratingSummary.confirmed && (
        <section className="section-padding" style={{ background: "#0D1B45" }}>
          <div className="container mx-auto">
            <div className="grid md:grid-cols-2 gap-8 items-center max-w-4xl mx-auto">
              <div className="text-center md:text-left">
                <div className="text-6xl font-display font-black" style={{ color: "#FFFFFF" }}>{ratingSummary.average}</div>
                <div className="flex justify-center md:justify-start mt-2 mb-2">
                  <Stars count={Math.round(ratingSummary.average)} />
                </div>
                <p style={{ color: "#B0BED1" }}>Based on <span style={{ color: "#00D4FF" }} className="font-semibold">{ratingSummary.count} reviews</span></p>
              </div>
              <div className="space-y-2">
                {ratingSummary.breakdown.map((s) => (
                  <div key={s.stars} className="flex items-center gap-3">
                    <span className="text-sm w-6" style={{ color: "#B0BED1" }}>{s.stars}<Star className="inline w-3 h-3 ml-0.5" style={{ color: "#FFD700" }} /></span>
                    <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: "#0F2050" }}>
                      <div className="h-full rounded-full" style={{ width: `${s.pct}%`, background: "#FFD700" }} />
                    </div>
                    <span className="text-sm w-10 text-right" style={{ color: "#B0BED1" }}>{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Platforms */}
      {platforms.length > 0 && (
        <section className="section-padding" style={{ background: "#07122E" }}>
          <div className="container mx-auto">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {platforms.map((p) => (
                <div key={p.name} className="p-5 text-center rounded-lg transition-all duration-300 hover:-translate-y-0.5"
                  style={{ background: "#0D1B45", border: "1px solid rgba(0,212,255,0.12)", willChange: "transform" }}>
                  <h3 className="font-display font-black text-lg mb-1" style={{ color: "#FFFFFF" }}>{p.name}</h3>
                  <p className="text-xs mb-3" style={{ color: "#B0BED1" }}>{p.desc}</p>
                  <div className="flex justify-center mb-1"><Stars count={Math.round(p.rating)} /></div>
                  <div className="text-sm font-semibold" style={{ color: "#00D4FF" }}>{p.rating} <span className="font-normal" style={{ color: "#B0BED1" }}>({p.reviews})</span></div>
                  {site.reviewLinks[p.name] && (
                    <a href={site.reviewLinks[p.name]} target="_blank" rel="noopener noreferrer"
                      className="mt-3 text-xs inline-flex items-center gap-1 hover:underline" style={{ color: "#00D4FF" }}>
                      Leave a Review <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonial Marquee */}
      {showFeatured && (
        <section className="py-12" style={{ background: "#0D1B45" }}>
          <div className="mb-8 text-center">
            <h2 className="text-2xl md:text-3xl font-display font-black leading-tight" style={{ color: "#FFFFFF" }}>
              Featured<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Testimonials</em>
            </h2>
          </div>
          <InfiniteMovingCards items={featured.map((r) => ({ ...r, title: r.role }))} speed="slow" />
        </section>
      )}

      {/* Reviews Grid */}
      {reviews.length > 0 && (
        <section className="section-padding" style={{ background: "#07122E" }}>
          <div className="container mx-auto">
            {services.length > 1 && (
              <AnimatedTabs
                tabs={["All", ...services].map((service) => ({ title: service, value: service }))}
                activeTab={active}
                onTabChange={setActive}
                className="mb-8"
              />
            )}

            <div ref={gridRef} className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((r, i) => (
                <div key={`${r.name}-${r.service}-${i}`} className="review-card rounded-lg p-5 transition-all duration-300 hover:-translate-y-0.5"
                  style={{ background: "#0D1B45", border: "1px solid rgba(0,212,255,0.12)", willChange: "transform" }}>
                  <div className="flex items-center justify-between mb-3">
                    <Stars count={r.rating} />
                    <span className="text-xs" style={{ color: "#008CBF" }}>{r.date}</span>
                  </div>
                  <p className="text-sm mb-4 leading-relaxed" style={{ color: "#B0BED1" }}>"{r.quote}"</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold" style={{ color: "#FFFFFF" }}>{r.name}</div>
                      <div className="text-xs" style={{ color: "#008CBF" }}>{r.role}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="badge-pill text-[9px]">{r.service}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: "#48BB78" }}>
                        <CheckCircle className="w-3 h-3" /> Verified
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Submit Review CTA */}
      {reviewLinks.length > 0 && (
        <section className="section-padding text-center" style={{ background: "#0D1B45" }}>
          <div className="container mx-auto max-w-xl">
            <h2 className="text-2xl md:text-3xl font-display font-black leading-tight mb-3" style={{ color: "#FFFFFF" }}>
              Share Your<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Experience</em>
            </h2>
            <p className="mb-6 text-sm font-light" style={{ color: "#B0BED1" }}>Are you a JSecurity client? We'd love to hear your feedback.</p>
            <div className="flex flex-wrap justify-center gap-3">
              {reviewLinks.map((link) => (
                <Button key={link.name} asChild size="sm"
                  style={{ background: "transparent", color: "#FFFFFF", border: "1px solid rgba(0,212,255,0.3)" }}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-3 h-3 mr-1" /> Review on {link.name}
                  </a>
                </Button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Reviews;
