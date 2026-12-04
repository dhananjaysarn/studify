import { api } from "./api";

export interface ReviewItem {
  id: string;
  author: string;
  course: string;
  rating: number;
  comment: string;
  date: string;
  isVerified: boolean;
  avatarText?: string;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
  distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

function relative(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : days < 30 ? `${days} days ago` : d.toLocaleDateString();
}

/** Real reviews only, from signed-in students via the backend. Nothing is invented or kept in the browser. */
export const reviewsService = {
  async getReviews(): Promise<ReviewItem[]> {
    if (!api.isConfigured) return [];
    try {
      const res = await api.get<ReviewItem[]>("/reviews/");
      return Array.isArray(res) ? res.map((r) => ({ ...r, date: relative(r.date) })) : [];
    } catch {
      return [];
    }
  },

  async getRatingSummary(): Promise<RatingSummary> {
    const reviews = await this.getReviews();
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (reviews.length === 0) return { averageRating: 0, totalReviews: 0, distribution };
    let sum = 0;
    for (const r of reviews) {
      const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
      distribution[star] += 1;
      sum += r.rating;
    }
    return { averageRating: Number((sum / reviews.length).toFixed(1)), totalReviews: reviews.length, distribution };
  },

  async submitReview(data: { author: string; course: string; rating: number; comment: string }): Promise<void> {
    if (!api.isConfigured) throw new Error("Reviews need the Studify backend to be connected.");
    try {
      await api.post("/reviews/", { rating: data.rating, course: data.course, comment: data.comment });
    } catch (e) {
      const status = (e as { status?: number }).status;
      if (status === 401) throw new Error("Please sign in to write a review.");
      if (status === 409) throw new Error("You've already reviewed Studify. Thank you!");
      throw new Error("Could not submit your review. Please try again.");
    }
  },
};
