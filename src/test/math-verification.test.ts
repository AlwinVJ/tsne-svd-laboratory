import { describe, expect, it } from "vitest";

describe("Mathematical Verification Suite · t-SNE Theorems & Properties", () => {
  // Test 1: Conditional Probability Normalisation
  it("satisfies t-SNE conditional probability normalisation: sum_{j != i} p_{j|i} = 1", () => {
    // 4 arbitrary test points in 2D
    const points = [
      [0, 0],
      [1, 1],
      [3, 0],
      [0, 4],
    ];
    const n = points.length;
    const sigma = 1.5;

    for (let i = 0; i < n; i++) {
      let sumW = 0;
      const w = new Array(n).fill(0);
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          const distSq =
            Math.pow(points[i]![0]! - points[j]![0]!, 2) +
            Math.pow(points[i]![1]! - points[j]![1]!, 2);
          w[j] = Math.exp(-distSq / (2 * sigma * sigma));
          sumW += w[j];
        }
      }

      let probSum = 0;
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          const p_ji = w[j] / sumW;
          expect(p_ji).toBeGreaterThan(0);
          probSum += p_ji;
        }
      }
      expect(probSum).toBeCloseTo(1.0, 10);
    }
  });

  // Test 2: Joint Probability Symmetry & Normalisation
  it("satisfies t-SNE joint probability symmetry: p_ij = p_ji and total normalisation sum p_ij = 1", () => {
    const points = [
      [0, 0],
      [2, 1],
      [1, 3],
      [-2, 1],
    ];
    const n = points.length;

    // Compute P_cond with variable sigma per point
    const sigmas = [1.2, 1.8, 1.4, 2.0];
    const P_cond: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));

    for (let i = 0; i < n; i++) {
      let sumW = 0;
      const sig = sigmas[i]!;
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          const d2 =
            Math.pow(points[i]![0]! - points[j]![0]!, 2) +
            Math.pow(points[i]![1]! - points[j]![1]!, 2);
          P_cond[i]![j] = Math.exp(-d2 / (2 * sig * sig));
          sumW += P_cond[i]![j]!;
        }
      }
      for (let j = 0; j < n; j++) {
        if (i !== j) P_cond[i]![j] = P_cond[i]![j]! / sumW;
      }
    }

    // Symmetrise: p_ij = (p_{j|i} + p_{i|j}) / (2N)
    const P: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (P_cond[i]![j]! + P_cond[j]![i]!) / (2 * n)),
    );

    let totalSum = 0;
    for (let i = 0; i < n; i++) {
      expect(P[i]![i]).toBe(0); // Diagonal boundary condition p_ii = 0
      for (let j = 0; j < n; j++) {
        expect(P[i]![j]).toBeCloseTo(P[j]![i]!, 12); // Symmetry p_ij = p_ji
        totalSum += P[i]![j]!;
      }
    }
    expect(totalSum).toBeCloseTo(1.0, 10);
  });

  // Test 3: Kullback-Leibler Divergence Non-Negativity
  it("satisfies Gibbs' inequality: KL(P || Q) >= 0 with equality iff P = Q", () => {
    const P = [0.2, 0.5, 0.3];
    const Q1 = [0.3, 0.4, 0.3];
    const Q2 = [0.1, 0.2, 0.7];

    const kl = (p: number[], q: number[]) =>
      p.reduce((acc, p_val, idx) => acc + p_val * Math.log(p_val / q[idx]!), 0);

    // KL(P || P) must be identically 0
    expect(kl(P, P)).toBeCloseTo(0.0, 12);

    // KL(P || Q1) and KL(P || Q2) must be strictly positive
    expect(kl(P, Q1)).toBeGreaterThan(0);
    expect(kl(P, Q2)).toBeGreaterThan(0);
  });

  // Test 4: Heavy-Tailed Student's t Resolves Crowding (Cauchy vs Gaussian decay)
  it("demonstrates power-law decay of Cauchy kernel vs exponential decay of Gaussian", () => {
    // Unscaled Gaussian exp(-d^2) as derived in Lesson 5
    const d3 = 3.0;
    const gauss3 = Math.exp(-d3 * d3);
    const cauchy3 = 1 / (1 + d3 * d3);
    expect(cauchy3 / gauss3).toBeGreaterThan(800);

    // Standard Gaussian exp(-d^2 / 2) at d=5
    const d5 = 5.0;
    const gauss5 = Math.exp(-0.5 * d5 * d5);
    const cauchy5 = 1 / (1 + d5 * d5);
    expect(cauchy5 / gauss5).toBeGreaterThan(10000);
  });
});

describe("Mathematical Verification Suite · SVD Theorems & Properties", () => {
  // Test 5: Exact Numerical SVD Worked Example (Lesson 4)
  it("verifies the exact worked analytical example: A = [[3, 2, 2], [2, 3, -2]]", () => {
    const A = [
      [3.0, 2.0, 2.0],
      [2.0, 3.0, -2.0],
    ];

    // Compute A A^T
    const AAT = [
      [3 * 3 + 2 * 2 + 2 * 2, 3 * 2 + 2 * 3 + 2 * -2],
      [2 * 3 + 3 * 2 + -2 * 2, 2 * 2 + 3 * 3 + -2 * -2],
    ];
    expect(AAT[0]![0]).toBe(17);
    expect(AAT[0]![1]).toBe(8);
    expect(AAT[1]![0]).toBe(8);
    expect(AAT[1]![1]).toBe(17);

    // Eigenvalues of A A^T: det(AAT - lambda I) = (17 - lambda)^2 - 64 = 0
    // lambda_1 = 25, lambda_2 = 9
    const lambda1 = 25.0;
    const lambda2 = 9.0;

    const sigma1 = Math.sqrt(lambda1);
    const sigma2 = Math.sqrt(lambda2);

    expect(sigma1).toBe(5.0);
    expect(sigma2).toBe(3.0);

    // Left singular vectors u_1, u_2
    const u1 = [1 / Math.SQRT2, 1 / Math.SQRT2];
    const u2 = [1 / Math.SQRT2, -1 / Math.SQRT2];

    // Orthonormality check for U
    expect(u1[0]! * u1[0]! + u1[1]! * u1[1]!).toBeCloseTo(1.0, 10);
    expect(u2[0]! * u2[0]! + u2[1]! * u2[1]!).toBeCloseTo(1.0, 10);
    expect(u1[0]! * u2[0]! + u1[1]! * u2[1]!).toBeCloseTo(0.0, 10);

    // Right singular vectors v_i = (1 / sigma_i) A^T u_i
    const v1 = [1 / Math.SQRT2, 1 / Math.SQRT2, 0.0];
    const v2 = [1 / (3 * Math.SQRT2), -1 / (3 * Math.SQRT2), 4 / (3 * Math.SQRT2)];

    // Orthonormality check for V
    const normV1Sq = v1[0]! * v1[0]! + v1[1]! * v1[1]! + v1[2]! * v1[2]!;
    const normV2Sq = v2[0]! * v2[0]! + v2[1]! * v2[1]! + v2[2]! * v2[2]!;
    const dotV1V2 = v1[0]! * v2[0]! + v1[1]! * v2[1]! + v1[2]! * v2[2]!;

    expect(normV1Sq).toBeCloseTo(1.0, 10);
    expect(normV2Sq).toBeCloseTo(1.0, 10);
    expect(dotV1V2).toBeCloseTo(0.0, 10);

    // Reconstruction A = sigma1 * u1 * v1^T + sigma2 * u2 * v2^T
    const A_recon = [
      [0, 0, 0],
      [0, 0, 0],
    ];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        A_recon[r]![c] = sigma1 * u1[r]! * v1[c]! + sigma2 * u2[r]! * v2[c]!;
        expect(A_recon[r]![c]).toBeCloseTo(A[r]![c]!, 10);
      }
    }
  });

  // Test 6: Eckart-Young-Mirsky Frobenius Error Theorem
  it("verifies the Eckart-Young-Mirsky Theorem: ||A - A_k||_F^2 = sum_{i=k+1}^r sigma_i^2", () => {
    const A = [
      [3.0, 2.0, 2.0],
      [2.0, 3.0, -2.0],
    ];
    const sigma1 = 5.0;
    const sigma2 = 3.0;

    const u1 = [1 / Math.SQRT2, 1 / Math.SQRT2];
    const v1 = [1 / Math.SQRT2, 1 / Math.SQRT2, 0.0];

    // Rank-1 approximation A_1 = sigma_1 * u_1 * v_1^T
    const A1 = [
      [sigma1 * u1[0]! * v1[0]!, sigma1 * u1[0]! * v1[1]!, sigma1 * u1[0]! * v1[2]!],
      [sigma1 * u1[1]! * v1[0]!, sigma1 * u1[1]! * v1[1]!, sigma1 * u1[1]! * v1[2]!],
    ];

    expect(A1[0]![0]).toBeCloseTo(2.5, 10);
    expect(A1[0]![1]).toBeCloseTo(2.5, 10);
    expect(A1[0]![2]).toBeCloseTo(0.0, 10);
    expect(A1[1]![0]).toBeCloseTo(2.5, 10);
    expect(A1[1]![1]).toBeCloseTo(2.5, 10);
    expect(A1[1]![2]).toBeCloseTo(0.0, 10);

    // Residual matrix A - A_1
    let frobeniusErrorSq = 0;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const diff = A[r]![c]! - A1[r]![c]!;
        frobeniusErrorSq += diff * diff;
      }
    }

    // According to the theorem: ||A - A_1||_F^2 = sigma_2^2 = 3^2 = 9
    expect(frobeniusErrorSq).toBeCloseTo(sigma2 * sigma2, 10);
    expect(frobeniusErrorSq).toBeCloseTo(9.0, 10);
  });

  // Test 7: Total Frobenius Energy Conservation
  it("verifies SVD total Frobenius energy conservation: ||A||_F^2 = sum_{i=1}^r sigma_i^2", () => {
    const A = [
      [3.0, 2.0, 2.0],
      [2.0, 3.0, -2.0],
    ];
    let matrixEnergy = 0;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        matrixEnergy += A[r]![c]! * A[r]![c]!;
      }
    }
    // 3^2 + 2^2 + 2^2 + 2^2 + 3^2 + (-2)^2 = 9 + 4 + 4 + 4 + 9 + 4 = 34
    expect(matrixEnergy).toBe(34.0);

    // Sum of singular values squared: sigma_1^2 + sigma_2^2 = 5^2 + 3^2 = 25 + 9 = 34
    const sigmaEnergy = 5.0 * 5.0 + 3.0 * 3.0;
    expect(sigmaEnergy).toBe(34.0);

    expect(matrixEnergy).toBe(sigmaEnergy);
  });
});
