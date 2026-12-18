"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import GoogleButton from "@/components/GoogleButton";

export default function LoginForm() {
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
      setError("Those details do not match our book.");
      return;
    }

    const sessionResponse = await fetch("/api/auth/session", { cache: "no-store" });
    const session = (await sessionResponse.json()) as { user?: { role?: string } };
    router.push(session.user?.role === "admin" ? "/admin" : "/wish");
    router.refresh();
  }

  return (
    <main className="sheet-page">
      <section className="sheet">
        <p className="eyebrow">Almishevi</p>
        <h1>Welcome back</h1>
        <p className="sheet-lede">
          Sign in to leave a wish, or to read the ledger if you keep the house.
        </p>
        {googleFailed && (
          <p className="alert" role="alert">
            Google sign-in did not finish. In Google Cloud, allow this redirect
            address: http://localhost:3000/api/auth/callback/google
          </p>
        )}
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <GoogleButton />
        <p className="divider">or with a password</p>
        <form className="form" onSubmit={onSubmit}>
          <label className="field">
            <span>Username</span>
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
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="linkish"
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? "Hide" : "Show"}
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
            {pending ? "Checking the book…" : "Sign in"}
          </button>
        </form>
        <p className="switch">
          New here? <Link href="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
