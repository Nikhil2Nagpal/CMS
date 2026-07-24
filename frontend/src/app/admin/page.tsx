"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectAuth } from "@/store/authSlice";
import { loadDashboard, selectContent } from "@/store/contentSlice";

export default function AdminDashboardPage() {
  const dispatch = useAppDispatch();
  const { token, user } = useAppSelector(selectAuth);
  const { dashboard } = useAppSelector(selectContent);

  useEffect(() => {
    if (token) dispatch(loadDashboard(token));
  }, [dispatch, token]);

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Dashboard</h1>
          <p className="muted" style={{ margin: "0.35rem 0 0" }}>
            Welcome back{user ? `, ${user.name}` : ""}.
          </p>
        </div>
        <Link className="btn btn-primary" href="/admin/pages">
          Manage pages
        </Link>
      </div>

      <div className="stats-cards">
        <div className="admin-card stat-card">
          <h3>Pages</h3>
          <p>{dashboard?.pages ?? "—"}</p>
        </div>
        <div className="admin-card stat-card">
          <h3>Published</h3>
          <p>{dashboard?.published ?? "—"}</p>
        </div>
        <div className="admin-card stat-card">
          <h3>Drafts</h3>
          <p>{dashboard?.drafts ?? "—"}</p>
        </div>
        <div className="admin-card stat-card">
          <h3>Blocks</h3>
          <p>{dashboard?.blocks ?? "—"}</p>
        </div>
      </div>

      <div className="admin-card">
        <h2 style={{ marginTop: 0, fontFamily: "var(--font-display)" }}>
          Recently updated
        </h2>
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {(dashboard?.recentPages ?? []).map((page) => (
              <tr key={page.id}>
                <td>
                  <Link href={`/admin/pages/${page.id}`}>{page.title}</Link>
                </td>
                <td>/{page.slug === "home" ? "" : page.slug}</td>
                <td>
                  <span className={`badge ${page.status}`}>{page.status}</span>
                </td>
                <td>{new Date(page.updatedAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
