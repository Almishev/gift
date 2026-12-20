"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import GoogleButton from "@/components/GoogleButton";
import { checkRegistration } from "@/lib/validators";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";

export default function RegisterForm({ locale, messages }: { locale: Locale; messages: Dictionary }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const checked = checkRegistration({ username, email, password, confirm }, locale);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(payload?.error || messages.auth.accountError);
        setPending(false);
        return;
      }

      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });
      if (!result || result.error) {
        router.push(`/${locale}/login`);
        return;
      }
      router.push(`/${locale}/wish`);
      router.refresh();
    } catch {
      setPending(false);
      setError(messages.auth.networkError);
    }
  }

  return (
    <main className="sheet-page">
      <section className="sheet">
        <p className="eyebrow">Almishevi</p>
        <h1>{messages.auth.registerTitle}</h1>
        <p className="sheet-lede">
          {messages.auth.registerLede}
        </p>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <GoogleButton locale={locale} messages={messages} />
        <p className="divider">{messages.auth.dividerCreate}</p>
        <form className="form" onSubmit={onSubmit}>
          <label className="field">
            <span>{messages.auth.username}</span>
            <input
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
              minLength={3}
              maxLength={20}
            />
          </label>
          <label className="field">
            <span>{messages.auth.email}</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <div className="field">
            <span className="form-row">
              <label htmlFor="password">{messages.auth.password}</label>
              <button
                type="button"
                className="linkish"
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? messages.auth.hide : messages.auth.show}
              </button>
            </span>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={8}
            />
          </div>
          <label className="field">
            <span>{messages.auth.confirmPassword}</span>
            <input
              name="confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              required
              minLength={8}
            />
          </label>
          <button className="btn btn-gold btn-block" type="submit" disabled={pending}>
            {pending ? messages.auth.pendingRegister : messages.auth.createMyAccount}
          </button>
        </form>
        <p className="switch">
          {messages.auth.alreadyHere} <Link href={`/${locale}/login`}>{messages.auth.login}</Link>
        </p>
      </section>
    </main>
  );
}
