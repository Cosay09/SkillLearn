import RatingStars from "./RatingStars";

export default function RatingSummary({ avg, count }) {
  if (count === 0)
    return <p className="text-muted">New tutor, no reviews yet</p>;

  return (
    <div className="flex items-center gap-3">
      <span className="font-display text-4xl font-bold tabular-nums">
        {avg}
      </span>
      <div>
        <RatingStars value={Math.round(avg)} />
        <p className="text-sm text-muted tabular-nums">
          {count} {count === 1 ? "review" : "reviews"}
        </p>
      </div>
    </div>
  );
}
