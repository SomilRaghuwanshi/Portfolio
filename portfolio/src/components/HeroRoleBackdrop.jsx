import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DIJKSTRA_CODE,
  DIJKSTRA_EDGES,
  DIJKSTRA_NODES,
  computeDijkstraSimulation,
} from '../utils/roleSimulations';

const CORAL = '#E8423F';
const CORAL_BRIGHT = '#FF7A66';
const MONO_FONT = '"JetBrains Mono", ui-monospace, monospace';

function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

// 1. Competitive Programmer: Real Dijkstra execution + Priority Queue + Code Trace
function DijkstraSimulationSvg({ isActive, paused, isStatic, isMobile }) {
  const steps = useMemo(() => computeDijkstraSimulation(), []);
  const [stepIndex, setStepIndex] = useState(() => (isStatic ? steps.length - 1 : 0));
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef(0);

  // Reset simulation cleanly whenever Role 1 becomes active
  useEffect(() => {
    if (isStatic) {
      setStepIndex(steps.length - 1);
      return;
    }
    if (isActive) {
      elapsedRef.current = 0;
      lastFrameRef.current = 0;
      setStepIndex(0);
    }
  }, [isActive, isStatic, steps.length]);

  // 60fps rAF clock stepping through the real Dijkstra trace across the 7s role window
  useEffect(() => {
    if (isStatic || !isActive || paused) {
      lastFrameRef.current = 0;
      return undefined;
    }

    let rafId = 0;
    const activeRunMs = 5000; // leaves ~2s to view the traced shortest path within 7s
    const msPerStep = activeRunMs / Math.max(1, steps.length - 1);

    const tick = (now) => {
      if (!lastFrameRef.current) lastFrameRef.current = now;
      const dt = Math.min(now - lastFrameRef.current, 64);
      lastFrameRef.current = now;
      elapsedRef.current += dt;

      const idx = Math.min(steps.length - 1, Math.floor(elapsedRef.current / msPerStep));
      setStepIndex((prev) => (prev === idx ? prev : idx));

      if (idx < steps.length - 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, paused, isStatic, steps.length]);

  const step = steps[isStatic ? steps.length - 1 : stepIndex] || steps[0];
  const visitedSet = useMemo(() => new Set(step.visited), [step.visited]);
  const pathNodeSet = useMemo(() => new Set(step.shortestPathNodes), [step.shortestPathNodes]);
  const pathEdgeSet = useMemo(() => new Set(step.shortestPathEdges), [step.shortestPathEdges]);

  // On mobile (< 768px), shift graph horizontally to center cleanly behind portrait without small labels
  const graphTranslateX = isMobile ? 255 : 0;

  return (
    <svg
      viewBox={isMobile ? '190 95 420 355' : '0 0 1200 480'}
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="dijkstra-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* LEFT: Weighted Graph running Dijkstra */}
      <g transform={`translate(${graphTranslateX}, 0)`}>
        {/* Edges */}
        {DIJKSTRA_EDGES.map((edge) => {
          const a = DIJKSTRA_NODES[edge.from];
          const b = DIJKSTRA_NODES[edge.to];
          const key = edgeKey(edge.from, edge.to);
          const isPath = pathEdgeSet.has(key);
          const isRelaxed = step.relaxedEdge === key;
          const isInspecting = step.inspectEdge === key;
          const isHighlighted = isPath || isRelaxed || isInspecting;
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;

          return (
            <g key={key}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={isHighlighted ? CORAL_BRIGHT : CORAL}
                strokeWidth={isPath || isRelaxed ? 2 : isInspecting ? 1.5 : 1}
                strokeOpacity={isPath || isRelaxed ? 0.96 : isInspecting ? 0.85 : 0.48}
                vectorEffect="non-scaling-stroke"
                filter={isHighlighted ? 'url(#dijkstra-glow)' : undefined}
                style={{ transition: 'stroke-opacity 180ms ease, stroke-width 180ms ease' }}
              />

              {/* Edge weight pills (hidden on mobile simplified mode) */}
              {!isMobile && (
                <g transform={`translate(${midX}, ${midY})`}>
                  <rect
                    x={-9}
                    y={-8}
                    width={18}
                    height={16}
                    rx={4}
                    fill="#050816"
                    fillOpacity={0.92}
                    stroke={isHighlighted ? CORAL_BRIGHT : CORAL}
                    strokeOpacity={isHighlighted ? 0.85 : 0.45}
                    strokeWidth={0.8}
                  />
                  <text
                    x={0}
                    y={3.5}
                    textAnchor="middle"
                    fill={isHighlighted ? '#F2F2F2' : '#D4D4D4'}
                    fillOpacity={isHighlighted ? 0.98 : 0.72}
                    fontSize={9.5}
                    fontFamily={MONO_FONT}
                  >
                    {edge.weight}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {/* Nodes + live distance labels */}
        {DIJKSTRA_NODES.map((node) => {
          const isCurrent = step.currentNode === node.id;
          const isUpdated = step.updatedNode === node.id;
          const isOnPath = pathNodeSet.has(node.id);
          const isVisited = visitedSet.has(node.id);
          const isBright = isCurrent || isUpdated || isOnPath;
          const distVal = step.dist[node.id];
          const distStr = Number.isFinite(distVal) ? `d=${distVal}` : 'd=∞';

          return (
            <g key={node.id}>
              {/* Outer pulse halo on active or shortest-path nodes */}
              {isBright && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isCurrent ? 21 : 19}
                  stroke={CORAL_BRIGHT}
                  strokeWidth={1}
                  strokeOpacity={isCurrent ? 0.65 : 0.45}
                  filter="url(#dijkstra-glow)"
                />
              )}

              <circle
                cx={node.x}
                cy={node.y}
                r={isMobile ? 13 : 14.5}
                fill={isCurrent ? '#2A0F12' : isOnPath ? '#200D10' : '#050816'}
                stroke={isBright ? CORAL_BRIGHT : CORAL}
                strokeWidth={isBright ? 1.75 : 1}
                strokeOpacity={isBright ? 1 : isVisited ? 0.72 : 0.52}
                filter={isBright ? 'url(#dijkstra-glow)' : undefined}
                style={{ transition: 'stroke-opacity 180ms ease, fill 180ms ease' }}
              />

              {!isMobile && (
                <>
                  <text
                    x={node.x}
                    y={node.y + 3.5}
                    textAnchor="middle"
                    fill={isBright ? '#FFFFFF' : '#E5E5E5'}
                    fillOpacity={isBright ? 1 : 0.78}
                    fontSize={10.5}
                    fontWeight={isBright ? '600' : '500'}
                    fontFamily={MONO_FONT}
                  >
                    {node.label}
                  </text>

                  {/* Live distance label updating during relaxation */}
                  <g transform={`translate(${node.x + node.dx}, ${node.y + node.dy})`}>
                    <rect
                      x={-18}
                      y={-9}
                      width={36}
                      height={16}
                      rx={4}
                      fill="#050816"
                      fillOpacity={0.88}
                      stroke={isUpdated ? CORAL_BRIGHT : CORAL}
                      strokeOpacity={isUpdated ? 0.95 : isBright ? 0.7 : 0.45}
                      strokeWidth={0.8}
                    />
                    <text
                      x={0}
                      y={2.5}
                      textAnchor="middle"
                      fill={isUpdated ? '#FFB4A2' : isBright ? '#F2F2F2' : '#A3A3A3'}
                      fillOpacity={isUpdated || isBright ? 0.98 : 0.78}
                      fontSize={9}
                      fontFamily={MONO_FONT}
                    >
                      {distStr}
                    </text>
                  </g>
                </>
              )}
            </g>
          );
        })}
      </g>

      {/* RIGHT (cleanly split above & below top-right role text, desktop/tablet only) */}
      {!isMobile && (
        <g>
          {/* TOP-RIGHT (above role text): Priority Queue + O((V + E) log V) */}
          <g transform="translate(868, 66)">
            <text
              x={0}
              y={12}
              fill="#A3A3A3"
              fillOpacity={0.88}
              fontSize={9.5}
              letterSpacing="0.08em"
              fontFamily={MONO_FONT}
            >
              PRIORITY QUEUE
            </text>

            <g transform="translate(212, -2)">
              <rect
                x={0}
                y={0}
                width={114}
                height={19}
                rx={5}
                fill="#050816"
                fillOpacity={0.85}
                stroke={CORAL}
                strokeOpacity={0.55}
                strokeWidth={1}
              />
              <text
                x={57}
                y={13}
                textAnchor="middle"
                fill={CORAL_BRIGHT}
                fillOpacity={0.95}
                fontSize={9.5}
                fontFamily={MONO_FONT}
              >
                O((V + E) log V)
              </text>
            </g>

            {/* Live Priority Queue cells (or traced shortest path when solved) */}
            <g transform="translate(0, 24)">
              {step.shortestPathNodes.length > 0 || step.pq.length === 0 ? (
                <>
                  <rect
                    x={0}
                    y={0}
                    width={326}
                    height={28}
                    rx={5}
                    fill="#1C0B0D"
                    fillOpacity={0.86}
                    stroke={CORAL_BRIGHT}
                    strokeOpacity={0.85}
                    strokeWidth={1.1}
                    filter="url(#dijkstra-glow)"
                  />
                  <text
                    x={163}
                    y={18}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fillOpacity={0.98}
                    fontSize={10}
                    fontFamily={MONO_FONT}
                  >
                    {step.shortestPathNodes.length
                      ? `path: ${step.shortestPathNodes.map((id) => DIJKSTRA_NODES[id].label).join(' → ')} (9)`
                      : 'empty'}
                  </text>
                </>
              ) : (
                step.pq.slice(0, 5).map((item, idx) => {
                  const isFront = idx === 0;
                  const isJustUpdated = step.updatedNode === item.id;
                  const active = isFront || isJustUpdated;
                  return (
                    <g key={`${item.id}-${idx}`} transform={`translate(${idx * 65}, 0)`}>
                      <rect
                        x={0}
                        y={0}
                        width={60}
                        height={28}
                        rx={5}
                        fill={active ? '#230D10' : '#050816'}
                        fillOpacity={0.88}
                        stroke={active ? CORAL_BRIGHT : CORAL}
                        strokeWidth={active ? 1.35 : 1}
                        strokeOpacity={active ? 0.96 : 0.48}
                        filter={active ? 'url(#dijkstra-glow)' : undefined}
                      />
                      <text
                        x={30}
                        y={18}
                        textAnchor="middle"
                        fill={active ? '#FFFFFF' : '#D4D4D4'}
                        fillOpacity={active ? 1 : 0.8}
                        fontSize={10}
                        fontFamily={MONO_FONT}
                      >
                        {`${item.label}:${item.dist}`}
                      </text>
                    </g>
                  );
                })
              )}
            </g>
          </g>

          {/* BOTTOM-RIGHT (below role text): Code Trace Block with active line highlighted */}
          <g data-dijkstra-code="true" transform="translate(868, 330)">
            <rect
              x={0}
              y={0}
              width={326}
              height={140}
              rx={7}
              fill="#050816"
              fillOpacity={0.84}
              stroke={CORAL}
              strokeOpacity={0.48}
              strokeWidth={1}
            />
            {DIJKSTRA_CODE.map((line, lineIdx) => {
              const isLineActive = step.activeLine === lineIdx;
              const y = 14 + lineIdx * 16;
              return (
                <g key={lineIdx}>
                  {isLineActive && (
                    <>
                      <rect
                        x={4}
                        y={y - 9.5}
                        width={318}
                        height={14.5}
                        rx={3}
                        fill={CORAL}
                        fillOpacity={0.18}
                      />
                      <rect
                        x={4}
                        y={y - 9.5}
                        width={2.5}
                        height={14.5}
                        rx={1}
                        fill={CORAL_BRIGHT}
                      />
                    </>
                  )}
                  <text
                    x={14}
                    y={y + 1}
                    fill={isLineActive ? '#FFFFFF' : '#A3A3A3'}
                    fillOpacity={isLineActive ? 1 : 0.68}
                    fontSize={9.2}
                    fontFamily={MONO_FONT}
                  >
                    {line}
                  </text>
                </g>
              );
            })}
          </g>
        </g>
      )}
    </svg>
  );
}

// 2. Full Stack Developer (kept until Role 2 upgrade)
function WireframeSvg() {
  return (
    <svg viewBox="0 0 920 460" className="w-full h-full role-svg-animate" fill="none" aria-hidden="true">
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
        style={{ '--dash-len': '1000', '--wire-opacity': '0.48', '--delay': '0ms' }}
      />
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
        style={{ '--dash-len': '700', '--wire-opacity': '0.48', '--delay': '180ms' }}
      />
      <ellipse
        cx={728}
        cy={262}
        rx={64}
        ry={16}
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '300', '--wire-opacity': '0.5', '--delay': '320ms' }}
      />
      <path
        d="M664 262 V346 C664 355 693 362 728 362 C763 362 792 355 792 346 V262"
        stroke={CORAL}
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        className="role-wire-trace"
        style={{ '--dash-len': '440', '--wire-opacity': '0.48', '--delay': '400ms' }}
      />
    </svg>
  );
}

// 3. AI Enthusiast (kept until Role 3 upgrade)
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
    <svg viewBox="0 0 920 460" className="w-full h-full role-svg-animate" fill="none" aria-hidden="true">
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
            opacity={conn.layerIdx === 1 ? 0.25 : 0.45}
          />
          {(conn.layerIdx !== 1 || conn.pulseIndex === 0) && (
            <line
              x1={conn.x1}
              y1={conn.y1}
              x2={conn.x2}
              y2={conn.y2}
              stroke={CORAL_BRIGHT}
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
              className="role-neural-pulse"
              style={{ '--delay': `${conn.layerIdx * 340 + conn.pulseIndex * 110}ms` }}
            />
          )}
        </g>
      ))}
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
 * Live algorithm/system simulations strictly behind the portrait & role text.
 */
export default function HeroRoleBackdrop({ activeIndex, paused, isStatic, isMobile }) {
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

  return (
    <div
      data-role-backdrop="true"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-0 flex items-center justify-center ${
        paused ? 'role-anim-paused' : ''
      }`}
    >
      <div className="relative w-full max-w-[1220px] aspect-[5/2] min-h-[280px] sm:min-h-[360px] lg:min-h-[450px]">
        {/* Role 1: Competitive Programmer (Dijkstra) */}
        <div
          data-role-layer="cp"
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            effectiveIndex === 0 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <DijkstraSimulationSvg
            isActive={effectiveIndex === 0}
            paused={paused}
            isStatic={isStatic}
            isMobile={isMobile}
          />
        </div>

        {/* Role 2: Full Stack Developer */}
        <div
          key={`fs-${epochs[1]}`}
          data-role-layer="fs"
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            effectiveIndex === 1 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <WireframeSvg />
        </div>

        {/* Role 3: AI Enthusiast */}
        <div
          key={`ai-${epochs[2]}`}
          data-role-layer="ai"
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            effectiveIndex === 2 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <NeuralNetSvg />
        </div>
      </div>
    </div>
  );
}
