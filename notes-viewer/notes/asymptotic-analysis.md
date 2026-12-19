## Why growth rates?

An algorithm's running time depends on the machine, the language, and the input. Asymptotic analysis deliberately ignores those details and keeps the part that survives as the input grows:

$$T(n) = O(g(n)) \quad\Longleftrightarrow\quad \exists\, c>0,\ n_0\ge 1 \text{ such that } 0\le T(n)\le c\,g(n)\ \text{for all } n\ge n_0.$$

Read $O(\cdot)$ as an **upper bound**. It is a statement about a whole function, not a count of operations on one particular input.

> **Exam habit.** Always ask “as $n$ tends to what?” and “what is being held fixed?” before comparing two growth rates.

### The notation at a glance

| Notation | Reading | What it promises |
| --- | --- | --- |
| $f(n)=O(g(n))$ | $f$ grows no faster than $g$ | an upper bound |
| $f(n)=\Omega(g(n))$ | $f$ grows at least as fast as $g$ | a lower bound |
| $f(n)=\Theta(g(n))$ | $f$ grows at the same rate as $g$ | both bounds |
| $f(n)=o(g(n))$ | $f$ is eventually negligible beside $g$ | strict, stronger upper bound |

The equals sign in $f(n)=O(g(n))$ is really a convention. It would be more honest to write $f\in O(g)$, since $O(g)$ is a set of functions.

## A small toolkit

Most classroom bounds follow from three moves:

1. **Drop constant factors.** $7n^2$ and $n^2$ have the same growth rate.
2. **Keep the dominant term.** For $n\ge 1$, $n^2+40n+9\le 50n^2$, so the sum is $O(n^2)$.
3. **Use a limit when the functions are positive.**

$$\lim_{n\to\infty}\frac{f(n)}{g(n)}=L\in(0,\infty)\quad\Longrightarrow\quad f(n)=\Theta(g(n)).$$

If the limit is $0$, then $f=o(g)$; if it is $+\infty$, then $g=o(f)$. Be careful: the converse of the first statement fails when the ratio keeps oscillating.

### Common orders

From slowest to fastest:

$$O(1)\ \subset\ O(\log n)\ \subset\ O(\sqrt n)\ \subset\ O(n)\ \subset\ O(n\log n)\ \subset\ O(n^2)\ \subset\ O(2^n)\ \subset\ O(n!).$$

The subset symbols here are informal shorthand for “is contained in the corresponding class of functions.” In particular, $\log n$ is not a constant, even though it grows very slowly after $n$ becomes large.

## Reading a recurrence

For divide-and-conquer algorithms, count the work at each level rather than trying to trace every recursive call.

```python
def binary_search(items, target):
    low, high = 0, len(items)
    while low < high:
        mid = (low + high) // 2
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid
    return low
```

Each iteration throws away half of the remaining interval, so the recurrence is

$$T(n)=T(n/2)+O(1), \qquad T(1)=O(1).$$

After $k$ halvings, $n/2^k=1$, hence $k=\log_2 n$ and $T(n)=O(\log n)$.

> **Merge sort, by contrast.** Splitting costs $O(1)$, merging two halves costs $O(n)$, and the recursion has $\log_2 n$ levels. The total is $O(n\log n)$.

### A useful sanity check

Big-O is not a synonym for “fast.” An $O(n)$ algorithm with an enormous constant can beat an $O(\log n)$ algorithm on every input you will ever see. The notation describes a limiting trend; experiments and worst-case guarantees answer different questions.

- [x] State the definition of $O(g(n))$ from memory
- [x] Derive the binary-search recurrence
- [ ] Re-work the master theorem examples from the exercise sheet
- [ ] Try the merge-sort proof without looking at the slides

## One-line summary

Asymptotic notation is a language for making precise claims about growth. Choose the bound you need, prove it for all sufficiently large $n$, and do not let constants hide the structure of the argument.
