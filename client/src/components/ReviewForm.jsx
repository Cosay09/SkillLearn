import { useState } from "react";
import { createReview } from "../api/reviews";
import RatingStars from "./RatingStars";

export default function ReviewForm({ sessionId, onSaved, onClose }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (rating === 0) {
      setError("Choose a rating from 1 to 5.");
      return;
    }

    setBusy(true);
    try {
      await createReview({
        sessionId,
        rating,
        comment: comment.trim() || undefined,
      });
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <RatingStars
        value={rating}
        onChange={(n) => {
          setRating(n);
          setError("");
        }}
      />
      <textarea
        aria-label="Comment (optional)"
        placeholder="Add a comment (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={500}
        className="field mt-3 min-h-20 w-full py-2.5"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="btn btn-primary btn-sm"
        >
          {busy ? "Sending..." : "Send review"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="btn btn-quiet btn-sm"
        >
          Close
        </button>
      </div>
    </form>
  );
}
