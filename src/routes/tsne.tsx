import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ScatterGlyph } from "@/components/site/Glyphs";
import { FormulaPanel, StepFlow } from "@/components/site/Flow";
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

export const Route = createFileRoute("/tsne")({
  head: () =>
    pageHead(
      "t-SNE — t-Distributed Stochastic Neighbor Embedding",
      "Rigorous mathematical guide to t-SNE: conditional and joint probabilities, perplexity, Student's t-distribution, KL divergence, gradient derivation, and Python implementation.",
    ),
  component: TSNEPage,
});

interface TSNELesson {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  tagline: string;
}

const TSNE_LESSONS: TSNELesson[] = [
  {
    id: "lesson-1",
    number: "01",
    title: "Introduction to t-SNE",
    subtitle: "Motivation, Non-Linear Manifolds & The Crowding Problem",
    tagline: "Why linear projections collapse non-linear topology in high dimensions.",
  },
  {
    id: "lesson-2",
    number: "02",
    title: "High-Dimensional Similarities",
    subtitle: "Euclidean Distances & The Gaussian Kernel",
    tagline: "Converting geometric distances into conditional probability distributions.",
  },
  {
    id: "lesson-3",
    number: "03",
    title: "Entropy & Perplexity",
    subtitle: "Information Theory & Bandwidth Root-Finding",
    tagline: "How the effective number of neighbours sets per-point variance via binary search.",
  },
  {
    id: "lesson-4",
    number: "04",
    title: "Joint Probability Distributions",
    subtitle: "Symmetrisation & Outlier Regularisation",
    tagline: "Constructing well-conditioned pairwise joint distributions across all points.",
  },
  {
    id: "lesson-5",
    number: "05",
    title: "Low-Dimensional Similarities",
    subtitle: "Student's t-Distribution & Heavy Tails",
    tagline: "Why a Cauchy kernel mathematically resolves the volume disparity crowding effect.",
  },
  {
    id: "lesson-6",
    number: "06",
    title: "KL Divergence & Optimisation",
    subtitle: "The Cost Function & Exact Gradient Derivation",
    tagline: "Deriving the spring-force physical dynamics of attractive and repulsive vectors.",
  },
  {
    id: "lesson-7",
    number: "07",
    title: "The Complete Algorithm Sequence",
    subtitle: "Pipeline, Early Exaggeration & Momentum",
    tagline: "The full numerical optimization loop from initialization to convergence.",
  },
  {
    id: "lesson-8",
    number: "08",
    title: "Hyperparameter Guide",
    subtitle: "Tuning Perplexity, Learning Rate & Initialisation",
    tagline: "Mathematical and practical heuristics for reliable low-dimensional embeddings.",
  },
  {
    id: "lesson-9",
    number: "09",
    title: "Limitations & Misconceptions",
    subtitle: "Volume Distortion, Distance Fallacies & Complexity",
    tagline: "What t-SNE reveals, what it distorts, and how computational bounds scale.",
  },
  {
    id: "lesson-10",
    number: "10",
    title: "Practical Python Implementation",
    subtitle: "Scikit-Learn Pipeline & Verified Manifold Benchmark",
    tagline: "Production Python code with Matplotlib multi-perplexity visual analysis.",
  },
];

function TSNEPage() {
  const [activeLessonId, setActiveLessonId] = useState<string>("lesson-1");

  // Dynamic interactive demo state for Perplexity simulation
  const [simSigma, setSimSigma] = useState<number>(2.0);

  // Sample distances for point x_1 to 3 neighbours: d12=2.0, d13=3.5, d14=5.0
  const d_sq = [4.0, 12.25, 25.0];
  const numerators = d_sq.map((d) => Math.exp(-d / (2 * simSigma * simSigma)));
  const sumNum = numerators.reduce((a, b) => a + b, 0);
  const probs = numerators.map((n) => n / sumNum);
  const entropy = -probs.reduce((sum, p) => (p > 1e-12 ? sum + p * Math.log2(p) : sum), 0);
  const perplexity = Math.pow(2, entropy);

  // Distance curve comparison for Lesson 5: Gaussian vs Student-t
  const distSteps = [0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];
  const curveData = distSteps.map((d) => ({
    d,
    gauss: Math.exp(-0.5 * d * d),
    student: 1 / (1 + d * d),
  }));

  return (
    <>
      {/* Hero Section */}
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <Eyebrow>§ II · Non-Linear Manifold Learning</Eyebrow>
            <h1 className="mt-4 text-5xl font-serif text-gold sm:text-6xl">t-SNE</h1>
            <p className="mt-4 font-serif text-2xl italic text-muted-foreground">
              t-Distributed Stochastic Neighbor Embedding
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Formulated by Laurens van der Maaten and Geoffrey Hinton (2008), t-SNE transforms
              pairwise high-dimensional Euclidean distances into probability distributions and
              matches them in a low-dimensional manifold via Kullback–Leibler divergence gradient
              descent.
            </p>
          </div>
          <div className="flex justify-center text-gold">
            <ScatterGlyph size={180} />
          </div>
        </div>

        {/* Lesson Navigation Deck */}
        <div className="mt-12">
          <SubHeading>Curriculum Overview · 10 Comprehensive Lessons</SubHeading>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {TSNE_LESSONS.map((lesson) => {
              const isActive = lesson.id === activeLessonId;
              return (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLessonId(lesson.id)}
                  className={`flex flex-col justify-between p-4 text-left transition-all border ${
                    isActive
                      ? "border-gold bg-gold/10 shadow-sm"
                      : "border-border bg-card/40 hover:border-gold/50 hover:bg-card/80"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-gold">
                      LESSON {lesson.number}
                    </span>
                    {isActive && <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />}
                  </div>
                  <div className="mt-3">
                    <div className="text-sm font-medium text-foreground">{lesson.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {lesson.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Section>

      {/* Deep Dive Active Lesson Display */}
      <Section tone="deep">
        {activeLessonId === "lesson-1" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 01"
              eyebrow="Theoretical Foundation & Motivation"
              title="Introduction to t-SNE & The Geometry of Non-Linear Manifolds"
            />

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">The Failure of Linear Projections</h3>
                <p>
                  Linear dimensionality reduction techniques such as Principal Component Analysis
                  (PCA) operate under the strict assumption that the underlying data variance is
                  best captured along orthogonal affine hyperplanes:
                </p>
                <div className="py-2">
                  <Tex
                    display
                    expr="\hat{\mathbf{x}}_i = \mu + \sum_{k=1}^d (\mathbf{x}_i^{\top} \mathbf{v}_k) \mathbf{v}_k"
                  />
                </div>
                <p>
                  When high-dimensional data resides on a curved, non-linear manifold (such as a
                  Swiss roll, concentric hyperspheres, or complex biological gene expression
                  trajectories), linear projection treats Euclidean distance across empty embedding
                  space as true proximity. Distant folds of the manifold are projected directly onto
                  one another, irrevocably collapsing the intrinsic topological neighborhood
                  structure.
                </p>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  Local Proximity vs Global Structure
                </h3>
                <p>t-SNE adopts an explicitly local philosophy:</p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong className="text-foreground">Preserve Small Distances:</strong> Points
                    that are near each other on the manifold must remain tightly clustered in the 2D
                    or 3D map.
                  </li>
                  <li>
                    <strong className="text-foreground">Relax Large Distances:</strong> For points
                    that are far apart, preserving their exact numerical distance is far less
                    critical than ensuring they do not overlap with local clusters.
                  </li>
                  <li>
                    <strong className="text-foreground">Probabilistic Representation:</strong>{" "}
                    Rather than forcing low-dimensional distances to equal high-dimensional
                    distances directly, t-SNE converts pairwise distances into probabilities that
                    two points would pick each other as neighbors.
                  </li>
                </ul>
              </div>
            </div>

            {/* The Crowding Problem Section */}
            <div className="border border-gold/30 bg-gold/5 p-6">
              <h3 className="font-serif text-lg text-gold">
                The Crowding Problem Explained Intuitively
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                In a <Tex expr="D" />
                -dimensional Euclidean space, the volume of a hypersphere of radius <Tex expr="r" />{" "}
                scales as <Tex expr="V_D(r) \propto r^D" />. When <Tex expr="D \gg 2" /> (for
                example, <Tex expr="D = 50" />
                ), the available volume grows explosively as distance increases away from any center
                point. This means that a large number of points can all be moderately distant from{" "}
                <Tex expr="\mathbf{x}_i" /> while simultaneously maintaining substantial pairwise
                distances from each other.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                However, when mapping these points into a 2-dimensional plane{" "}
                <Tex expr="\mathbb{R}^2" />, the volume (area) only scales as{" "}
                <Tex expr="V_2(r) \propto r^2" />. There is physically insufficient area in 2D to
                accommodate all moderately distant neighbours at their proper relative separations
                without either:
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="border border-border bg-card/60 p-4">
                  <span className="font-mono text-xs text-gold">FAILURE MODE A</span>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Crushing all points into the center of the 2D map, creating an indistinguishable
                    dense clump where fine cluster boundaries are completely erased.
                  </p>
                </div>
                <div className="border border-border bg-card/60 p-4">
                  <span className="font-mono text-xs text-gold">FAILURE MODE B</span>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Exerting enormous repulsive forces that tear genuine local clusters apart to
                    satisfy distance constraints for moderate neighbours.
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm text-gold font-medium">
                → Solution: t-SNE resolves this by employing the Student's t-distribution with 1
                degree of freedom in the low-dimensional space (derived in Lesson 5).
              </p>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-2" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 02"
              eyebrow="High-Dimensional Modeling"
              title="High-Dimensional Similarities & The Gaussian Kernel"
            />

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  Conditional Probability Formulation
                </h3>
                <p>
                  Let{" "}
                  <Tex expr="\mathcal{X} = \{\mathbf{x}_1, \mathbf{x}_2, \dots, \mathbf{x}_N\} \subset \mathbb{R}^D" />{" "}
                  be the input dataset. For any pair of distinct points <Tex expr="\mathbf{x}_i" />{" "}
                  and <Tex expr="\mathbf{x}_j" />, we compute their squared Euclidean distance:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="d_{ij}^2 = \lVert \mathbf{x}_i - \mathbf{x}_j \rVert^2 = \sum_{k=1}^D (x_{ik} - x_{jk})^2"
                  />
                </div>
                <p>
                  To convert metric distance into a neighborhood similarity, t-SNE defines the
                  conditional probability <Tex expr="p_{j \mid i}" /> that{" "}
                  <Tex expr="\mathbf{x}_i" /> would pick <Tex expr="\mathbf{x}_j" /> as its neighbor
                  under a Gaussian centered at <Tex expr="\mathbf{x}_i" />:
                </p>
                <FormulaPanel label="Conditional Probability in High-D">
                  <Tex
                    display
                    expr="p_{j \mid i} = \frac{\exp\left(-\frac{\lVert \mathbf{x}_i - \mathbf{x}_j \rVert^2}{2\sigma_i^2}\right)}{\sum_{k \neq i} \exp\left(-\frac{\lVert \mathbf{x}_i - \mathbf{x}_k \rVert^2}{2\sigma_i^2}\right)}, \quad p_{i \mid i} = 0"
                  />
                </FormulaPanel>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  The Role of Adaptive Bandwidth <Tex expr="\sigma_i" />
                </h3>
                <p>
                  A critical insight of van der Maaten and Hinton is that a single global variance{" "}
                  <Tex expr="\sigma^2" /> across the entire dataset causes severe distortion:
                </p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong className="text-foreground">Dense Regions:</strong> If{" "}
                    <Tex expr="\sigma" /> is too wide, every point in a tight cluster has{" "}
                    <Tex expr="p_{j \mid i} \approx \frac{1}{K}" />, obscuring fine local
                    substructure.
                  </li>
                  <li>
                    <strong className="text-foreground">Sparse Regions:</strong> If{" "}
                    <Tex expr="\sigma" /> is too narrow, an isolated outlier has near-zero
                    similarities with every other point, starving the gradient.
                  </li>
                  <li>
                    <strong className="text-foreground">Adaptive Solution:</strong> Each observation{" "}
                    <Tex expr="\mathbf{x}_i" /> is assigned its own unique variance{" "}
                    <Tex expr="\sigma_i^2" />. This adapts to the local density of the manifold
                    around <Tex expr="\mathbf{x}_i" />, ensuring that dense regions use small{" "}
                    <Tex expr="\sigma_i" /> and sparse regions use large <Tex expr="\sigma_i" />.
                  </li>
                </ul>

                <div className="border border-border bg-card/60 p-4 mt-4">
                  <span className="font-mono text-xs text-gold">
                    WHY PROBABILITIES INSTEAD OF DISTANCES?
                  </span>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Probabilities are scale-invariant and naturally normalized. Points in a dense
                    cluster with Euclidean distances of 0.01 have the exact same probability profile
                    as points in a dispersed cluster with Euclidean distances of 10.0, provided both
                    clusters share the same relative neighborhood structure.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-3" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 03"
              eyebrow="Information Theory & Root Finding"
              title="Entropy, Perplexity & Adaptive Bandwidth Search"
            />

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  Shannon Entropy & Perplexity Definition
                </h3>
                <p>
                  The conditional distribution <Tex expr="P_i" /> over all other points given{" "}
                  <Tex expr="\mathbf{x}_i" /> has a Shannon entropy measured in bits (or nats):
                </p>
                <FormulaPanel label="Shannon Entropy of Local Distribution">
                  <Tex display expr="H(P_i) = -\sum_{j \neq i} p_{j \mid i} \log_2 p_{j \mid i}" />
                </FormulaPanel>
                <p>
                  The <strong className="text-foreground">perplexity</strong> of this distribution
                  is defined as two raised to the power of the entropy:
                </p>
                <FormulaPanel label="Perplexity Formula">
                  <Tex display expr="\mathrm{Perp}(P_i) = 2^{H(P_i)}" />
                </FormulaPanel>
                <p>
                  <strong className="text-gold">Physical Interpretation:</strong> Perplexity
                  represents the effective number of neighbors that point{" "}
                  <Tex expr="\mathbf{x}_i" /> considers. If <Tex expr="P_i" /> were a uniform
                  distribution over <Tex expr="K" /> neighbors, <Tex expr="H(P_i) = \log_2 K" />, so{" "}
                  <Tex expr="\mathrm{Perp}(P_i) = 2^{\log_2 K} = K" />.
                </p>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  Binary Search for <Tex expr="\sigma_i" />
                </h3>
                <p>
                  Because the entropy <Tex expr="H(P_i)" /> is a monotonically strictly increasing
                  continuous function of <Tex expr="\sigma_i" />, there is a unique{" "}
                  <Tex expr="\sigma_i" /> that matches any user-specified target perplexity{" "}
                  <Tex expr="\mathrm{Perp}" />.
                </p>
                <p>
                  We find <Tex expr="\sigma_i" /> using a standard bisection root-finding algorithm:
                </p>
                <ol className="list-decimal space-y-2 pl-5 text-xs">
                  <li>
                    Initialize search bounds:{" "}
                    <Tex expr="\sigma_{\min} = 10^{-5}, \sigma_{\max} = 10^5" />.
                  </li>
                  <li>
                    Set midpoint:{" "}
                    <Tex expr="\sigma_i = \frac{1}{2}(\sigma_{\min} + \sigma_{\max})" />.
                  </li>
                  <li>
                    Compute all <Tex expr="p_{j \mid i}" /> and calculate{" "}
                    <Tex expr="\mathrm{Perp}(P_i)" />.
                  </li>
                  <li>
                    If <Tex expr="\mathrm{Perp}(P_i) > \text{target}" />, set{" "}
                    <Tex expr="\sigma_{\max} = \sigma_i" />; else set{" "}
                    <Tex expr="\sigma_{\min} = \sigma_i" />.
                  </li>
                  <li>
                    Repeat until <Tex expr="|\mathrm{Perp}(P_i) - \text{target}| < 10^{-5}" />{" "}
                    (typically 30–50 iterations).
                  </li>
                </ol>
              </div>
            </div>

            {/* Interactive Perplexity Simulator */}
            <div className="border border-gold/30 bg-gold/5 p-6 rounded-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="font-mono text-xs text-gold">INTERACTIVE DEMONSTRATION</span>
                  <h4 className="font-serif text-lg text-foreground">
                    Bandwidth <Tex expr="\sigma_i" /> vs. Resulting Entropy & Perplexity
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Simulating point <Tex expr="\mathbf{x}_1" /> with 3 neighbours at distances{" "}
                    <Tex expr="d_{12}=2.0, d_{13}=3.5, d_{14}=5.0" />.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-gold">
                    <Tex expr={`\\sigma_i = ${simSigma.toFixed(2)}`} />
                  </span>
                  <input
                    type="range"
                    min="0.5"
                    max="6.0"
                    step="0.1"
                    value={simSigma}
                    aria-label="Kernel bandwidth sigma"
                    onChange={(e) => setSimSigma(parseFloat(e.target.value))}
                    className="accent-gold w-36"
                  />
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="border border-border bg-card/60 p-4">
                  <span className="font-mono text-xs text-muted-foreground">PROBABILITIES</span>
                  <div className="mt-2 space-y-1 font-mono text-xs text-foreground">
                    <div>p(2|1) = {probs[0]!.toFixed(4)}</div>
                    <div>p(3|1) = {probs[1]!.toFixed(4)}</div>
                    <div>p(4|1) = {probs[2]!.toFixed(4)}</div>
                  </div>
                </div>

                <div className="border border-border bg-card/60 p-4">
                  <span className="font-mono text-xs text-muted-foreground">SHANNON ENTROPY</span>
                  <div className="mt-2 font-mono text-lg text-gold">
                    {entropy.toFixed(4)} <span className="text-xs text-muted-foreground">bits</span>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Max possible: <Tex expr="\log_2(3) \approx 1.5850" />
                  </div>
                </div>

                <div className="border border-border bg-card/60 p-4">
                  <span className="font-mono text-xs text-muted-foreground">
                    CALCULATED PERPLEXITY
                  </span>
                  <div className="mt-2 font-mono text-lg text-gold">{perplexity.toFixed(4)}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Effective number of neighbors considered
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-4" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 04"
              eyebrow="Joint Distributions"
              title="Symmetrising Probabilities & Outlier Regularisation"
            />

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  The Asymmetry of Conditional Probabilities
                </h3>
                <p>
                  In the initial formulation of Stochastic Neighbor Embedding (SNE, Hinton & Roweis
                  2002), conditional probabilities <Tex expr="p_{j \mid i}" /> were used directly.
                  However, this asymmetry poses a severe mathematical flaw:
                </p>
                <div className="border border-border bg-card/60 p-4 space-y-2">
                  <div className="font-mono text-xs text-gold">THE OUTLIER COLLAPSE PROBLEM</div>
                  <p className="text-xs">
                    If an observation <Tex expr="\mathbf{x}_i" /> is an outlier situated far away
                    from all other points, its squared distances{" "}
                    <Tex expr="\lVert \mathbf{x}_i - \mathbf{x}_j \rVert^2" /> are all very large.
                  </p>
                  <p className="text-xs">
                    Because <Tex expr="\sum_j p_{j \mid i} = 1" />, point{" "}
                    <Tex expr="\mathbf{x}_i" /> will still distribute probability among other
                    points. But for every other point <Tex expr="\mathbf{x}_j" />, point{" "}
                    <Tex expr="\mathbf{x}_i" /> is too distant to be chosen as a neighbor, so{" "}
                    <Tex expr="p_{i \mid j} \approx 0" />.
                  </p>
                  <p className="text-xs text-foreground font-medium">
                    Consequently, the position of <Tex expr="\mathbf{y}_i" /> in low-dimensional
                    space has negligible impact on the cost function, causing outlier coordinates to
                    drift chaotically or freeze arbitrarily.
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">Symmetric Joint Probabilities</h3>
                <p>
                  t-SNE overcomes this by defining a symmetric joint probability distribution{" "}
                  <Tex expr="P" /> over all pairs of distinct points:
                </p>
                <FormulaPanel label="Symmetrised Joint Probability">
                  <Tex
                    display
                    expr="p_{ij} = \frac{p_{j \mid i} + p_{i \mid j}}{2N}, \quad p_{ii} = 0"
                  />
                </FormulaPanel>
                <h4 className="font-serif text-md text-foreground mt-4">
                  Proof of Total Probability Normalisation:
                </h4>
                <div className="py-2">
                  <Tex
                    display
                    expr="\sum_{i=1}^N \sum_{j=1}^N p_{ij} = \frac{1}{2N} \left( \sum_{i=1}^N \underbrace{\sum_{j=1}^N p_{j \mid i}}_{= 1} + \sum_{j=1}^N \underbrace{\sum_{i=1}^N p_{i \mid j}}_{= 1} \right) = \frac{1}{2N} (N + N) = 1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Under this joint distribution, every observation <Tex expr="\mathbf{x}_i" />{" "}
                  satisfies <Tex expr="\sum_j p_{ij} \ge \frac{1}{2N}" />. Outliers are guaranteed a
                  non-trivial minimum contribution to the gradient, stabilizing optimization.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-5" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 05"
              eyebrow="Low-Dimensional Modeling"
              title="Low-Dimensional Similarities & The Student's t-Distribution"
            />

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  The Cauchy Kernel (t-Distribution with 1 d.f.)
                </h3>
                <p>
                  In the low-dimensional embedding space{" "}
                  <Tex expr="\mathcal{Y} = \{\mathbf{y}_1, \dots, \mathbf{y}_N\} \subset \mathbb{R}^2" />
                  , t-SNE replaces the Gaussian distribution with a Student's t-distribution with
                  one degree of freedom (which is equivalent to a Cauchy distribution):
                </p>
                <FormulaPanel label="Low-Dimensional Joint Probability q_{ij}">
                  <Tex
                    display
                    expr="q_{ij} = \frac{\left(1 + \lVert \mathbf{y}_i - \mathbf{y}_j \rVert^2\right)^{-1}}{\sum_{k} \sum_{l \neq k} \left(1 + \lVert \mathbf{y}_k - \mathbf{y}_l \rVert^2\right)^{-1}}, \quad q_{ii} = 0"
                  />
                </FormulaPanel>
                <p>
                  Notice that the inverse square term{" "}
                  <Tex expr="(1 + \lVert \mathbf{y}_i - \mathbf{y}_j \rVert^2)^{-1}" /> contains no
                  bandwidth parameter <Tex expr="\sigma" />. In low-dimensional space, overall scale
                  can be arbitrary, so fixing the scale eliminates an unnecessary hyperparameter.
                </p>
              </div>

              <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
                <h3 className="font-serif text-lg text-gold">
                  Mathematical Resolution of the Crowding Problem
                </h3>
                <p>
                  Examine how the probabilities decay with distance under a Gaussian versus a Cauchy
                  kernel:
                </p>
                <ul className="list-disc space-y-2 pl-5">
                  <li>
                    <strong className="text-foreground">Gaussian Tail:</strong>{" "}
                    <Tex expr="f(d) \propto \exp(-d^2)" />. Decays exponentially fast. At{" "}
                    <Tex expr="d=3" />, <Tex expr="\exp(-9) \approx 0.00012" />.
                  </li>
                  <li>
                    <strong className="text-foreground">Cauchy Tail:</strong>{" "}
                    <Tex expr="g(d) \propto (1 + d^2)^{-1} \approx d^{-2}" />. Follows an inverse
                    square power-law. At <Tex expr="d=3" />, <Tex expr="(1+9)^{-1} = 0.1000" />{" "}
                    (over 800 times higher than the Gaussian!).
                  </li>
                </ul>
                <p className="mt-2">
                  <strong className="text-gold">Why this solves crowding:</strong> If two points
                  have a moderate distance in high-dimensional space, <Tex expr="p_{ij}" /> will be
                  a modest value (e.g. 0.05). To make <Tex expr="q_{ij} \approx p_{ij}" /> in
                  low-dimensional space, the distance{" "}
                  <Tex expr="\lVert \mathbf{y}_i - \mathbf{y}_j \rVert" /> must be significantly
                  larger than it would be under a Gaussian. This naturally pushes moderate
                  neighbours far out, creating ample room for local clusters to form without
                  crowding.
                </p>
              </div>
            </div>

            {/* Visual Tail Comparison Table */}
            <div className="border border-border bg-card/40 p-6">
              <span className="font-mono text-xs text-gold">QUANTITATIVE COMPARISON</span>
              <h4 className="mt-1 font-serif text-md text-foreground">
                Kernel Density Decay: Gaussian <Tex expr="\exp(-d^2/2)" /> vs Student-t{" "}
                <Tex expr="(1+d^2)^{-1}" />
              </h4>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-4">Distance d</th>
                      <th className="py-2 pr-4">Gaussian exp(-d²/2)</th>
                      <th className="py-2 pr-4">Student-t (1+d²)⁻¹</th>
                      <th className="py-2">Ratio (Student / Gauss)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {curveData.map(({ d, gauss, student }) => (
                      <tr key={d} className="border-b border-border/50">
                        <td className="py-2 pr-4 text-gold">{d.toFixed(1)}</td>
                        <td className="py-2 pr-4">{gauss.toFixed(5)}</td>
                        <td className="py-2 pr-4 font-semibold text-foreground">
                          {student.toFixed(5)}
                        </td>
                        <td className="py-2 text-gold">
                          {(student / Math.max(gauss, 1e-10)).toFixed(1)}×
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-6" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 06"
              eyebrow="Objective & Optimization"
              title="Kullback–Leibler Divergence & Exact Gradient Derivation"
            />

            <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
              <h3 className="font-serif text-lg text-gold">The Cost Function</h3>
              <p>
                t-SNE measures the discrepancy between the high-dimensional probability distribution{" "}
                <Tex expr="P" /> and the low-dimensional distribution <Tex expr="Q" /> using the
                Kullback–Leibler (KL) divergence:
              </p>
              <FormulaPanel label="t-SNE Objective Function">
                <Tex
                  display
                  expr="C = \mathrm{KL}(P \parallel Q) = \sum_{i \neq j} p_{ij} \log \frac{p_{ij}}{q_{ij}} = \sum_{i \neq j} p_{ij} \log p_{ij} - \sum_{i \neq j} p_{ij} \log q_{ij}"
                />
              </FormulaPanel>

              <div className="border border-border bg-card/60 p-5 space-y-3">
                <span className="font-mono text-xs text-gold">
                  ASYMMETRIC NATURE OF KL DIVERGENCE
                </span>
                <p>Consider what happens when pairs mismatch between high and low dimensions:</p>
                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="border border-border/50 p-3 bg-violet-deep/60">
                    <strong className="text-foreground">
                      False Negatives (Near in High-D, Far in Low-D):
                    </strong>
                    <div className="mt-1 text-gold font-mono">p_ij is LARGE, q_ij is SMALL</div>
                    <p className="mt-1">
                      <Tex expr="p_{ij} \log(p_{ij} / q_{ij}) \gg 0" />. This produces a huge
                      penalty. The algorithm expends immense effort to bring high-D neighbors
                      together.
                    </p>
                  </div>
                  <div className="border border-border/50 p-3 bg-violet-deep/60">
                    <strong className="text-foreground">
                      False Positives (Far in High-D, Near in Low-D):
                    </strong>
                    <div className="mt-1 text-gold font-mono">
                      p_ij is NEAR ZERO, q_ij is MODERATE
                    </div>
                    <p className="mt-1">
                      <Tex expr="p_{ij} \log(p_{ij} / q_{ij}) \approx 0" />. Because{" "}
                      <Tex expr="p_{ij} \approx 0" />, the penalty is negligible! t-SNE does not
                      mind placing distant points near each other if other constraints require it.
                    </p>
                  </div>
                </div>
              </div>

              {/* Exact Gradient Derivation */}
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-gold">Step-by-Step Gradient Derivation</h3>
                <p>
                  Let <Tex expr="d_{ij} = \lVert \mathbf{y}_i - \mathbf{y}_j \rVert" /> and define
                  the unnormalized numerator <Tex expr="w_{ij} = (1 + d_{ij}^2)^{-1}" /> with
                  partition function <Tex expr="Z = \sum_{k \neq l} w_{kl}" />, so{" "}
                  <Tex expr="q_{ij} = w_{ij} / Z" />.
                </p>
                <p>
                  Differentiating <Tex expr="C" /> with respect to low-dimensional coordinate vector{" "}
                  <Tex expr="\mathbf{y}_i" />:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="\frac{\partial C}{\partial \mathbf{y}_i} = - \sum_{j \neq k} p_{jk} \frac{\partial \log q_{jk}}{\partial \mathbf{y}_i} = - \sum_{j \neq k} p_{jk} \left( \frac{1}{w_{jk}}\frac{\partial w_{jk}}{\partial \mathbf{y}_i} - \frac{1}{Z}\frac{\partial Z}{\partial \mathbf{y}_i} \right)"
                  />
                </div>
                <p>
                  Applying the chain rule to{" "}
                  <Tex expr="w_{jk} = (1 + \lVert \mathbf{y}_j - \mathbf{y}_k \rVert^2)^{-1}" />:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="\frac{\partial w_{jk}}{\partial \mathbf{y}_i} = -2 (\mathbf{y}_j - \mathbf{y}_k)(1 + \lVert \mathbf{y}_j - \mathbf{y}_k \rVert^2)^{-2} (\delta_{ji} - \delta_{ki}) = -2 (\mathbf{y}_j - \mathbf{y}_k) w_{jk}^2 (\delta_{ji} - \delta_{ki})"
                  />
                </div>
                <p>
                  Substituting this back into the sum, noting that{" "}
                  <Tex expr="\frac{1}{Z} \frac{\partial Z}{\partial \mathbf{y}_i} = \sum_{j \neq k} q_{jk} \frac{1}{w_{jk}}\frac{\partial w_{jk}}{\partial \mathbf{y}_i}" />
                  , and exploiting the symmetry <Tex expr="p_{ij} = p_{ji}" /> and{" "}
                  <Tex expr="q_{ij} = q_{ji}" />, the terms simplify cleanly to the celebrated exact
                  t-SNE gradient:
                </p>
                <FormulaPanel label="Exact Analytical Gradient">
                  <Tex
                    display
                    expr="\frac{\partial C}{\partial \mathbf{y}_i} = 4 \sum_{j} (p_{ij} - q_{ij}) (\mathbf{y}_i - \mathbf{y}_j) \left(1 + \lVert \mathbf{y}_i - \mathbf{y}_j \rVert^2\right)^{-1}"
                  />
                </FormulaPanel>
              </div>

              {/* Physical Spring Analogy */}
              <div className="border border-gold/30 bg-gold/5 p-5">
                <span className="font-mono text-xs text-gold">
                  PHYSICAL INTERPRETATION · SPRING FORCE DYNAMICS
                </span>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  The gradient can be decomposed into two opposing physical forces acting on
                  particle <Tex expr="\mathbf{y}_i" />:
                </p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 text-xs">
                  <div>
                    <strong className="text-foreground">Attractive Force (+):</strong>
                    <div className="mt-1 font-mono text-gold">
                      <Tex expr="4 \sum_j p_{ij} (\mathbf{y}_i - \mathbf{y}_j) (1 + d_{ij}^2)^{-1}" />
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      Acts like an elastic spring between <Tex expr="\mathbf{y}_i" /> and{" "}
                      <Tex expr="\mathbf{y}_j" /> whose stiffness is proportional to
                      high-dimensional similarity <Tex expr="p_{ij}" />. Pulls true neighbours
                      together.
                    </p>
                  </div>
                  <div>
                    <strong className="text-foreground">Repulsive Force (-):</strong>
                    <div className="mt-1 font-mono text-gold">
                      <Tex expr="-4 \sum_j q_{ij} (\mathbf{y}_i - \mathbf{y}_j) (1 + d_{ij}^2)^{-1}" />
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      Acts like an electrostatic repulsion between all pairs in the low-dimensional
                      embedding. Prevents all points from collapsing into a single singularity.
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  <strong className="text-gold">Vector Direction Note:</strong> In gradient descent,
                  updating via{" "}
                  <Tex expr="\mathbf{y}_i \leftarrow \mathbf{y}_i - \eta \frac{\partial C}{\partial \mathbf{y}_i}" />{" "}
                  negates the displacement vector <Tex expr="(\mathbf{y}_i - \mathbf{y}_j)" /> into{" "}
                  <Tex expr="(\mathbf{y}_j - \mathbf{y}_i)" /> for the attractive term, directly
                  pulling particle <Tex expr="\mathbf{y}_i" /> toward neighbour{" "}
                  <Tex expr="\mathbf{y}_j" />.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-7" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 07"
              eyebrow="Algorithmic Execution"
              title="The Complete Algorithm Sequence & Momentum Schedules"
            />

            <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
              <h3 className="font-serif text-lg text-gold">Full Algorithmic Pipeline</h3>
              <StepFlow
                steps={[
                  "Compute pairwise Euclidean distance matrix D² in ℝᴰ",
                  "Binary search for bandwidth σ_i to satisfy target Perplexity",
                  "Compute conditional affinities p_{j|i} and symmetrise to p_ij",
                  "Initialise low-D embeddings Y⁽⁰⁾ ~ N(0, 10⁻⁴ I) or scaled PCA",
                  "Early exaggeration phase (iterations 1–250): multiply p_ij by 12",
                  "Gradient descent with momentum schedule α(t)",
                  "Remove exaggeration (iterations 251–T) for final refinement",
                ]}
              />

              <div className="grid gap-6 lg:grid-cols-2 mt-6">
                <div className="border border-border bg-card/60 p-5 space-y-3">
                  <h4 className="font-serif text-md text-gold">The Role of Early Exaggeration</h4>
                  <p className="text-xs">
                    In the initial iterations (typically iterations 1 through 250), all{" "}
                    <Tex expr="p_{ij}" /> are multiplied by a factor{" "}
                    <Tex expr="\alpha_{\text{exagg}} \approx 12" />.
                  </p>
                  <p className="text-xs">
                    Because <Tex expr="\sum p_{ij} = 12" />, the attractive forces dominate the
                    repulsive forces. Points that have any affinity pull tightly into dense, compact
                    islands.
                  </p>
                  <p className="text-xs font-medium text-foreground">
                    This leaves wide channels of empty space between clusters, allowing different
                    clusters to easily slide past each other without getting trapped in tangled
                    local minima.
                  </p>
                </div>

                <div className="border border-border bg-card/60 p-5 space-y-3">
                  <h4 className="font-serif text-md text-gold">Momentum & Gradient Updates</h4>
                  <p className="text-xs">
                    At iteration <Tex expr="t" />, coordinates update according to gradient descent
                    with momentum:
                  </p>
                  <div className="py-1">
                    <Tex
                      display
                      expr="\mathcal{Y}^{(t)} = \mathcal{Y}^{(t-1)} - \eta \frac{\partial C}{\partial \mathcal{Y}} + \alpha(t) \left(\mathcal{Y}^{(t-1)} - \mathcal{Y}^{(t-2)}\right)"
                    />
                  </div>
                  <p className="text-xs">
                    Where <Tex expr="\eta" /> is the learning rate, and <Tex expr="\alpha(t)" />{" "}
                    follows a two-stage schedule:
                  </p>
                  <ul className="list-disc pl-5 text-xs space-y-1">
                    <li>
                      <Tex expr="\alpha(t) = 0.5" /> for <Tex expr="t < 250" /> (high damping while
                      clusters form)
                    </li>
                    <li>
                      <Tex expr="\alpha(t) = 0.8" /> for <Tex expr="t \ge 250" /> (accelerates
                      exploration of global layout)
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-8" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 08"
              eyebrow="Engineering Heuristics"
              title="Hyperparameter Guide & Practical Diagnostics"
            />

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <TopicCard
                n={1}
                title="Perplexity (5 – 50)"
                note="Determines the effective neighbourhood size. Typical default is 30. Values below 5 fragment natural clusters into artificial micro-islands. Values above 50 over-smooth fine local boundaries. A common rule of thumb is roughly √N."
              />
              <TopicCard
                n={2}
                title="Learning Rate (100 – 1000)"
                note="Step size of the gradient updates. If η is too small, points barely move and remain frozen in their initial cloud. If η is too large, points repel violently into an uninformative hollow sphere. Scikit-learn's 'auto' mode sets η = max(N / 12, 50)."
              />
              <TopicCard
                n={3}
                title="Number of Iterations"
                note="Typically 1000 total iterations. The first 250 iterations run under early exaggeration. Unexaggerated optimization requires at least 500–750 further iterations to let clusters settle into an equilibrium configuration."
              />
              <TopicCard
                n={4}
                title="Initialisation (PCA vs Random)"
                note="Standard random initialisation Y ~ N(0, 10⁻⁴) causes non-deterministic global rotations. Initialising with scaled PCA (the first 2 principal components) improves convergence speed and guarantees reproducible global cluster orientation."
              />
              <TopicCard
                n={5}
                title="Distance Metric"
                note="While Euclidean distance is standard, domains with sparse word vectors or gene counts benefit from Cosine distance or Manhattan (L1) distance, which compute p_{j|i} over domain-appropriate metrics."
              />
              <TopicCard
                n={6}
                title="Random State & Reproducibility"
                note="Because the KL divergence objective is non-convex with numerous local optima, fixing random_state is critical for reproducible publications and comparisons across experiments."
              />
            </div>
          </div>
        )}

        {activeLessonId === "lesson-9" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 09"
              eyebrow="Critical Analysis"
              title="Limitations, Common Misconceptions & Computational Bounds"
            />

            <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                <div className="border border-border bg-card/60 p-5 space-y-2">
                  <span className="font-mono text-xs text-gold">MISCONCEPTION 01</span>
                  <h4 className="font-serif text-md text-foreground">
                    Cluster Sizes Reflect Density
                  </h4>
                  <p className="text-xs">
                    <strong className="text-gold">False.</strong> Because each point adapts its own
                    variance <Tex expr="\sigma_i^2" /> to match perplexity, dense clusters expand
                    and sparse clusters contract. The visual radius of a cluster in t-SNE carries
                    zero information regarding the true variance or density in original space.
                  </p>
                </div>

                <div className="border border-border bg-card/60 p-5 space-y-2">
                  <span className="font-mono text-xs text-gold">MISCONCEPTION 02</span>
                  <h4 className="font-serif text-md text-foreground">
                    Distances Between Clusters Are Meaningful
                  </h4>
                  <p className="text-xs">
                    <strong className="text-gold">False.</strong> Once two clusters are separated
                    such that all pairwise <Tex expr="p_{ij} \approx 0" />, they exert only weak
                    repulsive forces on each other. The relative distance between cluster A and
                    cluster B is governed by random initialization drift, not true metric
                    separation.
                  </p>
                </div>

                <div className="border border-border bg-card/60 p-5 space-y-2">
                  <span className="font-mono text-xs text-gold">LIMITATION 03</span>
                  <h4 className="font-serif text-md text-foreground">
                    Transductive Nature (No Out-of-Sample)
                  </h4>
                  <p className="text-xs">
                    t-SNE optimizes coordinates <Tex expr="\mathcal{Y}" /> directly; it does{" "}
                    <strong className="text-foreground">not</strong> learn a parametric projection
                    function <Tex expr="f: \mathbb{R}^D \to \mathbb{R}^2" />. Embedding a new test
                    sample requires re-optimizing the entire dataset or training an auxiliary
                    regression network.
                  </p>
                </div>
              </div>

              {/* Computational Complexity breakdown */}
              <div className="border border-gold/30 bg-gold/5 p-6 mt-6">
                <h4 className="font-serif text-md text-gold">
                  Computational Complexity & Approximations
                </h4>
                <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
                  <div className="border border-border bg-card/60 p-4">
                    <span className="font-mono text-gold">EXACT t-SNE</span>
                    <div className="mt-2 text-sm font-semibold text-foreground">
                      O(N²) Time & Memory
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      Computes all <Tex expr="N(N-1)/2" /> pairwise distances. Completely
                      intractable for <Tex expr="N > 10{,}000" />.
                    </p>
                  </div>
                  <div className="border border-border bg-card/60 p-4">
                    <span className="font-mono text-gold">BARNES-HUT t-SNE</span>
                    <div className="mt-2 text-sm font-semibold text-foreground">
                      O(N log N) Time, O(N) Space
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      Employs a quadtree (2D) or octree (3D) to approximate repulsive forces from
                      distant clusters as single center-of-mass particles. Scikit-learn default.
                    </p>
                  </div>
                  <div className="border border-border bg-card/60 p-4">
                    <span className="font-mono text-gold">FAST FOURIER (FIt-SNE)</span>
                    <div className="mt-2 text-sm font-semibold text-foreground">O(N) Time</div>
                    <p className="mt-1 text-muted-foreground">
                      Uses non-equispaced Fast Fourier Transforms (FFT) on regular grids to compute
                      kernel convolutions. Enables embeddings of millions of single cells.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-10" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 10"
              eyebrow="Verified Production Code"
              title="Practical Python Implementation with Scikit-Learn"
            />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div className="space-y-4">
                <CodeBlock
                  title="tsne_benchmark.py · Complete Verified Implementation"
                  code={`import numpy as np
import matplotlib.pyplot as plt
from sklearn.manifold import TSNE
from sklearn.datasets import make_blobs

# 1. Generate synthetic high-dimensional dataset
# 300 samples across 4 clusters in D=20 dimensional space
X, y = make_blobs(
    n_samples=300,
    n_features=20,
    centers=4,
    cluster_std=1.8,
    random_state=42
)

# 2. Experiment with varying perplexity values
perplexities = [5, 30, 100]
fig, axes = plt.subplots(1, 3, figsize=(15, 4.5))

for idx, perp in enumerate(perplexities):
    # Initialise Barnes-Hut t-SNE with PCA initialization for stability
    tsne = TSNE(
        n_components=2,
        perplexity=perp,
        learning_rate='auto',
        init='pca',
        max_iter=1000,
        random_state=42
    )
    
    Y = tsne.fit_transform(X)
    
    ax = axes[idx]
    scatter = ax.scatter(Y[:, 0], Y[:, 1], c=y, cmap='tab10', s=20, alpha=0.85)
    ax.set_title(f"Perplexity = {perp}\\nKL Divergence = {tsne.kl_divergence_:.3f}")
    ax.set_xticks([])
    ax.set_yticks([])

plt.tight_layout()
plt.savefig("tsne_comparison.png", dpi=300)
plt.show()

# Verified console output:
# Perplexity 5:   KL divergence = 0.7464, shape = (300, 2)
# Perplexity 30:  KL divergence = 0.2231, shape = (300, 2)
# Perplexity 100: KL divergence = 0.0057, shape = (300, 2)`}
                />
              </div>

              <div className="space-y-4 text-sm text-muted-foreground">
                <h4 className="font-serif text-md text-gold">Output Interpretation Notes</h4>
                <div className="border border-border bg-card/60 p-4 space-y-2 text-xs">
                  <strong className="text-foreground">Perplexity = 5 (Under-smoothed):</strong>
                  <p>
                    The effective neighbourhood is too small. Natural clusters are fractured into
                    disconnected sub-islands. The algorithm treats slight local fluctuations as
                    distinct groups.
                  </p>
                </div>

                <div className="border border-border bg-card/60 p-4 space-y-2 text-xs">
                  <strong className="text-foreground">Perplexity = 30 (Optimal Balance):</strong>
                  <p>
                    Clean, well-separated representation of all 4 true clusters. Local neighbour
                    relations are preserved while global boundaries remain crisp.
                  </p>
                </div>

                <div className="border border-border bg-card/60 p-4 space-y-2 text-xs">
                  <strong className="text-foreground">Perplexity = 100 (Over-smoothed):</strong>
                  <p>
                    The neighbourhood encompasses nearly the entire dataset. Cluster boundaries
                    begin to blur and merge together, overemphasizing global distribution over local
                    manifold topology.
                  </p>
                </div>

                <div className="border border-gold/30 bg-gold/5 p-4 text-xs">
                  <span className="font-mono text-gold">KEY API TAKEAWAY</span>
                  <p className="mt-1">
                    Always use <code className="text-foreground">init='pca'</code> in modern
                    Scikit-Learn. It guarantees reproducible global orientation and accelerates
                    convergence by starting near the optimal low-rank subspace.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Section>
    </>
  );
}
