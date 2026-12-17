import { Aperture } from "lucide-react";

export function Brand({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-ink text-moss">
        <Aperture aria-hidden="true" size={20} strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="text-[1.25rem] font-bold tracking-[-0.06em] text-ink">
          image<span className="brand-mark-accent">x</span>
        </span>
      )}
    </span>
  );
}
