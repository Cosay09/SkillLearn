import { Star } from "@phosphor-icons/react";

const STARS = [1, 2, 3, 4, 5];

export default function RatingStars({ value, onChange, size = 18 }) {
  if (!onChange) {
    return (
      <span
        role="img"
        aria-label={`${value} out of 5`}
        className="inline-flex gap-0.5 text-brand"
      >
        {STARS.map((n) => (
          <Star
            key={n}
            size={size}
            weight={n <= value ? "fill" : "regular"}
            aria-hidden="true"
          />
        ))}
      </span>
    );
  }

  return (
    <div className="inline-flex gap-1">
      {STARS.map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`Rate ${n} out of 5`}
          aria-pressed={value === n}
          onClick={() => onChange(n)}
          className="rounded-(--radius-control) p-1 text-brand"
        >
          <Star
            size={size + 8}
            weight={n <= value ? "fill" : "regular"}
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
}
