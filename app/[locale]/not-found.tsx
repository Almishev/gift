import Link from "next/link";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export default function LocalizedNotFound() {
  const { locale, dictionary } = getDictionary("bg");
  return (
    <main className="sheet-page">
      <section className="sheet">
        <p className="eyebrow">{dictionary.notFound.eyebrow}</p>
        <h1>{dictionary.notFound.title}</h1>
        <p className="sheet-lede">{dictionary.notFound.text}</p>
        <Link className="btn btn-gold" href={`/${locale}`}>{dictionary.notFound.back}</Link>
      </section>
    </main>
  );
}
