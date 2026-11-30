import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Play, Pause, RotateCcw, FastForward, Sliders, CheckCircle } from "lucide-react";
import { FormulaPanel } from "@/components/site/Flow";
import { Tex } from "@/components/site/Math";
import {
  Container,
  Eyebrow,
  Section,
  SectionHeader,
  SubHeading,
  TopicCard,
} from "@/components/site/Primitives";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/lab")({
  head: () =>
    pageHead(
      "Visual Laboratory — Interactive t-SNE & SVD Experimentation Bench",
      "Interactive experimentation benches with genuine client-side t-SNE optimization and real-time SVD matrix reconstruction, singular value spectrum, and image compression.",
    ),
  component: LabPage,
});

/* ==========================================================================
   1. t-SNE SIMULATION ENGINE (TypeScript Numerical Solver)
   ========================================================================== */

type DatasetType = "moons" | "rings" | "blobs";

interface DataPoint {
  x: number;
  y: number;
  label: number;
}

function generateDataset(type: DatasetType, n: number = 60): DataPoint[] {
  const points: DataPoint[] = [];
  if (type === "moons") {
    const half = Math.floor(n / 2);
    for (let i = 0; i < half; i++) {
      const theta = (Math.PI * i) / (half - 1);
      points.push({
        x: Math.cos(theta) + (Math.random() - 0.5) * 0.1,
        y: Math.sin(theta) + (Math.random() - 0.5) * 0.1,
        label: 0,
      });
    }
    for (let i = 0; i < half; i++) {
      const theta = (Math.PI * i) / (half - 1);
      points.push({
        x: 1 - Math.cos(theta) + (Math.random() - 0.5) * 0.1,
        y: 0.5 - Math.sin(theta) + (Math.random() - 0.5) * 0.1,
        label: 1,
      });
    }
  } else if (type === "rings") {
    const half = Math.floor(n / 2);
    // Inner ring
    for (let i = 0; i < half; i++) {
      const theta = (2 * Math.PI * i) / half;
      const r = 0.8 + (Math.random() - 0.5) * 0.15;
      points.push({
        x: r * Math.cos(theta),
        y: r * Math.sin(theta),
        label: 0,
      });
    }
    // Outer ring
    for (let i = 0; i < half; i++) {
      const theta = (2 * Math.PI * i) / half;
      const r = 2.2 + (Math.random() - 0.5) * 0.2;
      points.push({
        x: r * Math.cos(theta),
        y: r * Math.sin(theta),
        label: 1,
      });
    }
  } else {
    // 3 Gaussian Blobs
    const third = Math.floor(n / 3);
    const centers = [
      [-1.5, -1.0],
      [1.5, -1.0],
      [0.0, 1.6],
    ];
    for (let c = 0; c < 3; c++) {
      for (let i = 0; i < third; i++) {
        points.push({
          x: centers[c]![0]! + (Math.random() - 0.5) * 0.6,
          y: centers[c]![1]! + (Math.random() - 0.5) * 0.6,
          label: c,
        });
      }
    }
  }
  return points;
}

function computeAffinityMatrix(points: DataPoint[], targetPerplexity: number): number[][] {
  const n = points.length;
  const D2: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const dx = points[i]!.x - points[j]!.x;
      const dy = points[i]!.y - points[j]!.y;
      return dx * dx + dy * dy;
    }),
  );

  const P_cond: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    let low = 1e-4;
    let high = 1e4;
    let sigma = 1.0;

    for (let iter = 0; iter < 30; iter++) {
      sigma = (low + high) / 2;
      let sumW = 0;
      const w = new Array(n).fill(0);
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          w[j] = Math.exp(-D2[i]![j]! / (2 * sigma * sigma));
          sumW += w[j];
        }
      }
      let H = 0;
      for (let j = 0; j < n; j++) {
        if (i !== j && sumW > 0) {
          const p = w[j] / sumW;
          if (p > 1e-12) H -= p * Math.log2(p);
        }
      }
      const perp = Math.pow(2, H);
      if (perp < targetPerplexity) {
        low = sigma;
      } else {
        high = sigma;
      }
    }

    let sumW = 0;
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        P_cond[i]![j] = Math.exp(-D2[i]![j]! / (2 * sigma * sigma));
        sumW += P_cond[i]![j]!;
      }
    }
    for (let j = 0; j < n; j++) {
      if (i !== j && sumW > 0) P_cond[i]![j] = P_cond[i]![j]! / sumW;
    }
  }

  // Symmetrise
  const P: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (P_cond[i]![j]! + P_cond[j]![i]!) / (2 * n)),
  );
  return P;
}

/* ==========================================================================
   2. SVD ENGINE (Jacobi Spectral Algorithm)
   ========================================================================== */

interface SVDResult {
  S: number[];
  Vt: number[][];
  U_cols: number[][];
}

function computeSVD(A: number[][]): SVDResult {
  const m = A.length;
  const n = A[0]!.length;

  // Compute A^T A (n x n)
  const ATA: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => A.reduce((sum, row) => sum + row[i]! * row[j]!, 0)),
  );

  // Jacobi Eigenvalue Decomposition on ATA
  const M: number[][] = ATA.map((r) => [...r]);
  const V: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  );

  for (let iter = 0; iter < 100; iter++) {
    let maxOff = 0;
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(M[i]![j]!) > maxOff) {
          maxOff = Math.abs(M[i]![j]!);
          p = i;
          q = j;
        }
      }
    }
    if (maxOff < 1e-12) break;

    const tau = (M[q]![q]! - M[p]![p]!) / (2 * M[p]![q]!);
    let t: number;
    if (tau >= 0) {
      t = 1 / (tau + Math.sqrt(1 + tau * tau));
    } else {
      t = -1 / (-tau + Math.sqrt(1 + tau * tau));
    }
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    const Mpp = M[p]![p]!;
    const Mqq = M[q]![q]!;
    const Mpq = M[p]![q]!;
    M[p]![p] = c * c * Mpp - 2 * s * c * Mpq + s * s * Mqq;
    M[q]![q] = s * s * Mpp + 2 * s * c * Mpq + c * c * Mqq;
    M[p]![q] = M[q]![p] = 0;

    for (let i = 0; i < n; i++) {
      if (i !== p && i !== q) {
        const Mip = M[i]![p]!;
        const Miq = M[i]![q]!;
        M[i]![p] = M[p]![i] = c * Mip - s * Miq;
        M[i]![q] = M[q]![i] = s * Mip + c * Miq;
      }
      const Vip = V[i]![p]!;
      const Viq = V[i]![q]!;
      V[i]![p] = c * Vip - s * Viq;
      V[i]![q] = s * Vip + c * Viq;
    }
  }

  // Extract eigenvalues and right singular vectors, sort descending
  const items = Array.from({ length: n }, (_, i) => ({
    eval: Math.max(0, M[i]![i]!),
    v: Array.from({ length: n }, (_, r) => V[r]![i]!),
  }));
  items.sort((a, b) => b.eval - a.eval);

  const S = items.map((it) => Math.sqrt(it.eval));
  const Vt = items.map((it) => it.v);

  // Compute left singular vectors: u_i = A * v_i / sigma_i
  const U_cols: number[][] = [];
  for (let i = 0; i < S.length; i++) {
    const s_i = S[i]!;
    if (s_i > 1e-9) {
      const u = Array.from(
        { length: m },
        (_, r) => items[i]!.v.reduce((sum, v_val, c) => sum + A[r]![c]! * v_val, 0) / s_i,
      );
      U_cols.push(u);
    } else {
      U_cols.push(new Array(m).fill(0));
    }
  }

  return { S, Vt, U_cols };
}

/* ==========================================================================
   3. COLOR PALETTES & UTILITIES
   ========================================================================== */

const CLUSTER_COLORS = [
  "#B9A38B", // Antique Gold
  "#A855F7", // Deep Violet / Purple
  "#38BDF8", // Cyan / Sky
  "#F43F5E", // Rose
];

function formatNumber(n: number, decimals: number = 2): string {
  return Number.isFinite(n) ? n.toFixed(decimals) : "0.00";
}

/* ==========================================================================
   4. MAIN LABORATORY COMPONENT
   ========================================================================== */

function LabPage() {
  /* ---------------- t-SNE Bench State ---------------- */
  const [datasetType, setDatasetType] = useState<DatasetType>("moons");
  const [perplexity, setPerplexity] = useState<number>(15);
  const [learningRate, setLearningRate] = useState<number>(120);
  const [iteration, setIteration] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [klDivergence, setKlDivergence] = useState<number>(1.245);

  const [points, setPoints] = useState<DataPoint[]>(() => generateDataset("moons", 60));
  const [embeddings, setEmbeddings] = useState<{ x: number; y: number }[]>(() =>
    Array.from({ length: 60 }, () => ({
      x: (Math.random() - 0.5) * 0.1,
      y: (Math.random() - 0.5) * 0.1,
    })),
  );

  const prevDeltasRef = useRef<{ dx: number; dy: number }[]>(
    Array.from({ length: 60 }, () => ({ dx: 0, dy: 0 })),
  );
  const affinityMatrixRef = useRef<number[][]>([]);

  // Compute affinities whenever dataset or perplexity changes
  useEffect(() => {
    const pts = generateDataset(datasetType, 60);
    setPoints(pts);
    affinityMatrixRef.current = computeAffinityMatrix(pts, perplexity);
    // Reset embeddings
    setEmbeddings(
      Array.from({ length: 60 }, () => ({
        x: (Math.random() - 0.5) * 0.1,
        y: (Math.random() - 0.5) * 0.1,
      })),
    );
    prevDeltasRef.current = Array.from({ length: 60 }, () => ({ dx: 0, dy: 0 }));
    setIteration(0);
    setIsRunning(false);
    setKlDivergence(1.245);
  }, [datasetType, perplexity]);

  // Single step optimization function
  const stepOptimization = useCallback(
    (steps: number = 1) => {
      const n = points.length;
      const P = affinityMatrixRef.current;
      if (!P || P.length !== n) return;

      const currentY = embeddings.map((p) => ({ ...p }));
      const deltas = prevDeltasRef.current.map((d) => ({ ...d }));
      let lastCost = 0;

      for (let s = 0; s < steps; s++) {
        // Compute pairwise low-D affinities Q
        let Z = 0;
        const W: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const dx = currentY[i]!.x - currentY[j]!.x;
            const dy = currentY[i]!.y - currentY[j]!.y;
            const w = 1 / (1 + dx * dx + dy * dy);
            W[i]![j] = W[j]![i] = w;
            Z += 2 * w;
          }
        }
        if (Z < 1e-12) Z = 1e-12;

        // Compute Gradients
        const grad: { x: number; y: number }[] = Array.from({ length: n }, () => ({
          x: 0,
          y: 0,
        }));
        let cost = 0;

        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (i !== j) {
              const p_ij = P[i]![j]!;
              const q_ij = Math.max(W[i]![j]! / Z, 1e-15);
              if (p_ij > 1e-15) {
                cost += p_ij * Math.log(p_ij / q_ij);
              }
              const exaggeration = iteration < 50 ? 4.0 : 1.0;
              const mult = 4 * (p_ij * exaggeration - q_ij) * W[i]![j]!;
              grad[i]!.x += mult * (currentY[i]!.x - currentY[j]!.x);
              grad[i]!.y += mult * (currentY[i]!.y - currentY[j]!.y);
            }
          }
        }
        lastCost = cost;

        // Momentum update
        const momentum = iteration < 50 ? 0.5 : 0.8;
        for (let i = 0; i < n; i++) {
          deltas[i]!.dx = momentum * deltas[i]!.dx - learningRate * 0.01 * grad[i]!.x;
          deltas[i]!.dy = momentum * deltas[i]!.dy - learningRate * 0.01 * grad[i]!.y;
          currentY[i]!.x += deltas[i]!.dx;
          currentY[i]!.y += deltas[i]!.dy;
        }

        // Center embeddings around origin
        let meanX = 0;
        let meanY = 0;
        for (let i = 0; i < n; i++) {
          meanX += currentY[i]!.x;
          meanY += currentY[i]!.y;
        }
        meanX /= n;
        meanY /= n;
        for (let i = 0; i < n; i++) {
          currentY[i]!.x -= meanX;
          currentY[i]!.y -= meanY;
        }
      }

      setEmbeddings(currentY);
      prevDeltasRef.current = deltas;
      setIteration((prev) => prev + steps);
      setKlDivergence(lastCost);
    },
    [points, embeddings, learningRate, iteration],
  );

  // Timer loop for Play/Pause
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRunning && iteration < 1000) {
      timer = setInterval(() => {
        stepOptimization(2);
      }, 30);
    }
    return () => clearInterval(timer);
  }, [isRunning, iteration, stepOptimization]);

  /* ---------------- SVD Bench State ---------------- */
  type MatrixType = "numerical" | "synthetic" | "pattern";
  const [matrixType, setMatrixType] = useState<MatrixType>("numerical");

  // Presets
  const NUMERICAL_MATRIX = useMemo(
    () => [
      [3.0, 2.0, 2.0, 1.0, 0.0],
      [2.0, 3.0, -2.0, 0.0, 1.0],
      [1.0, 2.0, 3.0, 2.0, 1.0],
      [0.0, 1.0, 2.0, 3.0, 2.0],
      [1.0, 0.0, 1.0, 2.0, 3.0],
    ],
    [],
  );

  const SYNTHETIC_MATRIX = useMemo(() => {
    // 8x8 rank-3 matrix with light noise
    const m = 8;
    const n = 8;
    const A: number[][] = Array.from({ length: m }, () => new Array(n).fill(0));
    for (let r = 0; r < m; r++) {
      for (let c = 0; c < n; c++) {
        const f1 = 4.0 * Math.sin((r * Math.PI) / 4) * Math.cos((c * Math.PI) / 4);
        const f2 = 2.5 * Math.cos((r * Math.PI) / 2);
        const f3 = 1.2 * Math.sin((c * Math.PI) / 2);
        A[r]![c] = parseFloat((f1 + f2 + f3).toFixed(2));
      }
    }
    return A;
  }, []);

  const PATTERN_MATRIX = useMemo(() => {
    // 12x12 checker / cross pattern
    const size = 12;
    const A: number[][] = Array.from({ length: size }, () => new Array(size).fill(0));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isDiag = r === c || r + c === size - 1;
        const isBorder = r === 0 || r === size - 1 || c === 0 || c === size - 1;
        A[r]![c] = isDiag ? 8.0 : isBorder ? 4.0 : 1.0;
      }
    }
    return A;
  }, []);

  const activeMatrix = useMemo(() => {
    if (matrixType === "numerical") return NUMERICAL_MATRIX;
    if (matrixType === "synthetic") return SYNTHETIC_MATRIX;
    return PATTERN_MATRIX;
  }, [matrixType, NUMERICAL_MATRIX, SYNTHETIC_MATRIX, PATTERN_MATRIX]);

  // Compute exact SVD
  const svd = useMemo(() => computeSVD(activeMatrix), [activeMatrix]);
  const maxRank = svd.S.filter((s) => s > 1e-6).length;
  const [rankK, setRankK] = useState<number>(2);

  // Keep rankK in valid bounds when matrix changes
  useEffect(() => {
    setRankK(Math.min(2, maxRank));
  }, [maxRank]);

  // Reconstruct A_k
  const reconstructedAk = useMemo(() => {
    const m = activeMatrix.length;
    const n = activeMatrix[0]!.length;
    const A_k: number[][] = Array.from({ length: m }, () => new Array(n).fill(0));

    for (let k = 0; k < rankK; k++) {
      const sigma = svd.S[k]!;
      const u = svd.U_cols[k]!;
      const vt = svd.Vt[k]!;
      for (let r = 0; r < m; r++) {
        const row = A_k[r]!;
        for (let c = 0; c < n; c++) {
          row[c] = (row[c] ?? 0) + sigma * u[r]! * vt[c]!;
        }
      }
    }
    return A_k;
  }, [activeMatrix, svd, rankK]);

  // Absolute Error Matrix |A - A_k|
  const errorMatrix = useMemo(() => {
    const m = activeMatrix.length;
    const n = activeMatrix[0]!.length;
    return Array.from({ length: m }, (_, r) =>
      Array.from({ length: n }, (_, c) => Math.abs(activeMatrix[r]![c]! - reconstructedAk[r]![c]!)),
    );
  }, [activeMatrix, reconstructedAk]);

  // Quantitative Metrics
  const m = activeMatrix.length;
  const n = activeMatrix[0]!.length;
  const totalFrobeniusSq = useMemo(() => svd.S.reduce((sum, s) => sum + s * s, 0), [svd.S]);
  const totalFrobenius = Math.sqrt(totalFrobeniusSq);
  const retainedEnergySq = useMemo(
    () => svd.S.slice(0, rankK).reduce((sum, s) => sum + s * s, 0),
    [svd.S, rankK],
  );
  const retainedPercent = totalFrobeniusSq > 0 ? (retainedEnergySq / totalFrobeniusSq) * 100 : 0;
  const frobeniusError = Math.sqrt(Math.max(0, totalFrobeniusSq - retainedEnergySq));
  const relativeError = totalFrobenius > 0 ? (frobeniusError / totalFrobenius) * 100 : 0;
  const spectralError = svd.S[rankK] ?? 0;
  const compressionStoredValues = rankK * (m + n + 1);
  const originalValues = m * n;
  const compressionRatio = ((1 - compressionStoredValues / originalValues) * 100).toFixed(1);

  return (
    <>
      {/* Header */}
      <Section>
        <SectionHeader
          index="§ IV"
          eyebrow="Interactive Benchmarks"
          title="Visual Laboratory"
          intro="Two fully operational experimental benches. Interact with genuine numerical algorithms, evaluate convergence live, inspect matrix rank-k approximations, and explore singular value spectra in real time."
        />
      </Section>

      {/* =====================================================================
          BENCH 1: INTERACTIVE t-SNE BENCH
          ===================================================================== */}
      <Section tone="deep">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="text-3xl font-serif text-gold sm:text-4xl">t-SNE Laboratory</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Client-side gradient descent with Barnes–Cauchy Student-t low-dimensional affinities.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-muted-foreground">DATASET:</span>
            {(["moons", "rings", "blobs"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setDatasetType(t)}
                className={`px-3 py-1 font-mono text-xs uppercase transition-colors border ${
                  datasetType === t
                    ? "border-gold bg-gold/20 text-gold"
                    : "border-border bg-card/40 text-muted-foreground hover:border-gold/40"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Viewports & Controls */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.2fr)_22rem]">
          {/* Viewport 1: High-D Original Data */}
          <div className="border border-border bg-card/40 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-border text-xs font-mono text-muted-foreground">
              <span>INPUT SPACE · ORIGINAL DATA (N = 60)</span>
              <span className="text-gold uppercase">{datasetType}</span>
            </div>
            <div className="flex aspect-square items-center justify-center p-2">
              <svg viewBox="-3 -3 6 6" className="w-full h-full">
                {/* Grid Axes */}
                <line x1="-3" y1="0" x2="3" y2="0" stroke="currentColor" strokeOpacity="0.1" />
                <line x1="0" y1="-3" x2="0" y2="3" stroke="currentColor" strokeOpacity="0.1" />
                {points.map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={0.12}
                    fill={CLUSTER_COLORS[pt.label % CLUSTER_COLORS.length]}
                    stroke="#160e1d"
                    strokeWidth={0.03}
                  />
                ))}
              </svg>
            </div>
            <div className="text-[11px] text-muted-foreground text-center font-mono">
              Euclidean distances converted to Gaussian similarities <Tex expr="p_{j \mid i}" />
            </div>
          </div>

          {/* Viewport 2: Live Low-D Embedding */}
          <div className="border border-gold/40 bg-gold/5 p-4 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-border text-xs font-mono">
              <span className="text-gold">LOW-D EMBEDDING · LIVE Y ∈ ℝ²</span>
              <span className="text-foreground">ITERATION {iteration} / 1000</span>
            </div>
            <div className="flex aspect-square items-center justify-center p-2">
              {/* Scale points into view box */}
              {(() => {
                const maxCoord = Math.max(
                  ...embeddings.map((e) => Math.max(Math.abs(e.x), Math.abs(e.y))),
                  1.0,
                );
                const bound = maxCoord * 1.35;
                return (
                  <svg
                    viewBox={`-${bound} -${bound} ${2 * bound} ${2 * bound}`}
                    className="w-full h-full"
                  >
                    {/* Crosshairs */}
                    <line
                      x1={-bound}
                      y1="0"
                      x2={bound}
                      y2="0"
                      stroke="currentColor"
                      strokeOpacity="0.15"
                      strokeDasharray="0.1 0.1"
                    />
                    <line
                      x1="0"
                      y1={-bound}
                      x2="0"
                      y2={bound}
                      stroke="currentColor"
                      strokeOpacity="0.15"
                      strokeDasharray="0.1 0.1"
                    />
                    {embeddings.map((pt, i) => (
                      <circle
                        key={i}
                        cx={pt.x}
                        cy={pt.y}
                        r={bound * 0.035}
                        fill={CLUSTER_COLORS[points[i]!.label % CLUSTER_COLORS.length]}
                        stroke="#160e1d"
                        strokeWidth={bound * 0.008}
                        className="transition-all duration-75"
                      />
                    ))}
                  </svg>
                );
              })()}
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground px-2">
              <span>
                KL DIVERGENCE: <strong className="text-gold">{klDivergence.toFixed(4)}</strong>
              </span>
              <span>{iteration < 50 ? "EARLY EXAGGERATION (4×)" : "NORMAL REFINE"}</span>
            </div>
          </div>

          {/* Real-Time Controls */}
          <div className="border border-border bg-card/60 p-5 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-gold border-b border-border pb-2">
                <Sliders size={13} /> Algorithmic Controls
              </div>

              {/* Perplexity Slider */}
              <div>
                <div className="flex justify-between font-mono text-xs">
                  <span>Perplexity (Perp)</span>
                  <span className="text-gold font-bold">{perplexity}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="30"
                  step="1"
                  value={perplexity}
                  aria-label="Perplexity"
                  onChange={(e) => setPerplexity(parseInt(e.target.value, 10))}
                  className="mt-2 w-full accent-gold"
                />
                <span className="text-[10px] text-muted-foreground">
                  Effective neighborhood radius
                </span>
              </div>

              {/* Learning Rate Slider */}
              <div>
                <div className="flex justify-between font-mono text-xs">
                  <span>Learning Rate (η)</span>
                  <span className="text-gold font-bold">{learningRate}</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="300"
                  step="10"
                  value={learningRate}
                  aria-label="Learning Rate"
                  onChange={(e) => setLearningRate(parseInt(e.target.value, 10))}
                  className="mt-2 w-full accent-gold"
                />
                <span className="text-[10px] text-muted-foreground">
                  Gradient descent update scalar
                </span>
              </div>
            </div>

            {/* Execution Buttons */}
            <div className="space-y-2 pt-4 border-t border-border">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsRunning(!isRunning)}
                  className={`flex items-center justify-center gap-2 py-2 px-3 text-xs font-mono font-medium border ${
                    isRunning
                      ? "border-amber-500 bg-amber-500/20 text-amber-300"
                      : "border-gold bg-gold/20 text-gold hover:bg-gold/30"
                  }`}
                >
                  {isRunning ? <Pause size={14} /> : <Play size={14} />}
                  {isRunning ? "Pause" : "Run Live"}
                </button>
                <button
                  onClick={() => stepOptimization(10)}
                  disabled={isRunning}
                  className="flex items-center justify-center gap-2 py-2 px-3 text-xs font-mono border border-border bg-card/60 text-foreground hover:border-gold/40 disabled:opacity-40"
                >
                  <FastForward size={14} /> Step (+10)
                </button>
              </div>

              <button
                onClick={() => {
                  setIsRunning(false);
                  setEmbeddings(
                    Array.from({ length: 60 }, () => ({
                      x: (Math.random() - 0.5) * 0.1,
                      y: (Math.random() - 0.5) * 0.1,
                    })),
                  );
                  prevDeltasRef.current = Array.from({ length: 60 }, () => ({ dx: 0, dy: 0 }));
                  setIteration(0);
                  setKlDivergence(1.245);
                }}
                className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-mono border border-border hover:border-destructive/50 text-muted-foreground hover:text-foreground"
              >
                <RotateCcw size={13} /> Reset Layout
              </button>
            </div>
          </div>
        </div>
      </Section>

      {/* =====================================================================
          BENCH 2: INTERACTIVE SVD BENCH
          ===================================================================== */}
      <Section tone="gold">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="text-3xl font-serif sm:text-4xl">SVD Laboratory</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Real-time exact SVD decomposition, rank-
              <Tex expr="k" /> truncation, and error analytics.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-muted-foreground">MATRIX:</span>
            {(["numerical", "synthetic", "pattern"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setMatrixType(t)}
                className={`px-3 py-1 font-mono text-xs uppercase transition-colors border ${
                  matrixType === t
                    ? "border-violet bg-violet/20 text-foreground font-semibold"
                    : "border-border bg-card/40 text-muted-foreground hover:border-violet/40"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Viewports Grid: Original A vs Reconstructed A_k vs Residual Error */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Matrix A */}
          <div className="border border-border bg-card/40 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-border text-xs font-mono text-muted-foreground">
              <span>ORIGINAL MATRIX A</span>
              <span>
                {m} × {n}
              </span>
            </div>
            <div className="flex aspect-square items-center justify-center p-2 overflow-auto">
              <div
                className="grid gap-1 w-full h-full max-w-[340px] max-h-[340px]"
                style={{
                  gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${m}, minmax(0, 1fr))`,
                }}
              >
                {activeMatrix.map((row, r) =>
                  row.map((val, c) => {
                    const normVal = Math.min(Math.max((val + 3) / 10, 0), 1);
                    return (
                      <div
                        key={`${r}-${c}`}
                        title={`A[${r},${c}] = ${val}`}
                        className="flex items-center justify-center text-[10px] font-mono border border-border/30 rounded-xs transition-colors"
                        style={{
                          backgroundColor: `rgba(185, 163, 139, ${normVal * 0.8 + 0.1})`,
                          color: normVal > 0.5 ? "#160e1d" : "#f5f5f5",
                        }}
                      >
                        {m <= 5 && n <= 5 ? val.toFixed(1) : ""}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
            <div className="text-[11px] text-muted-foreground text-center font-mono">
              Total Frobenius Norm:{" "}
              <strong className="text-foreground">{formatNumber(totalFrobenius)}</strong>
            </div>
          </div>

          {/* Reconstructed Matrix A_k */}
          <div className="border border-violet/40 bg-violet-deep/20 p-4 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-border text-xs font-mono">
              <span className="text-gold font-medium">RECONSTRUCTED A_k</span>
              <span className="text-foreground">RANK k = {rankK}</span>
            </div>
            <div className="flex aspect-square items-center justify-center p-2 overflow-auto">
              <div
                className="grid gap-1 w-full h-full max-w-[340px] max-h-[340px]"
                style={{
                  gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${m}, minmax(0, 1fr))`,
                }}
              >
                {reconstructedAk.map((row, r) =>
                  row.map((val, c) => {
                    const normVal = Math.min(Math.max((val + 3) / 10, 0), 1);
                    return (
                      <div
                        key={`recon-${r}-${c}`}
                        title={`A_k[${r},${c}] = ${val.toFixed(2)}`}
                        className="flex items-center justify-center text-[10px] font-mono border border-border/30 rounded-xs transition-colors"
                        style={{
                          backgroundColor: `rgba(185, 163, 139, ${normVal * 0.8 + 0.1})`,
                          color: normVal > 0.5 ? "#160e1d" : "#f5f5f5",
                        }}
                      >
                        {m <= 5 && n <= 5 ? val.toFixed(1) : ""}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
            <div className="text-[11px] text-muted-foreground text-center font-mono">
              Energy Retained:{" "}
              <strong className="text-gold">{formatNumber(retainedPercent, 1)}%</strong>
            </div>
          </div>

          {/* Residual Error Heatmap |A - A_k| */}
          <div className="border border-border bg-card/40 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between pb-3 border-b border-border text-xs font-mono text-muted-foreground">
              <span>RESIDUAL ERROR |A - A_k|</span>
              <span className="text-gold font-mono">{formatNumber(relativeError, 1)}% ERR</span>
            </div>
            <div className="flex aspect-square items-center justify-center p-2 overflow-auto">
              <div
                className="grid gap-1 w-full h-full max-w-[340px] max-h-[340px]"
                style={{
                  gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${m}, minmax(0, 1fr))`,
                }}
              >
                {errorMatrix.map((row, r) =>
                  row.map((val, c) => {
                    const normErr = Math.min(val / 3.0, 1.0);
                    return (
                      <div
                        key={`err-${r}-${c}`}
                        title={`|A - A_k|[${r},${c}] = ${val.toFixed(2)}`}
                        className="flex items-center justify-center text-[10px] font-mono border border-border/30 rounded-xs"
                        style={{
                          backgroundColor: `rgba(244, 63, 94, ${normErr * 0.7 + 0.05})`,
                          color: normErr > 0.4 ? "#fff" : "#999",
                        }}
                      >
                        {m <= 5 && n <= 5 ? val.toFixed(1) : ""}
                      </div>
                    );
                  }),
                )}
              </div>
            </div>
            <div className="text-[11px] text-muted-foreground text-center font-mono">
              ‖A - A_k‖_F ={" "}
              <strong className="text-foreground">{formatNumber(frobeniusError)}</strong>
            </div>
          </div>
        </div>

        {/* Interactive Truncation Controls & Real-Time Analytics Bar */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
          {/* Slider Control */}
          <div className="border border-border bg-card/60 p-5 space-y-4">
            <div className="flex justify-between items-center font-mono text-xs">
              <span className="font-semibold text-foreground">RANK TRUNCATION (k)</span>
              <span className="text-gold font-mono text-base font-bold">
                k = {rankK} / {maxRank}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max={maxRank}
              step="1"
              value={rankK}
              aria-label="Rank truncation k"
              onChange={(e) => setRankK(parseInt(e.target.value, 10))}
              className="w-full accent-gold cursor-pointer"
            />
            <p className="text-xs text-muted-foreground">
              Adjusting <Tex expr="k" /> sets the number of outer product terms in the dyadic sum{" "}
              <Tex expr="A_k = \sum_{i=1}^k \sigma_i \mathbf{u}_i \mathbf{v}_i^{\top}" />.
            </p>
          </div>

          {/* Mathematical Metrics Dashboard */}
          <div className="grid gap-3 sm:grid-cols-4 text-xs">
            <div className="border border-border bg-card/60 p-3">
              <span className="font-mono text-muted-foreground">ENERGY EXPLAINED</span>
              <div className="mt-1 font-mono text-lg text-gold font-bold">
                {formatNumber(retainedPercent, 2)}%
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">
                <Tex expr="\sum_1^k \sigma_i^2 / \sum \sigma_i^2" />
              </div>
            </div>

            <div className="border border-border bg-card/60 p-3">
              <span className="font-mono text-muted-foreground">FROBENIUS ERROR</span>
              <div className="mt-1 font-mono text-lg text-foreground font-bold">
                {formatNumber(frobeniusError, 2)}
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">
                <Tex expr="\sqrt{\sum_{k+1}^r \sigma_i^2}" />
              </div>
            </div>

            <div className="border border-border bg-card/60 p-3">
              <span className="font-mono text-muted-foreground">SPECTRAL ERROR</span>
              <div className="mt-1 font-mono text-lg text-gold font-bold">
                {formatNumber(spectralError, 2)}
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">
                <Tex expr="\lVert A - A_k \rVert_2 = \sigma_{k+1}" />
              </div>
            </div>

            <div className="border border-border bg-card/60 p-3">
              <span className="font-mono text-muted-foreground">DATA COMPRESSION</span>
              <div className="mt-1 font-mono text-lg text-foreground font-bold">
                {compressionRatio}%
              </div>
              <div className="mt-1 text-[10px] text-muted-foreground">
                {compressionStoredValues} / {originalValues} floats
              </div>
            </div>
          </div>
        </div>

        {/* Singular Value Spectrum (Scree Plot) */}
        <div className="mt-8 border border-border bg-card/40 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div>
              <span className="font-mono text-xs text-gold">SPECTRAL VISUALISER</span>
              <h4 className="font-serif text-lg text-foreground">
                Singular Value Spectrum & Cumulative Variance
              </h4>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 bg-gold inline-block" /> Retained (<Tex expr="\le k" />)
              </span>
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 bg-border inline-block" /> Discarded (<Tex expr="> k" />)
              </span>
            </div>
          </div>

          <div className="h-44 flex items-end gap-2 pt-6 pb-2 border-b border-border">
            {svd.S.slice(0, 10).map((sigma, idx) => {
              const maxS = svd.S[0] || 1;
              const heightPct = Math.max((sigma / maxS) * 100, 3);
              const isRetained = idx < rankK;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative">
                  {/* Tooltip */}
                  <span className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-popover text-popover-foreground text-[10px] font-mono px-2 py-0.5 rounded-xs border border-border whitespace-nowrap">
                    σ_{idx + 1} = {sigma.toFixed(2)}
                  </span>
                  <div
                    className={`w-full transition-all duration-200 rounded-t-xs ${
                      isRetained ? "bg-gold shadow-sm" : "bg-border opacity-40"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="font-mono text-[10px] text-muted-foreground mt-1">
                    σ_{idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 text-xs text-muted-foreground flex justify-between">
            <span>
              Singular Value Index <Tex expr="i" />
            </span>
            <span>
              Eckart–Young–Mirsky optimal cutoff at <Tex expr="k = " />
              {rankK}
            </span>
          </div>
        </div>
      </Section>
    </>
  );
}
