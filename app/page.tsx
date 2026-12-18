import type { Metadata } from "next";
import Panorama from "@/components/Panorama";
import Snow from "@/components/Snow";
import WelcomeActions from "@/components/WelcomeActions";

export const metadata: Metadata = {
  title: { absolute: "Almishevi — Christmas wishes" },
  description:
    "Welcome to Almishevi, a Christmas house where you ask for a gift and tell us why you want it.",
};

export default function HomePage() {
  return (
    <main>
      <section className="hero" aria-label="Welcome">
        <div className="hero-view">
          <Panorama />
          <div className="hero-veil" aria-hidden="true" />
          <Snow />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Christmas 2026</p>
          <h1>
            Welcome to
            <br />
            <em>Almishevi</em>
          </h1>
          <p className="lede">
            A quiet house for Christmas wishes. Name the gift you hope for, and the
            reason it matters. Then leave it with us.
          </p>
          <WelcomeActions />
          <p className="hint">
            Drag the picture to look around. Scroll to draw closer. The view is a
            full circle.
          </p>
          <a className="text-link" href="#house">
            How a wish is made
          </a>
        </div>
      </section>

      <section className="house" id="house">
        <p className="eyebrow">The house</p>
        <h2>How a wish is made</h2>
        <div className="steps">
          <article className="step">
            <span>01</span>
            <h3>Take a name</h3>
            <p>
              Register with a username and a password, or come in with your Google
              account.
            </p>
          </article>
          <article className="step">
            <span>02</span>
            <h3>Speak plainly</h3>
            <p>Write the gift you would like, then tell us why you want it.</p>
          </article>
          <article className="step">
            <span>03</span>
            <h3>We keep the list</h3>
            <p>
              Every request waits in the household ledger, beside the name of the
              person who asked.
            </p>
          </article>
        </div>
      </section>

      <section className="benediction">
        <p>May what you ask for be close to what you need.</p>
      </section>

      <footer className="footer">
        <span>Almishevi · Christmas wishes, kept with care</span>
        <span>
          The opening view is a{" "}
          <a href="https://pchen66.github.io/Panolens/" target="_blank" rel="noreferrer">
            Panolens
          </a>{" "}
          panorama.
        </span>
        <span className="footer-credit">
          This project is made possible with the kind support of Ivan and Anton Almishevi.
        </span>
      </footer>
    </main>
  );
}
