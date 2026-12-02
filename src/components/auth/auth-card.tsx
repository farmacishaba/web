import { Suspense, type ReactNode } from "react";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10">
      <div className="rounded-2xl border border-line p-6 sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold">{title}</h1>
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-surface" />}>
          {children}
        </Suspense>
      </div>
    </div>
  );
}
