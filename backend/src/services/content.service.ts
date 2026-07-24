import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error";

export type PageInput = {
  slug: string;
  title: string;
  description?: string;
  status?: string;
  sortOrder?: number;
  showInNav?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
};

export type BlockInput = {
  type: string;
  title?: string;
  content?: string | object;
  sortOrder?: number;
  isVisible?: boolean;
};

function serializeContent(content: string | object | undefined): string {
  if (content === undefined) return "{}";
  if (typeof content === "string") return content;
  return JSON.stringify(content);
}

function parseBlock<T extends { content: string }>(block: T) {
  let parsed: unknown = {};
  try {
    parsed = JSON.parse(block.content);
  } catch {
    parsed = {};
  }
  return { ...block, content: parsed };
}

export async function listPages(options?: { includeDrafts?: boolean }) {
  const where = options?.includeDrafts ? {} : { status: "published" };
  return prisma.page.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    include: {
      blocks: {
        where: options?.includeDrafts ? undefined : { isVisible: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  }).then((pages) =>
    pages.map((page) => ({
      ...page,
      blocks: page.blocks.map(parseBlock),
    }))
  );
}

export async function getPageBySlug(slug: string, includeDrafts = false) {
  const page = await prisma.page.findUnique({
    where: { slug },
    include: {
      blocks: {
        where: includeDrafts ? undefined : { isVisible: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!page) {
    throw new AppError("Page not found", 404);
  }

  if (!includeDrafts && page.status !== "published") {
    throw new AppError("Page not found", 404);
  }

  return {
    ...page,
    blocks: page.blocks.map(parseBlock),
  };
}

export async function getPageById(id: string) {
  const page = await prisma.page.findUnique({
    where: { id },
    include: { blocks: { orderBy: { sortOrder: "asc" } } },
  });
  if (!page) throw new AppError("Page not found", 404);
  return {
    ...page,
    blocks: page.blocks.map(parseBlock),
  };
}

export async function createPage(data: PageInput) {
  const existing = await prisma.page.findUnique({ where: { slug: data.slug } });
  if (existing) throw new AppError("Slug already exists", 409);

  return prisma.page.create({
    data: {
      slug: data.slug,
      title: data.title,
      description: data.description ?? "",
      status: data.status ?? "draft",
      sortOrder: data.sortOrder ?? 0,
      showInNav: data.showInNav ?? true,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
    },
  });
}

export async function updatePage(id: string, data: Partial<PageInput>) {
  await getPageById(id);

  if (data.slug) {
    const clash = await prisma.page.findFirst({
      where: { slug: data.slug, NOT: { id } },
    });
    if (clash) throw new AppError("Slug already exists", 409);
  }

  const page = await prisma.page.update({
    where: { id },
    data: {
      ...(data.slug !== undefined && { slug: data.slug }),
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      ...(data.showInNav !== undefined && { showInNav: data.showInNav }),
      ...(data.seoTitle !== undefined && { seoTitle: data.seoTitle }),
      ...(data.seoDescription !== undefined && {
        seoDescription: data.seoDescription,
      }),
    },
    include: { blocks: { orderBy: { sortOrder: "asc" } } },
  });

  return {
    ...page,
    blocks: page.blocks.map(parseBlock),
  };
}

export async function deletePage(id: string) {
  await getPageById(id);
  await prisma.page.delete({ where: { id } });
  return { deleted: true };
}

export async function createBlock(pageId: string, data: BlockInput) {
  await getPageById(pageId);
  const block = await prisma.block.create({
    data: {
      pageId,
      type: data.type,
      title: data.title ?? "",
      content: serializeContent(data.content),
      sortOrder: data.sortOrder ?? 0,
      isVisible: data.isVisible ?? true,
    },
  });
  return parseBlock(block);
}

export async function updateBlock(id: string, data: Partial<BlockInput>) {
  const existing = await prisma.block.findUnique({ where: { id } });
  if (!existing) throw new AppError("Block not found", 404);

  const block = await prisma.block.update({
    where: { id },
    data: {
      ...(data.type !== undefined && { type: data.type }),
      ...(data.title !== undefined && { title: data.title }),
      ...(data.content !== undefined && {
        content: serializeContent(data.content),
      }),
      ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
      ...(data.isVisible !== undefined && { isVisible: data.isVisible }),
    },
  });
  return parseBlock(block);
}

export async function deleteBlock(id: string) {
  const existing = await prisma.block.findUnique({ where: { id } });
  if (!existing) throw new AppError("Block not found", 404);
  await prisma.block.delete({ where: { id } });
  return { deleted: true };
}

export async function reorderBlocks(
  pageId: string,
  orderedIds: string[]
) {
  await getPageById(pageId);
  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.block.update({
        where: { id },
        data: { sortOrder: index },
      })
    )
  );
  return getPageById(pageId);
}

export async function getDashboardStats() {
  const [pages, published, blocks, drafts] = await Promise.all([
    prisma.page.count(),
    prisma.page.count({ where: { status: "published" } }),
    prisma.block.count(),
    prisma.page.count({ where: { status: "draft" } }),
  ]);

  const recentPages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
    take: 5,
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      updatedAt: true,
    },
  });

  return { pages, published, drafts, blocks, recentPages };
}
