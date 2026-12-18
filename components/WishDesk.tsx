"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatWhen } from "@/lib/format";
import type { Wish } from "@/lib/types";
import { checkWish, LIMITS } from "@/lib/validators";

export default function WishDesk() {
  const { status } = useSession();
  const router = useRouter();
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [gift, setGift] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?from=wish");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch("/api/wishes", { cache: "no-store" });
        if (response.status === 401) {
          router.replace("/login");
          return;
        }
        const payload = (await response.json()) as { wishes?: Wish[]; error?: string };
        if (!response.ok) throw new Error(payload.error);
        if (!cancelled) setWishes(payload.wishes ?? []);
      } catch {
        if (!cancelled) setError("Your wishes could not be opened just now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, router]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNote(null);

    const checked = checkWish({ gift, reason });
    if (!checked.ok) {
      setError(checked.error);
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gift, reason }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { wish?: Wish; error?: string }
        | null;
      if (!response.ok || !payload?.wish) {
        setError(payload?.error || "The wish could not be written down.");
        setPending(false);
        return;
      }
      setWishes((current) => [payload.wish as Wish, ...current]);
      setGift("");
      setReason("");
      setNote("Your wish has been written down.");
      setPending(false);
    } catch {
      setPending(false);
      setError("We could not reach the house just now. Please try again.");
    }
  }

  if (status !== "authenticated") {
    return (
      <main className="sheet-page">
        <p className="quiet">Opening your place…</p>
      </main>
    );
  }

  return (
    <main className="sheet-page">
      <section className="sheet wide">
        <p className="eyebrow">Your place at the table</p>
        <h1>Your wish</h1>
        <p className="sheet-lede">
          Tell us the gift you would like, and why you want it. You may leave more
          than one. The household reads every note.
        </p>
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        {note && (
          <p className="note" role="status">
            {note}
          </p>
        )}
        <form className="form" onSubmit={onSubmit}>
          <label className="field">
            <span>What gift would you like?</span>
            <input
              name="gift"
              value={gift}
              maxLength={LIMITS.giftMax}
              placeholder="A wool coat, a book of poems, a train ticket"
              onChange={(event) => {
                setGift(event.target.value);
                setNote(null);
              }}
              required
            />
          </label>
          <label className="field">
            <span>Why do you want it?</span>
            <textarea
              name="reason"
              value={reason}
              maxLength={LIMITS.reasonMax}
              placeholder="A short story is enough. What would this gift change?"
              onChange={(event) => {
                setReason(event.target.value);
                setNote(null);
              }}
              required
            />
          </label>
          <button className="btn btn-gold" type="submit" disabled={pending}>
            {pending ? "Writing it down…" : "Send my wish"}
          </button>
        </form>

        <div className="letters">
          <h2>Wishes already left</h2>
          {loading && <p className="muted">Looking through the book…</p>}
          {!loading && wishes.length === 0 && (
            <p className="muted">Nothing is written here yet. The evening is still young.</p>
          )}
          {wishes.map((wish) => (
            <article className="letter" key={wish.id}>
              <h3>{wish.gift}</h3>
              <p>{wish.reason}</p>
              <time dateTime={wish.createdAt}>{formatWhen(wish.createdAt)}</time>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
