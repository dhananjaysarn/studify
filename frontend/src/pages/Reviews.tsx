import {
  ArrowUpDown,
  CheckCircle2,
  Filter,
  MessageSquare,
  Plus,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import StarRating from "../components/public/StarRating";
import { ReviewSkeleton } from "../components/public/Skeletons";
import {
  reviewsService,
  type RatingSummary,
  type ReviewItem,
} from "../services/reviewsService";
import { useAppContext } from "../context/AppContext";

export default function Reviews() {
  const { student, isAuthenticated } = useAppContext();

  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [summary, setSummary] = useState<RatingSummary | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & sorting
  const [starFilter, setStarFilter] = useState<number | "all">("all");
  const [sortBy, setSortBy] = useState<"newest" | "highest">("newest");

  // Review submission modal / form state
  const [formOpen, setFormOpen] = useState(false);
  const [formRating, setFormRating] = useState(5);
  const [formName, setFormName] = useState(student.name || "");
  const [formCourse, setFormCourse] = useState(
    student.course ? `${student.course}, Sem ${student.semester || 1}` : ""
  );
  const [formComment, setFormComment] = useState("");
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [revs, sum] = await Promise.all([
        reviewsService.getReviews(),
        reviewsService.getRatingSummary(),
      ]);
      setReviews(revs);
      setSummary(sum);
    } catch {
      // safe fallback
    } finally {
      setLoading(false);
    }
  }

  const filteredReviews = useMemo(() => {
    let list = [...reviews];
    if (starFilter !== "all") {
      list = list.filter((r) => Math.round(r.rating) === starFilter);
    }
    if (sortBy === "highest") {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [reviews, starFilter, sortBy]);

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (!formComment.trim() || formComment.trim().length < 8) {
      setFormError("Please write a constructive review of at least 8 characters.");
      return;
    }

    setFormSubmitting(true);
    try {
      await reviewsService.submitReview({
        author: formName.trim(),
        course: formCourse.trim() || "Student Learner",
        rating: formRating,
        comment: formComment.trim(),
      });
      setFormSuccess(true);
      setFormComment("");
      await loadData();
      setTimeout(() => {
        setFormSuccess(false);
        setFormOpen(false);
      }, 1500);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not submit your review. Please try again.");
    } finally {
      setFormSubmitting(false);
    }
  }

  return (
    <div className="space-y-16 py-8 md:py-12">
      {/* 1. Header */}
      <section className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)] shadow-sm">
            <Star size={14} className="fill-[var(--color-primary)]" />
            Verified Feedback
          </div>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
            What students think about Studify.
          </h1>
          <p className="mt-4 text-base text-[var(--color-text-secondary)]">
            Honest reflections from university students organizing their subjects, preparing for exams, and landing internships.
          </p>
        </div>
      </section>

      {/* 2. Rating Summary & Action Header */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-10 shadow-sm">
          <div className="grid gap-8 md:grid-cols-[1fr_1.5fr_auto] md:items-center">
            {/* Left Average */}
            <div className="text-center md:text-left">
              <div className="flex items-baseline justify-center md:justify-start gap-3">
                <span className="text-5xl font-black tracking-tight text-[var(--color-text)]">
                  {summary && summary.totalReviews > 0 ? summary.averageRating : "–"}
                </span>
                <span className="text-sm font-semibold text-[var(--color-text-muted)]">
                  / 5.0
                </span>
              </div>
              <div className="mt-2 flex justify-center md:justify-start">
                <StarRating value={summary?.averageRating ?? 0} readOnly size={20} />
              </div>
              <p className="mt-2 text-xs text-[var(--color-text-secondary)]">
                {summary && summary.totalReviews > 0 ? `Based on ${summary.totalReviews} review${summary.totalReviews === 1 ? "" : "s"} from Studify students` : "No reviews yet. Be the first to share your experience."}
              </p>
            </div>

            {/* Middle Distribution Bars */}
            <div className="space-y-1.5">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = summary?.distribution[stars as 1 | 2 | 3 | 4 | 5] || 0;
                const total = summary?.totalReviews || 1;
                const pct = Math.round((count / total) * 100);

                return (
                  <button
                    key={stars}
                    type="button"
                    onClick={() =>
                      setStarFilter((current) => (current === stars ? "all" : stars))
                    }
                    className="flex w-full items-center gap-3 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text)] group"
                  >
                    <span className="w-12 text-left font-medium">
                      {stars} star{stars > 1 ? "s" : ""}
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-border)]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          starFilter === stars
                            ? "bg-[var(--color-primary)]"
                            : "bg-amber-400 group-hover:bg-amber-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-mono text-[11px] text-[var(--color-text-muted)]">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Action */}
            <div className="flex flex-col items-center justify-center md:items-end">
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[var(--color-surface)] shadow-sm transition hover:bg-[var(--color-primary-dark)]"
              >
                <Plus size={16} />
                Share your experience
              </button>
              <span className="mt-2 text-[11px] text-[var(--color-text-muted)]">
                Takes less than 1 minute
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Review Submission Modal / Form */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-[var(--color-text)]">
              Share your Studify experience
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
              Help other students understand how Studify shapes your academic routine.
            </p>

            {formSuccess ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center text-emerald-800">
                <CheckCircle2 size={32} className="mx-auto text-emerald-600 mb-2" />
                <p className="font-bold text-sm">Thank you for your feedback!</p>
                <p className="text-xs mt-1">Your review has been verified and published.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-6 space-y-4" noValidate>
                {formError && (
                  <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                    {formError}
                  </p>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-2">
                    Overall Rating
                  </label>
                  <StarRating
                    value={formRating}
                    onChange={setFormRating}
                    size={24}
                    showText
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Maya S."
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                      Course / Year
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. B.Tech CS, 3rd Year"
                      value={formCourse}
                      onChange={(e) => setFormCourse(e.target.value)}
                      className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1">
                    Your Review
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="How does Studify help with your coursework, exams, or career planning?"
                    value={formComment}
                    onChange={(e) => setFormComment(e.target.value)}
                    className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-3.5 py-2 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-soft)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="rounded-xl bg-[var(--color-primary)] px-5 py-2 text-xs font-semibold text-[var(--color-surface)] transition hover:bg-[var(--color-primary-dark)] disabled:opacity-60"
                  >
                    {formSubmitting ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 4. Review Cards List & Controls */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-soft)] pb-4">
          {/* Star Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStarFilter("all")}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                starFilter === "all"
                  ? "bg-[var(--color-primary)] text-[var(--color-surface)]"
                  : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
              }`}
            >
              All ({reviews.length})
            </button>
            {[5, 4, 3, 2, 1].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStarFilter(s)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  starFilter === s
                    ? "bg-[var(--color-primary)] text-[var(--color-surface)]"
                    : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                }`}
              >
                {s} ★
              </button>
            ))}
          </div>

          {/* Sorting */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--color-text-muted)]">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "newest" | "highest")}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] outline-none"
            >
              <option value="newest">Most Recent</option>
              <option value="highest">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Review Cards Grid */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <>
              <ReviewSkeleton />
              <ReviewSkeleton />
              <ReviewSkeleton />
            </>
          ) : filteredReviews.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[var(--color-border)] p-12 text-center">
              <p className="text-sm font-semibold text-[var(--color-text)]">
                No reviews found for this filter.
              </p>
              <button
                type="button"
                onClick={() => setStarFilter("all")}
                className="mt-2 text-xs font-semibold text-[var(--color-primary)] underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="studify-card flex flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <StarRating value={rev.rating} readOnly size={15} />
                    <span className="text-[11px] text-[var(--color-text-muted)]">
                      {rev.date}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-[var(--color-text)]">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-[var(--color-border-soft)] pt-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-soft)] text-xs font-bold text-[var(--color-primary)]">
                    {rev.avatarText || "ST"}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-[var(--color-text)]">
                        {rev.author}
                      </p>
                      {rev.isVerified && (
                        <span title="Verified Student">
                          <CheckCircle2
                            size={13}
                            className="shrink-0 text-emerald-500"
                          />
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-[var(--color-text-secondary)]">
                      {rev.course}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
