## Start here

This is a deliberately packed test note. If everything below looks right, the viewer is rendering **Markdown**, math, tables, tasks, code, and local images correctly.

> **Quick check:** the sidebar should list this note under “Viewer test”, and the button in the top-left should hide and reveal it.

### Text and links

You can use *italics*, **bold**, `inline code`, ~~strikethrough~~, and [links](https://example.com). Line breaks, punctuation, and special characters — like “quotes”, dashes, and ampersands — should all look normal.

- First bullet
- Second bullet
  1. A nested ordered item
  2. Another nested ordered item
- Third bullet

1. First numbered step
2. Second numbered step
3. Third numbered step

### Task list

- [x] The sidebar opens this note.
- [x] Tables and code blocks render.
- [ ] Math renders without raw TeX.
- [ ] The diagram below loads on a phone-sized screen.

### Table

| Feature | Test | Expected result |
| --- | --- | --- |
| Tables | Three columns | Text stays readable |
| Math | $O(n \log n)$ | Rendered inline |
| Code | Copy button | Copies the Python block below |

### Math

Inline math should sit comfortably in a sentence: $e^{i\pi}+1=0$, and the set $A=\{1,2,3\}$ has three elements.

Display math should stand on its own:

$$
A=\{1,2,3\}, \qquad
\begin{pmatrix}1&2\\3&4\end{pmatrix}
\begin{pmatrix}x\\y\end{pmatrix}
=
\begin{pmatrix}x+2y\\3x+4y\end{pmatrix}.
$$

### Code

```python
def midpoint(a, b):
    """Return the midpoint between two numbers."""
    return (a + b) / 2

print(midpoint(4, 10))
```

### Image

![A four-step diagram: lecture PDF, extracted images, Markdown, and the notes viewer](notes/assets/viewer-test-diagram.svg)

*Figure 1 — A local picture included from the notes folder.*

---

If this page looks tidy from top to bottom, the viewer passed the test.
