"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function WelcomeActions() {
  const { data, status } = useSession();
  const admin = status === "authenticated" && data?.user?.role === "admin";

  return (
    <div className="actions">
      <Link className="btn btn-gold" href="/wish">
        Ask for a gift
      </Link>
      {status !== "authenticated" && (
        <Link className="btn btn-ghost" href="/login">
          Sign in
        </Link>
      )}
      {admin && (
        <Link className="btn btn-ghost" href="/admin">
          Open the ledger
        </Link>
      )}
    </div>
  );
}
