import type { Metadata } from "next";
import Button from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section" data-tone="night">
      <div className="wrap intro">
        <p className="label">Error 404</p>
        <h1>This page is not on the map.</h1>
        <p className="lead">The address may be old or mistyped. These will get you back on the road.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
          <Button href="/" icon="arrow-right">Go to the home page</Button>
          <Button href="/features" variant="secondary">See the features</Button>
        </div>
      </div>
    </section>
  );
}
