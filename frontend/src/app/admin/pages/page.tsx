"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuth } from "@/store/authSlice";
import { loadAdminPages, selectContent } from "@/store/contentSlice";

export default function AdminPagesPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { token } = useAppSelector(selectAuth);
  const { pages } = useAppSelector(selectContent);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) dispatch(loadAdminPages(token));
  }, [dispatch, token]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    try {
      const page = await apiFetch<{ id: string }>("/content/admin/pages", {
        method: "POST",
        token,
        body: { title, slug, status: "draft", showInNav: true },
      });
      await dispatch(loadAdminPages(token));
      router.push(`/admin/pages/${page.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Pages</h1>
          <p className="muted" style={{ margin: "0.35rem 0 0" }}>
            Create and publish pages composed of content blocks.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? "Cancel" : "New page"}
        </button>
      </div>

      {showCreate ? (
        <form className="admin-card form-grid" onSubmit={onCreate} style={{ marginBottom: "1rem" }}>
          <div className="form-row two">
            <div className="form-row">
              <label>Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="form-row">
              <label>Slug</label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="about-team"
                required
              />
            </div>
          </div>
          {error ? <p className="error-text">{error}</p> : null}
          <button className="btn btn-amber" type="submit">
            Create draft
          </button>
        </form>
      ) : null}

      <div className="admin-card">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th>Blocks</th>
              <th>Status</th>
              <th>Nav</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {pages.map((page) => (
              <tr key={page.id}>
                <td>{page.title}</td>
                <td>/{page.slug === "home" ? "" : page.slug}</td>
                <td>{page.blocks?.length ?? 0}</td>
                <td>
                  <span className={`badge ${page.status}`}>{page.status}</span>
                </td>
                <td>{page.showInNav ? "Yes" : "No"}</td>
                <td>
                  <Link className="btn btn-small btn-ghost" href={`/admin/pages/${page.id}`}>
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
