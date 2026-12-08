// Send Hello (adapted from the Thinking Gods brief): a one-line email field with a round send button inside it.
// Sending lifts the text off as a paper plane, the pill narrows and tints, and the button turns over into a tick
// before everything runs back to rest. Driven by two states; nothing reloads. Reduced motion: instant states.
import * as React from "react";
import { Check, Send } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

const FLIGHT_MS = 620;
const HOLD_MS = 1900;

export function SendHello({ onSend, placeholder = "Your email", label }: { onSend: (email: string) => string | null; placeholder?: string; label: string }) {
  const reduce = useReducedMotion();
  const [value, setValue] = React.useState("");
  const [phase, setPhase] = React.useState<"idle" | "flying" | "sent">("idle");
  const [error, setError] = React.useState<string | null>(null);
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (phase !== "idle") return;
    const err = onSend(value.trim());
    setError(err);
    if (err) return;
    setPhase("flying");
    timers.current.push(window.setTimeout(() => setPhase("sent"), reduce ? 0 : FLIGHT_MS));
    timers.current.push(window.setTimeout(() => { setPhase("idle"); setValue(""); }, (reduce ? 0 : FLIGHT_MS) + HOLD_MS));
  }

  const flying = phase !== "idle";
  const sent = phase === "sent";
  return (
    <div>
      {/* Width changes run through Motion’s layout animation (transform based, design.md Floor 2) */}
      <motion.div layout={!reduce} transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }} className={cn("relative flex h-14 items-center rounded-full border pr-1.5 pl-5 transition-[background-color,border-color] duration-(--dur-long) ease-out has-[input:focus]:outline-2 has-[input:focus]:outline-offset-2 has-[input:focus]:outline-brass",
        sent ? "w-1/2 border-brass bg-brass/15" : "w-full border-harbor-line bg-navy-800", error && "border-danger-soft")}>
        <label htmlFor="hello-email" className="sr-only">{label}</label>
        <input id="hello-email" type="email" inputMode="email" autoComplete="email" value={value} placeholder={placeholder}
          onChange={(e) => { setValue(e.target.value); if (error) setError(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") submit(e); }}
          aria-invalid={error ? true : undefined} aria-describedby="hello-msg"
          className={cn("min-w-0 flex-1 bg-transparent text-base text-harbor placeholder:text-mist focus:outline-none transition-[opacity,transform] duration-(--dur-long) ease-out",
            flying ? "translate-x-3.5 opacity-0" : "translate-x-0 opacity-100")} />
        {/* The plane that the text becomes */}
        {phase === "flying" && !reduce ? <Send className="send-flight pointer-events-none absolute top-1/2 left-5 size-5 text-brass" aria-hidden /> : null}
        <button type="button" onClick={submit} aria-label={sent ? "Sent" : "Send"}
          className={cn("relative ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-(--dur-long) ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass",
            sent ? "scale-106 bg-brass text-navy-900" : "bg-harbor text-navy-900 hover:bg-white")}>
          {/* Two stacked icons that counter-rotate rather than crossfade */}
          <Send className={cn("absolute size-5 transition-[opacity,transform] duration-(--dur-long) ease-out", sent ? "scale-50 rotate-45 opacity-0" : "scale-100 rotate-0 opacity-100")} aria-hidden />
          <Check className={cn("absolute size-5 transition-[opacity,transform] duration-(--dur-long) ease-out", sent ? "scale-100 rotate-0 opacity-100" : "scale-50 -rotate-40 opacity-0")} aria-hidden />
        </button>
      </motion.div>
      <p id="hello-msg" className={cn("mt-2 text-sm", error ? "text-danger-soft" : "text-mist")} aria-live="polite">
        {error ?? (sent ? "Sent. In this mockup nothing leaves the page." : "An agent replies by email.")}
      </p>
    </div>
  );
}
