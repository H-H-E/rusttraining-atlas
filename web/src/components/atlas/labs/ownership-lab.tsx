"use client";

import { useState } from "react";

const steps = [
  {
    bindings: [
      { label: "let name", status: "owns String", tone: "active" },
      { label: "let alias", status: "not declared", tone: "idle" },
    ],
    headline: "A binding owns heap data.",
    memory: "String(\"Atlas\")",
    note: "Rust starts with a single clear owner. That owner controls when the heap allocation gets dropped.",
    step: "Create owner",
  },
  {
    bindings: [
      { label: "let name", status: "owner, temporarily frozen", tone: "active" },
      { label: "let alias = &name", status: "shared borrow", tone: "borrow" },
    ],
    headline: "A shared borrow keeps the owner valid but prevents moving it away.",
    memory: "String(\"Atlas\")",
    note: "Multiple readers are fine. What Rust blocks is a move or mutable alias while the borrow is active.",
    step: "Take borrow",
  },
  {
    bindings: [
      { label: "let name", status: "owner again", tone: "active" },
      { label: "let alias", status: "borrow ended", tone: "idle" },
    ],
    headline: "Once the borrow scope ends, the owner regains full freedom.",
    memory: "String(\"Atlas\")",
    note: "This is why narrowing scopes matters. End the borrow and the owner can move or mutate safely again.",
    step: "Borrow ends",
  },
  {
    bindings: [
      { label: "let name", status: "moved value, now invalid", tone: "invalid" },
      { label: "let greeting = name", status: "new owner", tone: "active" },
    ],
    headline: "Moving transfers ownership instead of copying by default.",
    memory: "String(\"Atlas\")",
    note: "The compiler treats the original binding as unusable after the move, which avoids double frees and use-after-free bugs.",
    step: "Move owner",
  },
] as const;

export function OwnershipLab() {
  const [index, setIndex] = useState(0);
  const current = steps[index];

  return (
    <section className="atlas-panel-shell">
      <p className="atlas-kicker">Ownership lab</p>
      <h2 className="atlas-section-title">Watch a value move through borrow and ownership states.</h2>
      <p className="atlas-section-copy">
        This is the client-side simulation alternative to a full in-browser compiler: focus on the rule that matters, then
        move one step at a time.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {steps.map((step, stepIndex) => (
          <button
            key={step.step}
            type="button"
            onClick={() => setIndex(stepIndex)}
            className={`rounded-full border px-4 py-2 text-sm ${
              stepIndex === index
                ? "border-[color:var(--atlas-accent)] bg-[color:var(--atlas-accent)] text-white"
                : "border-[color:var(--atlas-border)] text-[color:var(--atlas-ink)]"
            }`}
          >
            {step.step}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[1.4rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-panel)] p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">Bindings</p>
          <div className="mt-4 space-y-3">
            {current.bindings.map((binding) => (
              <div
                key={binding.label}
                className={`rounded-[1rem] border px-4 py-4 ${
                  binding.tone === "active"
                    ? "border-[color:var(--atlas-accent)] bg-[color:var(--atlas-accent)]/10"
                    : binding.tone === "borrow"
                      ? "border-emerald-600/20 bg-emerald-600/8"
                      : binding.tone === "invalid"
                        ? "border-rose-600/20 bg-rose-600/8"
                        : "border-[color:var(--atlas-border)]"
                }`}
              >
                <p className="font-medium text-[color:var(--atlas-ink)]">{binding.label}</p>
                <p className="mt-1 text-sm leading-6 text-[color:var(--atlas-muted)]">{binding.status}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[1.4rem] border border-[color:var(--atlas-border)] bg-[color:var(--atlas-surface)] p-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--atlas-muted)]">Heap cell</p>
          <div className="mt-4 rounded-[1.2rem] border border-dashed border-[color:var(--atlas-border-strong)] px-5 py-8 text-center">
            <p className="font-[family:var(--font-mono)] text-sm text-[color:var(--atlas-muted)]">allocation</p>
            <p className="mt-2 text-2xl text-[color:var(--atlas-ink)]">{current.memory}</p>
          </div>
          <h3 className="mt-5 text-2xl text-[color:var(--atlas-ink)]">{current.headline}</h3>
          <p className="mt-3 text-sm leading-7 text-[color:var(--atlas-muted)]">{current.note}</p>
        </div>
      </div>
    </section>
  );
}
