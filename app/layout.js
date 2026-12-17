import "./globals.css";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const themeInitScript = `(()=>{try{const saved=localStorage.getItem("imagex-theme");const systemDark=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=saved==="dark"||saved==="light"?saved:systemDark?"dark":"light"}catch{document.documentElement.dataset.theme="light"}})()`;

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ImageX — Free Online Image Tools",
    template: "%s | ImageX",
  },
  description:
    "Start with ImageX’s free online image compressor for JPG, PNG, and WebP. Images are processed in your browser without an upload step.",
  applicationName: SITE_NAME,
  icons: {
    icon: "/favicon.svg",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "ImageX",
    title: "ImageX — Free Online Image Tools",
    description:
      "Start with free browser-based image compression for JPG, PNG, and WebP. No image upload is required.",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "ImageX — Free Online Image Tools",
    description:
      "Start with free browser-based image compression for JPG, PNG, and WebP. No image upload is required.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f8f4",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
