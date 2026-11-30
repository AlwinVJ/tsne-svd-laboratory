import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MatrixGlyph, ScatterGlyph } from "@/components/site/Glyphs";
import { FormulaPanel } from "@/components/site/Flow";
import { CodeBlock, Tex } from "@/components/site/Math";
import {
  Container,
  Eyebrow,
  Section,
  SectionHeader,
  SubHeading,
  TopicCard,
} from "@/components/site/Primitives";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/comparison")({
  head: () =>
    pageHead(
      "Methodological Comparison — t-SNE vs SVD",
      "Rigorous side-by-side comparison of t-SNE and Singular Value Decomposition: mathematical duality, trade-offs, decision tree, and the hybrid SVD-to-t-SNE pipeline.",
    ),
  component: ComparisonPage,
});

interface ComparisonRow {
  dimension: string;
  tsne: string;
  svd: string;
  notes: string;
}

const COMPARISON_DATA: ComparisonRow[] = [
  {
    dimension: "Mathematical Objective",
    tsne: "Minimise Kullback–Leibler divergence between high-D and low-D probabilities: C = KL(P ‖ Q)",
    svd: "Factorise matrix into orthogonal components and singular values: A = U Σ Vᵀ (optimal low-rank fit)",
    notes:
      "t-SNE targets probability distribution matching; SVD targets energy and variance preservation.",
  },
  {
    dimension: "Underlying Principles",
    tsne: "Information theory, non-parametric probability, non-convex gradient descent",
    svd: "Linear algebra, spectral theory, orthogonal bases, matrix approximation",
    notes:
      "t-SNE treats data as a probability graph; SVD treats data as an operator on vector spaces.",
  },
  {
    dimension: "Linearity & Topology",
    tsne: "Non-linear manifold learning; unrolls complex non-Euclidean topologies (Swiss roll, concentric spheres)",
    svd: "Strictly linear transformation; projects data onto optimal orthogonal affine hyperplanes",
    notes:
      "SVD fails to unroll curved manifolds; t-SNE effortlessly separates non-linear clusters.",
  },
  {
    dimension: "Input Representation",
    tsne: "Dataset X ∈ ℝ^{N×D} or arbitrary precomputed pairwise distance matrix D² ∈ ℝ^{N×N}",
    svd: "Any rectangular matrix A ∈ ℝ^{m×n} (e.g. data table, image pixels, user-item ratings)",
    notes:
      "t-SNE requires distance metrics; SVD accepts raw observation-feature rectangular matrices.",
  },
  {
    dimension: "Output Representation",
    tsne: "2D or 3D coordinate vectors Y = {y₁, ..., y_N} ⊂ ℝ² (no basis vectors)",
    svd: "Three factor matrices: U (left singular vectors), Σ (singular values), Vᵀ (right singular vectors)",
    notes: "SVD yields transformation operators; t-SNE yields spatial embedding coordinates.",
  },
  {
    dimension: "Local vs Global Structure",
    tsne: "Strict preservation of small local distances; global distances between clusters are uninterpretable",
    svd: "Guaranteed optimal preservation of global variance and energy; fine local clusters may overlap",
    notes: "SVD preserves global geometry; t-SNE preserves local neighborhood topology.",
  },
  {
    dimension: "Out-of-Sample Extension",
    tsne: "Transductive only: cannot embed a new test point x_{new} without re-running optimization",
    svd: "Inductive & parametric: instantly project new observation via y_{new} = x_{new} V_k Σ_k^{-1}",
    notes: "SVD is ideal for production inference; t-SNE is strictly an exploratory tool.",
  },
  {
    dimension: "Reconstruction / Invertibility",
    tsne: "Non-invertible: no mathematical function exists to reconstruct original features from 2D coordinates",
    svd: "Fully invertible & reconstructible: A_k = U_k Σ_k V_kᵀ with exact Frobenius error bound",
    notes: "SVD supports lossless recovery or controlled lossy compression.",
  },
  {
    dimension: "Determinism & Stability",
    tsne: "Stochastic & non-convex: different random seeds yield different rotations or reflections",
    svd: "Deterministic: singular values are mathematically unique; vectors unique up to sign",
    notes:
      "SVD runs produce identical outputs; t-SNE requires fixing random seeds for reproducibility.",
  },
  {
    dimension: "Computational Complexity",
    tsne: "O(N²) time & memory for exact; O(N log N) with Barnes–Hut quadtree; O(N) with FIt-SNE",
    svd: "O(min(m²n, mn²)) for full exact SVD; O(mnk) for randomized TruncatedSVD",
    notes: "SVD scales efficiently to millions of features; t-SNE scales with sample count N.",
  },
  {
    dimension: "Interpretability of Axes",
    tsne: "Axes are arbitrary and unitless: coordinates have no physical meaning; only relative proximity matters",
    svd: "Axes are orthogonal principal directions: singular values σ_i denote exact standard deviation / energy",
    notes:
      "Never interpret the X or Y axis in t-SNE; SVD singular vectors carry explicit feature weights.",
  },
  {
    dimension: "Hyperparameter Sensitivity",
    tsne: "Highly sensitive to perplexity (5–50), learning rate (100–1000), early exaggeration, and iterations",
    svd: "Parameter-free factorisation; only truncation rank k is chosen (guided by the scree plot elbow)",
    notes:
      "Misconfigured t-SNE parameters create deceptive visual artifacts; SVD is mathematically robust.",
  },
];

function ComparisonPage() {
  // Interactive Decision Framework State
  const [selectedGoal, setSelectedGoal] = useState<"cluster" | "downstream" | "compression">(
    "cluster",
  );
  const [needNewPoints, setNeedNewPoints] = useState<"yes" | "no">("no");
  const [isNonLinear, setIsNonLinear] = useState<"yes" | "no">("yes");

  const recommendation = (() => {
    if (selectedGoal === "compression" || needNewPoints === "yes") {
      return {
        winner: "SVD (Truncated SVD)",
        tagline: "SVD is mathematically required for this workflow.",
        rationale:
          "Because you need either out-of-sample projections for new streaming data, exact low-rank reconstruction, or compression/noise attenuation, SVD provides a parametric, invertible linear transformation that t-SNE cannot perform.",
        pipelineTip:
          "Tip: If you also desire a visual 2D cluster map of your training data, compute Truncated SVD first down to 30–50 dimensions, and feed that into t-SNE for visualisation.",
      };
    }
    if (isNonLinear === "yes" && selectedGoal === "cluster") {
      return {
        winner: "t-SNE (t-Distributed Stochastic Neighbor Embedding)",
        tagline: "t-SNE is optimal for exploratory visual manifold discovery.",
        rationale:
          "Your primary mission is discovering hidden clusters and non-linear manifold geometry in high dimensions without needing to project future test samples or reconstruct raw feature values. t-SNE's Student-t kernel resolves the crowding problem and isolates distinct sub-populations.",
        pipelineTip:
          "Tip: Always initialize t-SNE with PCA (init='pca') and experiment with perplexity values between 15 and 45 to verify cluster stability.",
      };
    }
    return {
      winner: "Hybrid Pipeline: SVD followed by t-SNE",
      tagline: "The industry-standard production best practice.",
      rationale:
        "For complex, high-dimensional datasets with thousands of features (e.g. single-cell RNA-seq, word embeddings, or computer vision representations), standard practice uses SVD to reduce noise down to 30–50 components, followed by t-SNE for 2D visualization.",
      pipelineTip:
        "This hybrid workflow speeds up pairwise Euclidean distance computations, suppresses high-frequency isotropic noise, and guarantees well-conditioned t-SNE optimization.",
    };
  })();

  return (
    <>
      {/* Header */}
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <Eyebrow>§ V · Methodological Synthesis</Eyebrow>
            <h1 className="mt-4 text-5xl font-serif text-gold sm:text-6xl">Comparison</h1>
            <p className="mt-4 font-serif text-2xl italic text-muted-foreground">
              Different Objectives, Complementary Strengths
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              t-SNE and Singular Value Decomposition (SVD) are frequently compared under the
              umbrella of dimensionality reduction, yet their mathematical formulations, topological
              assumptions, and engineering capabilities serve fundamentally distinct purposes.
            </p>
          </div>
          <div className="flex gap-4 items-center text-gold">
            <ScatterGlyph size={100} />
            <span className="font-serif text-3xl opacity-40">×</span>
            <MatrixGlyph size={90} />
          </div>
        </div>
      </Section>

      {/* Side-by-Side Dual Header */}
      <Section tone="deep">
        <SectionHeader
          index="V.1"
          eyebrow="Architectural Duality"
          title="The Mathematical Divide: Probability Graph vs Matrix Operator"
        />

        <div className="grid gap-6 md:grid-cols-2">
          {/* t-SNE Card */}
          <div className="border border-gold/40 bg-gold/5 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="font-mono text-xs text-gold">PROBABILISTIC / MANIFOLD</span>
              <span className="font-serif text-2xl text-foreground">t-SNE</span>
            </div>
            <div className="py-2">
              <Tex
                display
                expr="\min_{\mathcal{Y}} \mathrm{KL}(P \parallel Q) = \sum_{i \neq j} p_{ij} \log \frac{p_{ij}}{q_{ij}}"
              />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Operates by converting high-dimensional Euclidean distances into probability
              distributions via Gaussian kernels, matching them in 2D space with a heavy-tailed
              Student-t kernel via gradient descent. Preserves{" "}
              <strong className="text-foreground">local neighbor relationships</strong> above all
              else.
            </p>
            <ul className="text-xs space-y-1.5 text-muted-foreground list-disc pl-4">
              <li>
                <strong className="text-foreground">Strength:</strong> Unrolls non-linear manifolds
                and separates complex clusters.
              </li>
              <li>
                <strong className="text-foreground">Weakness:</strong> Non-invertible,
                non-parametric, transductive, slow on raw features.
              </li>
            </ul>
          </div>

          {/* SVD Card */}
          <div className="border border-violet/40 bg-violet-deep/40 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="font-mono text-xs text-gold">SPECTRAL / ALGEBRAIC</span>
              <span className="font-serif text-2xl text-foreground">SVD</span>
            </div>
            <div className="py-2">
              <Tex
                display
                expr="A = U \Sigma V^{\top} = \sum_{i=1}^r \sigma_i \mathbf{u}_i \mathbf{v}_i^{\top}"
              />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Operates by factorising arbitrary rectangular matrices into two orthonormal rotation
              operators and diagonal coordinate stretch factors. Proven by the Eckart–Young–Mirsky
              theorem to provide the{" "}
              <strong className="text-foreground">
                globally optimal low-rank energy approximation
              </strong>
              .
            </p>
            <ul className="text-xs space-y-1.5 text-muted-foreground list-disc pl-4">
              <li>
                <strong className="text-foreground">Strength:</strong> Fully invertible,
                deterministic, parametric projection, optimal compression.
              </li>
              <li>
                <strong className="text-foreground">Weakness:</strong> Limited to linear affine
                subspaces; collapses curved non-linear manifolds.
              </li>
            </ul>
          </div>
        </div>
      </Section>

      {/* Comprehensive Methodological Comparison Table */}
      <Section tone="gold">
        <SectionHeader
          index="V.2"
          eyebrow="Rigorous Comparison"
          title="Methodological Matrix: Key Technical Dimensions"
          intro="Inspect the comprehensive technical breakdown across 12 fundamental mathematical, algorithmic, and engineering dimensions."
        />

        <div className="border border-border overflow-x-auto bg-card/40">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-border bg-violet-deep/60 text-foreground">
                <th className="py-3 px-4 w-44">Dimension</th>
                <th className="py-3 px-4 w-72 text-gold">t-SNE</th>
                <th className="py-3 px-4 w-72 text-foreground">SVD</th>
                <th className="py-3 px-4 text-muted-foreground hidden lg:table-cell">
                  Analytical Context
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_DATA.map((row, idx) => (
                <tr
                  key={idx}
                  className="border-b border-border/60 hover:bg-gold/5 transition-colors"
                >
                  <td className="py-3.5 px-4 font-semibold text-foreground align-top">
                    {row.dimension}
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground align-top border-l border-border/50">
                    <span className="text-gold font-medium block mb-1 lg:hidden">t-SNE:</span>
                    {row.tsne}
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground align-top border-l border-border/50">
                    <span className="text-foreground font-medium block mb-1 lg:hidden">SVD:</span>
                    {row.svd}
                  </td>
                  <td className="py-3.5 px-4 text-muted-foreground align-top border-l border-border/50 hidden lg:table-cell">
                    {row.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Interactive Practical Decision Framework */}
      <Section tone="deep">
        <SectionHeader
          index="V.3"
          eyebrow="Decision Architecture"
          title="Practical Decision Tree: Which Algorithm Fits Your Task?"
          intro="Answer the diagnostic engineering questions below to determine whether t-SNE, SVD, or a hybrid multi-stage pipeline is mathematically appropriate for your problem."
        />

        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          {/* Interactive Questions */}
          <div className="border border-border bg-card/60 p-6 space-y-6">
            {/* Question 1 */}
            <div>
              <label className="block text-xs font-mono uppercase text-gold tracking-wider mb-2">
                1. What is your primary engineering objective?
              </label>
              <div className="grid gap-2 sm:grid-cols-3 text-xs">
                {(
                  [
                    ["cluster", "Visual Cluster Discovery"],
                    ["downstream", "Feature Extraction for ML"],
                    ["compression", "Compression / Denoising"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setSelectedGoal(val)}
                    className={`p-3 text-left border font-mono transition-colors ${
                      selectedGoal === val
                        ? "border-gold bg-gold/20 text-gold"
                        : "border-border bg-card/40 text-muted-foreground hover:border-gold/40"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 2 */}
            <div>
              <label className="block text-xs font-mono uppercase text-gold tracking-wider mb-2">
                2. Must you project new out-of-sample data points at runtime?
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {(
                  [
                    ["no", "No (Offline exploratory analysis)"],
                    ["yes", "Yes (Online / Production inference)"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setNeedNewPoints(val)}
                    className={`p-3 text-left border font-mono transition-colors ${
                      needNewPoints === val
                        ? "border-gold bg-gold/20 text-gold"
                        : "border-border bg-card/40 text-muted-foreground hover:border-gold/40"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question 3 */}
            <div>
              <label className="block text-xs font-mono uppercase text-gold tracking-wider mb-2">
                3. Does your dataset exhibit complex non-linear manifold geometry?
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {(
                  [
                    ["yes", "Yes (Curved manifold, Swiss roll, cell trajectories)"],
                    ["no", "No (Approximately linear, sparse counts, or unknown)"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setIsNonLinear(val)}
                    className={`p-3 text-left border font-mono transition-colors ${
                      isNonLinear === val
                        ? "border-gold bg-gold/20 text-gold"
                        : "border-border bg-card/40 text-muted-foreground hover:border-gold/40"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dynamic Recommendation Panel */}
          <div className="border border-gold/40 bg-gold/5 p-6 flex flex-col justify-between space-y-4 shadow-sm">
            <div>
              <span className="font-mono text-xs text-gold uppercase tracking-widest">
                RECOMMENDED ALGORITHMIC STRATEGY
              </span>
              <h3 className="mt-2 font-serif text-2xl text-foreground font-semibold">
                {recommendation.winner}
              </h3>
              <p className="mt-1 font-serif text-sm italic text-gold">{recommendation.tagline}</p>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                {recommendation.rationale}
              </p>
            </div>

            <div className="border-t border-border/80 pt-4 text-xs text-muted-foreground bg-card/40 p-4 border rounded-xs">
              <strong className="text-foreground font-mono block mb-1">
                ENGINEERING TAKEAWAY:
              </strong>
              {recommendation.pipelineTip}
            </div>
          </div>
        </div>
      </Section>

      {/* The Standard Industry Hybrid Pipeline: SVD -> t-SNE */}
      <Section tone="gold">
        <SectionHeader
          index="V.4"
          eyebrow="Production Best Practice"
          title="The Canonical SVD-to-t-SNE Hybrid Pipeline"
          intro="Why modern data science workflows never run t-SNE directly on raw high-dimensional features."
        />

        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] text-sm leading-relaxed text-muted-foreground">
          <div className="space-y-4">
            <h3 className="font-serif text-lg text-foreground">Why Combine SVD and t-SNE?</h3>
            <p>
              When dealing with high-dimensional datasets with hundreds or thousands of features
              (such as 20,000 genes in single-cell genomics, 512-dimensional convolutional
              embeddings, or 300-dimensional word vectors), applying t-SNE directly to raw vectors
              causes three severe pathologies:
            </p>
            <ol className="list-decimal pl-5 space-y-2 text-xs">
              <li>
                <strong className="text-foreground">
                  The Curse of Dimensionality on Distance:
                </strong>{" "}
                As dimension <Tex expr="D" /> grows, the ratio between the distance to the nearest
                neighbor and the distance to the farthest neighbor approaches 1. Raw Euclidean
                distances become uniform, destroying the discriminative power of the Gaussian
                kernel.
              </li>
              <li>
                <strong className="text-foreground">Noise Over-Fitting:</strong> High-frequency
                noise dimensions dominate pairwise distances, creating spurious micro-clusters that
                do not reflect true biological or conceptual structure.
              </li>
              <li>
                <strong className="text-foreground">Computational Bottleneck:</strong> Computing all
                pairwise distances in <Tex expr="\mathbb{R}^D" /> scales as{" "}
                <Tex expr="\mathcal{O}(N^2 D)" />. Truncating to <Tex expr="k = 50" /> via SVD/PCA
                reduces computation time by a factor of <Tex expr="D / 50" /> (often 10× to 100×
                faster).
              </li>
            </ol>
          </div>

          <div className="space-y-4">
            <CodeBlock
              title="hybrid_pipeline.py · Production Architecture"
              code={`from sklearn.decomposition import TruncatedSVD
from sklearn.manifold import TSNE

# Step 1: Linear Spectral Denoising via SVD
# Compress raw features (e.g. D = 1000) down to k = 50
svd = TruncatedSVD(n_components=50, random_state=42)
X_denoised = svd.fit_transform(X_raw)

# Step 2: Non-Linear Manifold Embedding via t-SNE
# Embed the 50 latent dimensions into 2D map
tsne = TSNE(
    n_components=2,
    perplexity=30,
    init='pca',
    learning_rate='auto',
    random_state=42
)
Y_2D = tsne.fit_transform(X_denoised)

# Result: Faster, mathematically cleaner, and noise-free clusters.`}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
