import { useEffect, useRef, useState } from 'react';

const CORAL = '#E8423F';

// 1. Competitive Programmer: Graph of nodes & edges + level-by-level BFS illumination
const GRAPH_NODES = [
  { id: 0, x: 130, y: 235, level: 0 },
  { id: 1, x: 215, y: 135, level: 1 },
  { id: 2, x: 230, y: 245, level: 1 },
  { id: 3, x: 205, y: 345, level: 1 },
  { id: 4, x: 325, y: 95, level: 2 },
  { id: 5, x: 330, y: 215, level: 2 },
  { id: 6, x: 315, y: 335, level: 2 },
  { id: 7, x: 600, y: 300, level: 2 },
  { id: 8, x: 700, y: 145, level: 3 },
  { id: 9, x: 710, y: 255, level: 3 },
  { id: 10, x: 690, y: 360, level: 3 },
  { id: 11, x: 805, y: 195, level: 4 },
  { id: 12, x: 795, y: 315, level: 4 },
];

const GRAPH_EDGES = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [1, 5],
  [2, 5],
  [2, 6],
  [3, 6],
  [4, 5],
  [5, 7],
  [6, 7],
  [7, 8],
  [7, 9],
  [7, 10],
  [8, 9],
  [8, 11],
  [9, 11],
  [9, 12],
  [10, 12],
];

function GraphBfsSvg({ isStatic }) {
  return (
    <svg
      viewBox="0 0 920 460"
      className={`w-full h-full ${isStatic ? 'role-anim-static' : 'role-svg-animate'}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Edges draw in first */}
      {GRAPH_EDGES.map(([aIdx, bIdx], i) => {
        const a = GRAPH_NODES[aIdx];
        const b = GRAPH_NODES[bIdx];
        const len = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
        const minLevel = Math.min(a.level, b.level);
        return (
          <line
            key={`${aIdx}-${bIdx}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={CORAL}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className="role-draw-edge"
            style={{
              '--dash-len': `${len}`,
              '--edge-opacity': minLevel <= 1 ? '0.34' : '0.26',
              '--delay': `${i * 22}ms`,
            }}
          />
        );
      })}

      {/* Nodes illuminate level by level via BFS */}
      {GRAPH_NODES.map((node) => {
        const bfsDelay = 620 + node.level * 280;
        return (
          <g key={node.id}>
            {!isStatic && (
              <circle
                cx={node.x}
                cy={node.y}
                r={12}
                stroke={CORAL}
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
                className="role-bfs-ring"
                style={{ '--delay': `${bfsDelay}ms` }}
              />
            )}
            <circle
              cx={node.x}
              cy={node.y}
              r={node.level === 0 ? 5.5 : 4.2}
              fill="#050816"
              stroke={CORAL}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              className="role-bfs-node"
              style={{ '--delay': `${bfsDelay}ms` }}
            />
          </g>
        );
      })}
    </svg>
  );
}

// 2. Full Stack Developer: Thin-line UI wireframes + browser + cards + database
function WireframeSvg() {
  return (
    <svg
      viewBox="0 0 920 460"
      className="w-full h-full role-svg-animate"
      fill="none"
      aria-hidden="true"
    >
      {/* Left: Browser Window Frame */}
      <rect
        x={70}
        y={88}
        width={260}
        height={240}
        rx={8}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '1000', '--wire-opacity': '0.34', '--delay': '0ms' }}
      />
      {/* Top bar divider */}
      <line
        x1={70}
        y1={116}
        x2={330}
        y2={116}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '260', '--wire-opacity': '0.3', '--delay': '120ms' }}
      />
      {/* Browser chrome dots & address line */}
      {[86, 98, 110].map((cx, idx) => (
        <circle
          key={cx}
          cx={cx}
          cy={102}
          r={2.4}
          stroke={CORAL}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          className="role-wire-trace"
          style={{ '--dash-len': '20', '--wire-opacity': '0.38', '--delay': `${140 + idx * 45}ms` }}
        />
      ))}
      <rect
        x={128}
        y={96}
        width={136}
        height={12}
        rx={4}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '300', '--wire-opacity': '0.26', '--delay': '180ms' }}
      />

      {/* Wireframe Cards inside Browser */}
      <rect
        x={88}
        y={134}
        width={106}
        height={84}
        rx={5}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '380', '--wire-opacity': '0.32', '--delay': '240ms' }}
      />
      <rect
        x={206}
        y={134}
        width={106}
        height={84}
        rx={5}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '380', '--wire-opacity': '0.32', '--delay': '320ms' }}
      />
      {/* Card internal text placeholder lines */}
      {[
        { x1: 100, y1: 154, x2: 164, d: 340 },
        { x1: 100, y1: 170, x2: 180, d: 380 },
        { x1: 100, y1: 184, x2: 148, d: 420 },
        { x1: 218, y1: 154, x2: 282, d: 390 },
        { x1: 218, y1: 170, x2: 296, d: 430 },
        { x1: 218, y1: 184, x2: 264, d: 470 },
      ].map((ln, idx) => (
        <line
          key={idx}
          x1={ln.x1}
          y1={ln.y1}
          x2={ln.x2}
          y2={ln.y1}
          stroke={CORAL}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          className="role-wire-trace"
          style={{ '--dash-len': '120', '--wire-opacity': '0.28', '--delay': `${ln.d}ms` }}
        />
      ))}

      {/* Wide lower content block + lines */}
      <rect
        x={88}
        y={232}
        width={224}
        height={76}
        rx={5}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '600', '--wire-opacity': '0.3', '--delay': '440ms' }}
      />
      {[
        { x1: 104, y1: 254, x2: 230, d: 520 },
        { x1: 104, y1: 270, x2: 288, d: 560 },
        { x1: 104, y1: 286, x2: 204, d: 600 },
      ].map((ln, idx) => (
        <line
          key={idx}
          x1={ln.x1}
          y1={ln.y1}
          x2={ln.x2}
          y2={ln.y1}
          stroke={CORAL}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          className="role-wire-trace"
          style={{ '--dash-len': '220', '--wire-opacity': '0.26', '--delay': `${ln.d}ms` }}
        />
      ))}

      {/* Subtle REST/API connection line behind lower shoulders */}
      <path
        d="M330 278 C420 278, 500 296, 610 296"
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '320', '--wire-opacity': '0.25', '--delay': '480ms' }}
      />

      {/* Right: API Response Card + Text Lines */}
      <rect
        x={610}
        y={102}
        width={235}
        height={112}
        rx={6}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '700', '--wire-opacity': '0.32', '--delay': '180ms' }}
      />
      {[
        { x1: 630, y1: 126, x2: 720, d: 340 },
        { x1: 630, y1: 146, x2: 816, d: 400 },
        { x1: 630, y1: 164, x2: 786, d: 460 },
        { x1: 630, y1: 182, x2: 750, d: 520 },
      ].map((ln, idx) => (
        <line
          key={idx}
          x1={ln.x1}
          y1={ln.y1}
          x2={ln.x2}
          y2={ln.y1}
          stroke={CORAL}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          className="role-wire-trace"
          style={{ '--dash-len': '220', '--wire-opacity': '0.28', '--delay': `${ln.d}ms` }}
        />
      ))}

      {/* Right: Database Cylinder */}
      <ellipse
        cx={728}
        cy={262}
        rx={64}
        ry={16}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '300', '--wire-opacity': '0.36', '--delay': '380ms' }}
      />
      <path
        d="M664 262 V346 C664 355 693 362 728 362 C763 362 792 355 792 346 V262"
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '440', '--wire-opacity': '0.34', '--delay': '440ms' }}
      />
      <path
        d="M664 290 C664 299 693 306 728 306 C763 306 792 299 792 290"
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '220', '--wire-opacity': '0.28', '--delay': '540ms' }}
      />
      <path
        d="M664 318 C664 327 693 334 728 334 C763 334 792 327 792 318"
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '220', '--wire-opacity': '0.28', '--delay': '620ms' }}
      />
      <line
        x1={728}
        y1={214}
        x2={728}
        y2={246}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '40', '--wire-opacity': '0.3', '--delay': '500ms' }}
      />
    </svg>
  );
}

// 3. AI Enthusiast: 3-4-4-2 Neural Network with soft left-to-right pulses
const NEURAL_LAYERS = [
  { x: 112, ys: [148, 232, 316] },
  { x: 288, ys: [108, 190, 274, 356] },
  { x: 632, ys: [108, 190, 274, 356] },
  { x: 808, ys: [188, 278] },
];

const NEURAL_CONNECTIONS = [];
for (let l = 0; l < NEURAL_LAYERS.length - 1; l++) {
  const fromLayer = NEURAL_LAYERS[l];
  const toLayer = NEURAL_LAYERS[l + 1];
  fromLayer.ys.forEach((y1, i) => {
    toLayer.ys.forEach((y2, j) => {
      NEURAL_CONNECTIONS.push({
        id: `${l}-${i}-${j}`,
        layerIdx: l,
        x1: fromLayer.x,
        y1,
        x2: toLayer.x,
        y2,
        pulseIndex: (i + j) % 3,
      });
    });
  });
}

function NeuralNetSvg() {
  return (
    <svg
      viewBox="0 0 920 460"
      className="w-full h-full role-svg-animate"
      fill="none"
      aria-hidden="true"
    >
      {/* Base 1px neural synapses */}
      {NEURAL_CONNECTIONS.map((conn) => (
        <g key={conn.id}>
          <line
            x1={conn.x1}
            y1={conn.y1}
            x2={conn.x2}
            y2={conn.y2}
            stroke={CORAL}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            opacity={conn.layerIdx === 1 ? 0.16 : 0.24}
          />
          {/* Travelling soft left-to-right signal pulses */}
          {(conn.layerIdx !== 1 || conn.pulseIndex === 0) && (
            <line
              x1={conn.x1}
              y1={conn.y1}
              x2={conn.x2}
              y2={conn.y2}
              stroke={CORAL}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              className="role-neural-pulse"
              style={{
                '--delay': `${conn.layerIdx * 340 + conn.pulseIndex * 110}ms`,
              }}
            />
          )}
        </g>
      ))}

      {/* 3-4-4-2 Nodes */}
      {NEURAL_LAYERS.map((layer, lIdx) =>
        layer.ys.map((y, nIdx) => (
          <circle
            key={`${lIdx}-${nIdx}`}
            cx={layer.x}
            cy={y}
            r={5.5}
            fill="#050816"
            stroke={CORAL}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
            className="role-neural-node"
            style={{ '--delay': `${lIdx * 320 + nIdx * 60}ms` }}
          />
        ))
      )}
    </svg>
  );
}

/**
 * Low-opacity 1px coral vector illustrations strictly behind the portrait & text.
 * Crossfades smoothly over 500ms and preserves outgoing animation state while fading out.
 */
export default function HeroRoleBackdrop({ activeIndex, paused, isStatic }) {
  const [epochs, setEpochs] = useState([0, 0, 0]);
  const prevIndexRef = useRef(activeIndex);

  useEffect(() => {
    if (activeIndex !== null && activeIndex !== prevIndexRef.current) {
      setEpochs((prev) => {
        const next = [...prev];
        next[activeIndex] = prev[activeIndex] + 1;
        return next;
      });
    }
    prevIndexRef.current = activeIndex;
  }, [activeIndex]);

  const effectiveIndex = isStatic ? 0 : activeIndex;

  const layers = [
    { id: 'cp', render: () => <GraphBfsSvg isStatic={isStatic} /> },
    { id: 'fs', render: () => <WireframeSvg /> },
    { id: 'ai', render: () => <NeuralNetSvg /> },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-0 flex items-center justify-center ${
        paused ? 'role-anim-paused' : ''
      }`}
    >
      <div
        className="relative w-[min(98vw,540px)] sm:w-[min(90vw,780px)] lg:w-[min(92vw,960px)] aspect-[2/1] max-h-full"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 66% at 50% 50%, rgba(0,0,0,0.45) 0%, #000 38%, #000 72%, transparent 98%)',
          maskImage:
            'radial-gradient(ellipse 68% 66% at 50% 50%, rgba(0,0,0,0.45) 0%, #000 38%, #000 72%, transparent 98%)',
        }}
      >
        {layers.map((layer, idx) => {
          const isActive = effectiveIndex === idx;
          return (
            <div
              key={`${layer.id}-${epochs[idx]}`}
              className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {layer.render()}
            </div>
          );
        })}
      </div>
    </div>
  );
}
