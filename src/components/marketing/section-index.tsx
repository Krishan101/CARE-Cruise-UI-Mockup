// Section index (from the Veloria reference): a numbered rail fixed to the right edge that marks the section in
// view and jumps to any section. It sits on its own small surface so it reads over the dark hero and the light
// sections alike.
import * as React from "react";
import { cn } from "@/lib/cn";

export function SectionIndex({ sections, onJump }: { sections: [id: string, label: string][]; onJump: (id: string) => void }) {
  const [active, setActive] = React.useState(sections[0][0]);
  // Only where the right gutter has room for it (it would cover content on narrower screens)
  const [room, setRoom] = React.useState(() => window.matchMedia("(min-width: 1400px)").matches);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1400px)");
    const on = () => setRoom(mq.matches); mq.addEventListener("change", on); return () => mq.removeEventListener("change", on);
  }, []);
  React.useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [sections]);
  if (!room) return null;
  return (
    <nav aria-label="Sections" className="fixed top-1/2 right-4 z-(--z-sticky) -translate-y-1/2">
      <ol className="flex list-none flex-col items-end gap-1 rounded-md border border-rule bg-surface p-1.5 shadow-card">
        {sections.map(([id, label], i) => {
          const on = id === active;
          return (
            <li key={id} className="relative">
              <button type="button" onClick={() => onJump(id)} aria-current={on ? "true" : undefined}
                className={cn("group flex h-7 items-center gap-2 rounded-xs px-2 text-xs transition-colors duration-(--dur-short) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  on ? "bg-navy-700 text-white" : "text-muted hover:bg-paper-2 hover:text-ink")}>
                {/* The label shows for the current section, and on hover or focus for the others */}
                <span className={cn("pointer-events-none absolute right-full mr-2 rounded-xs bg-navy-900 px-2 py-1 whitespace-nowrap text-white shadow-overlay", "hidden group-hover:block group-focus-visible:block")}>{label}</span>
                <span className="font-mono tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
