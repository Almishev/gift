import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/LoginForm";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { dictionary } = getDictionary((await params).locale);
  return { title: dictionary.auth.loginTitle };
}

export default async function LocalizedLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dictionary } = getDictionary((await params).locale);
  return (
    <Suspense fallback={<main className="sheet-page"><p className="quiet">{dictionary.common.opening}</p></main>}>
      <LoginForm locale={locale} messages={dictionary} />
    </Suspense>
  );
}
