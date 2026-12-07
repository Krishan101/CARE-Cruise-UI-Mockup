// Change password from the account menu (all roles, handoff section 4). Mockup: nothing is stored.
import * as React from "react";
import { Check, Circle } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { cn } from "@/lib/cn";

export function ChangePasswordDialog({ open, onOpenChange, username }: { open: boolean; onOpenChange: (o: boolean) => void; username: string }) {
  const [current, setCurrent] = React.useState("");
  const [pw, setPw] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  React.useEffect(() => { if (!open) { setCurrent(""); setPw(""); setConfirm(""); setTried(false); setBusy(false); } }, [open]);
  const rules = [
    { ok: pw.length >= 10, label: "At least 10 characters" },
    { ok: /[A-Za-z]/.test(pw) && /\d/.test(pw), label: "A letter and a number" },
    { ok: pw.length > 0 && !pw.toLowerCase().includes(username.split("@")[0].toLowerCase()), label: "Not your username" },
    { ok: pw.length > 0 && pw !== current, label: "Different from your current password" },
  ];
  const ok = rules.every((r) => r.ok) && current.length > 0 && pw === confirm;
  function submit(e: React.FormEvent) {
    e.preventDefault(); setTried(true);
    if (!ok) return;
    setBusy(true);
    setTimeout(() => { onOpenChange(false); toast.success("Password changed", { description: "Use it the next time you sign in." }); }, 500);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Change password</DialogTitle>
        <DialogDescription>You stay signed in on this device.</DialogDescription>
        <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-2">
          <Field id="cp-current" label="Current password" error={tried && !current ? "Enter your current password." : undefined}>
            <PasswordInput autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} />
          </Field>
          <Field id="cp-new" label="New password" error={tried && !rules.every((r) => r.ok) ? "Meet every rule below." : undefined}>
            <PasswordInput autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
          </Field>
          <ul className="-mt-1 mb-2 list-none space-y-1 p-0">
            {rules.map((r) => (
              <li key={r.label} className={cn("flex items-center gap-2 text-sm", r.ok ? "text-success" : "text-ink-2")}>
                {r.ok ? <Check className="size-4" aria-hidden /> : <Circle className="size-4 text-muted" aria-hidden />}{r.label}
              </li>
            ))}
          </ul>
          <Field id="cp-confirm" label="Confirm new password" error={tried && pw !== confirm ? "The two passwords do not match." : undefined}>
            <PasswordInput autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          <DialogFooter className="mt-2">
            <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
            <Button type="submit" variant="primary" loading={busy}>{busy ? "Saving" : "Change password"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
