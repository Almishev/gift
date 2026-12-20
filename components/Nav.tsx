"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/types";
import { isLocale } from "@/lib/i18n/config";
import { dictionaries } from "@/lib/i18n/dictionaries";

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="16.25" fill="none" stroke="#e7c98a" strokeWidth="1.2" />
      <path
        d="M18 7.2l2.05 6.15h6.5l-5.25 3.85 2 6.2L18 19.7l-5.3 3.7 2-6.2-5.25-3.85h6.5z"
        fill="#e7c98a"
      />
    </svg>
  );
}

export default function Nav({ locale }: { locale: Locale }) {
  const { data, status } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const user = data?.user;
  const rest = pathname.replace(/^\/(bg|el|en)(?=\/|$)/, "");
  const pathLocale = pathname.split("/").filter(Boolean)[0];
  const activeLocale: Locale = isLocale(pathLocale) ? pathLocale : locale;
  const activeMessages: Dictionary = dictionaries[activeLocale];

  useEffect(() => {
    document.documentElement.lang = activeLocale;
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `locale=${activeLocale}; path=/; max-age=31536000; samesite=lax${secure}`;
  }, [activeLocale]);

  function close() {
    setOpen(false);
  }

  return (
    <header className="nav">
      <Link href={`/${activeLocale}`} className="brand" onClick={close}>
        <Mark />
        <span>Almishevi</span>
      </Link>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-label={open ? activeMessages.common.closeMenu : activeMessages.common.openMenu}
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
      </button>
      <nav className={open ? "nav-links open" : "nav-links"}>
        <Link href={`/${activeLocale}`} onClick={close} aria-current={pathname === `/${activeLocale}` ? "page" : undefined}>
          {activeMessages.common.home}
        </Link>
        {status === "authenticated" && (
          <Link
            href={`/${activeLocale}/wish`}
            onClick={close}
            aria-current={pathname === "/wish" ? "page" : undefined}
          >
            {activeMessages.common.wish}
          </Link>
        )}
        {user?.role === "admin" && (
          <Link
            href={`/${activeLocale}/admin`}
            onClick={close}
            aria-current={pathname === "/admin" ? "page" : undefined}
          >
            {activeMessages.common.ledger}
          </Link>
        )}
        {status === "loading" ? (
          <span className="nav-user">…</span>
        ) : status === "authenticated" ? (
          <div className="nav-account">
            <span className="nav-user">{user?.username}</span>
            <button
              type="button"
              className="btn btn-tiny btn-ghost"
              onClick={() => signOut({ callbackUrl: `/${activeLocale}` })}
            >
              {activeMessages.common.signOut}
            </button>
          </div>
        ) : (
          <Link href={`/${activeLocale}/login`} className="btn btn-tiny btn-gold" onClick={close}>
            {activeMessages.common.signIn}
          </Link>
        )}
        <div className="locale-switch" aria-label="Language">
          {(["bg", "el", "en"] as const).map((item) => (
            <Link
              key={item}
              href={`/${item}${rest || ""}`}
              onClick={close}
              aria-current={item === activeLocale ? "page" : undefined}
              lang={item}
            >
              {item === "bg" ? "BG" : item === "el" ? "EL" : "EN"}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
