import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";

export function ToolComingSoon({ title, description, phase }) {
  return (
    <section className="page-shell tool-not-ready">
      <span className="tool-not-ready-icon"><LockKeyhole aria-hidden="true" size={21} /></span>
      <p className="eyebrow">Phase {phase} · In development</p>
      <h1>{title}</h1>
      <p className="section-copy">{description}</p>
      <p className="tool-not-ready-note">
        This tool is not available yet. ImageX will only enable processing here
        once the feature is ready to work in your browser.
      </p>
      <Link className="tool-back-link" href="/">
        <ArrowLeft aria-hidden="true" size={16} /> Back to ImageX
      </Link>
    </section>
  );
}
