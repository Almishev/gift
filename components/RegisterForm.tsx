"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import GoogleButton from "@/components/GoogleButton";
import { checkRegistration } from "@/lib/validators";

export default function RegisterForm() {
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

    const checked = checkRegistration({ username, email, password, confirm });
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
        setError(payload?.error || "The account could not be opened.");
        setPending(false);
        return;
      }

      const result = await signIn("credentials", {
        username,
        password,
        redirect: false,
      });
      if (!result || result.error) {
        router.push("/login");
        return;
      }
      router.push("/wish");
      router.refresh();
    } catch {
      setPending(false);
      setError("We could not reach the house just now. Please try again.");
    }
  }

  return (
    <main className="sheet-page">
      <section className="sheet">
        <p className="eyebrow">Almishevi</p>
        <h1>Join the house</h1>
        <p className="sheet-lede">
          A username and a password are enough. Google will do, too.
        </p>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <GoogleButton />
        <p className="divider">or create a place</p>
        <form className="form" onSubmit={onSubmit}>
          <label className="field">
            <span>Username</span>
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
            <span>Email</span>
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
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={8}
            />
          </div>
          <label className="field">
            <span>Confirm password</span>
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
            {pending ? "Writing your name…" : "Create my account"}
          </button>
        </form>
        <p className="switch">
          Already with us? <Link href="/login">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
