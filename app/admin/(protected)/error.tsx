"use client";

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="admin-card mx-auto max-w-xl p-8 text-center"><h1 className="text-xl font-semibold">The admin view could not load</h1><p className="mt-3 text-sm leading-relaxed text-slate-600">Check that MongoDB is running and that the server environment is configured. No changes were made.</p><button onClick={reset} className="admin-btn-primary mt-6">Try again</button></div>;
}
