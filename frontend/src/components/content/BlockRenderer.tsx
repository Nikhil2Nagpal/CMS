"use client";

import Link from "next/link";
import { RichTextRenderer } from "./RichTextRenderer";
import type { Block } from "@/types/cms";

export function BlockRenderer({ block }: { block: Block }) {
  const content = (block.content ?? {}) as Record<string, unknown>;

  switch (block.type) {
    case "hero":
      return (
        <section className="hero-block">
          <div className="hero-copy">
            {content.eyebrow ? (
              <p className="eyebrow">{String(content.eyebrow)}</p>
            ) : null}
            <h1 className="brand-hero">{String(content.headline ?? block.title)}</h1>
            {content.subheadline ? (
              <p className="hero-sub">{String(content.subheadline)}</p>
            ) : null}
            <div className="cta-row">
              {isCta(content.primaryCta) ? (
                <Link className="btn btn-primary" href={content.primaryCta.href}>
                  {content.primaryCta.label}
                </Link>
              ) : null}
              {isCta(content.secondaryCta) ? (
                <Link className="btn btn-ghost" href={content.secondaryCta.href}>
                  {content.secondaryCta.label}
                </Link>
              ) : null}
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="orb orb-a" />
            <div className="orb orb-b" />
            <div className="grid-plane" />
          </div>
        </section>
      );

    case "features": {
      const items = Array.isArray(content.items) ? content.items : [];
      return (
        <section className="section features-block">
          <h2>{block.title || "Features"}</h2>
          {content.intro ? <p className="section-lead">{String(content.intro)}</p> : null}
          <div className="feature-grid">
            {items.map((item, i) => {
              const row = item as { title?: string; description?: string };
              return (
                <article key={i} className="feature-item">
                  <h3>{row.title}</h3>
                  <p>{row.description}</p>
                </article>
              );
            })}
          </div>
        </section>
      );
    }

    case "stats": {
      const items = Array.isArray(content.items) ? content.items : [];
      return (
        <section className="section stats-block">
          <div className="stats-row">
            {items.map((item, i) => {
              const row = item as { label?: string; value?: string };
              return (
                <div key={i} className="stat">
                  <span className="stat-value">{row.value}</span>
                  <span className="stat-label">{row.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    case "cta":
      return (
        <section className="section cta-block">
          <h2>{String(content.headline ?? block.title)}</h2>
          {content.body ? <p>{String(content.body)}</p> : null}
          {content.buttonLabel && content.buttonHref ? (
            <Link className="btn btn-primary" href={String(content.buttonHref)}>
              {String(content.buttonLabel)}
            </Link>
          ) : null}
        </section>
      );

    case "faq": {
      const items = Array.isArray(content.items) ? content.items : [];
      return (
        <section className="section faq-block">
          <h2>{block.title || "FAQ"}</h2>
          <div className="faq-list">
            {items.map((item, i) => {
              const row = item as { question?: string; answer?: string };
              return (
                <details key={i} className="faq-item">
                  <summary>{row.question}</summary>
                  <p>{row.answer}</p>
                </details>
              );
            })}
          </div>
        </section>
      );
    }

    case "richtext":
      return (
        <section className="section richtext-block">
          {block.title ? <h2 className="sr-only">{block.title}</h2> : null}
          <RichTextRenderer content={content} />
        </section>
      );

    default:
      return null;
  }
}

function isCta(value: unknown): value is { label: string; href: string } {
  if (!value || typeof value !== "object") return false;
  const v = value as { label?: unknown; href?: unknown };
  return typeof v.label === "string" && typeof v.href === "string";
}
