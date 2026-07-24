import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const pageSchema = z.object({
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be URL-safe kebab-case"),
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
  sortOrder: z.number().int().optional(),
  showInNav: z.boolean().optional(),
  seoTitle: z.string().nullable().optional(),
  seoDescription: z.string().nullable().optional(),
});

export const pageUpdateSchema = pageSchema.partial();

export const blockSchema = z.object({
  type: z.enum(["hero", "richtext", "features", "cta", "stats", "faq"]),
  title: z.string().optional(),
  content: z.union([z.string(), z.record(z.any()), z.array(z.any())]).optional(),
  sortOrder: z.number().int().optional(),
  isVisible: z.boolean().optional(),
});

export const blockUpdateSchema = blockSchema.partial();

export const reorderSchema = z.object({
  orderedIds: z.array(z.string()).min(1),
});

export const settingsSchema = z.record(z.unknown());
