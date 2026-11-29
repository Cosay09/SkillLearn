import { Router } from "express";
import { requireAuth, requireVerified } from "../middleware/auth.js";
import * as c from "../controllers/skillController.js";

const router = Router();
router.use(requireAuth, requireVerified);

router.get("/", c.list);

export default router;
