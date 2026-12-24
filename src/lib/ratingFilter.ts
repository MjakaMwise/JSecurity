/** For a choice such as "4 & up": the selected number of stars or more. */
export const matchesRating = (rating: number, selected: string): boolean =>
  selected === "all" || rating >= Number(selected);
