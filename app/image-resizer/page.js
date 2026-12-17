import { ToolComingSoon } from "@/components/tool-coming-soon";

export const metadata = {
  title: "Image Resizer — Planned",
  description:
    "The ImageX browser-based image resizer is planned and is not available yet.",
  alternates: { canonical: "/image-resizer" },
  robots: { index: false, follow: false },
};

export default function ImageResizerPage() {
  return (
    <ToolComingSoon
      title="Image resizer"
      description="Set image dimensions for the places you share, publish, and store your photos."
      phase="3"
    />
  );
}
