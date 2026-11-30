import { createFileRoute } from "@tanstack/react-router";
import { MatrixGlyph, ScatterGlyph } from "@/components/site/Glyphs";
import { Section, SectionHeader, TopicCard } from "@/components/site/Primitives";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/foundations")({
  head: () =>
    pageHead(
      "Mathematical Foundations",
      "Only the prerequisites needed to understand t-SNE and SVD.",
    ),
  component: Foundations,
});

const tsne = [
  [
    "High-dimensional spaces & feature vectors",
    "How data points live as vectors in many dimensions.",
  ],
  ["Distance metrics & pairwise distances", "The raw notion of nearness t-SNE starts from."],
  ["Probability distributions", "Turning distances into probabilities."],
  ["Gaussian distributions", "The kernel used for high-dimensional similarity."],
  ["Conditional probabilities", "Defining p(j | i) for neighbour selection."],
  ["Entropy & perplexity", "How the effective number of neighbours is set."],
  ["Kullback–Leibler divergence", "The objective t-SNE minimises."],
  ["Gradient descent & optimisation", "How the embedding is iteratively updated."],
  ["Student's t-distribution", "The heavy-tailed kernel in low dimensions."],
];
const svd = [
  ["Matrices & matrix transformations", "Matrices as maps between spaces."],
  ["Linear transformations — geometry", "Rotation, scaling and their composition."],
  ["Orthogonality", "Why U and V have orthonormal columns."],
  ["Eigenvalues & eigenvectors", "Only their connection to AᵀA and AAᵀ."],
  ["Singular values & singular vectors", "The core objects of the decomposition."],
  ["Matrix rank", "Counting independent directions."],
  ["Matrix approximation", "Replacing A with a simpler matrix."],
  ["Frobenius norm & reconstruction error", "Measuring how good an approximation is."],
];

function Foundations() {
  return (
    <>
      <Section>
        <SectionHeader
          index="§ I"
          eyebrow="Prerequisites"
          title="Mathematical Foundations"
          intro="Not a general linear algebra course. Each card will explain one concept and exactly why it matters for t-SNE or SVD."
        />
      </Section>
      <Section tone="deep">
        <SectionHeader index="A" eyebrow="For t-SNE" title="Probability & optimisation" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {tsne.map(([t, d], i) => (
            <TopicCard
              key={t}
              n={i + 1}
              title={t!}
              note={d!}
              visual={
                <span className="text-gold">
                  <ScatterGlyph size={70} />
                </span>
              }
            />
          ))}
        </div>
      </Section>
      <Section tone="gold">
        <SectionHeader index="B" eyebrow="For SVD" title="Linear algebra & approximation" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {svd.map(([t, d], i) => (
            <TopicCard key={t} n={i + 1} title={t!} note={d!} visual={<MatrixGlyph size={60} />} />
          ))}
        </div>
      </Section>
    </>
  );
}
