import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getReviews } from "../api/reviews";
import { formatDate } from "../utils/person";
import RatingStars from "./RatingStars";

export default function ReviewList({ userId }) {
  const [state, setState] = useState({
    status: "loading",
    reviews: [],
    error: "",
  });

  useEffect(() => {
    let active = true;

    getReviews(userId)
      .then(
        ({ reviews }) =>
          active && setState({ status: "ready", reviews, error: "" }),
      )
      .catch(
        (err) =>
          active &&
          setState({ status: "error", reviews: [], error: err.message }),
      );

    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <section className="mt-8">
      <h2 className="text-xl font-semibold tracking-tight">Reviews</h2>

      {state.status === "loading" && (
        <p role="status" className="mt-2 text-muted">
          Loading reviews...
        </p>
      )}
      {state.status === "error" && (
        <p role="alert" className="mt-2 text-danger">
          {state.error}
        </p>
      )}
      {state.status === "ready" && state.reviews.length === 0 && (
        <p className="mt-2 text-muted">No reviews yet.</p>
      )}

      {state.reviews.length > 0 && (
        <ul className="mt-3 divide-y divide-line">
          {state.reviews.map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={`/users/${r.reviewer.id}`}
                  className="font-semibold underline-offset-4 hover:underline"
                >
                  {r.reviewer.name}
                </Link>
                <RatingStars value={r.rating} size={16} />
                <span className="text-sm text-muted">
                  {formatDate(r.createdAt)}
                </span>
              </div>
              {r.comment && <p className="mt-1 max-w-[60ch]">{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
