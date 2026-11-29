import { api } from "./client";

export const createReview = (data) =>
  api("/reviews", { method: "POST", body: data });
export const getReviews = (userId) => api(`/users/${userId}/reviews`);
