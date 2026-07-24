"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  fetchMe,
  hydrateToken,
  logout,
  selectAuth,
  TOKEN_STORAGE_KEY,
} from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const { user, token, bootstrapped, status } = useAppSelector(selectAuth);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? localStorage.getItem(TOKEN_STORAGE_KEY)
        : null;
    dispatch(hydrateToken(saved));
    if (saved) {
      dispatch(fetchMe(saved));
    }
  }, [dispatch]);

  useEffect(() => {
    if (!bootstrapped) return;
    if (!token && pathname !== "/admin/login") {
      router.replace("/admin/login");
    }
  }, [bootstrapped, token, pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!bootstrapped || (token && status === "loading" && !user)) {
    return (
      <div className="login-page">
        <p>Checking session…</p>
      </div>
    );
  }

  if (!token || !user) {
    return null;
  }

  return (
    <div className="admin-body">
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <Link href="/admin" className="logo">
            Lumina CMS
          </Link>
          <nav className="admin-nav">
            <Link
              href="/admin"
              className={pathname === "/admin" ? "active" : undefined}
            >
              Dashboard
            </Link>
            <Link
              href="/admin/pages"
              className={pathname?.startsWith("/admin/pages") ? "active" : undefined}
            >
              Pages
            </Link>
            <Link
              href="/admin/settings"
              className={pathname === "/admin/settings" ? "active" : undefined}
            >
              Settings
            </Link>
            <Link href="/" target="_blank">
              View site ↗
            </Link>
          </nav>
          <div style={{ marginTop: "auto" }}>
            <p className="muted" style={{ color: "#cfe0d7", padding: "0 0.5rem" }}>
              {user.name}
            </p>
            <button
              className="btn btn-small btn-ghost"
              style={{ color: "white", borderColor: "rgba(255,255,255,0.2)", margin: "0.5rem" }}
              onClick={async () => {
                await dispatch(logout());
                router.replace("/admin/login");
              }}
            >
              Logout
            </button>
          </div>
        </aside>
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
