import type { Metadata } from "next";
import RegisterForm from "@/components/RegisterForm";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { dictionary } = getDictionary((await params).locale);
  return { title: dictionary.auth.registerTitle };
}

export default async function LocalizedRegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dictionary } = getDictionary((await params).locale);
  return <RegisterForm locale={locale} messages={dictionary} />;
}
