// Forced password change on first sign-in (MUST_CHANGE_PASSWORD = 'T'). Rules are checked live and on submit.
import * as React from "react";
import { Navigate, useNavigate } from "react-router";
import { Check, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/input";
import { ErrorSummary } from "@/components/domain/states";
import { cn } from "@/lib/cn";
import * as db from "@/mock/data";
import { homeFor, useSession } from "@/app/session";
import { AuthLayout } from "./AuthLayout";
import { DEMO_PASSWORD } from "./LoginPage";

export function SetPasswordPage() {
  const { session, update, signOut } = useSession();
  const nav = useNavigate();
  const [pw, setPw] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => { document.title = "Choose a new password, CARE Cruise"; }, []);

  if (!session) return <Navigate to="/login" replace />;
  if (!session.mustChangePassword && !busy) return <Navigate to={homeFor(session.role)} replace />;

  const pax = session.passengerId ? db.passengers.find((p) => p.passengerId === session.passengerId) : undefined;
  const dob = pax ? pax.dateOfBirth.split("-").reverse().join("") : null;
  const rules = [
    { id: "len", ok: pw.length >= 10, label: "At least 10 characters" },
    { id: "mix", ok: /[A-Za-z]/.test(pw) && /\d/.test(pw), label: "A letter and a number" },
    { id: "own", ok: pw.length > 0 && !pw.toLowerCase().includes(session.username.split("@")[0].toLowerCase()) && (!dob || !pw.includes(dob)), label: pax ? "Not your username or date of birth" : "Not your username" },
  ];
  const allOk = rules.every((r) => r.ok);
  const match = confirm.length > 0 && pw === confirm;
  const errors = submitted ? [
    ...(!allOk ? [{ fieldId: "new-pw", message: "The new password does not meet every rule." }] : []),
    ...(!match ? [{ fieldId: "confirm-pw", message: "The two passwords do not match." }] : []),
  ] : [];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (!allOk || !match) return;
    setBusy(true);
    setTimeout(() => { update({ mustChangePassword: false }); nav(homeFor(session!.role), { replace: true }); }, 600);
  }

  return (
    <AuthLayout>
      <h1 className="font-display text-h2 text-ink">Choose a new password</h1>
      <p className="mt-2 text-base text-ink-2">
        {pax ? `Welcome aboard, ${pax.firstName}. Your first password was your date of birth.` : `Welcome, ${session.displayName.split(" ")[0]}. You signed in with a temporary password.`} Choose your own to continue.
      </p>
      <div className="mt-6"><ErrorSummary errors={errors} /></div>
      <form onSubmit={submit} noValidate className="mt-6 flex flex-col gap-2">
        <input type="text" name="username" autoComplete="username" value={session.username} readOnly hidden />
        <Field id="new-pw" label="New password" error={submitted && !allOk ? "Meet every rule below." : undefined}>
          <PasswordInput autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} className="h-11" autoFocus />
        </Field>
        <ul className="-mt-1 mb-3 list-none space-y-1.5 p-0" aria-label="Password rules">
          {rules.map((r) => (
            <li key={r.id} className={cn("flex items-center gap-2 text-sm transition-colors duration-(--dur-short)", r.ok ? "text-success" : "text-ink-2")}>
              {r.ok ? <Check className="size-4" aria-hidden /> : <Circle className="size-4 text-muted" aria-hidden />}
              {r.label}<span className="sr-only">{r.ok ? ", met" : ", not met yet"}</span>
            </li>
          ))}
        </ul>
        <Field id="confirm-pw" label="Confirm new password" error={submitted && !match ? "The two passwords do not match." : undefined}>
          <PasswordInput autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-11" />
        </Field>
        <Button type="submit" size="xl" variant="primary" loading={busy} className="mt-2 w-full">{busy ? "Saving" : "Save and continue"}</Button>
      </form>
      <button type="button" onClick={() => { signOut(); nav("/login"); }} className="mt-6 text-base text-sea underline-offset-4 hover:underline">Sign out instead</button>
      <p className="mt-10 border-t border-rule pt-5 text-sm text-muted">Mockup only. Any password that meets the rules is accepted; afterwards sign in with {DEMO_PASSWORD}.</p>
    </AuthLayout>
  );
}
