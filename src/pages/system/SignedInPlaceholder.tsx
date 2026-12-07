// Temporary landing spot after sign-in until the role areas are built (Phases 5 to 9).
import { Link, Navigate, useNavigate } from "react-router";
import { Logo } from "@/components/domain/logo";
import { Button } from "@/components/ui/button";
import { useSession } from "@/app/session";
import { ROLE_LABEL } from "@/lib/rules";

export function SignedInPlaceholder({ area }: { area: string }) {
  const { session, signOut } = useSession();
  const nav = useNavigate();
  if (!session) return <Navigate to="/login" replace />;
  if (session.mustChangePassword) return <Navigate to="/set-password" replace />;
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="flex h-14 items-center border-b border-rule bg-surface px-8"><Link to="/" aria-label="CARE Cruise home"><Logo size="sm" /></Link></header>
      <main className="mx-auto flex w-full max-w-dialog flex-1 flex-col justify-center gap-4 px-6">
        <h1 className="text-lg font-medium text-ink">Signed in as {session.displayName}</h1>
        <p className="text-base text-ink-2">Role: {ROLE_LABEL[session.role]}. The {area} is built in a later phase; this page stands in for it.</p>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => { signOut(); nav("/login"); }}>Sign out</Button>
          <Button variant="ghost" asChild><Link to="/design-system">Open the style guide</Link></Button>
        </div>
      </main>
    </div>
  );
}
