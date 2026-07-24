"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/layout/SiteChrome";
import { BlockRenderer } from "@/components/content/BlockRenderer";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadPageBySlug, selectContent } from "@/store/contentSlice";

export default function DynamicPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const dispatch = useAppDispatch();
  const { currentPage, status, error } = useAppSelector(selectContent);

  useEffect(() => {
    if (slug) dispatch(loadPageBySlug(slug));
  }, [dispatch, slug]);

  return (
    <>
      <SiteHeader />
      <main className="container page-shell">
        {status === "loading" && !currentPage ? (
          <p className="loading">Loading content…</p>
        ) : null}
        {status === "failed" ? (
          <div className="error-box">
            <h1>Page not found</h1>
            <p>{error}</p>
          </div>
        ) : null}
        {currentPage?.slug === slug
          ? currentPage.blocks.map((block) => (
              <BlockRenderer key={block.id} block={block} />
            ))
          : null}
      </main>
      <SiteFooter />
    </>
  );
}
