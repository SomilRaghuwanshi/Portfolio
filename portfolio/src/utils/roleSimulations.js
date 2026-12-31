/**
 * Deterministic algorithm simulation engines for the Hero role illustrations.
 * Each function runs the real algorithm and emits state snapshots for rendering.
 */

export const DIJKSTRA_NODES = [
  { id: 0, label: 'S', x: 64, y: 274, dx: 0, dy: -24 },
  { id: 1, label: 'A', x: 146, y: 154, dx: 0, dy: -24 },
  { id: 2, label: 'B', x: 158, y: 374, dx: -24, dy: 24 },
  { id: 3, label: 'C', x: 244, y: 236, dx: 0, dy: -24 },
  { id: 4, label: 'D', x: 258, y: 408, dx: 24, dy: 22 },
  { id: 5, label: 'E', x: 318, y: 146, dx: 24, dy: -20 },
  { id: 6, label: 'T', x: 334, y: 314, dx: 26, dy: 16 },
];

export const DIJKSTRA_EDGES = [
  { from: 0, to: 1, weight: 2 },
  { from: 0, to: 2, weight: 5 },
  { from: 1, to: 2, weight: 1 },
  { from: 1, to: 3, weight: 6 },
  { from: 2, to: 3, weight: 2 },
  { from: 2, to: 4, weight: 6 },
  { from: 3, to: 5, weight: 3 },
  { from: 3, to: 6, weight: 4 },
  { from: 4, to: 6, weight: 2 },
  { from: 5, to: 6, weight: 2 },
];

export const DIJKSTRA_CODE = [
  'dist[S] = 0; pq.push({0, S});',
  'while (!pq.empty()) {',
  '  auto [d, u] = pq.pop();',
  '  for (auto [v, w] : adj[u])',
  '    if (d + w < dist[v]) {',
  '      dist[v] = d + w; pq.push({dist[v], v});',
  '    }',
  'return shortestPath(S, T);',
];

function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

/**
 * Executes Dijkstra's shortest-path algorithm from source (0) to target (6)
 * and records every real pop, neighbor check, relaxation, and path trace step.
 */
export function computeDijkstraSimulation(
  nodes = DIJKSTRA_NODES,
  edges = DIJKSTRA_EDGES,
  sourceId = 0,
  targetId = 6
) {
  const n = nodes.length;
  const adj = Array.from({ length: n }, () => []);
  for (const e of edges) {
    adj[e.from].push({ to: e.to, weight: e.weight });
    adj[e.to].push({ to: e.from, weight: e.weight });
  }

  const dist = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(-1);
  const visited = new Set();
  // Indexed min-priority queue (tracks active best candidate per node)
  let pq = [];
  const steps = [];

  const snapshot = (extra = {}) => ({
    dist: [...dist],
    visited: Array.from(visited),
    pq: pq.map((item) => ({ ...item })),
    currentNode: null,
    updatedNode: null,
    inspectEdge: null,
    relaxedEdge: null,
    shortestPathNodes: [],
    shortestPathEdges: [],
    activeLine: 0,
    ...extra,
  });

  const sortPq = () => {
    pq.sort((a, b) => a.dist - b.dist || a.id - b.id);
  };

  dist[sourceId] = 0;
  pq.push({ id: sourceId, label: nodes[sourceId].label, dist: 0 });
  steps.push(snapshot({ activeLine: 0, updatedNode: sourceId }));

  while (pq.length > 0) {
    sortPq();
    const { id: u, dist: d } = pq.shift();
    if (visited.has(u) || d > dist[u]) continue;

    steps.push(snapshot({ activeLine: 2, currentNode: u }));

    if (u === targetId) {
      visited.add(u);
      break;
    }

    for (const { to: v, weight: w } of adj[u]) {
      if (visited.has(v)) continue;

      steps.push(
        snapshot({
          activeLine: 4,
          currentNode: u,
          inspectEdge: edgeKey(u, v),
        })
      );

      if (d + w < dist[v]) {
        dist[v] = d + w;
        parent[v] = u;
        pq = pq.filter((item) => item.id !== v);
        pq.push({ id: v, label: nodes[v].label, dist: dist[v] });
        sortPq();

        steps.push(
          snapshot({
            activeLine: 5,
            currentNode: u,
            updatedNode: v,
            relaxedEdge: edgeKey(u, v),
          })
        );
      }
    }

    visited.add(u);
  }

  // Reconstruct shortest path from parent pointers
  const pathNodes = [];
  const pathEdges = [];
  let cur = targetId;
  while (cur !== -1) {
    pathNodes.unshift(cur);
    const p = parent[cur];
    if (p !== -1) pathEdges.unshift(edgeKey(p, cur));
    cur = p;
  }

  steps.push(
    snapshot({
      activeLine: 7,
      shortestPathNodes: pathNodes,
      shortestPathEdges: pathEdges,
    })
  );

  return steps;
}
