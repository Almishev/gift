import type { Metadata } from "next";
import Ledger from "@/components/Ledger";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { dictionary } = getDictionary((await params).locale);
  return { title: dictionary.admin.ledgerTitle };
}

export default async function LocalizedAdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dictionary } = getDictionary((await params).locale);
  return <Ledger locale={locale} messages={dictionary} />;
}
