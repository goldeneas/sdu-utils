## What is a vector space?

Fix a field $\mathbb{F}$ — for us usually $\mathbb{R}$ or $\mathbb{C}$. A vector space $V$ is a set equipped with addition and scalar multiplication that satisfy the usual eight axioms: closure, associativity, commutativity, additive identity and inverses, and the two distributive laws.

The objects in $V$ do not have to be arrows. Polynomials of degree at most $3$, $2\times 2$ matrices, and solutions of a homogeneous differential equation are all vector spaces.

> **Useful reflex.** To prove that a subset is a vector space, do not check all eight axioms. It is enough to show that it is nonempty and closed under addition and scalar multiplication.

### Subspace test

A nonempty subset $W\subseteq V$ is a subspace when for every $u,w\in W$ and every $\alpha,\beta\in\mathbb{F}$,

$$\alpha u+\beta w\in W.$$

For example, the set

$$W=\left\{\begin{pmatrix}x\\y\\z\end{pmatrix}\in\mathbb{R}^3 : x+y+z=0\right\}$$

is a subspace of $\mathbb{R}^3$: if two vectors satisfy the equation, so does every linear combination of them. The set $\{x:x+y+z=1\}$ is not a subspace — it is an affine plane that misses the origin and is not closed under addition.

### Span, independence, and basis

The **span** of vectors $v_1,\dots,v_k$ is the set of all linear combinations:

$$\operatorname{span}(v_1,\dots,v_k)=\{\alpha_1v_1+\cdots+\alpha_kv_k:\alpha_i\in\mathbb{F}\}.$$

The vectors are **linearly independent** if

$$\alpha_1v_1+\cdots+\alpha_kv_k=0\quad\Longrightarrow\quad\alpha_1=\cdots=\alpha_k=0.$$

A **basis** of $V$ is a linearly independent set that spans $V$. Every vector then has exactly one expression as a linear combination of the basis.

| Space | A convenient basis | Dimension |
| --- | --- | --- |
| $\mathbb{R}^2$ | $(1,0)$, $(0,1)$ | $2$ |
| $2\times 2$ matrices | four single-entry matrices | $4$ |
| polynomials of degree $\le 3$ | $1,x,x^2,x^3$ | $4$ |
| solutions of $y''+y=0$ | $\cos x,\ \sin x$ | $2$ |

### Dimension and rank

The **dimension** $\dim V$ is the number of vectors in any basis. This is well defined because every basis of a finite-dimensional space has the same size.

For a linear map $T:V\to W$, the rank–nullity theorem ties input, output, and kernel together:

$$\dim V=\dim\ker T+\dim\operatorname{im}T.$$

Equivalently, for an $m\times n$ matrix $A$,

$$\operatorname{rank}A+\operatorname{nullity}A=n.$$

> **Exam habit.** When a problem asks for a basis, state the ambient space and confirm both properties: spanning and independence. A row-reduction that stops at “there are two free variables” has not quite finished the justification.

### A worked check

Are the vectors $(1,2,0)$, $(0,1,3)$, and $(1,0,-6)$ in $\mathbb{R}^3$ linearly independent? Put them in the columns of a matrix and row-reduce:

$$\begin{pmatrix}1&0&1\\2&1&0\\0&3&-6\end{pmatrix}\sim\begin{pmatrix}1&0&1\\0&1&-2\\0&0&0\end{pmatrix}.$$

There are only two pivots, so the three vectors are dependent. In fact,

$$(1,0,-6)=(1,2,0)-2(0,1,3).$$
