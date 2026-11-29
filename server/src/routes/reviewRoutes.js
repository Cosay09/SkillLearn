import { Router } from "express";
import { z } from "zod";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireVerified } from "../middleware/auth.js";
import * as reviewController from "../controllers/reviewController.js";

const createSchema = z.object({
  sessionId: z.number().int().positive(),
  rating: z
    .number()
    .int()
    .min(1, "Choose a rating from 1 to 5")
    .max(5, "Choose a rating from 1 to 5"),
  comment: z.string().trim().max(500, "Comment is too long").optional(),
});

const guard = [requireAuth, requireVerified];
const router = Router();

router.post("/reviews", guard, validate(createSchema), reviewController.create);
router.get("/users/:id/reviews", guard, reviewController.list);

export default router;
