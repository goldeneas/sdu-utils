## Directions that stay put

A nonzero vector $v$ is an **eigenvector** of a square matrix $A$ with **eigenvalue** $\lambda$ when

$$Av=\lambda v.$$

The matrix may stretch, shrink, or reverse $v$, but it does not turn it into a different direction. Rewriting the equation gives

$$(A-\lambda I)v=0,$$

so $\lambda$ is an eigenvalue exactly when $A-\lambda I$ is singular:

$$\det(A-\lambda I)=0.$$

That determinant is the **characteristic polynomial**.

> **Do not forget the nonzero condition.** The zero vector satisfies $Av=\lambda v$ for every $\lambda$, but an eigenvector is required to be nonzero.

### A $2\times 2$ example

Take

$$A=\begin{pmatrix}3&1\\1&3\end{pmatrix}.$$

Then

$$\det(A-\lambda I)=(3-\lambda)^2-1=\lambda^2-6\lambda+8=(\lambda-2)(\lambda-4).$$

For $\lambda=2$:

$$A-2I=\begin{pmatrix}1&1\\1&1\end{pmatrix},\qquad E_2=\operatorname{span}\left\{\begin{pmatrix}1\\-1\end{pmatrix}\right\}.$$

For $\lambda=4$:

$$A-4I=\begin{pmatrix}-1&1\\1&-1\end{pmatrix},\qquad E_4=\operatorname{span}\left\{\begin{pmatrix}1\\1\end{pmatrix}\right\}.$$

The eigenspaces are the null spaces of $A-\lambda I$. Their nonzero vectors are exactly the eigenvectors for $\lambda$.

### Algebraic and geometric multiplicity

The **algebraic multiplicity** of $\lambda$ is its multiplicity as a root of the characteristic polynomial. The **geometric multiplicity** is $\dim E_\lambda$. Always

$$1\le\dim E_\lambda\le\text{algebraic multiplicity of }\lambda.$$

A matrix is **diagonalizable** if it has a basis of eigenvectors. Equivalently, every eigenvalue's algebraic and geometric multiplicities agree. When that happens,

$$A=PDP^{-1},$$

where the columns of $P$ are the eigenvectors and $D$ contains the corresponding eigenvalues on its diagonal.

| Situation | Diagonalizable? | Reason |
| --- | --- | --- |
| $n$ distinct eigenvalues | yes | eigenvectors for distinct eigenvalues are independent |
| repeated eigenvalue, full eigenspace | yes | enough independent eigenvectors |
| repeated eigenvalue, smaller eigenspace | no | cannot build an eigenbasis |

> **Useful theorem.** Eigenvectors belonging to distinct eigenvalues are linearly independent. The proof uses induction: apply $A-\lambda_k I$ to a dependence relation and use the induction hypothesis.

### Why this is useful

Diagonalization turns powers into scalar powers:

$$A^k=(PDP^{-1})^k=PD^kP^{-1}.$$

The same idea gives a clean way to solve linear recurrences and systems of differential equations. If $A$ has a basis of eigenvectors, each direction evolves independently under repeated application of $A$.

### Common mistakes

- Solving $\det(A-\lambda I)=0$ but never checking that the eigenspace is nonzero.
- Swapping rows and columns: eigenvalues are unchanged by taking the transpose, but eigenvectors are not simply transposed.
- Assuming that a repeated root automatically means the matrix is not diagonalizable. The identity matrix is the classic counterexample.
- Writing $P$ with eigenvectors as rows instead of columns when computing $PDP^{-1}$.
