import { describe, expect, it } from "bun:test";
import { createAnalysisClient, type LintResult, type WorkerLike } from "./analysis-client";

class FakeWorker implements WorkerLike {
  posted: { id: number; source: string }[] = [];
  terminated = false;
  onmessage: WorkerLike["onmessage"] = null;
  onerror: WorkerLike["onerror"] = null;
  postMessage(m: unknown) {
    this.posted.push(m as { id: number; source: string });
  }
  terminate() {
    this.terminated = true;
  }
  answer(index: number, result: LintResult = { compiled: true, findings: [] }) {
    this.onmessage!({ data: { id: this.posted[index]!.id, result } });
  }
}

const setup = (opts?: { preempt?: boolean }) => {
  const workers: FakeWorker[] = [];
  const client = createAnalysisClient(() => {
    const w = new FakeWorker();
    workers.push(w);
    return w;
  }, opts);
  return { client, workers };
};

describe("analysis client", () => {
  it("resolves the result of a lone request", async () => {
    const { client, workers } = setup();
    const p = client.lint("k", "a", []);
    workers[0]!.answer(0, { compiled: false, findings: [] });
    expect(await p).toEqual({ compiled: false, findings: [] });
  });

  it("serves different keys back to back, oldest first", async () => {
    const { client, workers } = setup();
    const a = client.lint("a", "A", []);
    const b = client.lint("b", "B", []);
    const c = client.lint("c", "C", []);
    const w = workers[0]!;
    expect(w.posted.map((m) => m.source)).toEqual(["A"]);
    w.answer(0);
    w.answer(1);
    w.answer(2);
    expect((await a)?.compiled).toBe(true);
    expect((await b)?.compiled).toBe(true);
    expect((await c)?.compiled).toBe(true);
    expect(w.posted.map((m) => m.source)).toEqual(["A", "B", "C"]);
    expect(w.terminated).toBe(false);
  });

  it("replaces only the same key's pending request", async () => {
    const { client, workers } = setup();
    const running = client.lint("a", "A", []);
    const first = client.lint("b", "B1", []);
    const other = client.lint("c", "C", []);
    const second = client.lint("b", "B2", []);
    expect(await first).toBeNull();
    const w = workers[0]!;
    w.answer(0);
    expect((await running)?.compiled).toBe(true);
    w.answer(1);
    w.answer(2);
    expect((await other)?.compiled).toBe(true);
    expect((await second)?.compiled).toBe(true);
    expect(w.posted.map((m) => m.source)).toEqual(["A", "C", "B2"]);
  });

  it("queues a re-request of the running key and drops the stale answer", async () => {
    const { client, workers } = setup();
    const old = client.lint("a", "A1", []);
    const fresh = client.lint("a", "A2", []);
    const w = workers[0]!;
    expect(w.posted.map((m) => m.source)).toEqual(["A1"]);
    w.answer(0);
    expect(await old).toBeNull();
    expect(w.posted.map((m) => m.source)).toEqual(["A1", "A2"]);
    w.answer(1);
    expect((await fresh)?.compiled).toBe(true);
  });

  it("logs a worker-reported error once per message and resolves null", async () => {
    const { client, workers } = setup();
    const errors: unknown[] = [];
    const original = console.error;
    console.error = (...a: unknown[]) => errors.push(a);
    try {
      for (let i = 0; i < 3; i++) {
        const p = client.lint("a", "A", []);
        workers[0]!.onmessage!({ data: { id: i, error: "same" } });
        expect(await p).toBeNull();
      }
      const p = client.lint("a", "A", []);
      workers[0]!.onmessage!({ data: { id: 3, error: "other" } });
      expect(await p).toBeNull();
      expect(errors).toHaveLength(2);
    } finally {
      console.error = original;
    }
  });

  it("resolves null on a worker error, logs once and recovers", async () => {
    const { client, workers } = setup();
    const errors: unknown[] = [];
    const original = console.error;
    console.error = (...a: unknown[]) => errors.push(a);
    try {
      const p = client.lint("k","1", []);
      const queued = client.lint("k","2", []);
      workers[0]!.onerror!(new Error("boom"));
      expect(await p).toBeNull();
      expect(await queued).toBeNull();
      const again = client.lint("k","3", []);
      workers[1]!.onerror!(new Error("boom"));
      expect(await again).toBeNull();
      expect(errors).toHaveLength(1);
      const ok = client.lint("k","4", []);
      workers[2]!.answer(0);
      expect((await ok)?.compiled).toBe(true);
    } finally {
      console.error = original;
    }
  });

  it("keeps lint and gas jobs for one key apart", async () => {
    const { client, workers } = setup();
    const running = client.lint("m", "L1", []);
    const gas = client.gas("m", "G", undefined);
    const lint2 = client.lint("m", "L2", []);
    const w = workers[0]!;
    w.answer(0);
    expect(await running).toBeNull(); // superseded by lint2, as before
    expect(w.posted.map((m) => m.source)).toEqual(["L1", "G"]);
    w.onmessage!({ data: { id: w.posted[1]!.id, result: { ok: false, error: { line: 1, column: 1, message: "x" } } } });
    expect(await gas).toEqual({ ok: false, error: { line: 1, column: 1, message: "x" } });
    w.answer(2);
    expect((await lint2)?.compiled).toBe(true);
  });

  it("sends gas requests with kind and loopCap, and keeps bigint through structured clone", async () => {
    const workers: FakeWorker[] = [];
    class CloningWorker extends FakeWorker {
      override postMessage(m: unknown) {
        super.postMessage(structuredClone(m));
      }
    }
    const client = createAnalysisClient(() => {
      const w = new CloningWorker();
      workers.push(w);
      return w;
    });
    const p = client.gas("k", "src", 7);
    const w = workers[0]!;
    expect(w.posted[0]).toMatchObject({ kind: "gas", source: "src", loopCap: 7 });
    const result = structuredClone({ ok: true, worstCasePlanck: 123456789012345678901n });
    w.onmessage!({ data: { id: w.posted[0]!.id, result } });
    expect(((await p) as any).worstCasePlanck).toBe(123456789012345678901n);
  });

  it("passes the lint's gas flag to the worker", () => {
    const { client, workers } = setup();
    void client.lint("k", "src", [], { gas: false });
    expect(workers[0]!.posted[0]).toMatchObject({ kind: "lint", source: "src", gas: false });
  });

  /* #55: the gas client kills a stale run instead of letting the user wait for it. */
  describe("preempt", () => {
    it("kills a running job when its key is requested again and starts the new one at once", async () => {
      const { client, workers } = setup({ preempt: true });
      const old = client.gas("m", "G1", undefined);
      const fresh = client.gas("m", "G2", undefined);
      expect(await old).toBeNull();
      expect(workers[0]!.terminated).toBe(true);
      expect(workers[1]!.posted.map((m) => m.source)).toEqual(["G2"]);
      workers[1]!.onmessage!({ data: { id: workers[1]!.posted[0]!.id, result: { ok: true } } });
      expect(await fresh).toEqual({ ok: true } as any);
    });

    it("lets other keys queue behind the running job as usual", async () => {
      const { client, workers } = setup({ preempt: true });
      const a = client.gas("a", "A", undefined);
      const b = client.gas("b", "B", undefined);
      const w = workers[0]!;
      expect(w.terminated).toBe(false);
      w.onmessage!({ data: { id: w.posted[0]!.id, result: { ok: true } } });
      expect(await a).toEqual({ ok: true } as any);
      expect(w.posted.map((m) => m.source)).toEqual(["A", "B"]);
      w.onmessage!({ data: { id: w.posted[1]!.id, result: { ok: true } } });
      expect(await b).toEqual({ ok: true } as any);
    });

    it("cancel kills the running job of that key and drops its pending one", async () => {
      const { client, workers } = setup({ preempt: true });
      const running = client.gas("m", "G1", undefined);
      const other = client.gas("o", "O", undefined);
      client.cancel("gas:m");
      expect(await running).toBeNull();
      expect(workers[0]!.terminated).toBe(true);
      // The other key's job goes ahead on a fresh worker.
      expect(workers[1]!.posted.map((m) => m.source)).toEqual(["O"]);
      workers[1]!.onmessage!({ data: { id: workers[1]!.posted[0]!.id, result: { ok: true } } });
      expect(await other).toEqual({ ok: true } as any);
    });

    it("cancel of an idle key changes nothing", () => {
      const { client, workers } = setup({ preempt: true });
      void client.gas("a", "A", undefined);
      client.cancel("gas:b");
      expect(workers[0]!.terminated).toBe(false);
    });

    it("ignores a late answer from the killed worker", async () => {
      const { client, workers } = setup({ preempt: true });
      void client.gas("m", "G1", undefined);
      const fresh = client.gas("m", "G2", undefined);
      const killed = workers[0]!;
      killed.onmessage?.({ data: { id: killed.posted[0]!.id, result: { ok: "stale" } } });
      workers[1]!.onmessage!({ data: { id: workers[1]!.posted[0]!.id, result: { ok: true } } });
      expect(await fresh).toEqual({ ok: true } as any);
    });
  });
});
