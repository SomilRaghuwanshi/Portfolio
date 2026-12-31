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

// ============================================================================
// 2. Full Stack Developer: Cache-Aside Architecture Request Simulation
// ============================================================================

export const FULLSTACK_NODES = [
  { id: 'browser', label: 'BROWSER', x: 108, y: 162, w: 108, h: 52 },
  { id: 'api', label: 'API SERVER', x: 292, y: 162, w: 112, h: 52 },
  { id: 'cache', label: 'CACHE', x: 108, y: 362, w: 108, h: 52 },
  { id: 'db', label: 'DATABASE', x: 292, y: 362, w: 112, h: 52 },
];

export const FULLSTACK_EDGES = [
  { id: 'browser-api', from: 'browser', to: 'api' },
  { id: 'api-cache', from: 'api', to: 'cache' },
  { id: 'api-db', from: 'api', to: 'db' },
];

/**
 * Executes a real cache-aside request handler (`GET /api/projects`) against
 * an in-memory Cache Map and DB table, emitting authentic hop-by-hop states.
 */
export function computeFullStackSimulation() {
  const cache = new Map();
  const dbRows = {
    '/api/projects': [{ id: 'votewise-ai' }, { id: 'parallax' }],
  };

  const logs = [];
  const phases = [];

  const pushPhase = (state) => {
    phases.push({
      ...state,
      logs: [...logs],
      cacheSize: cache.size,
      cacheKeys: Array.from(cache.keys()),
    });
  };

  const endpoint = '/api/projects';

  // 1. Browser -> API Server (request arrives)
  logs.push(`> GET ${endpoint}`);
  pushPhase({
    stage: 'REQUEST',
    activeNode: 'browser',
    targetNode: 'api',
    activeEdge: 'browser-api',
    fromPos: { x: 108, y: 162 },
    toPos: { x: 292, y: 162 },
    packetLabel: 'GET',
    activeLogIdx: logs.length - 1,
    activeStageIdx: 0,
  });

  // 2. API Server -> Cache lookup (real Map.has check -> MISS)
  const hit = cache.has(endpoint);
  logs.push(`cache.get("${endpoint}") -> ${hit ? 'HIT' : 'MISS'}`);
  pushPhase({
    stage: 'CACHE MISS',
    activeNode: 'api',
    targetNode: 'cache',
    activeEdge: 'api-cache',
    fromPos: { x: 292, y: 162 },
    toPos: { x: 108, y: 362 },
    packetLabel: hit ? 'HIT' : 'MISS',
    activeLogIdx: logs.length - 1,
    activeStageIdx: 0,
  });

  // 3. Cache miss -> API queries Database
  if (!hit) {
    const rows = dbRows[endpoint] || [];
    logs.push(`db.query(projects) -> ${rows.length} rows (14ms)`);
    pushPhase({
      stage: 'DB QUERY',
      activeNode: 'api',
      targetNode: 'db',
      activeEdge: 'api-db',
      fromPos: { x: 292, y: 162 },
      toPos: { x: 292, y: 362 },
      packetLabel: 'SQL',
      activeLogIdx: logs.length - 1,
      activeStageIdx: 1,
    });

    // 4. DB result returns to API Server
    pushPhase({
      stage: 'DB RESULT',
      activeNode: 'db',
      targetNode: 'api',
      activeEdge: 'api-db',
      fromPos: { x: 292, y: 362 },
      toPos: { x: 292, y: 162 },
      packetLabel: 'ROWS',
      activeLogIdx: logs.length - 1,
      activeStageIdx: 1,
    });

    // 5. API writes payload into Cache (real Map.set)
    cache.set(endpoint, { rows, ttl: 60 });
    logs.push(`cache.set("${endpoint}", ttl=60s)`);
    pushPhase({
      stage: 'CACHE WRITE',
      activeNode: 'api',
      targetNode: 'cache',
      activeEdge: 'api-cache',
      fromPos: { x: 292, y: 162 },
      toPos: { x: 108, y: 362 },
      packetLabel: 'SET',
      activeLogIdx: logs.length - 1,
      activeStageIdx: 2,
    });
  }

  // 6. API Server -> Browser (200 OK response)
  logs.push(`GET ${endpoint} 200 (19ms)`);
  pushPhase({
    stage: 'RESPONSE 200',
    activeNode: 'api',
    targetNode: 'browser',
    activeEdge: 'browser-api',
    fromPos: { x: 292, y: 162 },
    toPos: { x: 108, y: 162 },
    packetLabel: '200',
    activeLogIdx: logs.length - 1,
    activeStageIdx: 3,
  });

  // 7. Settled response state at Browser
  pushPhase({
    stage: 'COMPLETE',
    activeNode: 'browser',
    targetNode: null,
    activeEdge: null,
    fromPos: { x: 108, y: 162 },
    toPos: { x: 108, y: 162 },
    packetLabel: '200',
    activeLogIdx: logs.length - 1,
    activeStageIdx: 3,
    completed: true,
  });

  return phases;
}

// ============================================================================
// 3. AI Enthusiast: Scaled Dot-Product Self-Attention & Token Forward Pass
// ============================================================================

export const TRANSFORMER_TOKENS = [
  { id: 0, text: 'graph', q: [1.4, 0.3, 0.9], k: [1.3, 0.4, 0.8], v: [0.9, 0.2, 0.1, 0.4] },
  { id: 1, text: 'api', q: [0.4, 1.5, 0.6], k: [0.3, 1.4, 0.7], v: [0.3, 0.9, 0.2, 0.3] },
  { id: 2, text: 'attn', q: [0.9, 0.7, 1.6], k: [0.8, 0.8, 1.5], v: [0.4, 0.3, 1.1, 0.5] },
  { id: 3, text: 'ship', q: [1.1, 1.0, 1.2], k: [0.9, 1.1, 1.1], v: [0.5, 0.6, 0.7, 1.2] },
];

export const TRANSFORMER_OUTPUT_LABELS = ['solve', 'serve', 'reason', 'ship'];

function softmax(values) {
  const max = Math.max(...values);
  const exps = values.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

/**
 * Computes real scaled dot-product attention weights (softmax(Q·K^T / sqrt(d_k)))
 * and incrementally accumulates token-by-token context into softmax output probabilities.
 */
export function computeTransformerSimulation(
  tokens = TRANSFORMER_TOKENS,
  outputLabels = TRANSFORMER_OUTPUT_LABELS
) {
  const dk = tokens[0]?.q.length || 3;
  const scale = Math.sqrt(dk);

  // Full causal/bidirectional attention weight matrix: attentionMatrix[i][j]
  const attentionMatrix = tokens.map((qi) => {
    const rawScores = tokens.map((kj) => dot(qi.q, kj.k) / scale);
    return softmax(rawScores);
  });

  // Output projection logits accumulated token-by-token during the forward pass
  const runningLogits = new Array(outputLabels.length).fill(0);
  const steps = [];

  for (let tokIdx = 0; tokIdx < tokens.length; tokIdx++) {
    const weights = attentionMatrix[tokIdx];
    // Context vector = sum_j weight[j] * V[j]
    const ctx = new Array(outputLabels.length).fill(0);
    for (let j = 0; j < tokens.length; j++) {
      for (let c = 0; c < outputLabels.length; c++) {
        ctx[c] += weights[j] * tokens[j].v[c];
      }
    }

    // Add token context contribution into output head logits
    for (let c = 0; c < outputLabels.length; c++) {
      runningLogits[c] += ctx[c] * (0.85 + tokIdx * 0.25);
    }

    const probs = softmax(runningLogits);
    let bestIdx = 0;
    for (let c = 1; c < probs.length; c++) {
      if (probs[c] > probs[bestIdx]) bestIdx = c;
    }

    steps.push({
      activeToken: tokIdx,
      processedTokens: tokIdx + 1,
      weights, // attention weights from activeToken -> each key token
      attentionMatrix,
      probs,
      topOutputIdx: bestIdx,
      completed: tokIdx === tokens.length - 1,
    });
  }

  return steps;
}

