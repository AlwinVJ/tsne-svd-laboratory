import { createFileRoute } from "@tanstack/react-router";
import { MatrixGlyph } from "@/components/site/Glyphs";
import { FormulaPanel, StepFlow } from "@/components/site/Flow";
import { CodeBlock, Tex } from "@/components/site/Math";
import {
  Eyebrow,
  PlaceholderTag,
  Section,
  SectionHeader,
  SubHeading,
  TopicCard,
} from "@/components/site/Primitives";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/svd")({
  head: () =>
    pageHead(
      "Singular Value Decomposition",
      "SVD: A = UΣVᵀ, singular values, rank and low-rank approximation.",
    ),
  component: SVD,
});

const parts = [
  ["A", "Original matrix", "m × n"],
  ["U", "Left singular vectors", "m × m"],
  ["Σ", "Singular value matrix", "m × n"],
  ["Vᵀ", "Right singular vectors", "n × n"],
] as const;
const steps = [
  "Understand the original matrix",
  "Compute singular values & vectors",
  "Construct U, Σ and Vᵀ",
  "Interpret the factorisation",
  "Select the largest singular values",
  "Reconstruct an approximate matrix",
] as const;
const concepts = [
  "Full vs truncated SVD",
  "Singular value spectrum",
  "Rank-k approximation",
  "Low-rank approximation",
  "Reconstruction error",
  "Eckart–Young–Mirsky theorem",
];
const apps = [
  "Image compression",
  "Dimensionality reduction",
  "Noise reduction",
  "Recommender systems",
  "Latent structure discovery",
];
const impl = [
  "Scikit-learn TruncatedSVD",
  "Singular value visualisation",
  "Matrix reconstruction",
  "Reconstruction error comparison",
];

function SVD() {
  return (
    <>
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <Eyebrow>§ III · Matrix factorisation</Eyebrow>
            <h1 className="mt-4 text-5xl text-gold sm:text-6xl">SVD</h1>
            <p className="mt-4 font-serif text-2xl italic text-muted-foreground">
              Singular Value Decomposition
            </p>
          </div>
          <div className="text-gold">
            <MatrixGlyph size={150} />
          </div>
        </div>
        <SubHeading>Introduction</SubHeading>
        <div className="grid gap-6 sm:grid-cols-3">
          {[
            "What is Singular Value Decomposition?",
            "Why do we decompose matrices?",
            "Intuition behind matrix factorisation",
          ].map((t, i) => (
            <TopicCard key={t} n={i + 1} title={t} note="Concise overview — to be written." />
          ))}
        </div>
      </Section>

      <Section tone="gold">
        <SectionHeader
          index="III.2"
          eyebrow="Mathematical intuition"
          title="The fundamental decomposition"
        />
        <FormulaPanel label="Singular Value Decomposition">
          <div className="text-3xl sm:text-5xl">
            <Tex display expr="A = U\,\Sigma\,V^{\top}" />
          </div>
        </FormulaPanel>
        <div className="mt-8 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {parts.map(([s, t, d]) => (
            <div key={s} className="surface-gold p-6">
              <div className="font-serif text-5xl">{s}</div>
              <p className="mt-4 font-medium">{t}</p>
              <p className="mt-1 font-mono text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {[
            "Geometric interpretation",
            "Singular values & their importance",
            "SVD and matrix rank",
          ].map((t) => (
            <TopicCard key={t} title={t} visual={<MatrixGlyph size={60} />} />
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader index="III.3" eyebrow="Algorithm mechanics" title="Step by step" />
        <StepFlow steps={steps} />
        <div className="mt-10">
          <FormulaPanel label="Rank-k reconstruction">
            <Tex display expr="A_k = \sum_{i=1}^{k} \sigma_i\, u_i v_i^{\top}" />
          </FormulaPanel>
        </div>
      </Section>

      <Section tone="deep">
        <SectionHeader
          index="III.4"
          eyebrow="Important concepts"
          title="Spectrum, rank and error"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {concepts.map((t, i) => (
            <TopicCard key={t} n={i + 1} title={t} />
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader index="III.5" eyebrow="Practical applications" title="SVD at work" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {apps.map((t) => (
            <TopicCard
              key={t}
              title={t}
              visual={
                <span className="text-gold">
                  <MatrixGlyph size={50} />
                </span>
              }
            />
          ))}
        </div>
      </Section>

      <Section tone="deep">
        <SectionHeader index="III.6" eyebrow="Practical implementation" title="SVD in Python" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <CodeBlock
            title="python · numpy"
            code={`import numpy as np\n\nU, s, Vt = np.linalg.svd(A, full_matrices=False)\nk = 10\nA_k = U[:, :k] @ np.diag(s[:k]) @ Vt[:k, :]`}
          />
          <ul className="space-y-3">
            {impl.map((t) => (
              <li
                key={t}
                className="flex items-center justify-between gap-4 border-b border-border pb-3"
              >
                <span className="min-w-0">{t}</span>
                <PlaceholderTag label="Pending" />
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
