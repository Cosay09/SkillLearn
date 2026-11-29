import * as reviewService from "../services/reviewService.js";
import { parseId } from "../utils/parseId.js";

export async function create(req, res) {
  res
    .status(201)
    .json({ review: await reviewService.createReview(req.userId, req.body) });
}

export async function list(req, res) {
  res.json({
    reviews: await reviewService.listReviews(parseId(req.params.id)),
  });
}
