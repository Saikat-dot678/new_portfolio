"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex flex-col items-center py-28 text-center sm:py-36">
      <p className="font-mono text-sm text-accent">Something went wrong</p>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink">
        An unexpected error occurred
      </h1>
      <p className="mt-4 max-w-md leading-relaxed text-ink-secondary">
        The page hit an error while rendering. You can try again, or head back to the home page.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Back to home
        </Link>
      </div>
    </div>
  );
}
