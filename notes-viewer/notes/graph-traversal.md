## Two ways to walk a graph

A traversal is a systematic way to visit every vertex reachable from a starting point. The only structural difference between **breadth-first search** (BFS) and **depth-first search** (DFS) is the container that holds the frontier:

| Search | Frontier | Exploration order | Typical use |
| --- | --- | --- | --- |
| BFS | queue (FIFO) | layer by layer | shortest path in an unweighted graph |
| DFS | stack (LIFO) or recursion | as far as possible, then backtrack | cycles, components, topological order |

Both maintain a `visited` set. Without it, a cycle can make the search run forever.

### Breadth-first search

BFS discovers vertices in nondecreasing order of their distance from the source. If the source is placed at level $0$, every edge from level $k$ leads to a vertex at level at most $k+1$, and the queue ensures that all of level $k$ is processed before level $k+1$.

```python
from collections import deque

def bfs(adj, start):
    distance = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for neighbour in adj[node]:
            if neighbour not in distance:
                distance[neighbour] = distance[node] + 1
                queue.append(neighbour)
    return distance
```

Because each vertex enters the queue once and each adjacency entry is inspected once, the running time is $O(|V|+|E|)$ on a graph stored as adjacency lists.

> **Why not just use DFS for shortest paths?** DFS finds *a* path, not necessarily a shortest one. In an unweighted graph, the layer order of BFS is what makes distance correct.

### Depth-first search

The recursive version is short enough to read directly:

```python
def dfs(adj, node, visited=None):
    if visited is None:
        visited = set()
    visited.add(node)
    for neighbour in adj[node]:
        if neighbour not in visited:
            dfs(adj, neighbour, visited)
    return visited
```

Calling `dfs` on each unvisited vertex gives the connected components of an undirected graph. In a directed graph the same loop gives the vertices reachable along directed edges.

When a DFS examines an edge $u\to v$ and $v$ is already on the recursion stack, that edge is a **back edge** and the directed graph contains a cycle. A standard trick is to colour vertices white (undiscovered), grey (active), and black (finished).

### Choosing the right tool

1. **Unweighted shortest paths?** Use BFS.
2. **Connected components?** Use DFS or BFS; either is linear.
3. **Cycle detection in a directed graph?** Use DFS with colours.
4. **Topological sorting?** Reverse the order in which DFS finishes its vertices.

> **Memory matters.** A BFS queue can hold an entire layer, which is $O(|V|)$ in the worst case. Recursive DFS uses $O(|V|)$ stack space in the worst case and can overflow Python's recursion limit on a long chain; an explicit stack avoids that.

### A quick check

On a graph with $n$ vertices and $m$ edges, both searches run in $O(n+m)$ time. If the graph is stored as an adjacency matrix instead, scanning a vertex's neighbours costs $O(n)$, so the total becomes $O(n^2)$. The traversal is the same; the data structure changes the bill.

- [ ] Trace BFS on a graph with a shortcut edge
- [ ] Add start and finish times to the DFS pseudocode
- [ ] Prove that a directed graph has a cycle iff DFS finds a back edge
