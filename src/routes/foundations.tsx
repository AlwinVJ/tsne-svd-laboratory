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
} from "@/components/site/Primitives";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/foundations")({
  head: () =>
    pageHead(
      "Mathematical Foundations",
      "Rigorous mathematical prerequisites for t-SNE and Singular Value Decomposition: definitions, formulas, intuition, and numerical examples.",
    ),
  component: Foundations,
});

interface FoundationConcept {
  id: string;
  title: string;
  category: "tsne" | "svd";
  tagline: string;
  definition: string;
  formula: string;
  intuition: string;
  whyRequired: string;
  numericalExample: {
    setup: string;
    calculation: string;
    result: string;
  };
}

const TSNE_FOUNDATIONS: FoundationConcept[] = [
  {
    id: "tsne-high-dim",
    title: "High-Dimensional Feature Representations",
    category: "tsne",
    tagline: "Vectors in Euclidean space ℝᴰ where D ≫ 2",
    definition:
      "A dataset of N samples is formalised as a collection of vectors X = {x₁, x₂, ..., x_N} where each x_i ∈ ℝᴰ represents an observation in a D-dimensional feature space.",
    formula:
      "\\mathbf{x}_i = \\begin{bmatrix} x_{i1} & x_{i2} & \\cdots & x_{iD} \\end{bmatrix}^{\\top} \\in \\mathbb{R}^D",
    intuition:
      "Each dimension corresponds to a measurable property (e.g. gene expression, pixel intensity, word embedding). In high dimensions, intuitive geometry breaks down: the volume of space grows exponentially, and points become sparse—a phenomenon known as the curse of dimensionality.",
    whyRequired:
      "t-SNE's explicit mission is to construct a non-linear low-dimensional mapping Y = {y₁, ..., y_N} ⊂ ℝ² (or ℝ³) that faithfully preserves the neighbourhood structure of these D-dimensional points without assuming they lie on a flat linear hyperplane.",
    numericalExample: {
      setup:
        "Consider a single customer vector with D = 4 features: [Age, Annual Income in $k, Credit Score / 100, Visits/Month]:",
      calculation:
        "\\mathbf{x}_1 = [32, \\; 75, \\; 7.2, \\; 14]^{\\top}, \\quad \\mathbf{x}_2 = [34, \\; 78, \\; 7.1, \\; 12]^{\\top}",
      result:
        "Point x₁ and x₂ reside in ℝ⁴. Because D=4 cannot be directly visualised, dimensionality reduction is required to uncover whether they belong to the same cluster.",
    },
  },
  {
    id: "tsne-pairwise-distance",
    title: "Pairwise Euclidean Distances",
    category: "tsne",
    tagline: "Quantifying geometric proximity between data points",
    definition:
      "The Euclidean distance d(x_i, x_j) = ‖x_i - x_j‖₂ measures the length of the shortest line segment connecting two points in ℝᴰ.",
    formula: "\\lVert \\mathbf{x}_i - \\mathbf{x}_j \\rVert^2 = \\sum_{k=1}^D (x_{ik} - x_{jk})^2",
    intuition:
      "Raw distance reflects geographic separation in the feature space. However, in high dimensions, distances between points tend to concentrate: the ratio between the distance to the nearest neighbour and the distance to the farthest neighbour approaches 1 as D grows.",
    whyRequired:
      "t-SNE does not use Euclidean distance as its final similarity measure; instead, it uses squared Euclidean distance ‖x_i - x_j‖² as the input to a localised Gaussian kernel.",
    numericalExample: {
      setup:
        "Calculate the squared Euclidean distance between two 3-dimensional points x₁ = [1, 2, 4] and x₂ = [4, 6, 4]:",
      calculation:
        "\\lVert \\mathbf{x}_1 - \\mathbf{x}_2 \\rVert^2 = (1-4)^2 + (2-6)^2 + (4-4)^2 = (-3)^2 + (-4)^2 + 0^2 = 9 + 16 + 0 = 25",
      result: "The squared distance is 25, so the Euclidean distance ‖x₁ - x₂‖₂ = √25 = 5.0.",
    },
  },
  {
    id: "tsne-gaussian-distribution",
    title: "Gaussian Probability Kernel",
    category: "tsne",
    tagline: "Exponential affinity decay centered at each observation",
    definition:
      "A Gaussian kernel assigns an affinity value between x_i and x_j that decays exponentially with the squared distance, scaled by variance σ_i².",
    formula:
      "K(\\mathbf{x}_i, \\mathbf{x}_j) = \\exp\\!\\left(-\\frac{\\lVert \\mathbf{x}_i - \\mathbf{x}_j \\rVert^2}{2\\sigma_i^2}\\right)",
    intuition:
      "Points close to x_i receive an affinity near 1. As distance exceeds 2σ_i, the affinity drops rapidly toward 0. This creates an effective 'spotlight' focused strictly on local neighbours.",
    whyRequired:
      "The exponential decay guarantees that points outside the immediate neighbourhood exert almost zero affinity, focusing the embedding objective on preserving micro-clusters rather than broad global distances.",
    numericalExample: {
      setup:
        "Given bandwidth 2σ_i² = 10, compare a close neighbour at distance squared = 2 against a distant point at distance squared = 25:",
      calculation:
        "K(\\mathbf{x}_i, \\mathbf{x}_{\\text{near}}) = \\exp(-2 / 10) = e^{-0.2} \\approx 0.8187, \\quad K(\\mathbf{x}_i, \\mathbf{x}_{\\text{far}}) = \\exp(-25 / 10) = e^{-2.5} \\approx 0.0821",
      result:
        "The close neighbour has nearly 10 times the affinity of the far point, illustrating how the Gaussian kernel rapidly filters out distant interactions.",
    },
  },
  {
    id: "tsne-conditional-prob",
    title: "Conditional Probability Distribution p(j | i)",
    category: "tsne",
    tagline: "Probability that point i selects point j as its neighbour",
    definition:
      "The conditional probability p_{j|i} represents the likelihood that x_i would pick x_j as its neighbour if neighbours were chosen in proportion to their Gaussian probability density.",
    formula:
      "p_{j\\mid i} = \\frac{\\exp\\!\\left(-\\lVert \\mathbf{x}_i - \\mathbf{x}_j \\rVert^2 / 2\\sigma_i^2\\right)}{\\sum_{k \\neq i} \\exp\\!\\left(-\\lVert \\mathbf{x}_i - \\mathbf{x}_k \\rVert^2 / 2\\sigma_i^2\\right)}, \\quad p_{i\\mid i} = 0",
    intuition:
      "Normalising by the sum of affinities across all other points ensures that for every data point x_i, the outgoing probabilities sum exactly to 1: ∑_{j} p_{j|i} = 1.",
    whyRequired:
      "Because each point x_i has its own bandwidth σ_i, points located in dense clusters and points in sparse regions can both have well-behaved, normalised neighbour distributions.",
    numericalExample: {
      setup:
        "Point x₁ has two potential neighbours with squared distances ‖x₁ - x₂‖² = 1 and ‖x₁ - x₃‖² = 4. Let 2σ₁² = 2.0:",
      calculation:
        "\\text{Numerator}_2 = \\exp(-1/2) = e^{-0.5} \\approx 0.6065, \\quad \\text{Numerator}_3 = \\exp(-4/2) = e^{-2.0} \\approx 0.1353 \\\\\n\\sum = 0.6065 + 0.1353 = 0.7418 \\\\\np_{2\\mid 1} = \\frac{0.6065}{0.7418} \\approx 0.8176, \\quad p_{3\\mid 1} = \\frac{0.1353}{0.7418} \\approx 0.1824",
      result:
        "The probabilities sum to 0.8176 + 0.1824 = 1.0000. Point x₂ receives 81.8% of x₁'s neighbour affinity.",
    },
  },
  {
    id: "tsne-entropy-perplexity",
    title: "Shannon Entropy & Perplexity",
    category: "tsne",
    tagline: "Calibrating the effective number of neighbours",
    definition:
      "Shannon entropy H(P_i) measures the uncertainty of the probability distribution P_i = {p_{j|i}}_{j=1}^N. Perplexity is defined as 2 to the power of the Shannon entropy.",
    formula:
      "H(P_i) = -\\sum_{j \\neq i} p_{j\\mid i} \\log_2 p_{j\\mid i}, \\qquad \\text{Perp}(P_i) = 2^{H(P_i)}",
    intuition:
      "If x_i distributed its affinity uniformly over K neighbours, its entropy would be log₂ K, and its perplexity would be exactly K. Perplexity can thus be interpreted as a smooth measure of the effective number of neighbours.",
    whyRequired:
      "Instead of forcing a fixed variance σ across all points, t-SNE sets a global target perplexity (typically between 5 and 50) and uses binary search to find the unique bandwidth σ_i for each individual point.",
    numericalExample: {
      setup:
        "If point x₁ has a distribution over 4 neighbours with probabilities [0.4, 0.3, 0.2, 0.1]:",
      calculation:
        "H(P_1) = -[0.4\\log_2(0.4) + 0.3\\log_2(0.3) + 0.2\\log_2(0.2) + 0.1\\log_2(0.1)] \\\\\n= -[0.4(-1.322) + 0.3(-1.737) + 0.2(-2.322) + 0.1(-3.322)] = -[-0.529 - 0.521 - 0.464 - 0.332] = 1.846 \\text{ bits} \\\\\n\\text{Perp}(P_1) = 2^{1.846} \\approx 3.595",
      result:
        "The distribution behaves as though point x₁ has approximately 3.6 effective neighbours.",
    },
  },
  {
    id: "tsne-joint-symmetrisation",
    title: "Symmetric Joint Probability p_ij",
    category: "tsne",
    tagline: "Ensuring mutual pairwise interaction and outlier recovery",
    definition:
      "Conditional probabilities are inherently asymmetric: p_{j|i} ≠ p_{i|j}. t-SNE defines a symmetric joint distribution by averaging the conditionals and dividing by total sample size N.",
    formula:
      "p_{ij} = \\frac{p_{j\\mid i} + p_{i\\mid j}}{2N}, \\qquad p_{ii} = 0, \\qquad \\sum_{i} \\sum_{j} p_{ij} = 1",
    intuition:
      "If point i is an outlier far from all other points, all p_{j|i} will be tiny or uniform, causing negligible gradient. Symmetrising ensures that if j considers i a neighbour, p_{i|j} is non-trivial, so p_{ij} > 0 and point i still feels an attractive pull toward the manifold.",
    whyRequired:
      "Joint probabilities simplify the mathematical gradient ∂C/∂y_i significantly, eliminate numerical instability for isolated points, and ensure symmetric pairwise attractive forces.",
    numericalExample: {
      setup: "For N = 100 points, suppose p_{2|1} = 0.40 and p_{1|2} = 0.10:",
      calculation:
        "p_{12} = \\frac{p_{2\\mid 1} + p_{1\\mid 2}}{2N} = \\frac{0.40 + 0.10}{200} = \\frac{0.50}{200} = 0.0025",
      result:
        "p₁₂ = p₂₁ = 0.0025. Both points share an identical mutual joint probability in the high-dimensional objective.",
    },
  },
  {
    id: "tsne-student-t",
    title: "Student's t-Distribution & Crowding",
    category: "tsne",
    tagline: "Heavy-tailed low-dimensional similarity kernel",
    definition:
      "In the low-dimensional map ℝ², similarity q_ij is modeled using a Student's t-distribution with 1 degree of freedom (standard Cauchy distribution), where affinity is inversely proportional to squared distance.",
    formula:
      "q_{ij} = \\frac{\\left(1 + \\lVert \\mathbf{y}_i - \\mathbf{y}_j \\rVert^2\\right)^{-1}}{\\sum_{k} \\sum_{l \\neq k} \\left(1 + \\lVert \\mathbf{y}_k - \\mathbf{y}_l \\rVert^2\\right)^{-1}}, \\qquad q_{ii} = 0",
    intuition:
      "The volume of a sphere in ℝᴰ grows as rᴰ. A 10-dimensional sphere has vastly more room for moderately distant neighbours than a 2-dimensional plane. If we used a Gaussian in ℝ², moderately distant points would have to be placed excessively far away, crushing all clusters into the center.",
    whyRequired:
      "The heavy tail (1 + ‖y_i - y_j‖²)⁻¹ falls off as 1/d² rather than e^{-d²}. This allows moderate high-dimensional distances to map to comfortably separated distances in 2D without causing massive penalty, solving the 'crowding problem'.",
    numericalExample: {
      setup: "Compare Gaussian affinity e^{-d²} vs Cauchy affinity (1+d²)⁻¹ at distance d = 3.0:",
      calculation:
        "\\text{Gaussian: } \\exp(-3^2) = e^{-9} \\approx 0.000123 \\\\\n\\text{Student-t: } \\frac{1}{1 + 3^2} = \\frac{1}{10} = 0.100000",
      result:
        "At distance 3, the Student-t kernel assigns over 800 times higher affinity than the Gaussian kernel. This heavy tail prevents distant points from collapsing into each other.",
    },
  },
  {
    id: "tsne-kl-divergence",
    title: "Kullback–Leibler Divergence Objective",
    category: "tsne",
    tagline: "The asymmetric statistical cost function minimised by t-SNE",
    definition:
      "The Kullback–Leibler (KL) divergence D_KL(P ‖ Q) quantifies the relative entropy lost when using low-dimensional distribution Q to approximate high-dimensional distribution P.",
    formula:
      "C = D_{\\text{KL}}(P \\,\\Vert\\, Q) = \\sum_{i} \\sum_{j \\neq i} p_{ij} \\log\\!\\left(\\frac{p_{ij}}{q_{ij}}\\right)",
    intuition:
      "KL divergence is strictly asymmetric. If p_ij is high (points i and j are close in ℝᴰ) but q_ij is small (points are far apart in ℝ²), the term p_ij log(p_ij / q_ij) is enormous. Conversely, if p_ij is small (distant in ℝᴰ) and q_ij is large (close in ℝ²), the penalty is negligible.",
    whyRequired:
      "This asymmetry makes t-SNE exceptionally good at preserving local structure (attracting nearby points) while being indifferent to whether distant clusters maintain their exact global distance from one another.",
    numericalExample: {
      setup:
        "Case A (False negative): p_ij = 0.1, q_ij = 0.001. Case B (False positive): p_ij = 0.001, q_ij = 0.1:",
      calculation:
        "\\text{Case A: } 0.1 \\times \\ln\\!\\left(\\frac{0.1}{0.001}\\right) = 0.1 \\times \\ln(100) = 0.1 \\times 4.605 = +0.4605 \\\\\n\\text{Case B: } 0.001 \\times \\ln\\!\\left(\\frac{0.001}{0.1}\\right) = 0.001 \\times \\ln(0.01) = 0.001 \\times (-4.605) = -0.0046",
      result:
        "Placing high-D neighbours far apart in low-D is penalised 100 times more severely (+0.4605) than placing high-D strangers close together (-0.0046).",
    },
  },
  {
    id: "tsne-gradient-forces",
    title: "Gradient Descent & The Spring Analogy",
    category: "tsne",
    tagline: "Translating probability mismatches into physical coordinates",
    definition:
      "The low-dimensional coordinates Y are iteratively updated in the direction of the negative gradient of the KL divergence with an added momentum term.",
    formula:
      "\\frac{\\partial C}{\\partial \\mathbf{y}_i} = 4 \\sum_{j} (p_{ij} - q_{ij})(\\mathbf{y}_i - \\mathbf{y}_j)\\left(1 + \\lVert \\mathbf{y}_i - \\mathbf{y}_j \\rVert^2\\right)^{-1}",
    intuition:
      "The gradient can be envisioned as a sum of spring forces between y_i and all other points y_j. If p_ij > q_ij, the spring contracts and pulls y_i toward y_j (attractive force). If q_ij > p_ij, the spring pushes y_i away from y_j (repulsive force).",
    whyRequired:
      "Because the cost function C has no closed-form analytical minimum, gradient descent with momentum is required to iteratively seek a low-energy configuration in ℝ².",
    numericalExample: {
      setup:
        "Update low-D coordinate y₁ at iteration t using learning rate η = 200, momentum α = 0.8, and gradient ∂C/∂y₁ = [0.003, -0.001]:",
      calculation:
        "\\Delta \\mathbf{y}_1^{(t)} = \\eta \\frac{\\partial C}{\\partial \\mathbf{y}_1} + \\alpha \\Delta \\mathbf{y}_1^{(t-1)} \\\\\n\\text{With } \\Delta \\mathbf{y}_1^{(t-1)} = [0, 0]: \\quad \\Delta \\mathbf{y}_1^{(t)} = 200 \\times [0.003, -0.001] = [0.6, -0.2] \\\\\n\\mathbf{y}_1^{(t)} = \\mathbf{y}_1^{(t-1)} - \\Delta \\mathbf{y}_1^{(t)}",
      result:
        "The position of y₁ shifts by -0.6 in the x-axis and +0.2 in the y-axis, bringing it closer to its target neighbourhood.",
    },
  },
];

const SVD_FOUNDATIONS: FoundationConcept[] = [
  {
    id: "svd-matrix-representation",
    title: "Matrix as a Linear Map",
    category: "svd",
    tagline: "Arbitrary rectangular transformations between vector spaces",
    definition:
      "An m × n real matrix A ∈ ℝ^{m × n} defines a linear mapping T_A: ℝⁿ → ℝᵐ given by vector multiplication x ↦ Ax.",
    formula:
      "\\mathbf{A} \\in \\mathbb{R}^{m \\times n}, \\qquad \\mathbf{x} \\in \\mathbb{R}^n \\implies \\mathbf{A}\\mathbf{x} \\in \\mathbb{R}^m",
    intuition:
      "Unlike square matrices which map a space into itself, rectangular matrices change dimensionality: mapping n-dimensional input vectors to m-dimensional output vectors. SVD applies universally to any matrix regardless of shape, rank, or symmetry.",
    whyRequired:
      "Standard eigenvalue decomposition (A = QΛQ⁻¹) exists only for square diagonalizable matrices. SVD generalizes the spectral theorem to every possible real matrix.",
    numericalExample: {
      setup: "Consider a 3 × 2 matrix A acting on vector x = [2, 1]ᵀ:",
      calculation:
        "\\mathbf{A} = \\begin{bmatrix} 3 & 1 \\\\ 0 & 2 \\\\ -1 & 1 \\end{bmatrix}, \\quad \\mathbf{A}\\mathbf{x} = \\begin{bmatrix} 3(2) + 1(1) \\\\ 0(2) + 2(1) \\\\ -1(2) + 1(1) \\end{bmatrix} = \\begin{bmatrix} 7 \\\\ 2 \\\\ -1 \\end{bmatrix}",
      result: "A maps a 2D vector [2, 1]ᵀ in ℝ² into a 3D vector [7, 2, -1]ᵀ in ℝ³.",
    },
  },
  {
    id: "svd-orthogonality",
    title: "Orthogonality & Orthonormal Bases",
    category: "svd",
    tagline: "Independent geometric coordinate axes that preserve lengths",
    definition:
      "Two vectors u, v are orthogonal if their inner product is zero: uᵀv = 0. A set of vectors is orthonormal if they are mutually orthogonal and have unit Euclidean length: u_iᵀu_j = δ_ij.",
    formula:
      "\\mathbf{u}_i^{\\top} \\mathbf{u}_j = \\delta_{ij} = \\begin{cases} 1 & \\text{if } i = j \\\\ 0 & \\text{if } i \\neq j \\end{cases}",
    intuition:
      "Orthonormal vectors define the ideal coordinate system: no redundant information, mutually perpendicular axes, and no distortion of geometric angles or distances.",
    whyRequired:
      "SVD guarantees that both the input space ℝⁿ and output space ℝᵐ are spanned by orthonormal bases (columns of V and U respectively), ensuring that matrix transformation corresponds to pure rotation, reflection, and independent coordinate scaling.",
    numericalExample: {
      setup: "Verify whether u₁ = [1/√2, 1/√2]ᵀ and u₂ = [-1/√2, 1/√2]ᵀ are orthonormal:",
      calculation:
        "\\lVert \\mathbf{u}_1 \\rVert^2 = (1/\\sqrt{2})^2 + (1/\\sqrt{2})^2 = 0.5 + 0.5 = 1.0 \\\\\n\\lVert \\mathbf{u}_2 \\rVert^2 = (-1/\\sqrt{2})^2 + (1/\\sqrt{2})^2 = 0.5 + 0.5 = 1.0 \\\\\n\\mathbf{u}_1^{\\top} \\mathbf{u}_2 = (1/\\sqrt{2})(-1/\\sqrt{2}) + (1/\\sqrt{2})(1/\\sqrt{2}) = -0.5 + 0.5 = 0.0",
      result:
        "Both vectors have unit norm and their dot product is 0. They form an orthonormal basis for ℝ².",
    },
  },
  {
    id: "svd-orthogonal-matrices",
    title: "Orthogonal Matrices & Isometries",
    category: "svd",
    tagline: "Square matrices that preserve lengths and angles: QᵀQ = I",
    definition:
      "A square matrix Q ∈ ℝ^{k × k} is orthogonal if its transpose equals its inverse: QᵀQ = QQᵀ = I. Multiplication by Q represents an isometry: ‖Qx‖₂ = ‖x‖₂.",
    formula:
      "\\mathbf{Q}^{\\top}\\mathbf{Q} = \\mathbf{I}_k, \\qquad \\lVert \\mathbf{Q}\\mathbf{x} \\rVert_2 = \\lVert \\mathbf{x} \\rVert_2, \\qquad \\det(\\mathbf{Q}) = \\pm 1",
    intuition:
      "Orthogonal matrices are rigid geometric operators. When an orthogonal matrix multiplies a cloud of data points, it rotates or reflects the cloud around the origin without stretching, squishing, or warping any distances.",
    whyRequired:
      "In SVD (A = UΣVᵀ), U and V are orthogonal matrices. This guarantees that all stretching is isolated entirely inside the diagonal singular values Σ.",
    numericalExample: {
      setup: "2D counter-clockwise rotation matrix by θ = 90° (π/2 radians):",
      calculation:
        "\\mathbf{Q} = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}, \\quad \\mathbf{Q}^{\\top}\\mathbf{Q} = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}\\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix} = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}",
      result:
        "Q is an orthogonal matrix. Rotating vector [3, 4]ᵀ yields [-4, 3]ᵀ. Both vectors have length √(3² + 4²) = 5.",
    },
  },
  {
    id: "svd-eigen-connection",
    title: "Eigenvalues & Gram Matrices AᵀA and AAᵀ",
    category: "svd",
    tagline: "The bridge between SVD and symmetric spectral theory",
    definition:
      "For any real matrix A, the Gram matrix AᵀA ∈ ℝ^{n × n} and outer product matrix AAᵀ ∈ ℝ^{m × m} are symmetric and positive semi-definite, guaranteeing real non-negative eigenvalues.",
    formula:
      "\\mathbf{A}^{\\top}\\mathbf{A}\\mathbf{v}_i = \\lambda_i \\mathbf{v}_i = \\sigma_i^2 \\mathbf{v}_i, \\qquad \\mathbf{A}\\mathbf{A}^{\\top}\\mathbf{u}_i = \\lambda_i \\mathbf{u}_i = \\sigma_i^2 \\mathbf{u}_i",
    intuition:
      "AᵀA measures the covariance or pairwise dot products among the columns of A. AAᵀ measures dot products among the rows. Both share the exact same non-zero eigenvalues λ_i ≥ 0.",
    whyRequired:
      "The singular values of A are defined as the positive square roots σ_i = √λ_i. The right singular vectors v_i are the orthonormal eigenvectors of AᵀA, and left singular vectors u_i are the orthonormal eigenvectors of AAᵀ.",
    numericalExample: {
      setup: "Given A = [[3, 0], [4, 0]] (size 2×2), compute AᵀA and its eigenvalues:",
      calculation:
        "\\mathbf{A}^{\\top}\\mathbf{A} = \\begin{bmatrix} 3 & 4 \\\\ 0 & 0 \\end{bmatrix} \\begin{bmatrix} 3 & 0 \\\\ 4 & 0 \\end{bmatrix} = \\begin{bmatrix} 25 & 0 \\\\ 0 & 0 \\end{bmatrix} \\\\\n\\det(\\mathbf{A}^{\\top}\\mathbf{A} - \\lambda \\mathbf{I}) = (25 - \\lambda)(0 - \\lambda) = 0 \\implies \\lambda_1 = 25, \\; \\lambda_2 = 0",
      result:
        "The non-zero eigenvalue is 25. The singular values of A are σ₁ = √25 = 5, and σ₂ = √0 = 0.",
    },
  },
  {
    id: "svd-singular-values",
    title: "Singular Values & The Spectrum",
    category: "svd",
    tagline: "Principal semi-axes lengths of the transformed unit sphere",
    definition:
      "The singular values σ₁ ≥ σ₂ ≥ ... ≥ σ_r > 0 are non-negative real numbers arranged in descending order along the diagonal of matrix Σ.",
    formula:
      "\\boldsymbol{\\Sigma} = \\text{diag}(\\sigma_1, \\sigma_2, \\dots, \\sigma_r, 0, \\dots, 0), \\qquad \\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_r > 0",
    intuition:
      "Under linear transformation A, the unit sphere {x : ‖x‖ = 1} is mapped to a hyperellipsoid. The singular values σ_i correspond exactly to the half-lengths of the principal semi-axes of this hyperellipsoid.",
    whyRequired:
      "The rate of decay of the singular values reveals the intrinsic dimensionality of the data: if σ_k drops steeply after the first few values, the matrix can be accurately compressed into a low-rank form.",
    numericalExample: {
      setup: "A 3×3 matrix has singular values σ = [100.0, 20.0, 0.05]:",
      calculation:
        "\\text{Total Variance Energy} = 100^2 + 20^2 + 0.05^2 = 10000 + 400 + 0.0025 = 10400.0025 \\\\\n\\text{Variance captured by } \\sigma_1 = \\frac{10000}{10400} \\approx 96.15\\% \\\\\n\\text{Variance captured by } \\sigma_1 + \\sigma_2 = \\frac{10400}{10400} \\approx 99.99997\\%",
      result:
        "The third singular value σ₃ contributes virtually no information (< 0.001%). The matrix is effectively rank 2.",
    },
  },
  {
    id: "svd-matrix-rank",
    title: "Matrix Rank & The Fundamental Subspaces",
    category: "svd",
    tagline: "Counting independent dimensions and diagnosing rank deficiency",
    definition:
      "The algebraic rank r = rank(A) is the maximum number of linearly independent columns (or rows) in A. In SVD, the rank equals the count of strictly positive singular values.",
    formula:
      "\\text{rank}(\\mathbf{A}) = r = \\big|\\{ i : \\sigma_i > 0 \\}\\big| \\le \\min(m, n)",
    intuition:
      "In finite-precision computing, roundoff errors cause singular values that should be zero to appear as tiny numbers (e.g. 10⁻¹⁵). SVD provides the most stable numerical definition of rank: counting singular values above a tolerance threshold ε.",
    whyRequired:
      "SVD partitions ℝⁿ into the row space span{v₁, ..., v_r} and null space span{v_{r+1}, ..., v_n}, and partitions ℝᵐ into the column space span{u₁, ..., u_r} and left null space span{u_{r+1}, ..., u_m}.",
    numericalExample: {
      setup:
        "Given machine precision ε = 10⁻¹⁴, evaluate numerical rank of a matrix with computed singular values [12.5, 3.2, 8.4 × 10⁻¹⁶]:",
      calculation:
        "\\sigma_1 = 12.5 > \\epsilon, \\quad \\sigma_2 = 3.2 > \\epsilon, \\quad \\sigma_3 = 8.4 \\times 10^{-16} < \\epsilon",
      result:
        "Even though 3 singular values are mathematically non-zero in floating-point memory, the numerical rank is strictly 2.",
    },
  },
  {
    id: "svd-frobenius-norm",
    title: "Matrix Norms & The Frobenius Norm",
    category: "svd",
    tagline: "Quantifying total matrix energy via the trace formula",
    definition:
      "The Frobenius norm ‖A‖_F is the square root of the sum of the absolute squares of all matrix entries, equivalent to the Euclidean vector norm of vec(A).",
    formula:
      "\\lVert \\mathbf{A} \\rVert_F = \\sqrt{\\sum_{i=1}^m \\sum_{j=1}^n a_{ij}^2} = \\sqrt{\\text{tr}(\\mathbf{A}^{\\top}\\mathbf{A})} = \\sqrt{\\sum_{i=1}^r \\sigma_i^2}",
    intuition:
      "The Frobenius norm represents the total 'energy' or 'content' stored across every entry in the matrix. Because orthogonal rotations preserve norms, the Frobenius norm equals the Euclidean length of the singular value vector.",
    whyRequired:
      "Because ‖A‖_F² = ∑ σ_i², we can measure matrix magnitude and evaluate reconstruction errors directly from the singular values without recalculating entry-by-entry sums.",
    numericalExample: {
      setup: "Compute the Frobenius norm of A = [[3, 2], [2, 3]]:",
      calculation:
        "\\lVert \\mathbf{A} \\rVert_F = \\sqrt{3^2 + 2^2 + 2^2 + 3^2} = \\sqrt{9 + 4 + 4 + 9} = \\sqrt{26} \\approx 5.099 \\\\\n\\text{Using SVD: } \\sigma_1 = 5, \\; \\sigma_2 = 1 \\implies \\sqrt{\\sigma_1^2 + \\sigma_2^2} = \\sqrt{25 + 1} = \\sqrt{26} \\approx 5.099",
      result:
        "Both calculations yield exactly √26 ≈ 5.099, confirming the unitary invariance of the Frobenius norm.",
    },
  },
  {
    id: "svd-eckart-young",
    title: "The Eckart–Young–Mirsky Theorem",
    category: "svd",
    tagline: "Proof that truncated SVD is the provably optimal rank-k approximation",
    definition:
      "For any rank k < r, the truncated SVD matrix A_k minimizes both the Frobenius norm error and the spectral norm error among all possible rank-k matrices in ℝ^{m × n}.",
    formula:
      "\\min_{\\text{rank}(\\mathbf{B}) \\le k} \\lVert \\mathbf{A} - \\mathbf{B} \\rVert_F = \\lVert \\mathbf{A} - \\mathbf{A}_k \\rVert_F = \\sqrt{\\sum_{i=k+1}^r \\sigma_i^2}",
    intuition:
      "No matter what algorithm or mathematical technique is attempted, it is impossible to construct a rank-k matrix closer to A than the one formed by retaining the top k singular values and zeroing out the rest.",
    whyRequired:
      "This theorem provides the mathematical bedrock for SVD-based image compression, noise filtering, latent semantic indexing, and low-rank matrix approximations.",
    numericalExample: {
      setup: "A matrix with singular values [8, 6, 2, 1] is approximated with rank k = 2:",
      calculation:
        "\\lVert \\mathbf{A} - \\mathbf{A}_2 \\rVert_F^2 = \\sigma_3^2 + \\sigma_4^2 = 2^2 + 1^2 = 4 + 1 = 5 \\implies \\lVert \\mathbf{A} - \\mathbf{A}_2 \\rVert_F = \\sqrt{5} \\approx 2.236 \\\\\n\\text{Energy retained} = \\frac{8^2 + 6^2}{8^2 + 6^2 + 2^2 + 1^2} = \\frac{64 + 36}{105} = \\frac{100}{105} \\approx 95.24\\%",
      result:
        "Truncating to rank 2 retains 95.2% of the matrix energy with a guaranteed minimum Frobenius reconstruction error of √5 ≈ 2.236.",
    },
  },
];

function Foundations() {
  const [activeTab, setActiveTab] = useState<"tsne" | "svd">("tsne");
  const [selectedConceptId, setSelectedConceptId] = useState<string>("tsne-high-dim");

  const concepts = activeTab === "tsne" ? TSNE_FOUNDATIONS : SVD_FOUNDATIONS;
  const currentConcept = concepts.find((c) => c.id === selectedConceptId) ?? concepts[0]!;

  return (
    <>
      {/* Header */}
      <Section className="pb-12 pt-16 sm:py-20">
        <Container>
          <div className="grid items-center gap-10 md:grid-cols-[minmax(0,1.2fr)_auto]">
            <div className="min-w-0">
              <Eyebrow>Curriculum Stage · I</Eyebrow>
              <h1 className="mt-4 text-5xl leading-tight text-gold sm:text-6xl">
                Mathematical Foundations
              </h1>
              <p className="mt-6 max-w-2xl font-serif text-xl leading-relaxed text-muted-foreground">
                A rigorous reference for every prerequisite concept used in t-SNE and Singular Value
                Decomposition. Each topic is equipped with its formal definition, KaTeX formulation,
                intuitive interpretation, algorithmic purpose, and a concrete numerical walkthrough.
              </p>
            </div>
            <div className="flex gap-4">
              <div className="border border-border bg-violet-deep p-6 text-gold">
                <ScatterGlyph size={100} />
              </div>
              <div className="border border-border bg-violet-deep p-6 text-gold">
                <MatrixGlyph size={100} />
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Interactive Tabs */}
      <Section tone="deep" className="border-t border-border py-12 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-6 border-b border-border pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-gold">Select Domain</p>
              <h2 className="mt-1 text-2xl sm:text-3xl">Prerequisites by Algorithm</h2>
            </div>
            <div className="flex rounded-none border border-border bg-violet">
              <button
                onClick={() => {
                  setActiveTab("tsne");
                  setSelectedConceptId("tsne-high-dim");
                }}
                className={`flex items-center gap-2 px-6 py-3 font-mono text-sm transition-colors ${
                  activeTab === "tsne"
                    ? "bg-gold text-violet font-semibold"
                    : "text-cream hover:bg-violet-soft"
                }`}
              >
                <ScatterGlyph size={20} /> t-SNE Prerequisites (12)
              </button>
              <button
                onClick={() => {
                  setActiveTab("svd");
                  setSelectedConceptId("svd-matrix-representation");
                }}
                className={`flex items-center gap-2 border-l border-border px-6 py-3 font-mono text-sm transition-colors ${
                  activeTab === "svd"
                    ? "bg-gold text-violet font-semibold"
                    : "text-cream hover:bg-violet-soft"
                }`}
              >
                <MatrixGlyph size={24} /> SVD Prerequisites (12)
              </button>
            </div>
          </div>

          {/* Master-Detail Layout */}
          <div className="mt-10 grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)]">
            {/* Concept Navigation Sidebar */}
            <nav
              aria-label="Foundations list"
              className="space-y-2 border border-border bg-violet p-3"
            >
              <p className="border-b border-border px-3 py-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {activeTab === "tsne" ? "Probabilistic Foundations" : "Algebraic Foundations"}
              </p>
              <div className="max-h-[38rem] space-y-1 overflow-y-auto pr-1">
                {concepts.map((concept, index) => {
                  const isSelected = concept.id === currentConcept.id;
                  return (
                    <button
                      key={concept.id}
                      onClick={() => setSelectedConceptId(concept.id)}
                      className={`flex w-full items-start gap-3 p-3 text-left transition-colors ${
                        isSelected
                          ? "bg-gold text-violet font-medium"
                          : "text-cream hover:bg-violet-soft"
                      }`}
                    >
                      <span
                        className={`font-mono text-xs ${isSelected ? "text-violet" : "text-gold"}`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 text-sm leading-snug">{concept.title}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Concept Deep Dive Card */}
            <article className="min-w-0 border border-border bg-violet p-6 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-gold">
                    {activeTab === "tsne" ? "t-SNE Theory" : "Linear Algebra Theory"}
                  </span>
                  <h3 className="mt-2 text-3xl font-normal sm:text-4xl text-cream">
                    {currentConcept.title}
                  </h3>
                  <p className="mt-2 font-serif text-lg italic text-muted-foreground">
                    {currentConcept.tagline}
                  </p>
                </div>
              </div>

              {/* Formal Mathematical Formula */}
              <div className="mt-8">
                <FormulaPanel label="Formal Mathematical Representation">
                  <div className="text-xl sm:text-2xl text-gold">
                    <Tex display expr={currentConcept.formula} />
                  </div>
                </FormulaPanel>
              </div>

              {/* Definition & Intuition */}
              <div className="mt-8 grid gap-8 md:grid-cols-2">
                <div className="border border-border bg-violet-deep/60 p-6">
                  <h4 className="font-mono text-xs uppercase tracking-widest text-gold">
                    1. Formal Definition
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-cream">
                    {currentConcept.definition}
                  </p>
                </div>
                <div className="border border-border bg-violet-deep/60 p-6">
                  <h4 className="font-mono text-xs uppercase tracking-widest text-gold">
                    2. Intuitive Meaning
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-cream">
                    {currentConcept.intuition}
                  </p>
                </div>
              </div>

              {/* Why Algorithm Requires It */}
              <div className="mt-6 border border-border bg-violet-deep/60 p-6">
                <h4 className="font-mono text-xs uppercase tracking-widest text-gold">
                  3. Why {activeTab === "tsne" ? "t-SNE" : "SVD"} Requires This Concept
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-cream">
                  {currentConcept.whyRequired}
                </p>
              </div>

              {/* Concrete Numerical Example */}
              <div className="mt-8 surface-gold border border-border p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4 border-b border-border pb-3">
                  <h4 className="font-mono text-xs uppercase tracking-widest font-semibold">
                    4. Concrete Numerical Walkthrough
                  </h4>
                  <span className="font-mono text-[10px] uppercase tracking-widest opacity-80">
                    Step-by-step
                  </span>
                </div>
                <p className="mt-4 text-sm font-medium">{currentConcept.numericalExample.setup}</p>
                <div className="my-4 overflow-x-auto rounded border border-border bg-violet-deep/10 p-4 font-mono text-sm">
                  <Tex display expr={currentConcept.numericalExample.calculation} />
                </div>
                <p className="text-sm leading-relaxed">
                  <strong>Takeaway:</strong> {currentConcept.numericalExample.result}
                </p>
              </div>
            </article>
          </div>
        </Container>
      </Section>

      {/* Grid of All Concepts for Complete Overview */}
      <Section tone="gold" className="border-t border-border py-16 sm:py-24">
        <Container>
          <SectionHeader
            index="§ I.B"
            eyebrow="Comprehensive Syllabus"
            title="All Prerequisites at a Glance"
            intro="Browse the full foundational catalogue. Every concept has been derived and tested to ensure strict mathematical continuity with the subsequent t-SNE and SVD lessons."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {concepts.map((c, i) => (
              <div
                key={c.id}
                onClick={() => {
                  setSelectedConceptId(c.id);
                  window.scrollTo({ top: 350, behavior: "smooth" });
                }}
                className="cursor-pointer border border-border bg-violet p-6 text-cream transition-transform hover:-translate-y-1 hover:border-gold"
              >
                <span className="font-mono text-xs text-gold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h4 className="mt-3 text-xl font-medium">{c.title}</h4>
                <p className="mt-2 text-xs text-muted-foreground">{c.tagline}</p>
                <div className="mt-4 text-xs font-mono text-gold underline">
                  View full derivation &rarr;
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
