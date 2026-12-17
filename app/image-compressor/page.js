import { ImageCompressorTool } from "@/components/tools/image-compressor";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata = {
  title: { absolute: "Free Image Compressor Online | ImageX" },
  description:
    "Compress JPG, PNG, and WebP images online for free. Adjust quality and size, manage supported JPEG EXIF metadata, and process files in your browser without uploading them.",
  alternates: { canonical: "/image-compressor" },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/image-compressor`,
    siteName: SITE_NAME,
    title: "Free Image Compressor Online | ImageX",
    description:
      "Compress JPG, PNG, and WebP images privately in your browser, with quality and JPEG metadata controls.",
  },
  twitter: {
    card: "summary",
    title: "Free Image Compressor Online | ImageX",
    description:
      "Compress JPG, PNG, and WebP images privately in your browser, with quality and JPEG metadata controls.",
  },
  robots: { index: true, follow: true },
};

const faqs = [
  {
    question: "Are my images uploaded to a server?",
    answer:
      "No. ImageX processes selected files in your browser. The files and their metadata are not sent to an ImageX server or external image service.",
  },
  {
    question: "Which image formats can I compress?",
    answer:
      "The compressor accepts JPG and JPEG, PNG, and WebP images. It checks both the file contents and file type before processing.",
  },
  {
    question: "Does the quality slider affect PNG images?",
    answer:
      "No. PNG uses lossless encoding, so the JPEG and WebP quality slider does not apply. A target file size may reduce dimensions when needed, while PNG encoding remains lossless.",
  },
  {
    question: "What does Preserve Metadata (EXIF) keep?",
    answer:
      "When enabled for JPEG output, ImageX copies supported EXIF metadata such as camera and capture details, including GPS data when present. The orientation tag is normalized to 1 after the pixels are corrected. PNG and WebP EXIF preservation is not supported.",
  },
];

export default function ImageCompressorPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "ImageX Image Compressor",
    url: `${SITE_URL}/image-compressor`,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description:
      "Free online compression for JPG, PNG, and WebP with quality, target size, and supported JPEG EXIF controls.",
  };
  const faqData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }} />
      <section className="compressor-intro page-shell">
        <div className="compressor-breadcrumb"><a href="/">Home</a><span>/</span><span>Image compressor</span></div>
        <div className="compressor-intro-copy">
          <p className="eyebrow">Free browser-based image tool</p>
          <h1>Free online image compressor</h1>
          <p className="section-copy">Reduce JPG, PNG, and WebP file sizes with clear controls for image quality, target size, dimensions, and JPEG EXIF metadata. Your images are processed on this device.</p>
        </div>
      </section>
      <div className="page-shell compressor-page-shell"><ImageCompressorTool /></div>
      <section className="compressor-content-section">
        <div className="page-shell compressor-content-grid">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 className="section-title">A smaller image, with the details in view.</h2>
          </div>
          <div className="compressor-content-copy">
            <p>Choose a supported image and set your preferred quality or an optional maximum file size. ImageX validates and decodes the file, reads JPEG orientation before compression, then normalizes the image pixels before creating the output.</p>
            <p>JPEG and WebP use lossy quality settings. PNG stays lossless; a requested size target may require reducing its dimensions. Results show the original and output sizes and dimensions so you can check the change before downloading.</p>
            <p>Metadata is removed by default. If you enable preservation, supported JPEG EXIF data can include the camera model, capture time, camera settings, and GPS coordinates. The output orientation is normalized to 1 to prevent a second rotation.</p>
          </div>
        </div>
      </section>
      <section className="compressor-faq-section">
        <div className="page-shell compressor-faq-layout">
          <div><p className="eyebrow">Image compressor FAQ</p><h2 className="section-title">Clear answers before you save.</h2></div>
          <div className="faq-list">
            {faqs.map(({ question, answer }) => (
              <details className="faq-item" key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
