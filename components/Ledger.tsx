"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatWhen, joinedWith } from "@/lib/format";
import type { LedgerUser } from "@/lib/types";

type Row = {
  key: string;
  user: LedgerUser;
  gift: LedgerUser["gifts"][number] | null;
};

export default function Ledger() {
  const { data, status } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<LedgerUser[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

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
          router.replace("/login");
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
  }, [status, data?.user?.role, router]);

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
          <h1>This ledger is kept for the household.</h1>
          <p className="sheet-lede">Guests may leave a wish, and the keeper reads the list.</p>
          <Link className="btn btn-gold" href="/">
            Return home
          </Link>
        </section>
      </main>
    );
  }

  if (status !== "authenticated" || !users) {
    return (
      <main className="ledger-page">
        <p className="quiet">{error || "Opening the ledger…"}</p>
      </main>
    );
  }

  const wishCount = users.reduce((sum, user) => sum + user.gifts.length, 0);
  const waiting = users.filter((user) => user.gifts.length === 0).length;

  return (
    <main className="ledger-page">
      <div className="ledger-head">
        <div>
          <p className="eyebrow">Household</p>
          <h1>The household ledger</h1>
          <p className="sheet-lede">Every guest, and the gift they asked for.</p>
        </div>
        <label className="search-label">
          <span className="sr">Search the ledger</span>
          <input
            className="search"
            value={query}
            placeholder="Search guests or gifts"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      <section className="stats" aria-label="Ledger totals">
        <article className="stat">
          <b>{users.length}</b>
          <span>Registered guests</span>
        </article>
        <article className="stat">
          <b>{wishCount}</b>
          <span>Gifts asked for</span>
        </article>
        <article className="stat">
          <b>{waiting}</b>
          <span>Still deciding</span>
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
              <th>Guest</th>
              <th>Role</th>
              <th>Signed in with</th>
              <th>Registered</th>
              <th>Gift</th>
              <th>Why they want it</th>
              <th>Asked</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="muted">
                  Nothing matches that search.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.key}>
                <td>
                  <strong>{row.user.username}</strong>
                  <span className="sub">{row.user.email || "No email"}</span>
                </td>
                <td>
                  <span className={row.user.role === "admin" ? "pill pill-admin" : "pill pill-user"}>
                    {row.user.role === "admin" ? "Household" : "Guest"}
                  </span>
                </td>
                <td>{joinedWith(row.user)}</td>
                <td>{formatWhen(row.user.createdAt)}</td>
                <td>{row.gift ? row.gift.gift : <span className="muted">No wish yet</span>}</td>
                <td className="reason">{row.gift ? row.gift.reason : "—"}</td>
                <td>{row.gift ? formatWhen(row.gift.createdAt) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
