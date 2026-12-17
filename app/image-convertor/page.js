import { ToolComingSoon } from "@/components/tool-coming-soon";

export const metadata = {
  title: "Image Converter — Planned",
  description:
    "The ImageX browser-based image converter is planned and is not available yet.",
  alternates: { canonical: "/image-convertor" },
  robots: { index: false, follow: false },
};

export default function ImageConvertorPage() {
  return (
    <ToolComingSoon
      title="Image converter"
      description="Convert supported image formats with an honest preview of your output."
      phase="4"
    />
  );
}
