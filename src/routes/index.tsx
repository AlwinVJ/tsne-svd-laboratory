import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { HeroArt } from "@/components/site/HeroArt";
import { MatrixGlyph, ScatterGlyph } from "@/components/site/Glyphs";
import {
  Container,
  Eyebrow,
  PlaceholderTag,
  Section,
  SectionHeader,
} from "@/components/site/Primitives";
import { Tex } from "@/components/site/Math";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Understanding the Mathematics Behind Data Representation",
      "Explore how t-SNE preserves neighbourhood relationships and how SVD reveals the structure of matrices.",
    ),
  component: Home,
});

const apps = [
  { t: "Visualising high-dimensional datasets", algo: "t-SNE", g: "s" },
  { t: "Exploring clusters in machine learning datasets", algo: "t-SNE", g: "s" },
  { t: "Image compression", algo: "SVD", g: "m" },
  { t: "Recommender systems via matrix factorisation", algo: "SVD", g: "m" },
  { t: "Noise reduction with low-rank approximation", algo: "SVD", g: "m" },
] as const;

function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 grid-paper opacity-40"
          aria-hidden="true"
        />
        <Container className="relative grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            <Eyebrow>A mathematical publication · t-SNE &amp; SVD</Eyebrow>
            <h1 className="mt-6 text-5xl leading-[1.05] text-gold sm:text-6xl lg:text-7xl">
              Understanding the Mathematics Behind Data Representation
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Explore how t-SNE preserves neighbourhood relationships and how Singular Value
              Decomposition reveals the underlying structure of matrices.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/tsne"
                className="inline-flex items-center gap-2 bg-gold px-6 py-3 font-medium text-violet transition-opacity hover:opacity-90"
              >
                Explore t-SNE <ArrowRight size={16} />
              </Link>
              <Link
                to="/svd"
                className="inline-flex items-center gap-2 border border-gold px-6 py-3 font-medium text-gold transition-colors hover:bg-gold hover:text-violet"
              >
                Explore SVD <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <div className="min-w-0 border border-border bg-violet-deep/60 p-6">
            <HeroArt />
          </div>
        </Container>
      </section>

      <Section tone="gold">
        <div className="grid gap-12 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <p className="font-serif text-3xl leading-snug sm:text-4xl">
            Two algorithms. Two mathematical perspectives. One goal: understanding the structure
            hidden within data.
          </p>
          <div className="grid gap-px bg-border sm:grid-cols-2">
            <div className="surface-gold p-6">
              <ScatterGlyph />
              <p className="mt-4 font-mono text-xs uppercase tracking-widest">
                Probabilistic · Nonlinear
              </p>
              <h2 className="mt-2 text-2xl">t-SNE</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Matches neighbourhood probabilities between spaces.
              </p>
            </div>
            <div className="surface-gold p-6">
              <MatrixGlyph />
              <p className="mt-4 font-mono text-xs uppercase tracking-widest">Algebraic · Linear</p>
              <h2 className="mt-2 text-2xl">SVD</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                <Tex expr="A = U\Sigma V^{\top}" />
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader index="§ 01" eyebrow="Course map" title="From intuition to implementation" />
        <ol className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: "/foundations",
              n: "I",
              t: "Mathematical Foundations",
              d: "Only the prerequisites each algorithm needs.",
            },
            { to: "/tsne", n: "II", t: "t-SNE", d: "Probabilities, perplexity, KL divergence." },
            { to: "/svd", n: "III", t: "SVD", d: "Factorisation, singular values, low rank." },
            {
              to: "/lab",
              n: "IV",
              t: "Visual Laboratory",
              d: "Interactive experiments for both methods.",
            },
          ].map((s) => (
            <li key={s.to} className="bg-violet">
              <Link
                to={s.to}
                className="group block h-full p-8 transition-colors hover:bg-violet-soft"
              >
                <span className="font-serif text-4xl text-gold">{s.n}</span>
                <h3 className="mt-6 text-xl">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
                <ArrowRight
                  className="mt-6 text-gold transition-transform group-hover:translate-x-1"
                  size={18}
                />
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="applications" tone="deep">
        <SectionHeader
          index="§ 02"
          eyebrow="Applications"
          title="Where these ideas are used"
          intro="A gallery of application studies, each to be illustrated and explained in later phases."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a, i) => (
            <article
              key={a.t}
              className={`min-w-0 border border-border ${i === 0 ? "lg:col-span-2" : ""}`}
            >
              <div className="flex h-44 items-center justify-center border-b border-border text-gold hatch">
                {a.g === "s" ? <ScatterGlyph size={110} /> : <MatrixGlyph size={90} />}
              </div>
              <div className="p-6">
                <p className="font-mono text-xs uppercase tracking-widest text-gold">{a.algo}</p>
                <h3 className="mt-2 text-xl">{a.t}</h3>
                <div className="mt-4">
                  <PlaceholderTag label="Case study pending" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
