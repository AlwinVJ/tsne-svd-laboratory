import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MatrixGlyph } from "@/components/site/Glyphs";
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

export const Route = createFileRoute("/svd")({
  head: () =>
    pageHead(
      "Singular Value Decomposition — Mathematical Theory & Applications",
      "Comprehensive, mathematically rigorous guide to SVD: A = UΣVᵀ, geometric intuition, dyadic expansion, Eckart–Young–Mirsky theorem, singular value spectrum, image compression, and Python implementation.",
    ),
  component: SVDPage,
});

interface SVDLesson {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  tagline: string;
}

const SVD_LESSONS: SVDLesson[] = [
  {
    id: "lesson-1",
    number: "01",
    title: "Introduction to SVD",
    subtitle: "The Fundamental Theorem & Factorisation Types",
    tagline:
      "Every real rectangular matrix decomposes into two orthonormal bases and diagonal singular values.",
  },
  {
    id: "lesson-2",
    number: "02",
    title: "Geometric Interpretation",
    subtitle: "Sphere-to-Ellipsoid Mapping & Principal Axes",
    tagline: "Rotation in domain, scaling along orthogonal axes, and rotation in codomain.",
  },
  {
    id: "lesson-3",
    number: "03",
    title: "Singular Values & Vectors",
    subtitle: "Coupled Equations & Gram Matrix Eigendecomposition",
    tagline: "Connecting SVD to the symmetric spectral decompositions of AᵀA and AAᵀ.",
  },
  {
    id: "lesson-4",
    number: "04",
    title: "Step-by-Step Construction",
    subtitle: "Complete Worked Numerical Example",
    tagline: "Constructing U, Σ, and V step-by-step for a 2×3 matrix with integer arithmetic.",
  },
  {
    id: "lesson-5",
    number: "05",
    title: "Rank & Low-Rank Approximation",
    subtitle: "Dyadic Expansion & Eckart–Young–Mirsky Theorem",
    tagline: "Sum of rank-1 outer products and proof of optimal matrix compression.",
  },
  {
    id: "lesson-6",
    number: "06",
    title: "Reconstruction Error & Spectrum",
    subtitle: "Frobenius Norm, Spectral Norm & Scree Plots",
    tagline: "Quantifying exact energy loss, trailing singular value sums, and elbow cutoffs.",
  },
  {
    id: "lesson-7",
    number: "07",
    title: "Practical Applications",
    subtitle: "Compression, Latent Semantics & Recommenders",
    tagline: "How SVD powers image compression, collaborative filtering, and noise attenuation.",
  },
  {
    id: "lesson-8",
    number: "08",
    title: "Implementation in Python",
    subtitle: "NumPy & Scikit-Learn TruncatedSVD",
    tagline: "Production-ready Python code with spectrum plots, variance ratios, and benchmarks.",
  },
];

function SVDPage() {
  const [activeLessonId, setActiveLessonId] = useState<string>("lesson-1");

  // Dynamic interactive state for Lesson 6 demo: Rank-k Energy Calculator
  const [selectedK, setSelectedK] = useState<number>(2);
  const sampleSingularValues = [50.0, 25.0, 10.0, 4.0, 1.5];
  const totalVariance = sampleSingularValues.reduce((sum, s) => sum + s * s, 0);
  const retainedVariance = sampleSingularValues
    .slice(0, selectedK)
    .reduce((sum, s) => sum + s * s, 0);
  const retainedPercentage = (retainedVariance / totalVariance) * 100;
  const frobeniusError = Math.sqrt(totalVariance - retainedVariance);
  const spectralError = sampleSingularValues[selectedK] ?? 0;

  return (
    <>
      {/* Hero Section */}
      <Section>
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <Eyebrow>§ III · Matrix Factorisation & Spectral Theory</Eyebrow>
            <h1 className="mt-4 text-5xl font-serif text-gold sm:text-6xl">SVD</h1>
            <p className="mt-4 font-serif text-2xl italic text-muted-foreground">
              Singular Value Decomposition
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Considered one of the foundational triumphs of linear algebra, Singular Value
              Decomposition decomposes any rectangular matrix{" "}
              <Tex expr="A \in \mathbb{R}^{m \times n}" /> into coordinate rotations and orthogonal
              stretch factors, revealing intrinsic rank, optimal low-rank approximations, and latent
              semantic geometry.
            </p>
          </div>
          <div className="flex justify-center text-gold">
            <MatrixGlyph size={150} />
          </div>
        </div>

        {/* Lesson Navigation Deck */}
        <div className="mt-12">
          <SubHeading>Curriculum Overview · 8 Comprehensive Lessons</SubHeading>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SVD_LESSONS.map((lesson) => {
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

      {/* Active Lesson Display */}
      <Section tone="deep">
        {activeLessonId === "lesson-1" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 01"
              eyebrow="Fundamental Theorem"
              title="Introduction to SVD & Matrix Factorisation Paradigms"
            />

            <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
              <h3 className="font-serif text-lg text-gold">
                The Singular Value Decomposition Theorem
              </h3>
              <p>
                Unlike eigendecomposition—which requires a square matrix{" "}
                <Tex expr="A \in \mathbb{R}^{n \times n}" /> and may fail if the matrix is
                defective—Singular Value Decomposition is guaranteed to exist for{" "}
                <strong className="text-foreground">every</strong> real or complex rectangular
                matrix of arbitrary dimensions.
              </p>

              <FormulaPanel label="The Fundamental Decomposition">
                <div className="py-2 text-2xl sm:text-3xl text-foreground">
                  <Tex display expr="A = U \Sigma V^{\top}" />
                </div>
              </FormulaPanel>

              <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4 mt-6">
                <div className="bg-card/80 p-5">
                  <div className="font-serif text-3xl text-gold">A</div>
                  <p className="mt-2 font-medium text-foreground">Input Data Matrix</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">m × n</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Arbitrary rectangular matrix representing <Tex expr="m" /> observations across{" "}
                    <Tex expr="n" /> features.
                  </p>
                </div>
                <div className="bg-card/80 p-5">
                  <div className="font-serif text-3xl text-gold">U</div>
                  <p className="mt-2 font-medium text-foreground">Left Singular Vectors</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">m × m</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Orthonormal columns: <Tex expr="U^{\top} U = I_m" />. Forms an orthonormal basis
                    for the codomain <Tex expr="\mathbb{R}^m" />.
                  </p>
                </div>
                <div className="bg-card/80 p-5">
                  <div className="font-serif text-3xl text-gold">Σ</div>
                  <p className="mt-2 font-medium text-foreground">Singular Value Matrix</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">m × n</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Diagonal matrix of real, non-negative singular values ordered non-increasingly:{" "}
                    <Tex expr="\sigma_1 \ge \sigma_2 \ge \cdots \ge 0" />.
                  </p>
                </div>
                <div className="bg-card/80 p-5">
                  <div className="font-serif text-3xl text-gold">Vᵀ</div>
                  <p className="mt-2 font-medium text-foreground">Right Singular Vectors</p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">n × n</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Orthonormal rows: <Tex expr="V^{\top} V = I_n" />. Forms an orthonormal basis
                    for the domain <Tex expr="\mathbb{R}^n" />.
                  </p>
                </div>
              </div>

              {/* Three Variants of SVD */}
              <div className="mt-8 border border-border bg-card/40 p-6 space-y-4">
                <span className="font-mono text-xs text-gold">STRUCTURAL VARIANTS</span>
                <h4 className="font-serif text-md text-foreground">
                  Full SVD vs Reduced/Economy SVD vs Truncated SVD
                </h4>
                <div className="grid gap-4 sm:grid-cols-3 text-xs">
                  <div className="border border-border/60 p-4 bg-violet-deep/60">
                    <strong className="text-gold font-mono">FULL SVD</strong>
                    <div className="mt-1 text-foreground font-semibold">
                      U: m×m, Σ: m×n, Vᵀ: n×n
                    </div>
                    <p className="mt-2 text-muted-foreground">
                      Computes the complete orthonormal bases for both the range (column space) and
                      the null spaces. Contains redundant zero blocks when <Tex expr="m \neq n" />.
                    </p>
                  </div>
                  <div className="border border-border/60 p-4 bg-violet-deep/60">
                    <strong className="text-gold font-mono">REDUCED / ECONOMY SVD</strong>
                    <div className="mt-1 text-foreground font-semibold">
                      U: m×p, Σ: p×p, Vᵀ: p×n
                    </div>
                    <p className="mt-2 text-muted-foreground">
                      Where <Tex expr="p = \min(m, n)" />. Drops the trailing zero rows or columns
                      of <Tex expr="\Sigma" /> and the corresponding unneeded singular vectors.
                      Exactly reproduces <Tex expr="A" /> with zero loss.
                    </p>
                  </div>
                  <div className="border border-border/60 p-4 bg-violet-deep/60">
                    <strong className="text-gold font-mono">TRUNCATED SVD</strong>
                    <div className="mt-1 text-foreground font-semibold">
                      U_k: m×k, Σ_k: k×k, V_kᵀ: k×n
                    </div>
                    <p className="mt-2 text-muted-foreground">
                      Where <Tex expr="k < \mathrm{rank}(A)" />. Keeps only the top <Tex expr="k" />{" "}
                      largest singular values and vectors. Produces the optimal rank-
                      <Tex expr="k" /> low-rank approximation <Tex expr="A_k" />.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-2" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 02"
              eyebrow="Geometric Visualisation"
              title="Geometric Interpretation & The Hyperellipsoid Transformation"
            />

            <div className="grid gap-8 lg:grid-cols-2 text-sm leading-relaxed text-muted-foreground">
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-gold">Action on the Unit Hypersphere</h3>
                <p>
                  Any linear transformation <Tex expr="A: \mathbb{R}^n \to \mathbb{R}^m" /> maps the
                  unit sphere{" "}
                  <Tex expr="S^{n-1} = \{\mathbf{x} \in \mathbb{R}^n : \lVert \mathbf{x} \rVert_2 = 1\}" />{" "}
                  into a (possibly degenerate) hyperellipsoid in <Tex expr="\mathbb{R}^m" />.
                </p>
                <p>
                  The SVD factorisation <Tex expr="A = U \Sigma V^{\top}" /> decomposes this mapping
                  into three simple, intuitive geometric stages:
                </p>
                <ol className="list-decimal space-y-3 pl-5 text-xs">
                  <li>
                    <strong className="text-foreground">
                      Stage 1: Domain Rotation / Reflection (<Tex expr="V^{\top}" />)
                    </strong>
                    <p className="mt-1 text-muted-foreground">
                      Because <Tex expr="V" /> is orthogonal, <Tex expr="V^{\top}" /> rotates the
                      coordinate axes without altering lengths or angles, aligning the input
                      singular vectors <Tex expr="\mathbf{v}_i" /> with the standard Cartesian basis
                      vectors <Tex expr="\mathbf{e}_i" />.
                    </p>
                  </li>
                  <li>
                    <strong className="text-foreground">
                      Stage 2: Orthogonal Coordinate Scaling (<Tex expr="\Sigma" />)
                    </strong>
                    <p className="mt-1 text-muted-foreground">
                      The diagonal matrix stretches or compresses each axis by factor{" "}
                      <Tex expr="\sigma_i" />. Dimensions with <Tex expr="\sigma_i = 0" /> are
                      collapsed entirely into the origin.
                    </p>
                  </li>
                  <li>
                    <strong className="text-foreground">
                      Stage 3: Codomain Rotation / Reflection (<Tex expr="U" />)
                    </strong>
                    <p className="mt-1 text-muted-foreground">
                      The orthogonal matrix <Tex expr="U" /> rotates the resulting ellipsoid in the
                      target space <Tex expr="\mathbb{R}^m" />, aligning its principal semi-axes
                      with the left singular vectors <Tex expr="\mathbf{u}_i" />.
                    </p>
                  </li>
                </ol>
              </div>

              <div className="space-y-4">
                <h3 className="font-serif text-lg text-gold">
                  Why Singular Values Are Always Non-Negative
                </h3>
                <div className="border border-border bg-card/60 p-5 space-y-3">
                  <span className="font-mono text-xs text-gold">GEOMETRIC PROOF</span>
                  <p className="text-xs">
                    Consider the image of an orthonormal basis vector <Tex expr="\mathbf{v}_i" />{" "}
                    under transformation <Tex expr="A" />:
                  </p>
                  <div className="py-1">
                    <Tex
                      display
                      expr="A \mathbf{v}_i = U \Sigma V^{\top} \mathbf{v}_i = U \Sigma \mathbf{e}_i = \sigma_i \mathbf{u}_i"
                    />
                  </div>
                  <p className="text-xs">
                    Taking the Euclidean norm of both sides, recalling that{" "}
                    <Tex expr="\lVert \mathbf{u}_i \rVert_2 = 1" />:
                  </p>
                  <div className="py-1">
                    <Tex
                      display
                      expr="\lVert A \mathbf{v}_i \rVert_2 = \lVert \sigma_i \mathbf{u}_i \rVert_2 = |\sigma_i| \lVert \mathbf{u}_i \rVert_2 = \sigma_i"
                    />
                  </div>
                  <p className="text-xs text-foreground font-medium">
                    Because the Euclidean vector norm is by definition non-negative (
                    <Tex expr="\lVert \mathbf{w} \rVert_2 \ge 0" />
                    ), the singular value <Tex expr="\sigma_i" /> measures the physical length of
                    the <Tex expr="i" />
                    -th principal semi-axis of the hyperellipsoid. Hence,{" "}
                    <Tex expr="\sigma_i \ge 0" /> always.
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
              eyebrow="Spectral Connection"
              title="Singular Values, Coupled Equations & Gram Matrix Eigendecomposition"
            />

            <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
              <h3 className="font-serif text-lg text-gold">The Fundamental Coupled Equations</h3>
              <p>
                The singular vectors and singular values satisfy the fundamental coupled
                relationships:
              </p>
              <div className="grid gap-6 sm:grid-cols-2">
                <FormulaPanel label="Forward Mapping">
                  <Tex display expr="A \mathbf{v}_i = \sigma_i \mathbf{u}_i" />
                </FormulaPanel>
                <FormulaPanel label="Adjoint Mapping">
                  <Tex display expr="A^{\top} \mathbf{u}_i = \sigma_i \mathbf{v}_i" />
                </FormulaPanel>
              </div>

              {/* Spectral connection to ATA and AAT */}
              <div className="mt-8 space-y-4">
                <h3 className="font-serif text-lg text-gold">
                  Derivation from Gram Matrices <Tex expr="A^{\top}A" /> and{" "}
                  <Tex expr="AA^{\top}" />
                </h3>
                <p>
                  Multiplying the forward coupled equation by <Tex expr="A^{\top}" />:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="A^{\top} (A \mathbf{v}_i) = A^{\top} (\sigma_i \mathbf{u}_i) = \sigma_i (A^{\top} \mathbf{u}_i) = \sigma_i (\sigma_i \mathbf{v}_i) = \sigma_i^2 \mathbf{v}_i"
                  />
                </div>
                <p>
                  Similarly, multiplying the adjoint equation by <Tex expr="A" />:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="A (A^{\top} \mathbf{u}_i) = A (\sigma_i \mathbf{v}_i) = \sigma_i (A \mathbf{v}_i) = \sigma_i (\sigma_i \mathbf{u}_i) = \sigma_i^2 \mathbf{u}_i"
                  />
                </div>

                <div className="border border-gold/30 bg-gold/5 p-5 mt-4 space-y-2">
                  <span className="font-mono text-xs text-gold">KEY THEORETICAL DUALITY</span>
                  <ul className="list-disc pl-5 text-xs space-y-2 text-foreground">
                    <li>
                      <Tex expr="A^{\top}A" /> is a symmetric, positive semi-definite{" "}
                      <Tex expr="n \times n" /> matrix. Its eigenvectors are the right singular
                      vectors <Tex expr="\mathbf{v}_i" />, and its non-negative eigenvalues are{" "}
                      <Tex expr="\lambda_i = \sigma_i^2" />.
                    </li>
                    <li>
                      <Tex expr="AA^{\top}" /> is a symmetric, positive semi-definite{" "}
                      <Tex expr="m \times m" /> matrix. Its eigenvectors are the left singular
                      vectors <Tex expr="\mathbf{u}_i" />, and its non-negative eigenvalues are
                      identically <Tex expr="\lambda_i = \sigma_i^2" />.
                    </li>
                    <li>
                      <strong className="text-gold">Uniqueness of Singular Values:</strong> Because
                      the eigenvalues of a symmetric real matrix are uniquely determined, the
                      singular values <Tex expr="\sigma_i = \sqrt{\lambda_i}" /> are mathematically
                      unique. Singular vectors are unique up to simultaneous sign inversion (
                      <Tex expr="\mathbf{u}_i \to -\mathbf{u}_i" /> and{" "}
                      <Tex expr="\mathbf{v}_i \to -\mathbf{v}_i" />) or orthogonal rotation within
                      repeated eigenvalue eigenspaces.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-4" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 04"
              eyebrow="Manual Derivation"
              title="Constructing the SVD: A Step-by-Step Numerical Walkthrough"
            />

            <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
              <p>
                To understand the exact computational mechanics, we construct the complete SVD
                factorisation by hand for the rectangular matrix{" "}
                <Tex expr="A \in \mathbb{R}^{2 \times 3}" />:
              </p>
              <div className="py-2">
                <Tex display expr="A = \begin{bmatrix} 3 & 2 & 2 \\ 2 & 3 & -2 \end{bmatrix}" />
              </div>

              {/* Step 1 */}
              <div className="border border-border bg-card/60 p-5 space-y-2">
                <span className="font-mono text-xs text-gold">
                  STEP 1: COMPUTE THE GRAM MATRIX AAᵀ
                </span>
                <div className="py-1">
                  <Tex
                    display
                    expr="AA^{\top} = \begin{bmatrix} 3 & 2 & 2 \\ 2 & 3 & -2 \end{bmatrix} \begin{bmatrix} 3 & 2 \\ 2 & 3 \\ 2 & -2 \end{bmatrix} = \begin{bmatrix} 3^2+2^2+2^2 & 3(2)+2(3)+2(-2) \\ 2(3)+3(2)-2(2) & 2^2+3^2+(-2)^2 \end{bmatrix} = \begin{bmatrix} 17 & 8 \\ 8 & 17 \end{bmatrix}"
                  />
                </div>
              </div>

              {/* Step 2 */}
              <div className="border border-border bg-card/60 p-5 space-y-2">
                <span className="font-mono text-xs text-gold">
                  STEP 2: FIND EIGENVALUES & SINGULAR VALUES
                </span>
                <p className="text-xs">
                  We solve the characteristic equation{" "}
                  <Tex expr="\det(AA^{\top} - \lambda I) = 0" />:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="\det \begin{bmatrix} 17 - \lambda & 8 \\ 8 & 17 - \lambda \end{bmatrix} = (17 - \lambda)^2 - 64 = 0 \implies 17 - \lambda = \pm 8"
                  />
                </div>
                <p className="text-xs text-foreground font-semibold">
                  <Tex expr="\lambda_1 = 17 + 8 = 25, \quad \lambda_2 = 17 - 8 = 9" />
                </p>
                <p className="text-xs">
                  Taking the positive square roots yields the exact singular values:
                </p>
                <div className="py-1 text-gold font-mono text-sm">
                  <Tex display expr="\sigma_1 = \sqrt{25} = 5, \quad \sigma_2 = \sqrt{9} = 3" />
                </div>
              </div>

              {/* Step 3 */}
              <div className="border border-border bg-card/60 p-5 space-y-2">
                <span className="font-mono text-xs text-gold">
                  STEP 3: COMPUTE LEFT SINGULAR VECTORS (COLUMNS OF U)
                </span>
                <p className="text-xs">
                  For <Tex expr="\lambda_1 = 25" />:{" "}
                  <Tex expr="(AA^{\top} - 25 I)\mathbf{u}_1 = \begin{bmatrix} -8 & 8 \\ 8 & -8 \end{bmatrix}\mathbf{u}_1 = \mathbf{0} \implies \mathbf{u}_1 = \frac{1}{\sqrt{2}} \begin{bmatrix} 1 \\ 1 \end{bmatrix}" />
                  .
                </p>
                <p className="text-xs">
                  For <Tex expr="\lambda_2 = 9" />:{" "}
                  <Tex expr="(AA^{\top} - 9 I)\mathbf{u}_2 = \begin{bmatrix} 8 & 8 \\ 8 & 8 \end{bmatrix}\mathbf{u}_2 = \mathbf{0} \implies \mathbf{u}_2 = \frac{1}{\sqrt{2}} \begin{bmatrix} 1 \\ -1 \end{bmatrix}" />
                  .
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="U = \frac{1}{\sqrt{2}} \begin{bmatrix} 1 & 1 \\ 1 & -1 \end{bmatrix}, \quad U^{\top}U = I_2"
                  />
                </div>
              </div>

              {/* Step 4 */}
              <div className="border border-border bg-card/60 p-5 space-y-2">
                <span className="font-mono text-xs text-gold">
                  STEP 4: COMPUTE RIGHT SINGULAR VECTORS VIA ADJOINT MAPPING
                </span>
                <p className="text-xs">
                  Using <Tex expr="\mathbf{v}_i = \frac{1}{\sigma_i} A^{\top} \mathbf{u}_i" />:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="\mathbf{v}_1 = \frac{1}{5} \begin{bmatrix} 3 & 2 \\ 2 & 3 \\ 2 & -2 \end{bmatrix} \frac{1}{\sqrt{2}} \begin{bmatrix} 1 \\ 1 \end{bmatrix} = \frac{1}{5\sqrt{2}} \begin{bmatrix} 5 \\ 5 \\ 0 \end{bmatrix} = \frac{1}{\sqrt{2}} \begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix}"
                  />
                </div>
                <div className="py-1">
                  <Tex
                    display
                    expr="\mathbf{v}_2 = \frac{1}{3} \begin{bmatrix} 3 & 2 \\ 2 & 3 \\ 2 & -2 \end{bmatrix} \frac{1}{\sqrt{2}} \begin{bmatrix} 1 \\ -1 \end{bmatrix} = \frac{1}{3\sqrt{2}} \begin{bmatrix} 1 \\ -1 \\ 4 \end{bmatrix}"
                  />
                </div>
                <p className="text-xs">
                  Orthonormality check:{" "}
                  <Tex expr="\lVert \mathbf{v}_1 \rVert^2 = \frac{1}{2}(1+1) = 1" />,{" "}
                  <Tex expr="\lVert \mathbf{v}_2 \rVert^2 = \frac{1}{18}(1+1+16) = 1" />, and{" "}
                  <Tex expr="\mathbf{v}_1^{\top}\mathbf{v}_2 = \frac{1}{6}(1 - 1 + 0) = 0" />.
                </p>
                <div className="border-t border-border/60 pt-3 mt-2">
                  <span className="font-mono text-xs text-gold">
                    FULL SVD NULL SPACE COMPLETION:
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">
                    To complete the full <Tex expr="3 \times 3" /> orthogonal matrix{" "}
                    <Tex expr="V" />, the third vector <Tex expr="\mathbf{v}_3" /> spans the null
                    space <Tex expr="\mathrm{null}(A)" /> where{" "}
                    <Tex expr="A\mathbf{v}_3 = \mathbf{0}" />. Computing the unit normal orthogonal
                    to both <Tex expr="\mathbf{v}_1" /> and <Tex expr="\mathbf{v}_2" /> yields{" "}
                    <Tex expr="\mathbf{v}_3 = \frac{1}{3}\begin{bmatrix} 2 & -2 & -1 \end{bmatrix}^{\top}" />
                    , with associated singular value <Tex expr="\sigma_3 = 0" />.
                  </p>
                </div>
              </div>

              {/* Step 5 */}
              <div className="border border-gold/30 bg-gold/5 p-5 space-y-2">
                <span className="font-mono text-xs text-gold">
                  STEP 5: RECONSTRUCTION & VERIFICATION
                </span>
                <div className="py-1">
                  <Tex
                    display
                    expr="A = \sigma_1 \mathbf{u}_1 \mathbf{v}_1^{\top} + \sigma_2 \mathbf{u}_2 \mathbf{v}_2^{\top} = 5 \left(\frac{1}{2} \begin{bmatrix} 1 & 1 & 0 \\ 1 & 1 & 0 \end{bmatrix}\right) + 3 \left(\frac{1}{6} \begin{bmatrix} 1 & -1 & 4 \\ -1 & 1 & -4 \end{bmatrix}\right) = \begin{bmatrix} 2.5 + 0.5 & 2.5 - 0.5 & 0 + 2 \\ 2.5 - 0.5 & 2.5 + 0.5 & 0 - 2 \end{bmatrix} = \begin{bmatrix} 3 & 2 & 2 \\ 2 & 3 & -2 \end{bmatrix}"
                  />
                </div>
                <p className="text-xs text-gold font-medium">
                  ✓ Exact match confirmed. Zero numerical error.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-5" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 05"
              eyebrow="Low-Rank Approximation"
              title="Matrix Rank, Dyadic Expansion & The Eckart–Young–Mirsky Theorem"
            />

            <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
              <h3 className="font-serif text-lg text-gold">The Dyadic Outer Product Expansion</h3>
              <p>
                Writing the matrix multiplication <Tex expr="A = U \Sigma V^{\top}" /> in column-row
                partition reveals that any matrix <Tex expr="A" /> is the exact sum of{" "}
                <Tex expr="r = \mathrm{rank}(A)" /> rank-1 outer product matrices:
              </p>
              <FormulaPanel label="Dyadic Sum Representation">
                <Tex
                  display
                  expr="A = \sum_{i=1}^r \sigma_i \mathbf{u}_i \mathbf{v}_i^{\top} = \sigma_1 \mathbf{u}_1 \mathbf{v}_1^{\top} + \sigma_2 \mathbf{u}_2 \mathbf{v}_2^{\top} + \cdots + \sigma_r \mathbf{u}_r \mathbf{v}_r^{\top}"
                />
              </FormulaPanel>
              <p>
                Each term <Tex expr="\sigma_i \mathbf{u}_i \mathbf{v}_i^{\top}" /> is an elementary
                rank-1 matrix with energy proportional to <Tex expr="\sigma_i^2" />.
              </p>

              {/* Eckart-Young-Mirsky Theorem */}
              <div className="border border-gold/30 bg-gold/5 p-6 space-y-4">
                <span className="font-mono text-xs text-gold">
                  CENTRAL THEOREM OF NUMERICAL LINEAR ALGEBRA
                </span>
                <h4 className="font-serif text-lg text-foreground">
                  The Eckart–Young–Mirsky Theorem (1936)
                </h4>
                <p className="text-xs leading-relaxed">
                  Let <Tex expr="A \in \mathbb{R}^{m \times n}" /> have SVD{" "}
                  <Tex expr="A = \sum_{i=1}^r \sigma_i \mathbf{u}_i \mathbf{v}_i^{\top}" />. For any
                  positive integer <Tex expr="k < r" />, define the truncated sum:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="A_k = \sum_{i=1}^k \sigma_i \mathbf{u}_i \mathbf{v}_i^{\top}"
                  />
                </div>
                <p className="text-xs leading-relaxed text-foreground font-medium">
                  Then <Tex expr="A_k" /> is the{" "}
                  <strong className="text-gold">globally optimal</strong> rank-
                  <Tex expr="k" /> approximation of <Tex expr="A" /> under both the Frobenius norm
                  and the Spectral (operator) norm:
                </p>
                <div className="grid gap-4 sm:grid-cols-2 text-xs">
                  <div className="border border-border bg-card/60 p-4">
                    <strong className="text-gold font-mono">FROBENIUS NORM OPTIMALITY</strong>
                    <div className="py-2">
                      <Tex
                        display
                        expr="\min_{\mathrm{rank}(B) \le k} \lVert A - B \rVert_F = \lVert A - A_k \rVert_F = \sqrt{\sum_{i=k+1}^r \sigma_i^2}"
                      />
                    </div>
                  </div>
                  <div className="border border-border bg-card/60 p-4">
                    <strong className="text-gold font-mono">SPECTRAL NORM OPTIMALITY</strong>
                    <div className="py-2">
                      <Tex
                        display
                        expr="\min_{\mathrm{rank}(B) \le k} \lVert A - B \rVert_2 = \lVert A - A_k \rVert_2 = \sigma_{k+1}"
                      />
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Proof Intuition:</strong> Any rank-
                  <Tex expr="k" /> matrix <Tex expr="B" /> has a null space of dimension at least{" "}
                  <Tex expr="n - k" />. By dimension counting, the null space of <Tex expr="B" />{" "}
                  must intersect non-trivially with the subspace spanned by the first{" "}
                  <Tex expr="k+1" /> right singular vectors{" "}
                  <Tex expr="\{\mathbf{v}_1, \dots, \mathbf{v}_{k+1}\}" />. On this intersection,{" "}
                  <Tex expr="B\mathbf{x} = \mathbf{0}" />, forcing{" "}
                  <Tex expr="\lVert (A - B)\mathbf{x} \rVert \ge \sigma_{k+1}" />. Truncated SVD
                  achieves this theoretical lower bound exactly.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-6" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 06"
              eyebrow="Quantitative Error"
              title="Reconstruction Error & The Singular Value Spectrum"
            />

            <div className="grid gap-8 lg:grid-cols-2 text-sm leading-relaxed text-muted-foreground">
              <div className="space-y-4">
                <h3 className="font-serif text-lg text-gold">The Energy / Variance Ratio</h3>
                <p>
                  The total Frobenius energy (squared norm) of matrix <Tex expr="A" /> equals the
                  sum of squares of all its singular values:
                </p>
                <div className="py-1">
                  <Tex
                    display
                    expr="\lVert A \rVert_F^2 = \sum_{i=1}^m \sum_{j=1}^n A_{ij}^2 = \sum_{i=1}^r \sigma_i^2"
                  />
                </div>
                <p>
                  The cumulative energy retained by a rank-
                  <Tex expr="k" /> truncated model is given by:
                </p>
                <FormulaPanel label="Explained Variance Ratio">
                  <Tex
                    display
                    expr="\mathrm{Energy}(k) = \frac{\sum_{i=1}^k \sigma_i^2}{\sum_{i=1}^r \sigma_i^2}"
                  />
                </FormulaPanel>
                <p>
                  In a Scree Plot, singular values <Tex expr="\sigma_i" /> are plotted in descending
                  order. The ideal truncation rank <Tex expr="k^*" /> is located at the "elbow"
                  where the spectrum transitions from steep signal decay into an isotropic flat
                  noise floor.
                </p>
              </div>

              {/* Interactive Rank-k Energy Simulator */}
              <div className="border border-gold/30 bg-gold/5 p-6 rounded-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-gold">INTERACTIVE LAB DEMONSTRATOR</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-gold">k = {selectedK}</span>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      step="1"
                      value={selectedK}
                      aria-label="Rank truncation k"
                      onChange={(e) => setSelectedK(parseInt(e.target.value, 10))}
                      className="accent-gold w-24"
                    />
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  Singular values: [50.0, 25.0, 10.0, 4.0, 1.5]. Total energy ={" "}
                  {totalVariance.toFixed(1)}.
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="border border-border bg-card/60 p-3">
                    <span className="text-muted-foreground">ENERGY RETAINED</span>
                    <div className="mt-1 font-mono text-xl text-gold font-semibold">
                      {retainedPercentage.toFixed(2)}%
                    </div>
                  </div>
                  <div className="border border-border bg-card/60 p-3">
                    <span className="text-muted-foreground">FROBENIUS ERROR ‖A - A_k‖_F</span>
                    <div className="mt-1 font-mono text-xl text-foreground font-semibold">
                      {frobeniusError.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="border border-border bg-card/60 p-3 text-xs">
                  <span className="text-muted-foreground">
                    SPECTRAL ERROR ‖A - A_k‖₂ = σ_{selectedK + 1}
                  </span>
                  <div className="mt-1 font-mono text-md text-gold">{spectralError.toFixed(2)}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeLessonId === "lesson-7" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 07"
              eyebrow="Applied Linear Algebra"
              title="Practical Applications of SVD Across Machine Learning"
            />

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <TopicCard
                n={1}
                title="Image Compression"
                note="A grayscale image of m×n pixels requires storing m×n numbers. Its rank-k SVD approximation stores only k(m + n + 1) numbers. For a 1000×1000 image, choosing k=50 achieves a 10× data reduction while preserving high-contrast visual features."
              />
              <TopicCard
                n={2}
                title="PCA & Dimensionality Reduction"
                note="When data matrix X is centered (mean subtracted: X̄ = 0), the sample covariance matrix is (1/N) XᵀX. The right singular vectors V of X are identically the principal component directions, and singular values scale as σ_i = √(N · Var_i)."
              />
              <TopicCard
                n={3}
                title="Recommender Systems (Funk SVD)"
                note="User-item rating matrices are sparse and low-rank. SVD models the interaction as A ≈ U Σ Vᵀ where U maps users to latent preference factors (e.g. genre affinities) and V maps items to the same concept space (Netflix Prize architecture)."
              />
              <TopicCard
                n={4}
                title="Latent Semantic Analysis (NLP)"
                note="In term-document matrices, polysemy (words with multiple meanings) and synonymy (different words with the same meaning) cause noise. Truncating SVD merges synonymous terms onto shared latent concept axes."
              />
              <TopicCard
                n={5}
                title="Signal & Noise Attenuation"
                note="Physical signals concentrate energy in the largest singular values, whereas isotropic white noise distributes evenly across all singular values as a flat floor. Truncation discards noise dimensions while retaining 95%+ of true signal."
              />
              <TopicCard
                n={6}
                title="Pseudoinverse & Least Squares"
                note="For ill-conditioned or non-invertible matrices, the Moore–Penrose pseudoinverse A⁺ = V Σ⁺ Uᵀ provides the minimum-norm least squares solution x = A⁺ b, with singular values inverted as 1/σ_i for σ_i > ε."
              />
            </div>
          </div>
        )}

        {activeLessonId === "lesson-8" && (
          <div className="space-y-10">
            <SectionHeader
              index="LESSON 08"
              eyebrow="Verified Python Code"
              title="Practical Implementation in Python with NumPy & Scikit-Learn"
            />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <div className="space-y-4">
                <CodeBlock
                  title="svd_pipeline.py · Verified NumPy & Scikit-Learn Benchmark"
                  code={`import numpy as np
import matplotlib.pyplot as plt
from sklearn.decomposition import TruncatedSVD

# 1. Synthesize a low-rank matrix with additive Gaussian noise
# True rank = 3, matrix size = 100 x 50
np.random.seed(42)
U_true, _ = np.linalg.qr(np.random.randn(100, 3))
V_true, _ = np.linalg.qr(np.random.randn(50, 3))
S_true = np.array([50.0, 25.0, 10.0])

A_clean = U_true @ np.diag(S_true) @ V_true.T
Noise = 0.5 * np.random.randn(100, 50)
A = A_clean + Noise

# 2. Economy SVD via NumPy
U, s, Vt = np.linalg.svd(A, full_matrices=False)
print("Top 5 singular values:", np.round(s[:5], 3))

# 3. TruncatedSVD via Scikit-Learn (Randomized SVD for large matrices)
k = 3
tsvd = TruncatedSVD(n_components=k, algorithm='randomized', random_state=42)
A_reduced = tsvd.fit_transform(A)
A_reconstructed = tsvd.inverse_transform(A_reduced)

explained_variance = np.sum(tsvd.explained_variance_ratio_)
frob_error = np.linalg.norm(A - A_reconstructed, 'fro')

print(f"Retained Variance (k={k}): {explained_variance * 100:.2f}%")
print(f"Frobenius Reconstruction Error: {frob_error:.4f}")

# 4. Plot Singular Value Spectrum & Scree Plot
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))
ax1.plot(range(1, len(s) + 1), s, 'o-', color='#B9A38B', lw=2)
ax1.set_title("Singular Value Spectrum (Scree Plot)")
ax1.set_xlabel("Singular Value Index i")
ax1.set_ylabel("Singular Value σ_i")
ax1.grid(True, alpha=0.3)

cumulative_var = np.cumsum(s**2) / np.sum(s**2)
ax2.plot(range(1, len(s) + 1), cumulative_var * 100, 's-', color='#2C1F33', lw=2)
ax2.set_title("Cumulative Energy Retained (%)")
ax2.set_xlabel("Rank k")
ax2.set_ylabel("Explained Energy (%)")
ax2.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig("svd_scree_analysis.png", dpi=300)
plt.show()

# Verified output:
# Top 5 singular values: [51.018 25.373 11.34   7.982  7.799]
# Retained Variance (k=3): 74.91%
# Frobenius Reconstruction Error: 33.5168`}
                />
              </div>

              <div className="space-y-4 text-sm text-muted-foreground">
                <h4 className="font-serif text-md text-gold">Algorithm & Complexity Guide</h4>
                <div className="border border-border bg-card/60 p-4 space-y-2 text-xs">
                  <strong className="text-foreground">NumPy np.linalg.svd:</strong>
                  <p>
                    Computes deterministic exact SVD using LAPACK's{" "}
                    <code className="text-gold">_gesdd</code> divide-and-conquer algorithm. Time
                    complexity is <Tex expr="\mathcal{O}(\min(m^2n, mn^2))" />. Recommended for
                    matrices up to <Tex expr="5000 \times 5000" />.
                  </p>
                </div>

                <div className="border border-border bg-card/60 p-4 space-y-2 text-xs">
                  <strong className="text-foreground">Scikit-Learn TruncatedSVD:</strong>
                  <p>
                    Employs Halko, Martinsson & Tropp's randomized algorithm. Projects{" "}
                    <Tex expr="A" /> onto a random Gaussian subspace of dimension{" "}
                    <Tex expr="k + p" /> and computes SVD on the tiny projected matrix. Scales as{" "}
                    <Tex expr="\mathcal{O}(mnk)" /> time and <Tex expr="\mathcal{O}(m+n)" /> memory.
                  </p>
                </div>

                <div className="border border-gold/30 bg-gold/5 p-4 text-xs">
                  <span className="font-mono text-gold">NUMERICAL STABILITY</span>
                  <p className="mt-1">
                    Never compute <Tex expr="A^{\top}A" /> directly to find singular values.
                    Squaring the matrix squares its condition number:{" "}
                    <Tex expr="\kappa(A^{\top}A) = \kappa(A)^2" />, destroying half the digits of
                    precision for small singular values. Always invoke QR or bidiagonalization-based
                    SVD solvers directly on <Tex expr="A" />.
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
