"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatWhen, joinedWith } from "@/lib/format";
import type { LedgerUser } from "@/lib/types";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";

type Row = {
  key: string;
  user: LedgerUser;
  gift: LedgerUser["gifts"][number] | null;
};

export default function Ledger({ locale, messages }: { locale: Locale; messages: Dictionary }) {
  const { data, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<LedgerUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.replace(`/${locale}/login`);
  }, [status, router, locale]);

  useEffect(() => {
    if (status !== "authenticated" || data?.user?.role !== "admin") return;
    let cancelled = false;

    (async () => {
      try {
        const response = await fetch("/api/admin/overview", { cache: "no-store" });
        const payload = (await response.json().catch(() => null)) as
          | { users?: LedgerUser[]; error?: string }
          | null;
        if (response.status === 401) {
          router.replace(`/${locale}/login`);
          return;
        }
        if (!response.ok || !payload?.users) {
          throw new Error(payload?.error || "The ledger could not be opened.");
        }
        if (!cancelled) setUsers(payload.users);
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "The ledger could not be opened.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, data?.user?.role, router, locale]);

  const rows = useMemo(() => {
    const flat = (users ?? []).flatMap((user): Row[] => {
      if (user.gifts.length === 0) {
        return [{ key: user.id, user, gift: null }];
      }
      return user.gifts.map((gift) => ({
        key: `${user.id}-${gift.id}`,
        user,
        gift,
      }));
    });
    const needle = query.trim().toLowerCase();
    if (!needle) return flat;
    return flat.filter((row) =>
      [row.user.username, row.user.email, row.gift?.gift, row.gift?.reason]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [users, query]);

  if (status === "authenticated" && data.user.role !== "admin") {
    return (
      <main className="sheet-page">
        <section className="sheet">
          <p className="eyebrow">Almishevi</p>
          <h1>{messages.admin.forbiddenTitle}</h1>
          <p className="sheet-lede">{messages.admin.forbiddenText}</p>
          <Link className="btn btn-gold" href={`/${locale}`}>
            {messages.admin.returnHome}
          </Link>
        </section>
      </main>
    );
  }

  if (status !== "authenticated" || !users) {
    return (
      <main className="ledger-page">
        <p className="quiet">{error || messages.admin.opening}</p>
      </main>
    );
  }

  const wishCount = users.reduce((sum, user) => sum + user.gifts.length, 0);
  const waiting = users.filter((user) => user.gifts.length === 0).length;

  return (
    <main className="ledger-page">
      <div className="ledger-head">
        <div>
          <p className="eyebrow">{messages.admin.householdEyebrow}</p>
          <h1>{messages.admin.ledgerTitle}</h1>
          <p className="sheet-lede">{messages.admin.ledgerLede}</p>
        </div>
        <label className="search-label">
          <span className="sr">{messages.admin.searchLabel}</span>
          <input
            className="search"
            value={query}
            placeholder={messages.admin.searchPlaceholder}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      <section className="stats" aria-label={messages.admin.totalsLabel}>
        <article className="stat">
          <b>{users.length}</b>
          <span>{messages.admin.registeredGuests}</span>
        </article>
        <article className="stat">
          <b>{wishCount}</b>
          <span>{messages.admin.giftsAsked}</span>
        </article>
        <article className="stat">
          <b>{waiting}</b>
          <span>{messages.admin.stillDeciding}</span>
        </article>
      </section>

      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{messages.admin.guest}</th>
              <th>{messages.admin.role}</th>
              <th>{messages.admin.signedInWith}</th>
              <th>{messages.admin.registered}</th>
              <th>{messages.admin.gift}</th>
              <th>{messages.admin.reason}</th>
              <th>{messages.admin.asked}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="muted">
                  {messages.admin.noMatches}
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.key}>
                <td>
                  <strong>{row.user.username}</strong>
                  <span className="sub">{row.user.email || messages.admin.noEmail}</span>
                </td>
                <td>
                  <span className={row.user.role === "admin" ? "pill pill-admin" : "pill pill-user"}>
                    {row.user.role === "admin" ? messages.admin.household : messages.admin.guestRole}
                  </span>
                </td>
                <td>{joinedWith(row.user, messages)}</td>
                <td>{formatWhen(row.user.createdAt, locale)}</td>
                <td>{row.gift ? row.gift.gift : <span className="muted">{messages.admin.noWish}</span>}</td>
                <td className="reason">{row.gift ? row.gift.reason : "—"}</td>
                <td>{row.gift ? formatWhen(row.gift.createdAt, locale) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
