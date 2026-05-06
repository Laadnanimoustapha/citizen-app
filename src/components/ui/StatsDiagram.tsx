import React from "react";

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
  return (
    <div className="w-full overflow-x-auto py-8 hide-scrollbar">
      <div className="min-w-[900px] max-w-5xl mx-auto flex justify-center">
        <svg
          viewBox="0 0 900 420"
          className="w-full h-auto font-sans"
          style={{ maxHeight: "480px" }}
        >
          {/* Connecting Lines */}
          <g className="stroke-sovereign" fill="none" strokeWidth="4" strokeLinejoin="miter">
            {/* L1: C1 top to C3 top */}
            <path d="M 120 120 L 120 40 L 560 40 L 560 60" />
            
            {/* L2: C1 right to C2 left */}
            <path d="M 180 180 L 240 180 L 240 280 L 280 280" />
            
            {/* L3: C2 top to C3 left-upper */}
            <path d="M 340 220 L 340 90 L 508 90" />
            
            {/* L4: C3 right to C4 top */}
            <path d="M 620 120 L 780 120 L 780 220" />
            
            {/* L5: C3 bottom to C4 left */}
            <path d="M 560 180 L 560 280 L 720 280" />
            
            {/* L6: Bottom trunk (C1 bottom to C4 bottom) */}
            <path d="M 120 240 L 120 380 L 780 380 L 780 340" />
            
            {/* L7: C2 bottom to Bottom trunk */}
            <path d="M 340 340 L 340 380" />
            
            {/* L8: Bottom trunk to C3 left-lower */}
            <path d="M 460 380 L 460 150 L 508 150" />
          </g>

          {/* Tiny red dot from the sketch (top-left of C1) */}
          <circle cx="80" cy="80" r="3" className="fill-sovereign" />

          {/* Node 1: Reclamations recues */}
          <circle cx="120" cy="180" r="60" className="fill-surface stroke-ink" strokeWidth="4" />
          <foreignObject x="60" y="120" width="120" height="120">
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
              <span className="text-3xl font-bold text-ink">{totalComplaints}</span>
              <span className="text-[10px] font-bold text-muted uppercase leading-tight mt-1 tracking-wider">
                Reclamations recues
              </span>
            </div>
          </foreignObject>

          {/* Node 2: Reclamations traitees */}
          <circle cx="340" cy="280" r="60" className="fill-surface stroke-ink" strokeWidth="4" />
          <foreignObject x="280" y="220" width="120" height="120">
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
              <span className="text-3xl font-bold text-ink">{resolvedComplaints}</span>
              <span className="text-[10px] font-bold text-muted uppercase leading-tight mt-1 tracking-wider">
                Reclamations traitees
              </span>
            </div>
          </foreignObject>

          {/* Node 3: Delai moyen */}
          <circle cx="560" cy="120" r="60" className="fill-surface stroke-ink" strokeWidth="4" />
          <foreignObject x="500" y="60" width="120" height="120">
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
              <span className="text-3xl font-bold text-ink">{averageDays}j</span>
              <span className="text-[10px] font-bold text-muted uppercase leading-tight mt-1 tracking-wider">
                Delai moyen
              </span>
            </div>
          </foreignObject>

          {/* Node 4: Taux de resolution */}
          <circle cx="780" cy="280" r="60" className="fill-surface stroke-ink" strokeWidth="4" />
          <foreignObject x="720" y="220" width="120" height="120">
            <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
              <span className="text-3xl font-bold text-ink">{resolutionRate}%</span>
              <span className="text-[10px] font-bold text-muted uppercase leading-tight mt-1 tracking-wider">
                Taux de resolution
              </span>
            </div>
          </foreignObject>
        </svg>
      </div>
    </div>
  );
}
