export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export type NavItem = {
  id: string;
  slug: string;
  title: string;
  sortOrder: number;
};

export type BlockType =
  | "hero"
  | "richtext"
  | "features"
  | "cta"
  | "stats"
  | "faq";

export type Block = {
  id: string;
  pageId: string;
  type: BlockType;
  title: string;
  content: Record<string, unknown> | unknown;
  sortOrder: number;
  isVisible: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type Page = {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: "draft" | "published" | string;
  sortOrder: number;
  showInNav: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  createdAt?: string;
  updatedAt?: string;
  blocks: Block[];
};

export type SiteSettings = {
  siteName?: string;
  tagline?: string;
  footerText?: string;
  contactEmail?: string;
  socialLinks?: { github?: string; twitter?: string };
  navCtaLabel?: string;
  navCtaHref?: string;
  [key: string]: unknown;
};

export type DashboardStats = {
  pages: number;
  published: number;
  drafts: number;
  blocks: number;
  recentPages: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    updatedAt: string;
  }>;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};
