import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import {
  blockSchema,
  blockUpdateSchema,
  pageSchema,
  pageUpdateSchema,
  reorderSchema,
} from "../validators/schemas";
import * as content from "../services/content.service";

const router = Router();

// Public
router.get("/pages", async (_req, res, next) => {
  try {
    const pages = await content.listPages({ includeDrafts: false });
    res.json({ success: true, data: pages });
  } catch (err) {
    next(err);
  }
});

router.get("/pages/:slug", async (req, res, next) => {
  try {
    const page = await content.getPageBySlug(req.params.slug, false);
    res.json({ success: true, data: page });
  } catch (err) {
    next(err);
  }
});

router.get("/nav", async (_req, res, next) => {
  try {
    const pages = await content.listPages({ includeDrafts: false });
    const nav = pages
      .filter((p) => p.showInNav)
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        sortOrder: p.sortOrder,
      }));
    res.json({ success: true, data: nav });
  } catch (err) {
    next(err);
  }
});

// Admin
router.get("/admin/pages", requireAuth, async (_req, res, next) => {
  try {
    const pages = await content.listPages({ includeDrafts: true });
    res.json({ success: true, data: pages });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/pages/id/:id", requireAuth, async (req, res, next) => {
  try {
    const page = await content.getPageById(req.params.id);
    res.json({ success: true, data: page });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/admin/pages",
  requireAuth,
  validateBody(pageSchema),
  async (req, res, next) => {
    try {
      const page = await content.createPage(req.body);
      res.status(201).json({ success: true, data: page });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/admin/pages/:id",
  requireAuth,
  validateBody(pageUpdateSchema),
  async (req, res, next) => {
    try {
      const page = await content.updatePage(req.params.id, req.body);
      res.json({ success: true, data: page });
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/admin/pages/:id", requireAuth, async (req, res, next) => {
  try {
    const result = await content.deletePage(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/admin/pages/:pageId/blocks",
  requireAuth,
  validateBody(blockSchema),
  async (req, res, next) => {
    try {
      const block = await content.createBlock(req.params.pageId, req.body);
      res.status(201).json({ success: true, data: block });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  "/admin/blocks/:id",
  requireAuth,
  validateBody(blockUpdateSchema),
  async (req, res, next) => {
    try {
      const block = await content.updateBlock(req.params.id, req.body);
      res.json({ success: true, data: block });
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/admin/blocks/:id", requireAuth, async (req, res, next) => {
  try {
    const result = await content.deleteBlock(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.post(
  "/admin/pages/:pageId/blocks/reorder",
  requireAuth,
  validateBody(reorderSchema),
  async (req, res, next) => {
    try {
      const page = await content.reorderBlocks(
        req.params.pageId,
        req.body.orderedIds
      );
      res.json({ success: true, data: page });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/admin/dashboard", requireAuth, async (_req, res, next) => {
  try {
    const stats = await content.getDashboardStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
});

export default router;
