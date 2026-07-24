"use client";

import { useEffect } from "react";
import { SiteFooter, SiteHeader } from "@/components/layout/SiteChrome";
import { BlockRenderer } from "@/components/content/BlockRenderer";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadPageBySlug, selectContent } from "@/store/contentSlice";

export default function HomePage() {
  const dispatch = useAppDispatch();
  const { currentPage, status, error } = useAppSelector(selectContent);

  useEffect(() => {
    dispatch(loadPageBySlug("home"));
  }, [dispatch]);

  return (
    <>
      <SiteHeader />
      <main className="container page-shell">
        {status === "loading" && !currentPage ? (
          <p className="loading">Loading content…</p>
        ) : null}
        {status === "failed" ? (
          <div className="error-box">
            <h1>Unable to load page</h1>
            <p>{error}</p>
            <p className="muted">
              Ensure the API is running at{" "}
              {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api"}
            </p>
          </div>
        ) : null}
        {currentPage?.blocks?.map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
