"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { loadPublicShell, selectContent } from "@/store/contentSlice";

export function SiteHeader() {
  const dispatch = useAppDispatch();
  const { nav, settings } = useAppSelector(selectContent);

  useEffect(() => {
    dispatch(loadPublicShell());
  }, [dispatch]);

  const siteName = settings.siteName ?? "Lumina";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo">
          {siteName}
        </Link>
        <nav className="nav">
          {nav.map((item) => (
            <Link
              key={item.id}
              href={item.slug === "home" ? "/" : `/${item.slug}`}
            >
              {item.title}
            </Link>
          ))}
        </nav>
        <Link className="btn btn-small btn-primary" href={settings.navCtaHref ?? "/admin"}>
          {settings.navCtaLabel ?? "Admin"}
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { settings } = useAppSelector(selectContent);
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p>{settings.footerText ?? "Lumina CMS"}</p>
        {settings.contactEmail ? (
          <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
        ) : null}
      </div>
    </footer>
  );
}
