import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DIJKSTRA_CODE,
  DIJKSTRA_EDGES,
  DIJKSTRA_NODES,
  FULLSTACK_EDGES,
  FULLSTACK_NODES,
  TRANSFORMER_OUTPUT_LABELS,
  TRANSFORMER_TOKENS,
  computeDijkstraSimulation,
  computeFullStackSimulation,
  computeTransformerSimulation,
} from '../utils/roleSimulations';

const CORAL = '#E8423F';
const CORAL_BRIGHT = '#FF7A66';
const UI_FONT = 'var(--font-ui)';
const CODE_FONT = 'var(--font-code)';

function edgeKey(a, b) {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function drawStrokeProps(drawProgress, start = 0, end = 1) {
  if (drawProgress >= 1) {
    return { strokeDasharray: undefined, strokeDashoffset: undefined };
  }
  const t = Math.max(0, Math.min(1, (drawProgress - start) / Math.max(0.01, end - start)));
  return {
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: Number((1 - easeInOutQuad(t)).toFixed(4)),
  };
}

/**
 * Shared 60fps simulation clock synchronized with the 6s role window.
 * Phase 1 (0 -> drawMs): draws edges & outlines progressively via stroke-dashoffset.
 * Phase 2 (drawMs -> drawMs + algoMs): advances the role's real algorithm simulation.
 */
function useSimulationClock({ isActive, paused, isStatic, reenterKey = 0, drawMs = 1000, algoMs = 4200 }) {
  const [clock, setClock] = useState(() =>
    isStatic ? { drawProgress: 1, progress: 1 } : { drawProgress: 0, progress: 0 }
  );
  const elapsedRef = useRef(0);
  const lastFrameRef = useRef(0);

  useEffect(() => {
    if (isStatic) {
      setClock({ drawProgress: 1, progress: 1 });
      return;
    }
    if (isActive) {
      elapsedRef.current = 0;
      lastFrameRef.current = 0;
      setClock({ drawProgress: 0, progress: 0 });
    }
  }, [isActive, isStatic, reenterKey]);

  useEffect(() => {
    if (isStatic || !isActive || paused) {
      lastFrameRef.current = 0;
      return undefined;
    }

    let rafId = 0;
    const totalMs = drawMs + algoMs;

    const tick = (now) => {
      if (!lastFrameRef.current) lastFrameRef.current = now;
      const dt = Math.max(0, Math.min(now - lastFrameRef.current, 500));
      lastFrameRef.current = now;
      elapsedRef.current = Math.min(totalMs, elapsedRef.current + dt);

      const drawProgress = Math.min(1, elapsedRef.current / drawMs);
      const progress =
        elapsedRef.current <= drawMs
          ? 0
          : Math.min(1, (elapsedRef.current - drawMs) / algoMs);

      setClock((prev) =>
        prev.drawProgress === drawProgress && prev.progress === progress
          ? prev
          : { drawProgress, progress }
      );

      if (elapsedRef.current < totalMs) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive, paused, isStatic, drawMs, algoMs, reenterKey]);

  return isStatic ? { drawProgress: 1, progress: 1 } : clock;
}

// 1. Competitive Programmer: Real Dijkstra execution + Priority Queue + Code Trace
function DijkstraSimulationSvg({ isActive, paused, isStatic, isMobile, reenterKey }) {
  const steps = useMemo(() => computeDijkstraSimulation(), []);
  const { drawProgress, progress } = useSimulationClock({
    isActive,
    paused,
    isStatic,
    reenterKey,
    drawMs: 1000,
    algoMs: 4200,
  });
  const stepIndex = isStatic
    ? steps.length - 1
    : Math.min(steps.length - 1, Math.floor(progress * (steps.length - 1)));

  const step = steps[stepIndex] || steps[0];
  const visitedSet = useMemo(() => new Set(step.visited), [step.visited]);
  const pathNodeSet = useMemo(() => new Set(step.shortestPathNodes), [step.shortestPathNodes]);
  const pathEdgeSet = useMemo(() => new Set(step.shortestPathEdges), [step.shortestPathEdges]);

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
        {DIJKSTRA_EDGES.map((edge, eIdx) => {
          const a = DIJKSTRA_NODES[edge.from];
          const b = DIJKSTRA_NODES[edge.to];
          const key = edgeKey(edge.from, edge.to);
          const isPath = pathEdgeSet.has(key);
          const isRelaxed = step.relaxedEdge === key;
          const isInspecting = step.inspectEdge === key;
          const isHighlighted = isPath || isRelaxed || isInspecting;
          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          const edgeStart = (eIdx / DIJKSTRA_EDGES.length) * 0.45;
          const edgeEnd = Math.min(1, edgeStart + 0.55);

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
                {...drawStrokeProps(drawProgress, edgeStart, edgeEnd)}
              />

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
                    fontFamily={UI_FONT}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {edge.weight}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {DIJKSTRA_NODES.map((node, nIdx) => {
          const isCurrent = step.currentNode === node.id;
          const isUpdated = step.updatedNode === node.id;
          const isOnPath = pathNodeSet.has(node.id);
          const isVisited = visitedSet.has(node.id);
          const isBright = isCurrent || isUpdated || isOnPath;
          const distVal = step.dist[node.id];
          const distStr = Number.isFinite(distVal) ? `d=${distVal}` : 'd=∞';
          const nodeStart = (nIdx / DIJKSTRA_NODES.length) * 0.35;
          const nodeEnd = Math.min(1, nodeStart + 0.55);

          return (
            <g key={node.id}>
              {isBright && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={isCurrent ? 21 : 19}
                  stroke={CORAL_BRIGHT}
                  strokeWidth={1}
                  strokeOpacity={isCurrent ? 0.65 : 0.45}
                  filter="url(#dijkstra-glow)"
                  {...drawStrokeProps(drawProgress, nodeStart, nodeEnd)}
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
                {...drawStrokeProps(drawProgress, nodeStart, nodeEnd)}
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
                    fontFamily={UI_FONT}
                  >
                    {node.label}
                  </text>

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
                      fontFamily={UI_FONT}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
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

      {/* RIGHT (desktop/tablet only): Priority Queue + O((V + E) log V) + Code Trace */}
      {!isMobile && (
        <g>
          <g transform="translate(868, 66)">
            <text
              x={0}
              y={12}
              fill="#A3A3A3"
              fillOpacity={0.88}
              fontSize={9.5}
              fontWeight="600"
              letterSpacing="0.06em"
              fontFamily={UI_FONT}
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
                fontWeight="600"
                fontFamily={UI_FONT}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                O((V + E) log V)
              </text>
            </g>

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
                    fontFamily={UI_FONT}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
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
                        fontFamily={UI_FONT}
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {`${item.label}:${item.dist}`}
                      </text>
                    </g>
                  );
                })
              )}
            </g>
          </g>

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
              {...drawStrokeProps(drawProgress, 0.2, 1)}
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
                    fontFamily={CODE_FONT}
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

// 2. Full Stack Developer: Browser -> API -> Cache Miss -> DB Query -> Cache Write -> 200 Response
function FullStackSimulationSvg({ isActive, paused, isStatic, isMobile, reenterKey }) {
  const phases = useMemo(() => computeFullStackSimulation(), []);
  const { drawProgress, progress } = useSimulationClock({
    isActive,
    paused,
    isStatic,
    reenterKey,
    drawMs: 1000,
    algoMs: 4200,
  });

  const travelCount = phases.length - 1;
  const scaled = isStatic ? travelCount : progress * travelCount;
  const phaseIdx = Math.min(phases.length - 1, Math.floor(scaled));
  const localT = isStatic ? 1 : easeInOutQuad(Math.min(1, scaled - phaseIdx));
  const phase = phases[phaseIdx] || phases[0];

  const packetX = phase.fromPos.x + (phase.toPos.x - phase.fromPos.x) * localT;
  const packetY = phase.fromPos.y + (phase.toPos.y - phase.fromPos.y) * localT;

  const nodeMap = useMemo(() => {
    const m = new Map();
    FULLSTACK_NODES.forEach((n) => m.set(n.id, n));
    return m;
  }, []);

  const stages = ['MISS', 'DB QUERY', 'CACHE WRITE', '200 OK'];
  const archTranslateX = isMobile ? 255 : 0;

  return (
    <svg
      viewBox={isMobile ? '195 100 410 340' : '0 0 1200 480'}
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="fs-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* LEFT: Architecture Diagram + Traveling Request Packet */}
      <g transform={`translate(${archTranslateX}, 0)`}>
        {FULLSTACK_EDGES.map((edge, eIdx) => {
          const a = nodeMap.get(edge.from);
          const b = nodeMap.get(edge.to);
          const active = phase.activeEdge === edge.id;
          const edgeStart = 0.2 + eIdx * 0.15;
          const edgeEnd = Math.min(1, edgeStart + 0.5);
          return (
            <line
              key={edge.id}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={active ? CORAL_BRIGHT : CORAL}
              strokeWidth={active ? 1.8 : 1}
              strokeOpacity={active ? 0.92 : 0.48}
              vectorEffect="non-scaling-stroke"
              filter={active ? 'url(#fs-glow)' : undefined}
              {...drawStrokeProps(drawProgress, edgeStart, edgeEnd)}
            />
          );
        })}

        {FULLSTACK_NODES.map((node, nIdx) => {
          const isNodeActive = phase.activeNode === node.id || phase.targetNode === node.id;
          const isCacheWarm = node.id === 'cache' && phase.cacheSize > 0;
          const x = node.x - node.w / 2;
          const y = node.y - node.h / 2;
          const nodeStart = nIdx * 0.12;
          const nodeEnd = Math.min(1, nodeStart + 0.55);

          return (
            <g key={node.id}>
              <rect
                x={x}
                y={y}
                width={node.w}
                height={node.h}
                rx={7}
                fill={isNodeActive ? '#230D10' : '#050816'}
                fillOpacity={0.92}
                stroke={isNodeActive ? CORAL_BRIGHT : CORAL}
                strokeWidth={isNodeActive ? 1.65 : 1}
                strokeOpacity={isNodeActive ? 0.98 : 0.52}
                filter={isNodeActive ? 'url(#fs-glow)' : undefined}
                {...drawStrokeProps(drawProgress, nodeStart, nodeEnd)}
              />

              {/* Subtle database disc accent or browser window chrome */}
              {node.id === 'browser' && (
                <g opacity={0.55}>
                  <circle cx={x + 12} cy={y + 10} r={1.8} fill={CORAL} />
                  <circle cx={x + 19} cy={y + 10} r={1.8} fill={CORAL} />
                  <circle cx={x + 26} cy={y + 10} r={1.8} fill={CORAL} />
                </g>
              )}
              {node.id === 'db' && (
                <ellipse
                  cx={node.x}
                  cy={y + 10}
                  rx={18}
                  ry={4}
                  stroke={isNodeActive ? CORAL_BRIGHT : CORAL}
                  strokeOpacity={0.55}
                  strokeWidth={0.9}
                  {...drawStrokeProps(drawProgress, nodeStart + 0.1, 1)}
                />
              )}

              {!isMobile && (
                <>
                  <text
                    x={node.x}
                    y={node.y + (node.id === 'cache' ? -1 : 4)}
                    textAnchor="middle"
                    fill={isNodeActive ? '#FFFFFF' : '#E5E5E5'}
                    fillOpacity={isNodeActive ? 1 : 0.82}
                    fontSize={10}
                    fontWeight={isNodeActive ? '600' : '500'}
                    fontFamily={UI_FONT}
                  >
                    {node.label}
                  </text>
                  {node.id === 'cache' && (
                    <text
                      x={node.x}
                      y={node.y + 13}
                      textAnchor="middle"
                      fill={isCacheWarm ? '#86EFAC' : '#A3A3A3'}
                      fillOpacity={0.85}
                      fontSize={8.2}
                      fontFamily={UI_FONT}
                    >
                      {isCacheWarm ? 'warm (ttl 60s)' : 'cold (0 keys)'}
                    </text>
                  )}
                </>
              )}
            </g>
          );
        })}

        {/* Animated Request Packet */}
        <g transform={`translate(${packetX}, ${packetY})`} filter="url(#fs-glow)">
          <circle cx={0} cy={0} r={9} fill={CORAL_BRIGHT} fillOpacity={0.22} />
          <circle cx={0} cy={0} r={4.5} fill={CORAL_BRIGHT} stroke="#FFFFFF" strokeWidth={0.9} />
          {!isMobile && (
            <g transform="translate(0, -18)">
              <rect
                x={-20}
                y={-8}
                width={40}
                height={15}
                rx={4}
                fill="#1E0B0E"
                stroke={CORAL_BRIGHT}
                strokeWidth={0.9}
              />
              <text
                x={0}
                y={2.5}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={8.5}
                fontWeight="600"
                letterSpacing="0.06em"
                fontFamily={UI_FONT}
              >
                {phase.packetLabel}
              </text>
            </g>
          )}
        </g>
      </g>

      {/* RIGHT (desktop/tablet only): Simulation badge + Stages + Server Log Lines */}
      {!isMobile && (
        <g>
          <g transform="translate(868, 66)">
            <text
              x={0}
              y={12}
              fill="#A3A3A3"
              fillOpacity={0.88}
              fontSize={9.5}
              fontWeight="600"
              letterSpacing="0.06em"
              fontFamily={UI_FONT}
            >
              REQUEST TRACE
            </text>

            <g transform="translate(232, -2)">
              <rect
                x={0}
                y={0}
                width={94}
                height={19}
                rx={5}
                fill="#050816"
                fillOpacity={0.88}
                stroke={CORAL}
                strokeOpacity={0.58}
                strokeWidth={1}
              />
              <text
                x={47}
                y={13}
                textAnchor="middle"
                fill={CORAL_BRIGHT}
                fillOpacity={0.96}
                fontSize={9.2}
                fontWeight="600"
                letterSpacing="0.06em"
                fontFamily={UI_FONT}
              >
                SIMULATION
              </text>
            </g>

            {/* 4 Request Stage Pills */}
            <g transform="translate(0, 24)">
              {stages.map((label, idx) => {
                const isStageActive = phase.activeStageIdx === idx;
                const isStageDone = phase.activeStageIdx > idx || phase.completed;
                const cellW = 78;
                return (
                  <g key={label} transform={`translate(${idx * 82}, 0)`}>
                    <rect
                      x={0}
                      y={0}
                      width={cellW}
                      height={26}
                      rx={5}
                      fill={isStageActive ? '#230D10' : '#050816'}
                      fillOpacity={0.88}
                      stroke={isStageActive ? CORAL_BRIGHT : CORAL}
                      strokeWidth={isStageActive ? 1.3 : 1}
                      strokeOpacity={isStageActive ? 0.98 : isStageDone ? 0.65 : 0.45}
                      filter={isStageActive ? 'url(#fs-glow)' : undefined}
                    />
                    <text
                      x={cellW / 2}
                      y={16.5}
                      textAnchor="middle"
                      fill={isStageActive ? '#FFFFFF' : isStageDone ? '#E5E5E5' : '#8A8A8A'}
                      fillOpacity={isStageActive ? 1 : isStageDone ? 0.85 : 0.65}
                      fontSize={8.5}
                      fontFamily={UI_FONT}
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>

          {/* Bottom-Right: Live Server Logs */}
          <g data-fullstack-logs="true" transform="translate(868, 330)">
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
              {...drawStrokeProps(drawProgress, 0.2, 1)}
            />
            <text
              x={14}
              y={19}
              fill="#8A8A8A"
              fontSize={8.5}
              fontWeight="600"
              letterSpacing="0.06em"
              fontFamily={UI_FONT}
            >
              SERVER LOG (SIMULATION)
            </text>
            <line
              x1={12}
              y1={27}
              x2={314}
              y2={27}
              stroke={CORAL}
              strokeOpacity={0.35}
              strokeWidth={0.8}
              {...drawStrokeProps(drawProgress, 0.25, 0.9)}
            />
            {phase.logs.map((line, lineIdx) => {
              const isLineActive = phase.activeLogIdx === lineIdx;
              const y = 46 + lineIdx * 20;
              return (
                <g key={line}>
                  {isLineActive && (
                    <>
                      <rect
                        x={6}
                        y={y - 12}
                        width={314}
                        height={17}
                        rx={3}
                        fill={CORAL}
                        fillOpacity={0.16}
                      />
                      <rect
                        x={6}
                        y={y - 12}
                        width={2.5}
                        height={17}
                        rx={1}
                        fill={CORAL_BRIGHT}
                      />
                    </>
                  )}
                  <text
                    x={14}
                    y={y}
                    fill={isLineActive ? '#FFFFFF' : '#B5B5B5'}
                    fillOpacity={isLineActive ? 1 : 0.72}
                    fontSize={9.4}
                    fontFamily={CODE_FONT}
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

// 3. AI Enthusiast: Transformer Input Tokens -> Attention Weights -> Token-by-Token Probabilities
function TransformerSimulationSvg({ isActive, paused, isStatic, isMobile, reenterKey }) {
  const steps = useMemo(() => computeTransformerSimulation(), []);
  const { drawProgress, progress } = useSimulationClock({
    isActive,
    paused,
    isStatic,
    reenterKey,
    drawMs: 1000,
    algoMs: 4200,
  });

  const totalTokens = steps.length;
  const scaled = isStatic ? totalTokens - 0.001 : progress * totalTokens;
  const stepIdx = Math.min(totalTokens - 1, Math.floor(scaled));
  const localT = isStatic ? 1 : Math.min(1, scaled - stepIdx);
  const step = steps[stepIdx] || steps[0];
  const prevStep = stepIdx > 0 ? steps[stepIdx - 1] : null;

  const rowYs = [152, 228, 304, 380];
  const leftX = 96;
  const rightX = 304;
  const archTranslateX = isMobile ? 255 : 0;

  // Interpolate softmax probabilities smoothly from previous token step to current step
  const displayProbs = step.probs.map((p, idx) => {
    const startP = prevStep ? prevStep.probs[idx] : 0.25;
    return startP + (p - startP) * easeInOutQuad(Math.min(1, localT * 1.4));
  });

  // Strongest attended key token for the active query token (for pulse dot)
  const maxWeightIdx = step.weights.reduce(
    (best, w, i, arr) => (w > arr[best] ? i : best),
    0
  );
  const pulseT = easeInOutQuad(Math.min(1, localT * 1.35));
  const pulseX = leftX + 38 + (rightX - 38 - (leftX + 38)) * pulseT;
  const pulseY =
    rowYs[step.activeToken] + (rowYs[maxWeightIdx] - rowYs[step.activeToken]) * pulseT;

  return (
    <svg
      viewBox={isMobile ? '195 100 410 340' : '0 0 1200 480'}
      className="w-full h-full"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <filter id="ai-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* LEFT: Input Tokens -> Weighted Self-Attention Lines -> Attended Context */}
      <g transform={`translate(${archTranslateX}, 0)`}>
        {/* Attention Lines (thickness = real softmax weight) */}
        {TRANSFORMER_TOKENS.map((qTok, i) =>
          TRANSFORMER_TOKENS.map((kTok, j) => {
            const weight = step.attentionMatrix[i][j];
            const isFromActive = i === step.activeToken;
            const isAlreadyProcessed = i < step.activeToken;
            const strokeW = isFromActive
              ? 0.9 + weight * 4.8
              : 0.7 + weight * 2.4;
            const strokeOp = isFromActive
              ? Math.min(0.98, 0.35 + weight * 1.45)
              : isAlreadyProcessed
                ? 0.25 + weight * 0.55
                : 0.18 + weight * 0.35;

            const edgeStart = 0.15 + ((i * 4 + j) / 16) * 0.35;
            const edgeEnd = Math.min(1, edgeStart + 0.5);

            return (
              <line
                key={`${i}-${j}`}
                x1={leftX + 38}
                y1={rowYs[i]}
                x2={rightX - 38}
                y2={rowYs[j]}
                stroke={isFromActive ? CORAL_BRIGHT : CORAL}
                strokeWidth={strokeW}
                strokeOpacity={strokeOp}
                vectorEffect="non-scaling-stroke"
                filter={isFromActive && weight > 0.26 ? 'url(#ai-glow)' : undefined}
                {...drawStrokeProps(drawProgress, edgeStart, edgeEnd)}
              />
            );
          })
        )}

        {/* Active forward-pass token pulse */}
        {!isStatic && localT < 0.88 && (
          <circle
            cx={pulseX}
            cy={pulseY}
            r={4.2}
            fill={CORAL_BRIGHT}
            stroke="#FFFFFF"
            strokeWidth={0.8}
            filter="url(#ai-glow)"
          />
        )}

        {/* Input Tokens (left column) & Attended Context Vectors (right column) */}
        {TRANSFORMER_TOKENS.map((tok, idx) => {
          const isTokActive = idx === step.activeToken;
          const isTokDone = idx < step.activeToken || step.completed;
          const incomingWeight = step.weights[idx] || 0;
          const isStrongTarget = incomingWeight >= 0.28;

          return (
            <g key={tok.id}>
              {/* Input Token Pill */}
              <rect
                x={leftX - 38}
                y={rowYs[idx] - 16}
                width={76}
                height={32}
                rx={6}
                fill={isTokActive ? '#230D10' : '#050816'}
                fillOpacity={0.92}
                stroke={isTokActive ? CORAL_BRIGHT : CORAL}
                strokeWidth={isTokActive ? 1.6 : 1}
                strokeOpacity={isTokActive ? 0.98 : isTokDone ? 0.65 : 0.48}
                filter={isTokActive ? 'url(#ai-glow)' : undefined}
                {...drawStrokeProps(drawProgress, idx * 0.1, 0.55 + idx * 0.1)}
              />
              {!isMobile && (
                <text
                  x={leftX}
                  y={rowYs[idx] + 3.5}
                  textAnchor="middle"
                  fill={isTokActive ? '#FFFFFF' : '#E5E5E5'}
                  fillOpacity={isTokActive ? 1 : 0.8}
                  fontSize={10}
                  fontWeight={isTokActive ? '600' : '500'}
                  fontFamily={UI_FONT}
                >
                  {tok.text}
                </text>
              )}

              {/* Context Vector Node (receives weighted attention) */}
              <rect
                x={rightX - 38}
                y={rowYs[idx] - 16}
                width={76}
                height={32}
                rx={6}
                fill={isStrongTarget ? '#1C0B0D' : '#050816'}
                fillOpacity={0.92}
                stroke={isStrongTarget ? CORAL_BRIGHT : CORAL}
                strokeWidth={isStrongTarget ? 1.4 : 1}
                strokeOpacity={Math.min(0.96, 0.45 + incomingWeight * 1.1)}
                filter={isStrongTarget ? 'url(#ai-glow)' : undefined}
                {...drawStrokeProps(drawProgress, 0.25 + idx * 0.1, 0.7 + idx * 0.08)}
              />
              {!isMobile && (
                <text
                  x={rightX}
                  y={rowYs[idx] + 3.5}
                  textAnchor="middle"
                  fill={isStrongTarget ? '#FFFFFF' : '#C4C4C4'}
                  fillOpacity={isStrongTarget ? 0.98 : 0.78}
                  fontSize={9.5}
                  fontFamily={UI_FONT}
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {`α=${incomingWeight.toFixed(2)}`}
                </text>
              )}
            </g>
          );
        })}
      </g>

      {/* RIGHT (desktop/tablet only): Token Forward Pass + Output Probability Bars */}
      {!isMobile && (
        <g>
          {/* TOP-RIGHT (above role text): Forward Pass Token Steps */}
          <g transform="translate(868, 66)">
            <text
              x={0}
              y={12}
              fill="#A3A3A3"
              fillOpacity={0.88}
              fontSize={9.5}
              fontWeight="600"
              letterSpacing="0.06em"
              fontFamily={UI_FONT}
            >
              FORWARD PASS
            </text>

            <g transform="translate(200, -2)">
              <rect
                x={0}
                y={0}
                width={126}
                height={19}
                rx={5}
                fill="#050816"
                fillOpacity={0.85}
                stroke={CORAL}
                strokeOpacity={0.55}
                strokeWidth={1}
              />
              <text
                x={63}
                y={13}
                textAnchor="middle"
                fill={CORAL_BRIGHT}
                fillOpacity={0.95}
                fontSize={8.6}
                fontWeight="600"
                letterSpacing="0.06em"
                fontFamily={UI_FONT}
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {`TOKEN ${step.processedTokens}/${totalTokens} · SOFTMAX`}
              </text>
            </g>

            <g transform="translate(0, 24)">
              {TRANSFORMER_TOKENS.map((tok, idx) => {
                const active = idx === step.activeToken;
                const done = idx < step.activeToken;
                return (
                  <g key={tok.id} transform={`translate(${idx * 82}, 0)`}>
                    <rect
                      x={0}
                      y={0}
                      width={78}
                      height={26}
                      rx={5}
                      fill={active ? '#230D10' : '#050816'}
                      fillOpacity={0.88}
                      stroke={active ? CORAL_BRIGHT : CORAL}
                      strokeWidth={active ? 1.35 : 1}
                      strokeOpacity={active ? 0.98 : done ? 0.65 : 0.45}
                      filter={active ? 'url(#ai-glow)' : undefined}
                    />
                    <text
                      x={39}
                      y={16.5}
                      textAnchor="middle"
                      fill={active ? '#FFFFFF' : done ? '#E5E5E5' : '#8A8A8A'}
                      fillOpacity={active ? 1 : done ? 0.85 : 0.65}
                      fontSize={9}
                      fontFamily={UI_FONT}
                    >
                      {`t${idx}:${tok.text}`}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>

          {/* BOTTOM-RIGHT (below role text): Output Probability Bars */}
          <g data-transformer-probs="true" transform="translate(868, 330)">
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
              {...drawStrokeProps(drawProgress, 0.2, 1)}
            />
            <text
              x={14}
              y={20}
              fill="#8A8A8A"
              fontSize={8.5}
              fontWeight="600"
              letterSpacing="0.06em"
              fontFamily={UI_FONT}
            >
              OUTPUT PROBABILITIES (SOFTMAX)
            </text>

            {TRANSFORMER_OUTPUT_LABELS.map((label, idx) => {
              const prob = displayProbs[idx] || 0;
              const isTop = idx === step.topOutputIdx;
              const y = 42 + idx * 24;
              const maxBarW = 178;
              const barW = Math.max(6, prob * maxBarW);

              return (
                <g key={label}>
                  <text
                    x={14}
                    y={y + 8}
                    fill={isTop ? '#FFFFFF' : '#B5B5B5'}
                    fillOpacity={isTop ? 1 : 0.78}
                    fontSize={9.5}
                    fontFamily={UI_FONT}
                  >
                    {label}
                  </text>

                  {/* Track */}
                  <rect
                    x={76}
                    y={y - 1}
                    width={maxBarW}
                    height={11}
                    rx={3}
                    fill="#111629"
                    stroke={CORAL}
                    strokeOpacity={0.3}
                    strokeWidth={0.7}
                  />

                  {/* Animated Probability Fill */}
                  <rect
                    x={76}
                    y={y - 1}
                    width={barW}
                    height={11}
                    rx={3}
                    fill={isTop ? CORAL_BRIGHT : CORAL}
                    fillOpacity={isTop ? 0.92 : 0.55}
                    filter={isTop ? 'url(#ai-glow)' : undefined}
                  />

                  <text
                    x={312}
                    y={y + 8}
                    textAnchor="end"
                    fill={isTop ? CORAL_BRIGHT : '#A3A3A3'}
                    fillOpacity={isTop ? 1 : 0.8}
                    fontSize={9.5}
                    fontWeight="600"
                    fontFamily={UI_FONT}
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {`${(prob * 100).toFixed(0)}%`}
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

/**
 * Live algorithm/system simulations strictly behind the portrait & role text.
 */
export default function HeroRoleBackdrop({ activeIndex, paused, isStatic, isMobile, reenterKey = 0 }) {
  const effectiveIndex = isStatic ? 0 : activeIndex;

  return (
    <div
      data-role-backdrop="true"
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-0 flex items-center justify-center max-h-full lg:max-h-none"
    >
      <div className="relative w-full max-w-[1220px] aspect-[5/2] min-h-[200px] sm:min-h-[280px] lg:min-h-[450px]">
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
            reenterKey={reenterKey}
          />
        </div>

        {/* Role 2: Full Stack Developer (Request Architecture Simulation) */}
        <div
          data-role-layer="fs"
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            effectiveIndex === 1 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <FullStackSimulationSvg
            isActive={effectiveIndex === 1}
            paused={paused}
            isStatic={isStatic}
            isMobile={isMobile}
            reenterKey={reenterKey}
          />
        </div>

        {/* Role 3: AI Enthusiast (Transformer Attention & Forward Pass) */}
        <div
          data-role-layer="ai"
          className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
            effectiveIndex === 2 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <TransformerSimulationSvg
            isActive={effectiveIndex === 2}
            paused={paused}
            isStatic={isStatic}
            isMobile={isMobile}
            reenterKey={reenterKey}
          />
        </div>
      </div>
    </div>
  );
}
