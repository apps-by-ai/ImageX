import Link from "next/link";
import { Brand } from "@/components/brand";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-shell site-footer-inner">
        <div>
          <Link href="/" aria-label="ImageX home">
            <Brand />
          </Link>
          <p className="site-footer-copy">
            Useful image tools. Your files stay yours.
          </p>
        </div>
        <div className="site-footer-links">
          <Link href="/#tools">Tools</Link>
          <Link href="/#privacy">Privacy</Link>
          <Link href="/#faqs">FAQs</Link>
        </div>
        <p className="site-footer-copy site-copyright">© {new Date().getFullYear()} ImageX</p>
      </div>
    </footer>
  );
}
