import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { HeroArt } from "@/components/site/HeroArt";
import { MatrixGlyph, ScatterGlyph } from "@/components/site/Glyphs";
import { Container, Eyebrow, Section, SectionHeader } from "@/components/site/Primitives";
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
  {
    t: "Visualising high-dimensional datasets",
    algo: "t-SNE",
    g: "s",
    desc: "Unrolls curved manifold geometry in single-cell transcriptomics, text embeddings, and convolutional features.",
    link: "/tsne",
  },
  {
    t: "Exploring clusters in machine learning datasets",
    algo: "t-SNE",
    g: "s",
    desc: "Interactive particle optimization bench demonstrating neighborhood preservation under Student's t heavy-tail kernel.",
    link: "/lab",
  },
  {
    t: "Image compression via low-rank approximation",
    algo: "SVD",
    g: "m",
    desc: "Reconstructs matrices via dyadic outer product sums, storing k(m + n + 1) numbers with bounded Frobenius error.",
    link: "/svd",
  },
  {
    t: "Recommender systems via matrix factorisation",
    algo: "SVD",
    g: "m",
    desc: "Decomposes sparse user-item interaction matrices into latent preference concepts (Netflix Prize architecture).",
    link: "/svd",
  },
  {
    t: "Noise attenuation & spectral denoising",
    algo: "SVD",
    g: "m",
    desc: "Truncates trailing singular values beneath the scree plot noise floor while retaining 95%+ of true signal energy.",
    link: "/lab",
  },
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
                Matches neighbourhood probabilities between high and low dimensions.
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
        <ol className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              to: "/foundations",
              n: "I",
              t: "Mathematical Foundations",
              d: "Rigorous prerequisites, formulas, and step-by-step numerical examples.",
            },
            {
              to: "/tsne",
              n: "II",
              t: "t-SNE Curriculum",
              d: "Probabilities, perplexity search, KL divergence, and gradient derivation.",
            },
            {
              to: "/svd",
              n: "III",
              t: "SVD Curriculum",
              d: "Factorisation, singular spectrum, dyadic expansion, and Eckart–Young.",
            },
            {
              to: "/lab",
              n: "IV",
              t: "Visual Laboratory",
              d: "Live client-side t-SNE optimization and real-time SVD matrix reconstruction.",
            },
            {
              to: "/comparison",
              n: "V",
              t: "Comparative Synthesis",
              d: "Side-by-side technical matrix, interactive decision tree, and hybrid pipeline.",
            },
          ].map((s) => (
            <li key={s.to} className="bg-violet">
              <Link
                to={s.to}
                className="group flex flex-col justify-between h-full p-6 transition-colors hover:bg-violet-soft"
              >
                <div>
                  <span className="font-serif text-3xl text-gold">{s.n}</span>
                  <h3 className="mt-4 text-lg font-medium">{s.t}</h3>
                  <p className="mt-2 text-xs text-muted-foreground">{s.d}</p>
                </div>
                <ArrowRight
                  className="mt-6 text-gold transition-transform group-hover:translate-x-1"
                  size={16}
                />
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="applications" tone="deep">
        <SectionHeader
          index="§ 02"
          eyebrow="Real-World Engineering"
          title="Practical Applications in Modern Machine Learning"
          intro="How neighborhood probability embedding and spectral matrix factorisation power production data science."
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {apps.map((a, i) => (
            <article
              key={a.t}
              className={`min-w-0 border border-border flex flex-col justify-between ${
                i === 0 ? "lg:col-span-2" : ""
              }`}
            >
              <div>
                <div className="flex h-40 items-center justify-center border-b border-border text-gold hatch">
                  {a.g === "s" ? <ScatterGlyph size={100} /> : <MatrixGlyph size={80} />}
                </div>
                <div className="p-6">
                  <p className="font-mono text-xs uppercase tracking-widest text-gold">{a.algo}</p>
                  <h3 className="mt-2 text-xl">{a.t}</h3>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{a.desc}</p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-2">
                <Link
                  to={a.link}
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-gold hover:underline"
                >
                  Explore in curriculum <ArrowRight size={13} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
