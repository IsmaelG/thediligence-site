import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found, TheDiligence" };

export default function NotFound() {
  return (
    <main>
      <section className="s1">
        <div className="w">
          <h1>We cannot find this page</h1>
          <p className="lead">
            <a href="/">Go to the home page</a> or write to us at{" "}
            <a href="mailto:hello@thediligence.app">hello@thediligence.app</a>.
          </p>
        </div>
      </section>
    </main>
  );
}
