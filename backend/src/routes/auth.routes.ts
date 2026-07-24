import { Router } from "express";
import { login, getProfile } from "../services/auth.service";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { loginSchema } from "../validators/schemas";

const router = Router();

router.post("/login", validateBody(loginSchema), async (req, res, next) => {
  try {
    const result = await login(req.body.email, req.body.password);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", requireAuth, (_req, res) => {
  // JWT is client-managed; logout is acknowledged server-side for API symmetry
  res.json({ success: true, message: "Logged out" });
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await getProfile(req.user!.id);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

export default router;
