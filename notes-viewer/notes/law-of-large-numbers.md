## Averages settle down

Let $X_1,X_2,\dots$ be independent and identically distributed with mean $\mu$ and finite variance $\sigma^2$. The sample mean is

$$\overline X_n=\frac1n\sum_{i=1}^n X_i.$$

Its expectation and variance are

$$\mathbb{E}\big[\overline X_n\big]=\mu,\qquad \operatorname{Var}\big(\overline X_n\big)=\frac{\sigma^2}{n}.$$

The variance shrinks like $1/n$. The **weak law of large numbers** makes this precise:

$$\Pr\big(|\overline X_n-\mu|>\varepsilon\big)\longrightarrow 0\qquad\text{for every }\varepsilon>0.$$

This is **convergence in probability**, written $\overline X_n\xrightarrow{P}\mu$. It does not say that $\overline X_n$ eventually equals $\mu$; it says that the chance of being off by more than a fixed amount tends to zero.

### A proof with Chebyshev

Chebyshev's inequality says that for any random variable with finite variance,

$$\Pr\big(|Y-\mathbb{E}Y|\ge\varepsilon\big)\le\frac{\operatorname{Var}(Y)}{\varepsilon^2}.$$

Apply it to $Y=\overline X_n$:

$$\Pr\big(|\overline X_n-\mu|\ge\varepsilon\big)\le\frac{\sigma^2}{n\varepsilon^2}\longrightarrow0.$$

The only distributional facts used are the common mean and finite variance. The **strong law** is stronger: it says $\overline X_n\to\mu$ almost surely, meaning the set of outcomes where convergence fails has probability zero.

| Statement | What it controls | Typical tool |
| --- | --- | --- |
| Weak law | probability of a large error | Chebyshev, characteristic functions |
| Strong law | the whole sequence, almost surely | martingales, Borel–Cantelli |
| Central limit theorem | size and shape of typical fluctuations | characteristic functions |

### What the CLT adds

The law of large numbers identifies the destination $\mu$ but says nothing about the size of the remaining error. The central limit theorem describes it:

$$\frac{\sqrt n\,(\overline X_n-\mu)}{\sigma}\ \xrightarrow{d}\ N(0,1).$$

The $\sqrt n$ scaling matches the variance calculation: $\overline X_n-\mu$ typically has size $\sigma/\sqrt n$, so multiplying by $\sqrt n$ leaves a nondegenerate random variable. In practice, this yields approximate confidence intervals

$$\overline X_n\pm z_{1-\alpha/2}\frac{s}{\sqrt n},$$

where $s$ is the sample standard deviation. The approximation is asymptotic; for small $n$ or very skewed data, use it with care.

> **Independence matters.** For correlated observations the variance of the average can decay more slowly than $1/n$, or not decay at all. Strong positive correlation makes the effective sample size smaller than the raw count.

### A tiny simulation

```python
import random
import statistics

rolls = [random.randint(1, 6) for _ in range(10_000)]
means = [statistics.mean(rolls[:n]) for n in range(1, 201)]
```

The running means jump around early and then settle near the theoretical value $3.5$. A single simulated path is not a proof; the theorem makes a statement about the limiting probability distribution.

### One-line summary

The law of large numbers turns repeated observation into information about an expectation. The central limit theorem then tells us how quickly, and in what shape, the averages approach it.
