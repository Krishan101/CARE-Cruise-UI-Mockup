// Destructive actions run at once and offer Undo in a toast (design.md 6: confirm or undo, never neither).
import { mutate, restore, snapshot } from "@/mock/store";
import { toast } from "./toaster";

export function withUndo(title: string, fn: () => void, description?: string) {
  const snap = snapshot();
  mutate(fn);
  toast(title, { description, duration: 8000, action: { label: "Undo", onClick: () => restore(snap) } });
}
