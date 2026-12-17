import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  FileImage,
  ImageDown,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  WandSparkles,
} from "lucide-react";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = {
  title: { absolute: "Free Online Image Tools | ImageX" },
  description:
    "Start with ImageX’s free online image compressor. Reduce JPG, PNG, and WebP files privately in your browser, without uploading them.",
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Free Online Image Tools | ImageX",
    description:
      "Start with free, private image compression for JPG, PNG, and WebP. Your images stay in your browser.",
  },
  twitter: {
    card: "summary",
    title: "Free Online Image Tools | ImageX",
    description:
      "Start with free, private image compression for JPG, PNG, and WebP. Your images stay in your browser.",
  },
  robots: { index: true, follow: true },
};

const tools = [
  {
    number: "01",
    title: "Image compressor",
    description: "Compress JPG, PNG, and WebP on your device with clear quality and metadata controls.",
    icon: ImageDown,
    status: "Available",
    className: "tool-card-featured",
    href: "/image-compressor",
  },
  {
    number: "02",
    title: "Image resizer",
    description: "Set the dimensions you need for sharing, publishing, or storing.",
    icon: RefreshCw,
    status: "Planned",
    className: "",
  },
  {
    number: "03",
    title: "Image converter",
    description: "Convert supported image formats in a few clear steps.",
    icon: FileImage,
    status: "Planned",
    className: "",
  },
];

const faqs = [
  {
    question: "Do my images get uploaded?",
    answer:
      "No. The image compressor processes selected files in your browser. Your image files are not sent to an ImageX server or an external image-processing service.",
  },
  {
    question: "Is ImageX free to use?",
    answer:
      "Yes. ImageX is planned as a free toolkit with no account requirement or artificial daily usage limits.",
  },
  {
    question: "Which tools are ready today?",
    answer:
      "Image compression is available now for JPG, PNG, and WebP. Image resizing and conversion are still planned and are not available yet.",
  },
];

function ToolCard({ tool }) {
  const { number, title, description, icon: Icon, status, className, href } = tool;
  const cardContent = (
    <>
      <div className="tool-card-top">
        <span className="tool-icon"><Icon aria-hidden="true" size={20} /></span>
        <span className={`tool-status ${status === "Available" ? "status-active" : ""}`}>{status}</span>
      </div>
      <span className="tool-number">TOOL {number}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="tool-link">
        {href ? "Open image compressor" : "On the roadmap"}
        <ArrowRight aria-hidden="true" size={16} />
      </span>
    </>
  );

  if (href) {
    return (
      <Link className={`tool-card tool-card-link ${className}`} href={href} key={number}>
        {cardContent}
      </Link>
    );
  }

  return <article className={`tool-card ${className}`} key={number}>{cardContent}</article>;
}

export default function HomePage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ImageX",
    url: SITE_URL,
    description:
      "A free online image toolkit starting with private browser-based image compression.",
    publisher: {
      "@type": "Organization",
      name: "ImageX",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <section className="hero-section overflow-hidden">
        <div className="page-shell hero-grid">
          <div className="hero-copy">
            <h1>
              Compress images.
              <br />
              <span>Keep them private.</span>
            </h1>
            <p className="hero-description">
              Reduce JPG, PNG, and WebP file sizes in your browser. Adjust
              quality and dimensions, then download your images to your device.
            </p>
            <div className="hero-actions">
              <Link className="button-primary" href="/image-compressor">
                Open image compressor <ArrowRight aria-hidden="true" size={17} />
              </Link>
              <span className="hero-note">
                <LockKeyhole aria-hidden="true" size={15} /> Images stay on your device
              </span>
            </div>
            <div className="hero-proof">
              <span><Check aria-hidden="true" size={15} /> JPG, PNG, WebP</span>
              <span><Check aria-hidden="true" size={15} /> Adjustable quality</span>
              <span><Check aria-hidden="true" size={15} /> No file upload</span>
            </div>
          </div>
          <div className="hero-art" aria-label="Illustration of an image being optimized" role="img">
            <div className="photo-card">
              <div className="photo-sky" />
              <div className="photo-sun" />
              <div className="photo-mountain back" />
              <div className="photo-mountain front" />
            </div>
            <div className="optimize-card">
              <span className="optimize-icon"><LockKeyhole aria-hidden="true" size={17} /></span>
              <span><strong>Processed on your device</strong><small>No server upload</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className="tools-section section-space" id="tools">
        <div className="page-shell">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">The toolkit</p>
              <h2 className="section-title">The essentials, all in one place.</h2>
              <p className="section-copy">
                Start with the image compressor. More image tools are planned,
                and will appear here when they are ready to use.
              </p>
            </div>
          </div>
          <div className="tool-grid">
            {tools.map((tool) => <ToolCard tool={tool} key={tool.number} />)}
          </div>
        </div>
      </section>

      <section className="privacy-section section-space" id="privacy">
        <div className="page-shell privacy-grid">
          <div className="privacy-visual">
            <div className="privacy-ring ring-outer" />
            <div className="privacy-ring ring-inner" />
            <div className="privacy-lock"><ShieldCheck aria-hidden="true" size={38} strokeWidth={1.6} /></div>
            <div className="privacy-chip chip-one"><span /> Your device</div>
            <div className="privacy-chip chip-two"><LockKeyhole aria-hidden="true" size={13} /> Private</div>
          </div>
          <div className="privacy-copy">
            <p className="eyebrow">Private by design</p>
            <h2 className="section-title">Your files stay yours.</h2>
            <p className="section-copy">
              ImageX is designed so image processing happens right in your
              browser. Your photos aren’t sent to a server, and you stay in
              control of your files throughout the process.
            </p>
            <ul className="privacy-list">
              <li><Check aria-hidden="true" size={17} /> Images processed on your device</li>
              <li><Check aria-hidden="true" size={17} /> No account or upload step</li>
              <li><Check aria-hidden="true" size={17} /> Clear controls for your image data</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="steps-section section-space" id="how-it-works">
        <div className="page-shell">
          <div className="center-heading">
            <p className="eyebrow">Simple when it’s ready</p>
            <h2 className="section-title">A clear path from image to done.</h2>
            <p className="section-copy">
              Each tool will guide you through a few straightforward steps, with
              the important settings kept in reach.
            </p>
          </div>
          <div className="steps-grid">
            <article className="step-card"><span>01</span><div className="step-symbol"><ArrowUpRight size={20} /></div><h3>Choose a tool</h3><p>Pick the image task you want to complete.</p></article>
            <article className="step-card"><span>02</span><div className="step-symbol"><WandSparkles size={20} /></div><h3>Make it yours</h3><p>Set the options that fit your image and needs.</p></article>
            <article className="step-card"><span>03</span><div className="step-symbol"><Check size={20} /></div><h3>Save your result</h3><p>Review the result and download it to your device.</p></article>
          </div>
        </div>
      </section>

      <section className="faq-section section-space" id="faqs">
        <div className="page-shell faq-layout">
          <div>
            <p className="eyebrow">Good to know</p>
            <h2 className="section-title">A few common questions.</h2>
            <p className="section-copy">We’ll keep the details straightforward as each tool becomes available.</p>
          </div>
          <div className="faq-list">
            {faqs.map(({ question, answer }) => (
              <details className="faq-item" key={question}>
                <summary>{question}<span aria-hidden="true">+</span></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="closing-section">
        <div className="page-shell closing-inner">
          <div><span className="closing-kicker">Image compression is ready</span><h2>Good image tools.<br />No extra fuss.</h2></div>
          <Link className="button-light" href="#tools">Explore the toolkit <ArrowUpRight aria-hidden="true" size={17} /></Link>
        </div>
      </section>
    </>
  );
}
