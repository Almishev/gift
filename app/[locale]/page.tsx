import type { Metadata } from "next";
import Panorama from "@/components/Panorama";
import Snow from "@/components/Snow";
import WelcomeActions from "@/components/WelcomeActions";
import { getDictionary } from "@/lib/i18n/get-dictionary";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const { dictionary } = getDictionary(locale);
  return {
    title: { absolute: `${dictionary.home.titleEmphasis} — ${dictionary.home.howTitle}` },
    description: dictionary.home.lede,
  };
}

export default async function LocalizedHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale, dictionary } = getDictionary((await params).locale);
  return (
    <main>
      <section className="hero" aria-label={dictionary.home.howTitle}>
        <div className="hero-view">
          <Panorama />
          <div className="hero-veil" aria-hidden="true" />
          <Snow />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">{dictionary.home.eyebrow}</p>
          <h1>{dictionary.home.titleBefore}<br /><em>{dictionary.home.titleEmphasis}</em></h1>
          <p className="lede">{dictionary.home.lede}</p>
          <WelcomeActions locale={locale} messages={dictionary} />
          <p className="hint">{dictionary.home.hint}</p>
          <a className="text-link" href="#house">{dictionary.home.howLink}</a>
        </div>
      </section>
      <section className="house" id="house">
        <p className="eyebrow">{dictionary.home.houseEyebrow}</p>
        <h2>{dictionary.home.howTitle}</h2>
        <div className="steps">
          <article className="step"><span>01</span><h3>{dictionary.home.step1Title}</h3><p>{dictionary.home.step1Text}</p></article>
          <article className="step"><span>02</span><h3>{dictionary.home.step2Title}</h3><p>{dictionary.home.step2Text}</p></article>
          <article className="step"><span>03</span><h3>{dictionary.home.step3Title}</h3><p>{dictionary.home.step3Text}</p></article>
        </div>
      </section>
      <section className="benediction"><p>{dictionary.home.benediction}</p></section>
      <footer className="footer">
        <span>{dictionary.home.footer}</span>
        <span className="footer-credit">{dictionary.home.footerCredit}</span>
      </footer>
    </main>
  );
}
