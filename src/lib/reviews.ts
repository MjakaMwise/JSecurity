import { usePublicContent } from "@/lib/publicContent";
import { site } from "@/content/site";
import { platforms, ratingSummary, reviews } from "@/content/reviews";

/** Platforms where clients can really leave a review, because the link is filled in. */
export const getReviewLinks = () =>
  Object.entries(site.reviewLinks)
    .filter(([, href]) => href !== "")
    .map(([name, href]) => ({ name, href }));

export const getConfirmedReviews = () => reviews.filter((r) => r.confirmed);

/** The reviews an admin has verified, and those that are confirmed in the settings. */
export const useReviews = () => {
  const { items, status } = usePublicContent("reviews");
  const verified = items.map((r) => ({ ...r, featured: false }));
  return { reviews: [...verified, ...getConfirmedReviews()], status };
};

export const getConfirmedPlatforms = () => platforms.filter((p) => p.confirmed);

/** Without any of this there is nothing to see on the reviews page, so the menu leaves it out. */
export const useHasReviewContent = (): boolean => {
  const { reviews } = useReviews();
  return (
    ratingSummary.confirmed ||
    reviews.length > 0 ||
    getConfirmedPlatforms().length > 0 ||
    getReviewLinks().length > 0
  );
};
