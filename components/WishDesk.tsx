"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { formatWhen } from "@/lib/format";
import type { Wish } from "@/lib/types";
import { checkWish, LIMITS } from "@/lib/validators";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";

export default function WishDesk({ locale, messages }: { locale: Locale; messages: Dictionary }) {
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
    if (status === "unauthenticated") router.replace(`/${locale}/login?from=wish`);
  }, [status, router, locale]);

  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch("/api/wishes", { cache: "no-store" });
        if (response.status === 401) {
          router.replace(`/${locale}/login`);
          return;
        }
        const payload = (await response.json()) as { wishes?: Wish[]; error?: string };
        if (!response.ok) throw new Error(payload.error);
        if (!cancelled) setWishes(payload.wishes ?? []);
      } catch {
        if (!cancelled) setError(messages.wishes.openedError);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, router, locale, messages.wishes.openedError]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNote(null);

    const checked = checkWish({ gift, reason }, locale);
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
        setError(payload?.error || messages.wishes.writtenError);
        setPending(false);
        return;
      }
      setWishes((current) => [payload.wish as Wish, ...current]);
      setGift("");
      setReason("");
      setNote(messages.wishes.saved);
      setPending(false);
    } catch {
      setPending(false);
      setError(messages.wishes.networkError);
    }
  }

  if (status !== "authenticated") {
    return (
      <main className="sheet-page">
        <p className="quiet">{messages.wishes.loading}</p>
      </main>
    );
  }

  return (
    <main className="sheet-page">
      <section className="sheet wide">
        <p className="eyebrow">{messages.wishes.eyebrow}</p>
        <h1>{messages.wishes.title}</h1>
        <p className="sheet-lede">
          {messages.wishes.lede}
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
            <span>{messages.wishes.giftLabel}</span>
            <input
              name="gift"
              value={gift}
              maxLength={LIMITS.giftMax}
              placeholder={messages.wishes.giftPlaceholder}
              onChange={(event) => {
                setGift(event.target.value);
                setNote(null);
              }}
              required
            />
          </label>
          <label className="field">
            <span>{messages.wishes.reasonLabel}</span>
            <textarea
              name="reason"
              value={reason}
              maxLength={LIMITS.reasonMax}
              placeholder={messages.wishes.reasonPlaceholder}
              onChange={(event) => {
                setReason(event.target.value);
                setNote(null);
              }}
              required
            />
          </label>
          <button className="btn btn-gold" type="submit" disabled={pending}>
            {pending ? messages.wishes.pending : messages.wishes.send}
          </button>
        </form>

        <div className="letters">
          <h2>{messages.wishes.already}</h2>
          {loading && <p className="muted">{messages.wishes.looking}</p>}
          {!loading && wishes.length === 0 && (
            <p className="muted">{messages.wishes.empty}</p>
          )}
          {wishes.map((wish) => (
            <article className="letter" key={wish.id}>
              <h3>{wish.gift}</h3>
              <p>{wish.reason}</p>
              <time dateTime={wish.createdAt}>{formatWhen(wish.createdAt, locale)}</time>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
