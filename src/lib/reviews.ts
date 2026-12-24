import { site } from "@/content/site";
import { platforms, ratingSummary, reviews } from "@/content/reviews";

/** Platforms where clients can really leave a review, because the link is filled in. */
export const getReviewLinks = () =>
  Object.entries(site.reviewLinks)
    .filter(([, href]) => href !== "")
    .map(([name, href]) => ({ name, href }));

export const getConfirmedReviews = () => reviews.filter((r) => r.confirmed);

export const getConfirmedPlatforms = () => platforms.filter((p) => p.confirmed);

/** Without any of this there is nothing to see on the reviews page, so the menu leaves it out. */
export const hasReviewContent = (): boolean =>
  ratingSummary.confirmed ||
  getConfirmedReviews().length > 0 ||
  getConfirmedPlatforms().length > 0 ||
  getReviewLinks().length > 0;
