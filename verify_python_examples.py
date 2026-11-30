"""
Automated Verification Suite for t-SNE and SVD Educational Code Examples.
Runs with Python 3.12, NumPy, SciPy, and Scikit-Learn.
"""

import sys
import numpy as np
from sklearn.manifold import TSNE
from sklearn.decomposition import TruncatedSVD
from sklearn.datasets import make_blobs

def verify_tsne_scikit_learn():
    print("[1/4] Verifying Scikit-Learn t-SNE Implementation...")
    X, y = make_blobs(n_samples=150, n_features=10, centers=3, random_state=42)
    
    # Test perplexity spectrum
    for perp in [5, 30, 50]:
        tsne = TSNE(n_components=2, perplexity=perp, random_state=42, max_iter=1000)
        Y = tsne.fit_transform(X)
        assert Y.shape == (150, 2), f"Expected shape (150, 2), got {Y.shape}"
        assert tsne.kl_divergence_ >= 0, f"KL divergence must be non-negative, got {tsne.kl_divergence_}"
        print(f"      Perplexity {perp}: KL Divergence = {tsne.kl_divergence_:.4f} [PASS]")
    print("      ✓ Scikit-Learn t-SNE verified successfully.\n")

def verify_svd_worked_analytical_example():
    print("[2/4] Verifying Lesson 4 Worked Analytical SVD Example...")
    A = np.array([[3.0, 2.0, 2.0], [2.0, 3.0, -2.0]])
    
    # 1. Compute AA^T
    AAT = A @ A.T
    expected_AAT = np.array([[17.0, 8.0], [8.0, 17.0]])
    np.testing.assert_allclose(AAT, expected_AAT, err_msg="AA^T calculation mismatch")
    
    # 2. Eigenvalues and Singular Values
    eigenvals, U = np.linalg.eigh(AAT)
    idx = np.argsort(eigenvals)[::-1]
    eigenvals = eigenvals[idx]
    U = U[:, idx]
    singular_values = np.sqrt(eigenvals)
    
    np.testing.assert_allclose(eigenvals, [25.0, 9.0], err_msg="Eigenvalues of AA^T mismatch")
    np.testing.assert_allclose(singular_values, [5.0, 3.0], err_msg="Singular values mismatch")
    
    # 3. Right singular vectors: v_i = (1 / sigma_i) * A^T u_i
    V = np.zeros((3, 2))
    for i in range(2):
        V[:, i] = (1.0 / singular_values[i]) * (A.T @ U[:, i])
        
    # Check orthonormality of V
    np.testing.assert_allclose(V.T @ V, np.eye(2), atol=1e-12, err_msg="Right singular vectors not orthonormal")
    
    # 4. Low-Rank Reconstruction & Frobenius Error (Eckart-Young-Mirsky)
    A1 = singular_values[0] * np.outer(U[:, 0], V[:, 0])
    frob_err_sq = np.sum((A - A1) ** 2)
    expected_err_sq = singular_values[1] ** 2  # sigma_2^2 = 9.0
    np.testing.assert_allclose(frob_err_sq, expected_err_sq, atol=1e-12, err_msg="Eckart-Young-Mirsky error mismatch")
    
    print("      A: [[3, 2, 2], [2, 3, -2]]")
    print(f"      Eigenvalues: {eigenvals.tolist()} -> Singular Values: {singular_values.tolist()}")
    print(f"      Rank-1 Frobenius Error Squared: {frob_err_sq:.4f} == sigma_2^2: {expected_err_sq:.4f}")
    print("      ✓ Analytical SVD example verified successfully.\n")

def verify_svd_numpy_and_scikit_learn():
    print("[3/4] Verifying NumPy & Scikit-Learn TruncatedSVD Pipeline...")
    np.random.seed(42)
    m, n = 100, 50
    U_true, _ = np.linalg.qr(np.random.randn(m, 3))
    V_true, _ = np.linalg.qr(np.random.randn(n, 3))
    S_true = np.array([50.0, 25.0, 10.0])
    A_clean = U_true @ np.diag(S_true) @ V_true.T
    Noise = 0.5 * np.random.randn(m, n)
    A = A_clean + Noise
    
    # NumPy Economy SVD
    U, s, Vt = np.linalg.svd(A, full_matrices=False)
    assert len(s) == min(m, n)
    assert np.all(np.diff(s) <= 0), "Singular values must be in descending order"
    
    # Scikit-Learn TruncatedSVD
    k = 3
    tsvd = TruncatedSVD(n_components=k, random_state=42)
    A_trans = tsvd.fit_transform(A)
    A_recon = tsvd.inverse_transform(A_trans)
    
    explained_var = np.sum(tsvd.explained_variance_ratio_)
    frob_err = np.linalg.norm(A - A_recon, 'fro')
    
    assert explained_var > 0.70, f"Expected explained variance > 70%, got {explained_var}"
    print(f"      Retained Energy Ratio (k={k}): {explained_var * 100:.2f}%")
    print(f"      Frobenius Reconstruction Error: {frob_err:.4f}")
    print("      ✓ SVD numerical pipeline verified successfully.\n")

def verify_hybrid_pipeline():
    print("[4/4] Verifying Hybrid SVD -> t-SNE Production Architecture...")
    np.random.seed(42)
    # 200 samples in D=100 dimensional space
    X_raw, _ = make_blobs(n_samples=200, n_features=100, centers=4, random_state=42)
    
    # Step 1: Denoising via TruncatedSVD to 20 components
    svd = TruncatedSVD(n_components=20, random_state=42)
    X_denoised = svd.fit_transform(X_raw)
    assert X_denoised.shape == (200, 20)
    
    # Step 2: t-SNE to 2D
    tsne = TSNE(n_components=2, perplexity=30, init='pca', random_state=42)
    Y_2D = tsne.fit_transform(X_denoised)
    assert Y_2D.shape == (200, 2)
    
    print(f"      Raw features (200, 100) -> SVD (200, 20) -> t-SNE (200, 2)")
    print("      ✓ Hybrid pipeline verified successfully.\n")

if __name__ == "__main__":
    print("======================================================================")
    print("t-SNE & SVD MATHEMATICAL LEARNING PLATFORM · PYTHON VERIFICATION SUITE")
    print(f"Python: {sys.version.split()[0]} | NumPy: {np.__version__}")
    print("======================================================================\n")
    
    verify_tsne_scikit_learn()
    verify_svd_worked_analytical_example()
    verify_svd_numpy_and_scikit_learn()
    verify_hybrid_pipeline()
    
    print("======================================================================")
    print("ALL PYTHON VERIFICATION CHECKS PASSED (100% SUCCESS)")
    print("======================================================================")
