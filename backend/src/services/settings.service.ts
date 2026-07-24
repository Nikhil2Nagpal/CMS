import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/error";

export async function getAllSettings() {
  const rows = await prisma.setting.findMany({ orderBy: { key: "asc" } });
  return Object.fromEntries(rows.map((r) => [r.key, safeParse(r.value)]));
}

export async function getPublicSettings() {
  const settings = await getAllSettings();
  // Only expose non-sensitive keys to the public API
  const publicKeys = [
    "siteName",
    "tagline",
    "footerText",
    "contactEmail",
    "socialLinks",
    "navCtaLabel",
    "navCtaHref",
  ];
  return Object.fromEntries(
    publicKeys
      .filter((k) => settings[k] !== undefined)
      .map((k) => [k, settings[k]])
  );
}

export async function upsertSettings(payload: Record<string, unknown>) {
  const entries = Object.entries(payload);
  if (!entries.length) throw new AppError("No settings provided", 400);

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value: JSON.stringify(value) },
        update: { value: JSON.stringify(value) },
      })
    )
  );

  return getAllSettings();
}

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}
