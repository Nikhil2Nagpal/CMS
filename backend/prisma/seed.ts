import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/** TipTap-compatible JSON document helpers */
const doc = (...content: object[]) => ({ type: "doc", content });
const heading = (level: number, text: string) => ({
  type: "heading",
  attrs: { level },
  content: [{ type: "text", text }],
});
const paragraph = (text: string, marks?: object[]) => ({
  type: "paragraph",
  content: text
    ? [{ type: "text", text, ...(marks ? { marks } : {}) }]
    : [],
});
const bulletList = (...items: string[]) => ({
  type: "bulletList",
  content: items.map((text) => ({
    type: "listItem",
    content: [paragraph(text)],
  })),
});
const orderedList = (...items: string[]) => ({
  type: "orderedList",
  content: items.map((text) => ({
    type: "listItem",
    content: [paragraph(text)],
  })),
});
const nestedList = () => ({
  type: "bulletList",
  content: [
    {
      type: "listItem",
      content: [
        paragraph("Content blocks are composable units on a page"),
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [paragraph("Hero — branding and primary CTA")],
            },
            {
              type: "listItem",
              content: [paragraph("Rich text — docs, equations, tables")],
            },
            {
              type: "listItem",
              content: [paragraph("Features / FAQ / Stats / CTA")],
            },
          ],
        },
      ],
    },
    {
      type: "listItem",
      content: [paragraph("Pages own SEO metadata and publish state")],
    },
  ],
});
const table = () => ({
  type: "table",
  content: [
    {
      type: "tableRow",
      content: ["Capability", "Storage", "Editor"].map((text) => ({
        type: "tableHeader",
        content: [paragraph(text)],
      })),
    },
    ...[
      ["Long-form prose", "TipTap JSON", "Rich text"],
      ["Tables & lists", "Nested nodes", "Toolbar"],
      ["Math equations", "KaTeX nodes", "Inline / block"],
    ].map((row) => ({
      type: "tableRow",
      content: row.map((text) => ({
        type: "tableCell",
        content: [paragraph(text)],
      })),
    })),
  ],
});
const mathBlock = (latex: string) => ({
  type: "mathBlock",
  attrs: { latex },
});

async function main() {
  console.log("Seeding Lumina CMS...");

  const existingAdmin = await prisma.user.findFirst();
  if (existingAdmin) {
    console.log("Database already seeded — skipping.");
    return;
  }

  const passwordHash = await bcrypt.hash(
    process.env.ADMIN_PASSWORD ?? "Admin@12345",
    12
  );

  await prisma.user.create({
    data: {
      email: (process.env.ADMIN_EMAIL ?? "admin@lumina.dev").toLowerCase(),
      name: process.env.ADMIN_NAME ?? "Lumina Admin",
      passwordHash,
      role: "admin",
    },
  });

  const settings: Record<string, unknown> = {
    siteName: "Lumina",
    tagline: "Knowledge that stays in sync with your product",
    footerText: "© Lumina CMS. Content managed dynamically via the admin panel.",
    contactEmail: "hello@lumina.dev",
    socialLinks: {
      github: "https://github.com",
      twitter: "https://twitter.com",
    },
    navCtaLabel: "Open Admin",
    navCtaHref: "/admin",
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.create({
      data: { key, value: JSON.stringify(value) },
    });
  }

  const home = await prisma.page.create({
    data: {
      slug: "home",
      title: "Home",
      description: "Lumina public landing page",
      status: "published",
      sortOrder: 0,
      showInNav: true,
      seoTitle: "Lumina — Dynamic content platform",
      seoDescription:
        "A production-minded CMS demo where every public page is powered by APIs.",
    },
  });

  await prisma.block.createMany({
    data: [
      {
        pageId: home.id,
        type: "hero",
        title: "Hero",
        sortOrder: 0,
        content: JSON.stringify({
          eyebrow: "Content, composed",
          headline: "Lumina",
          subheadline:
            "A CMS-backed experience where administrators shape every word, list, and equation visitors see.",
          primaryCta: { label: "Explore docs", href: "/docs" },
          secondaryCta: { label: "Admin login", href: "/admin/login" },
        }),
      },
      {
        pageId: home.id,
        type: "stats",
        title: "At a glance",
        sortOrder: 1,
        content: JSON.stringify({
          items: [
            { label: "Managed pages", value: "3+" },
            { label: "Block types", value: "6" },
            { label: "API-first", value: "100%" },
            { label: "Rich content", value: "Yes" },
          ],
        }),
      },
      {
        pageId: home.id,
        type: "features",
        title: "Built for evolving content",
        sortOrder: 2,
        content: JSON.stringify({
          intro:
            "Administrators compose pages from typed blocks. Rich documentation lives as TipTap JSON — ready for lists, tables, and math.",
          items: [
            {
              title: "Block architecture",
              description:
                "Hero, features, FAQ, stats, CTA, and rich text blocks keep the schema flexible as requirements grow.",
            },
            {
              title: "Authenticated CMS",
              description:
                "JWT-backed admin login with publish workflows, draft pages, and reorderable blocks.",
            },
            {
              title: "Public API consumption",
              description:
                "The Next.js site loads navigation, settings, and page bodies from Express — no hardcoded marketing copy.",
            },
          ],
        }),
      },
      {
        pageId: home.id,
        type: "cta",
        title: "Ready to edit?",
        sortOrder: 3,
        content: JSON.stringify({
          headline: "Change the site without redeploying copy",
          body: "Sign in to the admin panel, publish a draft, and watch the public site update through the API.",
          buttonLabel: "Go to dashboard",
          buttonHref: "/admin",
        }),
      },
    ],
  });

  const docs = await prisma.page.create({
    data: {
      slug: "docs",
      title: "Documentation",
      description: "Structured documentation with rich content",
      status: "published",
      sortOrder: 1,
      showInNav: true,
      seoTitle: "Lumina Docs",
      seoDescription: "Rich documentation managed in the CMS.",
    },
  });

  await prisma.block.create({
    data: {
      pageId: docs.id,
      type: "richtext",
      title: "Platform guide",
      sortOrder: 0,
      content: JSON.stringify(
        doc(
          heading(1, "Lumina documentation"),
          paragraph(
            "This page is stored as a TipTap JSON document in the CMS. Edit it from the admin panel to update headings, lists, tables, and mathematics without touching frontend code."
          ),
          heading(2, "Content model"),
          paragraph(
            "Pages are composed of ordered blocks. Rich text blocks store ProseMirror-compatible JSON so the system can evolve toward collaborative editing, versioning, or multi-locale content later."
          ),
          nestedList(),
          heading(2, "Capability matrix"),
          table(),
          heading(2, "Mathematical content"),
          paragraph(
            "Inline and block equations are first-class nodes. The quadratic formula:"
          ),
          mathBlock("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}"),
          {
            type: "paragraph",
            content: [
              { type: "text", text: "Einstein’s mass–energy equivalence " },
              {
                type: "mathInline",
                attrs: { latex: "E = mc^2" },
              },
              { type: "text", text: " can sit inside a paragraph." },
            ],
          },
          heading(2, "Publishing workflow"),
          orderedList(
            "Draft a page in the admin panel",
            "Compose and reorder blocks",
            "Set status to published",
            "Public APIs expose the page to Next.js"
          ),
          heading(2, "Why JSON instead of HTML?"),
          bulletList(
            "Preserves structure for future migrations",
            "Safer than storing raw HTML from the editor",
            "Enables custom node types (math, callouts) over time",
            "Renders consistently on web with a shared renderer"
          )
        )
      ),
    },
  });

  const about = await prisma.page.create({
    data: {
      slug: "about",
      title: "About",
      description: "About Lumina and architecture assumptions",
      status: "published",
      sortOrder: 2,
      showInNav: true,
      seoTitle: "About Lumina",
      seoDescription: "Architecture and product assumptions for the CMS demo.",
    },
  });

  await prisma.block.createMany({
    data: [
      {
        pageId: about.id,
        type: "hero",
        title: "About hero",
        sortOrder: 0,
        content: JSON.stringify({
          eyebrow: "Assignment-ready CMS",
          headline: "Designed like a real product",
          subheadline:
            "Express API, Prisma data layer, Next.js + Redux Toolkit frontend, and Docker packaging for reproducible deploys.",
          primaryCta: { label: "Read the docs", href: "/docs" },
          secondaryCta: { label: "View home", href: "/" },
        }),
      },
      {
        pageId: about.id,
        type: "richtext",
        title: "Assumptions",
        sortOrder: 1,
        content: JSON.stringify(
          doc(
            heading(2, "Assumptions"),
            bulletList(
              "No Figma file was attached; the public UI is an original composition that showcases CMS-driven content.",
              "SQLite is used locally for zero-friction setup; Docker Compose can run the full stack.",
              "Administrators are seeded users; self-registration is intentionally omitted.",
              "JWT tokens are stored client-side for the admin session; public pages remain unauthenticated."
            ),
            heading(2, "What belongs in Redux"),
            paragraph(
              "Auth session, site settings, navigation, and admin content lists live in Redux Toolkit. Ephemeral form fields and TipTap editor documents stay in local component state."
            )
          )
        ),
      },
      {
        pageId: about.id,
        type: "faq",
        title: "FAQ",
        sortOrder: 2,
        content: JSON.stringify({
          items: [
            {
              question: "How do I log into the admin panel?",
              answer:
                "Visit /admin/login and use admin@lumina.dev / Admin@12345 (configurable via environment variables).",
            },
            {
              question: "Where is rich content stored?",
              answer:
                "As TipTap JSON strings on Block.content, parsed by the API and rendered by a shared public renderer.",
            },
            {
              question: "Can I add new block types?",
              answer:
                "Yes — extend the block type enum on the API, add a renderer on the frontend, and an editor form in admin.",
            },
          ],
        }),
      },
    ],
  });

  console.log("Seed complete.");
  console.log("Admin:", process.env.ADMIN_EMAIL ?? "admin@lumina.dev");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
