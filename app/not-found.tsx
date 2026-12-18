import Link from "next/link";

export default function NotFound() {
  return (
    <main className="sheet-page">
      <section className="sheet">
        <p className="eyebrow">Lost in the snow</p>
        <h1>This room is empty.</h1>
        <p className="sheet-lede">The page you wanted is not in the house.</p>
        <Link className="btn btn-gold" href="/">
          Back to the door
        </Link>
      </section>
    </main>
  );
}
