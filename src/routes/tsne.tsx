import { createFileRoute } from "@tanstack/react-router";
import { ScatterGlyph } from "@/components/site/Glyphs";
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

export const Route = createFileRoute("/tsne")({
  head: () =>
    pageHead(
      "t-SNE",
      "t-Distributed Stochastic Neighbor Embedding: similarity, perplexity, KL divergence and optimisation.",
    ),
  component: TSNE,
});

const intro = [
  "What is t-SNE?",
  "Why was it developed?",
  "What problem does it address?",
  "Preserving local neighbourhoods",
];
const intuition = [
  "High-dimensional similarity",
  "Pairwise distances",
  "Conditional probability distributions",
  "Gaussian probability distribution",
  "Perplexity and its interpretation",
  "Symmetrisation of probabilities",
  "Low-dimensional similarity",
  "Student's t-distribution",
  "Heavy tails & the crowding problem",
  "Kullback–Leibler divergence",
  "Gradient descent optimisation",
];
const steps = [
  "Calculate pairwise distances",
  "Convert distances into conditional probabilities",
  "Symmetrise probabilities",
  "Initialise low-dimensional embeddings",
  "Calculate low-dimensional similarities",
  "Minimise KL divergence",
  "Update coordinates via gradient descent",
] as const;
const params = [
  ["Perplexity", "Effective neighbourhood size."],
  ["Learning rate", "Step size of each update."],
  ["Number of iterations", "How long optimisation runs."],
  ["Initialisation", "Random or structured starting layout."],
  ["Early exaggeration", "Temporarily amplifies attractive forces."],
];
const limits = [
  "Computational complexity",
  "Sensitivity to hyperparameters",
  "Random initialisation",
  "Interpreting global distances",
  "Comparing independent embeddings",
];
const impl = [
  "Dataset preparation",
  "Parameter experimentation",
  "Visualising embeddings",
  "Interpreting results",
];

function TSNE() {
  return (
    <>
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <Eyebrow>§ II · Neighbourhood embedding</Eyebrow>
            <h1 className="mt-4 text-5xl text-gold sm:text-6xl">t-SNE</h1>
            <p className="mt-4 font-serif text-2xl italic text-muted-foreground">
              t-Distributed Stochastic Neighbor Embedding
            </p>
          </div>
          <div className="text-gold">
            <ScatterGlyph size={180} />
          </div>
        </div>
        <SubHeading>Introduction</SubHeading>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {intro.map((t, i) => (
            <TopicCard key={t} n={i + 1} title={t} note="Concise overview — to be written." />
          ))}
        </div>
      </Section>

      <Section tone="deep">
        <SectionHeader
          index="II.2"
          eyebrow="Mathematical intuition"
          title="From distances to probabilities"
        />
        <div className="mb-12 grid gap-6 lg:grid-cols-2">
          <FormulaPanel label="High-dimensional similarity">
            <Tex
              display
              expr="p_{j\mid i} = \frac{\exp\!\left(-\lVert x_i - x_j\rVert^2 / 2\sigma_i^2\right)}{\sum_{k\neq i}\exp\!\left(-\lVert x_i - x_k\rVert^2 / 2\sigma_i^2\right)}"
            />
          </FormulaPanel>
          <FormulaPanel label="Objective">
            <Tex
              display
              expr="C = \mathrm{KL}(P\,\Vert\,Q) = \sum_{i}\sum_{j} p_{ij}\log\frac{p_{ij}}{q_{ij}}"
            />
          </FormulaPanel>
        </div>
        <ul className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {intuition.map((t, i) => (
            <li key={t} className="flex items-baseline gap-4 bg-violet-deep p-5">
              <span className="font-mono text-xs text-gold">{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0">{t}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionHeader index="II.3" eyebrow="Algorithm mechanics" title="The t-SNE workflow" />
        <StepFlow steps={steps} />
      </Section>

      <Section tone="gold">
        <SectionHeader
          index="II.4"
          eyebrow="Important parameters"
          title="Controls that shape the embedding"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {params.map(([t, d]) => (
            <TopicCard key={t} title={t!} note={d!} />
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader index="II.5" eyebrow="Limitations" title="What t-SNE does not tell you" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {limits.map((t, i) => (
            <TopicCard key={t} n={i + 1} title={t} />
          ))}
        </div>
      </Section>

      <Section tone="deep">
        <SectionHeader index="II.6" eyebrow="Practical implementation" title="t-SNE in Python" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <CodeBlock
            title="python · scikit-learn"
            code={`from sklearn.manifold import TSNE\n\n# X: (n_samples, n_features)\ntsne = TSNE(n_components=2, perplexity=30, random_state=0)\nY = tsne.fit_transform(X)`}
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
