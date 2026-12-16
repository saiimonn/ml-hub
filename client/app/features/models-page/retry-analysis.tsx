"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function RetryAnalysis() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <p className="catalog-status" role="status">
      {pending
        ? "Loading server models…"
        : "The analysis server is unavailable. The models above run in your browser."}
      {!pending && (
        <button
          className="ml-3 underline underline-offset-4"
          onClick={() => startTransition(() => router.refresh())}
        >
          Retry
        </button>
      )}
    </p>
  );
}
