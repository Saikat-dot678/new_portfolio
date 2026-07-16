import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-28 text-center sm:py-36">
      <p className="font-mono text-sm text-accent">
        <span className="dark:hidden">Error 404 — page not found</span>
        <span className="hidden dark:inline">|404⟩ — state not found in this basis</span>
      </p>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        This page doesn&apos;t exist
      </h1>
      <p className="mt-4 max-w-md leading-relaxed text-ink-secondary">
        The address may be mistyped, or the page may have moved. Measurement collapsed to nothing —
        try one of the stable states below.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
        <Link href="/projects" className="btn-secondary">
          View projects
        </Link>
      </div>
    </div>
  );
}
