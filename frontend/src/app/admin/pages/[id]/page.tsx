"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { JSONContent } from "@tiptap/core";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { apiFetch } from "@/lib/api";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuth } from "@/store/authSlice";
import { loadAdminPage, selectContent } from "@/store/contentSlice";
import type { Block, BlockType, Page } from "@/types/cms";

const BLOCK_TYPES: BlockType[] = [
  "hero",
  "richtext",
  "features",
  "cta",
  "stats",
  "faq",
];

const emptyDoc: JSONContent = {
  type: "doc",
  content: [{ type: "paragraph" }],
};

function defaultContent(type: BlockType): Record<string, unknown> {
  switch (type) {
    case "hero":
      return {
        eyebrow: "",
        headline: "New headline",
        subheadline: "",
        primaryCta: { label: "Learn more", href: "/" },
        secondaryCta: { label: "Contact", href: "/about" },
      };
    case "features":
      return {
        intro: "",
        items: [{ title: "Feature", description: "Description" }],
      };
    case "stats":
      return { items: [{ label: "Metric", value: "0" }] };
    case "cta":
      return {
        headline: "Call to action",
        body: "",
        buttonLabel: "Continue",
        buttonHref: "/",
      };
    case "faq":
      return { items: [{ question: "Question?", answer: "Answer." }] };
    case "richtext":
    default:
      return emptyDoc as unknown as Record<string, unknown>;
  }
}

export default function EditPageAdmin() {
  const params = useParams();
  // ✅ FIX: Explicitly typed as string to resolve TypeScript build error
  const id = params?.id as string; 
  
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { token } = useAppSelector(selectAuth);
  const { currentPage } = useAppSelector(selectContent);

  const [meta, setMeta] = useState({
    title: "",
    slug: "",
    description: "",
    status: "draft",
    showInNav: true,
    sortOrder: 0,
    seoTitle: "",
    seoDescription: "",
  });
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newBlockType, setNewBlockType] = useState<BlockType>("richtext");

  useEffect(() => {
    if (token && id) dispatch(loadAdminPage({ id, token }));
  }, [dispatch, token, id]);

  useEffect(() => {
    if (!currentPage || currentPage.id !== id) return;
    setMeta({
      title: currentPage.title,
      slug: currentPage.slug,
      description: currentPage.description,
      status: currentPage.status,
      showInNav: currentPage.showInNav,
      sortOrder: currentPage.sortOrder,
      seoTitle: currentPage.seoTitle ?? "",
      seoDescription: currentPage.seoDescription ?? "",
    });
    setBlocks(currentPage.blocks ?? []);
  }, [currentPage, id]);

  const publicHref = useMemo(() => {
    return meta.slug === "home" ? "/" : `/${meta.slug}`;
  }, [meta.slug]);

  async function saveMeta(e: FormEvent) {
    e.preventDefault();
    if (!token || !id) return; // ✅ Added !id check for safety
    setError(null);
    try {
      await apiFetch<Page>(`/content/admin/pages/${id}`, {
        method: "PATCH",
        token,
        body: {
          ...meta,
          seoTitle: meta.seoTitle || null,
          seoDescription: meta.seoDescription || null,
        },
      });
      setMessage("Page settings saved");
      dispatch(loadAdminPage({ id, token }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  async function saveBlock(block: Block) {
    if (!token || !id) return; // ✅ Added !id check for safety
    setError(null);
    try {
      await apiFetch(`/content/admin/blocks/${block.id}`, {
        method: "PATCH",
        token,
        body: {
          title: block.title,
          type: block.type,
          content: block.content,
          isVisible: block.isVisible,
          sortOrder: block.sortOrder,
        },
      });
      setMessage(`Saved block: ${block.title || block.type}`);
      dispatch(loadAdminPage({ id, token }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Block save failed");
    }
  }

  async function addBlock() {
    if (!token || !id) return; // ✅ Added !id check for safety
    try {
      await apiFetch(`/content/admin/pages/${id}/blocks`, {
        method: "POST",
        token,
        body: {
          type: newBlockType,
          title: `New ${newBlockType}`,
          content: defaultContent(newBlockType),
          sortOrder: blocks.length,
          isVisible: true,
        },
      });
      dispatch(loadAdminPage({ id, token }));
      setMessage("Block added");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add block");
    }
  }

  async function removeBlock(blockId: string) {
    if (!token || !id) return; // ✅ Added !id check for safety
    if (!window.confirm("Delete this block?")) return;
    await apiFetch(`/content/admin/blocks/${blockId}`, {
      method: "DELETE",
      token,
    });
    dispatch(loadAdminPage({ id, token }));
  }

  async function deletePage() {
    if (!token || !id) return; // ✅ Added !id check for safety
    if (!window.confirm("Delete this entire page?")) return;
    await apiFetch(`/content/admin/pages/${id}`, { method: "DELETE", token });
    router.push("/admin/pages");
  }

  function updateBlockLocal(blockId: string, patch: Partial<Block>) {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, ...patch } : b))
    );
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)" }}>
            Edit page
          </h1>
          <p className="muted" style={{ margin: "0.35rem 0 0" }}>
            <Link href="/admin/pages">← Pages</Link>
            {" · "}
            <Link href={publicHref} target="_blank">
              Preview public URL
            </Link>
          </p>
        </div>
        <button className="btn btn-danger" onClick={deletePage}>
          Delete page
        </button>
      </div>

      {message ? <p className="muted">{message}</p> : null}
      {error ? <p className="error-text">{error}</p> : null}

      <form className="admin-card form-grid" onSubmit={saveMeta} style={{ marginBottom: "1.25rem" }}>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Page settings</h2>
        <div className="form-row two">
          <div className="form-row">
            <label>Title</label>
            <input
              value={meta.title}
              onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))}
              required
            />
          </div>
          <div className="form-row">
            <label>Slug</label>
            <input
              value={meta.slug}
              onChange={(e) => setMeta((m) => ({ ...m, slug: e.target.value }))}
              required
            />
          </div>
        </div>
        <div className="form-row">
          <label>Description</label>
          <textarea
            value={meta.description}
            onChange={(e) => setMeta((m) => ({ ...m, description: e.target.value }))}
          />
        </div>
        <div className="form-row two">
          <div className="form-row">
            <label>Status</label>
            <select
              value={meta.status}
              onChange={(e) => setMeta((m) => ({ ...m, status: e.target.value }))}
            >
              <option value="draft">draft</option>
              <option value="published">published</option>
            </select>
          </div>
          <div className="form-row">
            <label>Sort order</label>
            <input
              type="number"
              value={meta.sortOrder}
              onChange={(e) =>
                setMeta((m) => ({ ...m, sortOrder: Number(e.target.value) }))
              }
            />
          </div>
        </div>
        <label>
          <input
            type="checkbox"
            checked={meta.showInNav}
            onChange={(e) => setMeta((m) => ({ ...m, showInNav: e.target.checked }))}
            style={{ width: "auto", marginRight: "0.5rem" }}
          />
          Show in public navigation
        </label>
        <div className="form-row two">
          <div className="form-row">
            <label>SEO title</label>
            <input
              value={meta.seoTitle}
              onChange={(e) => setMeta((m) => ({ ...m, seoTitle: e.target.value }))}
            />
          </div>
          <div className="form-row">
            <label>SEO description</label>
            <input
              value={meta.seoDescription}
              onChange={(e) =>
                setMeta((m) => ({ ...m, seoDescription: e.target.value }))
              }
            />
          </div>
        </div>
        <button className="btn btn-primary" type="submit">
          Save page settings
        </button>
      </form>

      <div className="admin-card" style={{ marginBottom: "1.25rem" }}>
        <div className="admin-topbar" style={{ marginBottom: "1rem" }}>
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Blocks</h2>
          <div className="actions">
            <select
              value={newBlockType}
              onChange={(e) => setNewBlockType(e.target.value as BlockType)}
              style={{ width: "auto" }}
            >
              {BLOCK_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <button className="btn btn-amber" type="button" onClick={addBlock}>
              Add block
            </button>
          </div>
        </div>

        <div className="block-list">
          {blocks.map((block) => (
            <div key={block.id} className="block-item">
              <div className="block-item-header">
                <strong>
                  {block.type} · {block.title || "Untitled"}
                </strong>
                <div className="actions">
                  <button
                    className="btn btn-small btn-primary"
                    type="button"
                    onClick={() => saveBlock(block)}
                  >
                    Save block
                  </button>
                  <button
                    className="btn btn-small btn-danger"
                    type="button"
                    onClick={() => removeBlock(block.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-row two">
                  <div className="form-row">
                    <label>Block title</label>
                    <input
                      value={block.title}
                      onChange={(e) =>
                        updateBlockLocal(block.id, { title: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-row">
                    <label>Visible</label>
                    <select
                      value={block.isVisible ? "yes" : "no"}
                      onChange={(e) =>
                        updateBlockLocal(block.id, {
                          isVisible: e.target.value === "yes",
                        })
                      }
                    >
                      <option value="yes">yes</option>
                      <option value="no">no</option>
                    </select>
                  </div>
                </div>

                <BlockFields
                  block={block}
                  onChange={(content) => updateBlockLocal(block.id, { content })}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BlockFields({
  block,
  onChange,
}: {
  block: Block;
  onChange: (content: Record<string, unknown>) => void;
}) {
  const content = (block.content ?? {}) as Record<string, unknown>;

  if (block.type === "richtext") {
    return (
      <RichTextEditor
        value={(content.type === "doc" ? content : emptyDoc) as JSONContent}
        onChange={(doc) => onChange(doc as unknown as Record<string, unknown>)}
      />
    );
  }

  if (block.type === "hero") {
    const primary = (content.primaryCta ?? {}) as { label?: string; href?: string };
    const secondary = (content.secondaryCta ?? {}) as {
      label?: string;
      href?: string;
    };
    return (
      <>
        <div className="form-row two">
          <div className="form-row">
            <label>Eyebrow</label>
            <input
              value={String(content.eyebrow ?? "")}
              onChange={(e) => onChange({ ...content, eyebrow: e.target.value })}
            />
          </div>
          <div className="form-row">
            <label>Headline</label>
            <input
              value={String(content.headline ?? "")}
              onChange={(e) => onChange({ ...content, headline: e.target.value })}
            />
          </div>
        </div>
        <div className="form-row">
          <label>Subheadline</label>
          <textarea
            value={String(content.subheadline ?? "")}
            onChange={(e) => onChange({ ...content, subheadline: e.target.value })}
          />
        </div>
        <div className="form-row two">
          <div className="form-row">
            <label>Primary CTA label</label>
            <input
              value={primary.label ?? ""}
              onChange={(e) =>
                onChange({
                  ...content,
                  primaryCta: { ...primary, label: e.target.value },
                })
              }
            />
          </div>
          <div className="form-row">
            <label>Primary CTA href</label>
            <input
              value={primary.href ?? ""}
              onChange={(e) =>
                onChange({
                  ...content,
                  primaryCta: { ...primary, href: e.target.value },
                })
              }
            />
          </div>
        </div>
        <div className="form-row two">
          <div className="form-row">
            <label>Secondary CTA label</label>
            <input
              value={secondary.label ?? ""}
              onChange={(e) =>
                onChange({
                  ...content,
                  secondaryCta: { ...secondary, label: e.target.value },
                })
              }
            />
          </div>
          <div className="form-row">
            <label>Secondary CTA href</label>
            <input
              value={secondary.href ?? ""}
              onChange={(e) =>
                onChange({
                  ...content,
                  secondaryCta: { ...secondary, href: e.target.value },
                })
              }
            />
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="form-row">
      <label>Structured JSON</label>
      <textarea
        value={JSON.stringify(content, null, 2)}
        onChange={(e) => {
          try {
            onChange(JSON.parse(e.target.value));
          } catch {
            // keep typing until valid JSON
          }
        }}
        style={{ minHeight: 220, fontFamily: "ui-monospace, monospace" }}
      />
      <p className="muted">
        Features, stats, FAQ, and CTA blocks use structured JSON. Invalid JSON is
        ignored until it parses.
      </p>
    </div>
  );
}
