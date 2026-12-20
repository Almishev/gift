import type { Metadata } from "next";
import WishDesk from "@/components/WishDesk";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { dictionary } = getDictionary((await params).locale);
  return { title: dictionary.wishes.title };
}

export default async function LocalizedWishPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dictionary } = getDictionary((await params).locale);
  return <WishDesk locale={locale} messages={dictionary} />;
}
