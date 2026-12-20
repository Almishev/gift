"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import GoogleButton from "@/components/GoogleButton";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";

export default function LoginForm({ locale, messages }: { locale: Locale; messages: Dictionary }) {
  const router = useRouter();
  const params = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const googleFailed = Boolean(params.get("error"));

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const result = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    if (!result || result.error) {
      setPending(false);
      setError(messages.auth.loginError);
      return;
    }

    const sessionResponse = await fetch("/api/auth/session", { cache: "no-store" });
    const session = (await sessionResponse.json()) as { user?: { role?: string } };
    router.push(session.user?.role === "admin" ? `/${locale}/admin` : `/${locale}/wish`);
    router.refresh();
  }

  return (
    <main className="sheet-page">
      <section className="sheet">
        <p className="eyebrow">Almishevi</p>
        <h1>{messages.auth.loginTitle}</h1>
        <p className="sheet-lede">
          {messages.auth.loginLede}
        </p>
        {googleFailed && (
          <p className="alert" role="alert">
            {messages.auth.googleError} {messages.auth.googleRedirect} http://localhost:3000/api/auth/callback/google
          </p>
        )}
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <GoogleButton locale={locale} messages={messages} />
        <p className="divider">{messages.auth.dividerPassword}</p>
        <form className="form" onSubmit={onSubmit}>
          <label className="field">
            <span>{messages.auth.username}</span>
            <input
              name="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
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
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          <button className="btn btn-gold btn-block" type="submit" disabled={pending}>
            {pending ? messages.auth.pendingLogin : messages.auth.login}
          </button>
        </form>
        <p className="switch">
          {messages.auth.newHere} <Link href={`/${locale}/register`}>{messages.auth.createAccount}</Link>
        </p>
      </section>
    </main>
  );
}
