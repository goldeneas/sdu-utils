## From outcomes to numbers

A **random variable** $X$ is a measurable function from a sample space $\Omega$ to $\mathbb{R}$. A discrete random variable takes values in a countable set and is described by its probability mass function

$$p_X(x)=\Pr(X=x),\qquad \sum_x p_X(x)=1.$$

For a continuous variable we use a density $f_X\ge 0$ with $\int_{-\infty}^{\infty}f_X(x)\,dx=1$, and probabilities become integrals over intervals.

### Expectation

The expected value is the probability-weighted average:

$$\mathbb{E}[X]=\sum_x x\,p_X(x)\quad\text{(discrete)},\qquad \mathbb{E}[X]=\int_{-\infty}^{\infty}x\,f_X(x)\,dx\quad\text{(continuous)},$$

provided the sum or integral converges absolutely. Expectation is linear **always**, even when the variables are dependent:

$$\mathbb{E}[aX+bY]=a\mathbb{E}[X]+b\mathbb{E}[Y].$$

Variance measures spread around the mean:

$$\operatorname{Var}(X)=\mathbb{E}\big[(X-\mathbb{E}X)^2\big]=\mathbb{E}[X^2]-(\mathbb{E}X)^2,$$

and it is quadratic in the sense that

$$\operatorname{Var}(aX+bY)=a^2\operatorname{Var}(X)+b^2\operatorname{Var}(Y)+2ab\,\operatorname{Cov}(X,Y).$$

If $X$ and $Y$ are independent, the covariance term is zero.

### The indicator trick

For an event $A$, let $I_A$ be $1$ when $A$ occurs and $0$ otherwise. Then

$$\mathbb{E}[I_A]=\Pr(A).$$

Writing a count as a sum of indicators often avoids messy casework. If $X$ counts successes in $n$ independent trials with success probability $p$, write $X=I_1+\cdots+I_n$. Linearity gives

$$\mathbb{E}[X]=\sum_{i=1}^n\mathbb{E}[I_i]=np,$$

without needing the binomial distribution at all. For the variance, independence of the indicators gives

$$\operatorname{Var}(X)=\sum_{i=1}^n\operatorname{Var}(I_i)=np(1-p).$$

> **When is this not allowed?** Linearity of expectation never needs independence. The variance formula above does: without independence, the covariances may not vanish.

### A gallery of distributions

| Distribution | Parameters | Mean | Variance |
| --- | --- | --- | --- |
| Bernoulli | $p$ | $p$ | $p(1-p)$ |
| Binomial | $n,p$ | $np$ | $np(1-p)$ |
| Poisson | $\lambda$ | $\lambda$ | $\lambda$ |
| Uniform on $[a,b]$ | $a<b$ | $\frac{a+b}{2}$ | $\frac{(b-a)^2}{12}$ |
| Exponential | rate $\lambda>0$ | $\frac1\lambda$ | $\frac1{\lambda^2}$ |

### Continuous example: the exponential density

Let $f(x)=\lambda e^{-\lambda x}$ for $x\ge0$. Integration by parts gives

$$\mathbb{E}[X]=\int_0^\infty x\lambda e^{-\lambda x}\,dx=\frac1\lambda,$$

and similarly $\mathbb{E}[X^2]=2/\lambda^2$, so $\operatorname{Var}(X)=1/\lambda^2$. The **memoryless** property is

$$\Pr(X>s+t\mid X>s)=\Pr(X>t),\qquad s,t\ge0.$$

It is a special feature of the exponential distribution, not a general fact about waiting times.
