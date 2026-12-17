import Link from "next/link";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  return (
    <header className="site-header">
      <div className="page-shell site-header-inner">
        <Link href="/" aria-label="ImageX home">
          <Brand />
        </Link>
        <nav aria-label="Main navigation" className="site-nav">
          <Link className="site-nav-link" href="/image-compressor">Image compressor</Link>
          <Link className="site-nav-link site-nav-secondary" href="/#how-it-works">How it works</Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
