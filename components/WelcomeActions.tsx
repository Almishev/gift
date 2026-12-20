"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";

export default function WelcomeActions({ locale, messages }: { locale: Locale; messages: Dictionary }) {
  const { data, status } = useSession();
  const admin = status === "authenticated" && data?.user?.role === "admin";

  return (
    <div className="actions">
      <Link className="btn btn-gold" href={`/${locale}/wish`}>
        {messages.actions.ask}
      </Link>
      {status !== "authenticated" && (
        <Link className="btn btn-ghost" href={`/${locale}/login`}>
          {messages.actions.signIn}
        </Link>
      )}
      {admin && (
        <Link className="btn btn-ghost" href={`/${locale}/admin`}>
          {messages.actions.ledger}
        </Link>
      )}
    </div>
  );
}
