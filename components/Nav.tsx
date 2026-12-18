"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";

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

export default function Nav() {
  const { data, status } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const user = data?.user;

  function close() {
    setOpen(false);
  }

  return (
    <header className="nav">
      <Link href="/" className="brand" onClick={close}>
        <Mark />
        <span>Almishevi</span>
      </Link>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((value) => !value)}
      >
        <span />
        <span />
      </button>
      <nav className={open ? "nav-links open" : "nav-links"}>
        <Link href="/" onClick={close} aria-current={pathname === "/" ? "page" : undefined}>
          Home
        </Link>
        {status === "authenticated" && (
          <Link
            href="/wish"
            onClick={close}
            aria-current={pathname === "/wish" ? "page" : undefined}
          >
            Your wish
          </Link>
        )}
        {user?.role === "admin" && (
          <Link
            href="/admin"
            onClick={close}
            aria-current={pathname === "/admin" ? "page" : undefined}
          >
            Ledger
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
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              Sign out
            </button>
          </div>
        ) : (
          <Link href="/login" className="btn btn-tiny btn-gold" onClick={close}>
            Sign in
          </Link>
        )}
      </nav>
    </header>
  );
}
