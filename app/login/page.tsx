import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="sheet-page">
          <p className="quiet">Opening the door…</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
