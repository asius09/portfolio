"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IconCheck,
  IconDownload,
  IconExternalLink,
  IconLink,
} from "@tabler/icons-react";
import "@/app/portfolio.css";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { profile } from "@/data/profile";
import s from "./ResumeViewer.module.css";

export function ResumeViewer() {
  const [copied, setCopied] = useState(false);
  const [loaded, setLoaded] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Ignore clipboard failures in restricted contexts. */
    }
  }

  return (
    <div id="top" className={s.shell}>
      <header className={`mast ${s.header}`}>
        <Link href="/" className="brand">
          asius.
        </Link>

        <nav className={`utilities ${s.actions}`} aria-label="Resume actions">
          <Button type="button" variant="outline" onClick={handleCopy}>
            {copied ? (
              <IconCheck size={15} aria-hidden />
            ) : (
              <IconLink size={15} aria-hidden />
            )}
            <span>{copied ? "Copied" : "Copy link"}</span>
          </Button>

          <Button variant="outline" asChild>
            <a
              href={profile.resumeDocUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconExternalLink size={15} aria-hidden />
              <span>Google Docs</span>
            </a>
          </Button>

          <Button variant="default" asChild>
            <a
              href={profile.resumeExportUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconDownload size={15} aria-hidden />
              <span>Download PDF</span>
            </a>
          </Button>

          <ThemeToggle />
        </nav>
      </header>

      <main id="main" className={s.stage}>
        <div className={s.metaRow}>
          <h1 className={s.title}>{profile.name} — Resume</h1>
          <p className={s.subtitle}>
            {profile.role} · {profile.location}
          </p>
        </div>

        <div className={s.frameWrap} data-loaded={loaded}>
          {!loaded && (
            <div className={s.loading} aria-hidden="true">
              Loading resume…
            </div>
          )}
          <iframe
            title={`${profile.name} Resume`}
            src={profile.resumePreviewUrl}
            className={s.iframe}
            onLoad={() => setLoaded(true)}
          />
        </div>
      </main>
    </div>
  );
}
