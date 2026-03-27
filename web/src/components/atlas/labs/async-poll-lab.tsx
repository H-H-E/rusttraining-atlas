"use client";

import { useState } from "react";

const frames = [
  {
    executor: "Task registered",
    future: "Created, waiting for first poll",
    queue: "[]",
    step: "Spawn",
    takeaway: "Async work starts as a state machine that does nothing until an executor polls it.",
    wakeSignal: "No wake scheduled yet",
  },
  {
    executor: "Polling task #17",
    future: "Poll -> Pending",
    queue: "[]",
    step: "First poll",
    takeaway: "A future can pause itself by returning Pending after storing whatever state it needs for the next wake-up.",
    wakeSignal: "Waker cloned and held by I/O resource",
  },
  {
    executor: "Sleeping",
    future: "Still Pending off-thread",
    queue: "[task #17]",
    step: "Wake",
    takeaway: "When the resource becomes ready, the waker pushes the task back into the executor queue instead of running it directly.",
    wakeSignal: "wake() queued task #17",
  },
  {
    executor: "Polling task #17 again",
    future: "Poll -> Ready(\"done\")",
    queue: "[]",
    step: "Ready",
    takeaway: "The next poll resumes from stored state and completes, handing the output back without blocking the thread.",
    wakeSignal: "Wake consumed",
  },
] as const;

export function AsyncPollLab() {
  const [index, setIndex] = useState(0);
  const current = frames[index];

  return (
    <section className="atlas-panel-shell">
      <p className="atlas-kicker">Async poll lab</p>
      <h2 className="atlas-section-title">See poll, pending, wake, and ready as explicit executor events.</h2>
      <p className="atlas-section-copy">
        Async Rust clicks faster when the runtime is visible. This mini lab focuses on queueing and wake-ups instead of
        abstract “magic futures” explanations.
      </p>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
          className="atlas-secondary-button"
          disabled={index === 0}
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => setIndex((value) => Math.min(frames.length - 1, value + 1))}
          className="atlas-primary-button"
          disabled={index === frames.length - 1}
        >
          Next step
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Stage label="Executor" value={current.executor} />
        <Stage label="Future" value={current.future} />
        <Stage label="Run queue" value={current.queue} />
      </div>

      <div className="mt-4 rounded-[1.4rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-panel)] p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">Current step</p>
          <p className="rounded-full border border-[color:var(--atlas-border)] px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">
            {current.step}
          </p>
        </div>
        <p className="mt-4 text-lg leading-8 text-[color:var(--atlas-ink)]">{current.takeaway}</p>
        <p className="mt-3 font-[family:var(--font-mono)] text-sm text-[color:var(--atlas-muted)]">{current.wakeSignal}</p>
      </div>
    </section>
  );
}

function Stage({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[1.3rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)] p-5">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">{label}</p>
      <p className="mt-3 text-lg leading-7 text-[color:var(--atlas-ink)]">{value}</p>
    </div>
  );
}
