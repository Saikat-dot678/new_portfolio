"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";

/**
 * Backend-free contact form: validates locally, then opens the visitor's
 * mail client with a pre-composed message. The recipient address is fixed
 * server-side (passed from the DB-backed profile) — the browser never
 * chooses where the message goes.
 */
export function ContactForm({ email: recipient }: { email: string }) {
  const [errors, setErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [opened, setOpened] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const nextErrors: typeof errors = {};
    if (!name) nextErrors.name = "Please enter your name.";
    else if (name.length > 120) nextErrors.name = "Please keep your name under 120 characters.";
    if (!email) nextErrors.email = "Please enter your email address.";
    else if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "That email address doesn't look valid.";
    if (!message) nextErrors.message = "Please write a short message.";
    else if (message.length > 4000) nextErrors.message = "Please keep the message under 4,000 characters.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const subject = encodeURIComponent(`Portfolio contact from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    setOpened(true);
  }

  const inputClasses =
    "w-full rounded-[var(--radius-control)] border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-ink">
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            maxLength={120}
            autoComplete="name"
            required
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={inputClasses}
            placeholder="Your name"
          />
          {errors.name && (
            <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-accent">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-ink">
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            maxLength={200}
            autoComplete="email"
            required
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            className={inputClasses}
            placeholder="you@example.com"
          />
          {errors.email && (
            <p id="contact-email-error" role="alert" className="mt-1.5 text-xs text-accent">
              {errors.email}
            </p>
          )}
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-ink">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={4000}
          required
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={inputClasses}
          placeholder="Research collaboration, internship opportunity, or a question about a project…"
        />
        {errors.message && (
          <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-accent">
            {errors.message}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-primary">
          <Send className="h-4 w-4" aria-hidden="true" />
          Compose email
        </button>
        <p className="text-xs text-ink-faint">Opens your mail client — nothing is sent from this page.</p>
      </div>
      {opened && (
        <p role="status" className="text-sm text-ink-secondary">
          Your mail client should have opened with the message pre-filled. If it didn&apos;t, email me directly at{" "}
          <a href={`mailto:${recipient}`} className="link-inline">
            {recipient}
          </a>
          .
        </p>
      )}
    </form>
  );
}
