import { describe, expect, it } from "vitest";

describe("Interactive Laboratory · Simulation Engine Tests", () => {
  // Test 1: t-SNE Particle Gradient Vector Directions
  it("computes attractive force pulling particles together when p_ij > q_ij", () => {
    // Two particles in 2D
    const y1 = [0.0, 0.0];
    const y2 = [2.0, 0.0];

    // High similarity in high-D (p12 high), low similarity in low-D (q12 low)
    const p12 = 0.05;
    const q12 = 0.01; // p12 > q12 => attractive

    const distSq = Math.pow(y1[0]! - y2[0]!, 2) + Math.pow(y1[1]! - y2[1]!, 2);
    const mult = 4 * (p12 - q12) * Math.pow(1 + distSq, -1);

    // Gradient on y1 with respect to y2
    const gradX = mult * (y1[0]! - y2[0]!); // mult * (0 - 2) = -2 * mult
    expect(mult).toBeGreaterThan(0);
    expect(gradX).toBeLessThan(0);

    // Update rule: y1_new = y1 - eta * gradX
    // Since gradX is negative, y1_new = 0 - eta * (-val) = +eta * val > 0
    // So y1 moves in the +x direction toward y2!
    const eta = 100;
    const y1_newX = y1[0]! - eta * gradX;
    expect(y1_newX).toBeGreaterThan(y1[0]!);
  });

  it("computes repulsive force pushing particles apart when q_ij > p_ij", () => {
    const y1 = [0.0, 0.0];
    const y2 = [0.5, 0.0];

    // Low similarity in high-D, but close in low-D => repulsive
    const p12 = 0.001;
    const q12 = 0.08;

    const distSq = Math.pow(y1[0]! - y2[0]!, 2) + Math.pow(y1[1]! - y2[1]!, 2);
    const mult = 4 * (p12 - q12) * Math.pow(1 + distSq, -1);

    const gradX = mult * (y1[0]! - y2[0]!);
    expect(mult).toBeLessThan(0);
    expect(gradX).toBeGreaterThan(0);

    const eta = 100;
    const y1_newX = y1[0]! - eta * gradX;
    // y1 moves in the -x direction AWAY from y2
    expect(y1_newX).toBeLessThan(y1[0]!);
  });

  // Test 2: SVD Matrix Truncation and Variance Ratios
  it("computes correct cumulative variance ratio and Frobenius error for rank-k truncation", () => {
    const singularValues = [20.0, 10.0, 5.0, 2.0, 1.0];
    const totalEnergy = singularValues.reduce((sum, s) => sum + s * s, 0);
    // 400 + 100 + 25 + 4 + 1 = 530
    expect(totalEnergy).toBe(530);

    // For rank k = 2
    const k = 2;
    const retainedEnergy = singularValues.slice(0, k).reduce((sum, s) => sum + s * s, 0);
    // 400 + 100 = 500
    expect(retainedEnergy).toBe(500);

    const retainedRatio = retainedEnergy / totalEnergy;
    expect(retainedRatio).toBeCloseTo(500 / 530, 6);

    const expectedFrobError = Math.sqrt(totalEnergy - retainedEnergy);
    // sqrt(30) ≈ 5.4772
    expect(expectedFrobError).toBeCloseTo(Math.sqrt(30), 6);
  });
});
