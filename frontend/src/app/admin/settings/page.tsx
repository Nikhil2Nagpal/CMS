"use client";

import { FormEvent, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";
import { selectAuth } from "@/store/authSlice";
import type { SiteSettings } from "@/types/cms";

export default function AdminSettingsPage() {
  const { token } = useAppSelector(selectAuth);
  const [settings, setSettings] = useState<SiteSettings>({});
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    apiFetch<SiteSettings>("/settings", { token })
      .then(setSettings)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed"));
  }, [token]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    try {
      const data = await apiFetch<SiteSettings>("/settings", {
        method: "PUT",
        token,
        body: settings,
      });
      setSettings(data);
      setMessage("Settings saved — public site will pick them up on next load.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    }
  }

  return (
    <div>
      <div className="admin-topbar">
        <div>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)" }}>Settings</h1>
          <p className="muted" style={{ margin: "0.35rem 0 0" }}>
            Global site branding and footer content.
          </p>
        </div>
      </div>

      <form className="admin-card form-grid" onSubmit={onSubmit}>
        <div className="form-row two">
          <div className="form-row">
            <label>Site name</label>
            <input
              value={String(settings.siteName ?? "")}
              onChange={(e) =>
                setSettings((s) => ({ ...s, siteName: e.target.value }))
              }
            />
          </div>
          <div className="form-row">
            <label>Contact email</label>
            <input
              value={String(settings.contactEmail ?? "")}
              onChange={(e) =>
                setSettings((s) => ({ ...s, contactEmail: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="form-row">
          <label>Tagline</label>
          <input
            value={String(settings.tagline ?? "")}
            onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
          />
        </div>
        <div className="form-row">
          <label>Footer text</label>
          <textarea
            value={String(settings.footerText ?? "")}
            onChange={(e) =>
              setSettings((s) => ({ ...s, footerText: e.target.value }))
            }
          />
        </div>
        <div className="form-row two">
          <div className="form-row">
            <label>Nav CTA label</label>
            <input
              value={String(settings.navCtaLabel ?? "")}
              onChange={(e) =>
                setSettings((s) => ({ ...s, navCtaLabel: e.target.value }))
              }
            />
          </div>
          <div className="form-row">
            <label>Nav CTA href</label>
            <input
              value={String(settings.navCtaHref ?? "")}
              onChange={(e) =>
                setSettings((s) => ({ ...s, navCtaHref: e.target.value }))
              }
            />
          </div>
        </div>
        {message ? <p className="muted">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
        <button className="btn btn-primary" type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
