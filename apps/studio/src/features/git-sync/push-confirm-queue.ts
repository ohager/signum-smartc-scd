import type { PushRequest } from "@/features/assistant/tools/git-tools";

type Answer = { message: string } | null;

/*
 * The one push confirmation the Studio can show at a time. The dialog renders
 * `current()` and calls `answer`; the git tool awaits `request`. An abort (the
 * relay's deadline) closes the dialog as denied, so nothing is pushed after the
 * agent was already told the call failed.
 */
export class PushConfirmQueue {
  private open: { req: PushRequest; resolve: (a: Answer) => void; cleanup: () => void } | null = null;
  private readonly listeners = new Set<() => void>();

  request = (req: PushRequest, signal: AbortSignal): Promise<Answer> => {
    if (this.open || signal.aborted) return Promise.resolve(null);
    return new Promise<Answer>((resolve) => {
      const onAbort = () => this.settle(null);
      signal.addEventListener("abort", onAbort, { once: true });
      this.open = { req, resolve, cleanup: () => signal.removeEventListener("abort", onAbort) };
      this.notify();
    });
  };

  current(): PushRequest | null {
    return this.open?.req ?? null;
  }

  answer(result: Answer): void {
    this.settle(result);
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  }

  private settle(result: Answer): void {
    const open = this.open;
    if (!open) return;
    this.open = null;
    open.cleanup();
    open.resolve(result);
    this.notify();
  }

  private notify(): void {
    for (const fn of [...this.listeners]) fn();
  }
}
