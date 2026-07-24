import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { settingsSchema } from "../validators/schemas";
import * as settings from "../services/settings.service";

const router = Router();

router.get("/public", async (_req, res, next) => {
  try {
    const data = await settings.getPublicSettings();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const data = await settings.getAllSettings();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.put("/", requireAuth, validateBody(settingsSchema), async (req, res, next) => {
  try {
    const data = await settings.upsertSettings(req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
