// Sign in for staff and passengers (handoff section 4). Passengers use their booking email; staff use their username.
// Mockup only: demo accounts below the form, passwords are checked against fixed demo values.
import * as React from "react";
import { useNavigate, Navigate } from "react-router";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, PasswordInput } from "@/components/ui/input";
import { ROLE_LABEL } from "@/lib/rules";
import * as db from "@/mock/data";
import { cn } from "@/lib/cn";
import { homeFor, resolveAccount, useSession, type Session } from "@/app/session";
import { AuthLayout } from "./AuthLayout";

// Demo passwords. Accounts that must change password use their initial one:
// passengers get their date of birth as DDMMYYYY (handoff section 4), new staff get a temporary password.
export const DEMO_PASSWORD = "care2027";
const INITIAL: Record<string, string> = { "chidi.okafor": "14021992", "sam.whitfield": "Temp-2026" };
const demo = [
  { login: "maya.brooks", note: "Admin" },
  { login: "daniel.ortiz", note: "Trips and bookings" },
  { login: "priya.raman", note: "Bookings only" },
  { login: "sam.whitfield", note: "New staff, must change password" },
  { login: "anika.patel@example.com", note: "Passenger, two voyages" },
  { login: "chidi.okafor@example.com", note: "Passenger, first sign-in" },
  { login: "jon.amari", note: "Turned off" },
];

export function LoginPage() {
  const nav = useNavigate();
  const { session, signIn } = useSession();
  const [login, setLogin] = React.useState("");
  const [pw, setPw] = React.useState("");
  const [err, setErr] = React.useState<{ field: "login" | "pw" | "form"; msg: string } | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [forgot, setForgot] = React.useState(false);
  React.useEffect(() => { document.title = "Sign in, CARE Cruise"; }, []);

  if (session && !busy) return <Navigate to={session.mustChangePassword ? "/set-password" : homeFor(session.role)} replace />;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!login.trim()) return setErr({ field: "login", msg: "Enter your email or username." });
    if (!pw) return setErr({ field: "pw", msg: "Enter your password." });
    setErr(null); setBusy(true);
    setTimeout(() => {
      const r = resolveAccount(login);
      if ("error" in r) {
        setBusy(false);
        return setErr(r.error === "inactive"
          ? { field: "form", msg: "This account is turned off. Ask a CARE admin to turn it back on." }
          : { field: "login", msg: "No account uses that email or username. Check the spelling, or ask your booking agent." });
      }
      const key = r.username.split("@")[0];
      const pax = r.passengerId ? db.passengers.find((p) => p.passengerId === r.passengerId) : undefined;
      // First passwords: passengers use their date of birth (DDMMYYYY); new staff use the temporary one an admin gave them.
      const expected = r.mustChangePassword ? (INITIAL[key] ?? (pax ? pax.dateOfBirth.split("-").reverse().join("") : null)) : DEMO_PASSWORD;
      if (expected !== null && pw !== expected) { setBusy(false); return setErr({ field: "pw", msg: "That password does not match. Try again, or see Forgot password below." }); }
      signIn(r as Session);
      nav(r.mustChangePassword ? "/set-password" : homeFor(r.role), { replace: true });
    }, 600);
  }

  function fill(l: string) {
    setLogin(l);
    const key = l.split("@")[0];
    setPw(INITIAL[key] ?? DEMO_PASSWORD);
    setErr(null);
  }

  return (
    <AuthLayout>
      <h1 className="font-display text-h2 text-ink">Sign in</h1>
      <p className="mt-2 text-base text-ink-2">Guests use the email on their booking. Staff use their CARE username.</p>
      {err?.field === "form" ? <p role="alert" className="mt-6 rounded-md bg-danger-soft px-4 py-3 text-base text-ink">{err.msg}</p> : null}
      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-2">
        <Field id="login" label="Email or username" error={err?.field === "login" ? err.msg : undefined}>
          <Input name="username" autoComplete="username" value={login} onChange={(e) => setLogin(e.target.value)} className="h-11" autoFocus />
        </Field>
        <Field id="password" label="Password" error={err?.field === "pw" ? err.msg : undefined}>
          <PasswordInput name="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} className="h-11" />
        </Field>
        <Button type="submit" size="xl" variant="primary" loading={busy} className="mt-2 w-full">{busy ? "Signing in" : "Sign in"}</Button>
      </form>

      <div className="mt-6">
        <button type="button" onClick={() => setForgot((f) => !f)} aria-expanded={forgot} aria-controls="forgot" className="text-base text-sea underline-offset-4 hover:underline">Forgot password</button>
        {forgot ? (
          <div id="forgot" className="mt-3 rounded-md border border-rule bg-surface px-4 py-3 text-base text-ink-2">
            CARE does not reset passwords by email. Staff, ask a CARE admin. Guests, ask your booking agent. Either one sets a temporary password that you change the first time you sign in.
          </div>
        ) : null}
      </div>

      <DemoAccounts onPick={fill} />
    </AuthLayout>
  );
}

function DemoAccounts({ onPick }: { onPick: (login: string) => void }) {
  const [open, setOpen] = React.useState(true);
  return (
    <section className="mt-10 border-t border-rule pt-5" aria-labelledby="demo-title">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between text-left">
        <span id="demo-title" className="text-sm font-medium text-ink">Demo accounts</span>
        <ChevronDown className={cn("size-4 text-muted transition-transform duration-(--dur-short)", open && "rotate-180")} aria-hidden />
      </button>
      {open ? (
        <>
          <p className="mt-1 text-sm text-muted">Mockup only. Pick one to fill the form. Password is {DEMO_PASSWORD} unless shown.</p>
          <ul className="mt-3 list-none divide-y divide-rule p-0">
            {demo.map((d) => {
              const r = resolveAccount(d.login);
              const key = d.login.split("@")[0];
              return (
                <li key={d.login}>
                  <button type="button" onClick={() => onPick(d.login)} className="-mx-1 flex w-full items-center justify-between gap-4 rounded-xs px-1 py-2 text-left hover:bg-paper-2">
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-sm text-ink">{d.login}</span>
                      <span className="block text-xs text-muted">{"error" in r ? d.note : `${ROLE_LABEL[r.role]}${d.note !== ROLE_LABEL[r.role] ? `, ${d.note.toLowerCase().replace(/^passenger, /, "")}` : ""}`}</span>
                    </span>
                    {INITIAL[key] ? <span className="font-mono text-xs text-ink-2">{INITIAL[key]}</span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}
    </section>
  );
}
