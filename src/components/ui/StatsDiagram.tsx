"use client";

import React, { useState, useRef } from "react";

interface StatsDiagramProps {
  totalComplaints: string;
  resolvedComplaints: string;
  averageDays: string;
  resolutionRate: string;
}

export default function StatsDiagram({
  totalComplaints,
  resolvedComplaints,
  averageDays,
  resolutionRate,
}: StatsDiagramProps) {
  // State for node positions
  const [nodes, setNodes] = useState<Record<string, { x: number; y: number }>>({
    n1: { x: 120, y: 180 },
    n2: { x: 340, y: 280 },
    n3: { x: 560, y: 120 },
    n4: { x: 780, y: 280 },
  });

  const svgRef = useRef<SVGSVGElement>(null);
  const [dragInfo, setDragInfo] = useState<{
    id: string;
    startX: number;
    startY: number;
    nodeStartX: number;
    nodeStartY: number;
  } | null>(null);

  const edges = [
    { source: "n1", target: "n3" },
    { source: "n1", target: "n2" },
    { source: "n2", target: "n3" },
    { source: "n3", target: "n4" },
    { source: "n1", target: "n4" },
    { source: "n2", target: "n4" },
  ];

  const nodeData = [
    { id: "n1", value: totalComplaints, label: "Reclamations recues", delay: "0.2s" },
    { id: "n2", value: resolvedComplaints, label: "Reclamations traitees", delay: "0.5s" },
    { id: "n3", value: averageDays, label: "Delai moyen", delay: "0.8s" },
    { id: "n4", value: resolutionRate, label: "Taux de resolution", delay: "1.1s" },
  ];

  // Dynamic orthogonal line drawing
  const drawStepLine = (x1: number, y1: number, x2: number, y2: number) => {
    const midX = (x1 + x2) / 2;
    return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
  };

  // Drag Handlers
  const handlePointerDown = (e: React.PointerEvent<SVGGElement>, id: string) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragInfo({
      id,
      startX: e.clientX,
      startY: e.clientY,
      nodeStartX: nodes[id].x,
      nodeStartY: nodes[id].y,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<SVGGElement>) => {
    if (!dragInfo || !svgRef.current) return;
    const CTM = svgRef.current.getScreenCTM();
    if (!CTM) return;

    const dx = (e.clientX - dragInfo.startX) / CTM.a;
    const dy = (e.clientY - dragInfo.startY) / CTM.d;

    setNodes((prev) => ({
      ...prev,
      [dragInfo.id]: {
        x: dragInfo.nodeStartX + dx,
        y: dragInfo.nodeStartY + dy,
      },
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGGElement>) => {
    if (dragInfo) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragInfo(null);
    }
  };

  return (
    <div className="w-full overflow-x-auto hide-scrollbar select-none">
      <style>
        {`
          @keyframes drawPath {
            to { stroke-dashoffset: 0; }
          }
          @keyframes nodeReveal {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-draw {
            stroke-dasharray: 3000;
            stroke-dashoffset: 3000;
            animation: drawPath 2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .animate-node {
            opacity: 0;
            transform-origin: center;
            animation: nodeReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
        `}
      </style>
      <div className="min-w-[1000px] w-full">
        <svg
          ref={svgRef}
          viewBox="0 0 900 420"
          className="w-full h-auto font-sans overflow-visible"
        >
          {/* Connecting Lines */}
          <g className="stroke-white/20" fill="none" strokeWidth="3" strokeLinejoin="miter">
            {edges.map((edge, i) => {
              const s = nodes[edge.source];
              const t = nodes[edge.target];
              return (
                <path
                  key={i}
                  d={drawStepLine(s.x, s.y, t.x, t.y)}
                  className="animate-draw"
                  style={{ animationDelay: `${i * 0.1}s` }}
                />
              );
            })}
          </g>

          {/* Interactive Nodes */}
          {nodeData.map((data) => {
            const pos = nodes[data.id];
            const isDragging = dragInfo?.id === data.id;
            return (
              <g
                key={data.id}
                style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
              >
                <g
                  className={`cursor-grab active:cursor-grabbing ${!dragInfo ? "animate-node" : ""}`}
                  style={{ animationDelay: data.delay }}
                  onPointerDown={(e) => handlePointerDown(e, data.id)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="60"
                    className={`fill-sovereign stroke-white/40 transition-colors ${isDragging ? "stroke-white/80 fill-sovereign-mid" : ""}`}
                    strokeWidth="3"
                  />
                  <foreignObject x="-60" y="-60" width="120" height="120" className="pointer-events-none">
                    <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent pointer-events-none">
                      <span className="text-3xl font-bold text-white">{data.value}</span>
                      <span className="text-[10px] font-bold text-white/70 uppercase leading-tight mt-1 tracking-wider">
                        {data.label}
                      </span>
                    </div>
                  </foreignObject>
                </g>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
