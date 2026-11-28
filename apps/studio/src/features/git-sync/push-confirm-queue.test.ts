import { describe, expect, it } from "bun:test";
import type { PushRequest } from "@/features/assistant/tools/git-tools";
import { PushConfirmQueue } from "./push-confirm-queue";

const req: PushRequest = {
  projectId: "id",
  project: "p",
  repo: "o/r",
  branch: "main",
  folder: "c",
  message: "m",
  upserts: ["a.ts"],
  deletes: [],
};

describe("PushConfirmQueue", () => {
  it("resolves the request with the user's answer and closes it", async () => {
    const q = new PushConfirmQueue();
    const pending = q.request(req, new AbortController().signal);
    expect(q.current()).toEqual(req);
    q.answer({ message: "edited" });
    expect(await pending).toEqual({ message: "edited" });
    expect(q.current()).toBeNull();
  });

  it("resolves a second request null while one is open", async () => {
    const q = new PushConfirmQueue();
    void q.request(req, new AbortController().signal);
    expect(await q.request({ ...req, message: "second" }, new AbortController().signal)).toBeNull();
    expect(q.current()?.message).toBe("m");
  });

  it("an abort resolves null, closes the dialog, and a later answer is ignored", async () => {
    const q = new PushConfirmQueue();
    const ctl = new AbortController();
    const pending = q.request(req, ctl.signal);
    ctl.abort();
    expect(await pending).toBeNull();
    expect(q.current()).toBeNull();
    q.answer({ message: "late" });
    expect(q.current()).toBeNull();
  });

  it("an already aborted signal resolves null without opening", async () => {
    const q = new PushConfirmQueue();
    const ctl = new AbortController();
    ctl.abort();
    expect(await q.request(req, ctl.signal)).toBeNull();
    expect(q.current()).toBeNull();
  });

  it("notifies subscribers on open and close", async () => {
    const q = new PushConfirmQueue();
    let calls = 0;
    const off = q.subscribe(() => calls++);
    const pending = q.request(req, new AbortController().signal);
    q.answer(null);
    await pending;
    off();
    expect(calls).toBe(2);
  });
});
