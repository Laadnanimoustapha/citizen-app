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
      <div className="min-w-[1000px] w-full flex justify-center">
        <svg
          viewBox="0 0 900 420"
          className="w-full h-auto font-sans"
          style={{ maxHeight: "500px" }}
        >
          {/* Connecting Lines */}
          <g className="stroke-white/20" fill="none" strokeWidth="3" strokeLinejoin="miter">
            {/* L1: C1 top to C3 top */}
            <path className="animate-draw" style={{ animationDelay: "0s" }} d="M 120 120 L 120 40 L 560 40 L 560 60" />
            
            {/* L2: C1 right to C2 left */}
            <path className="animate-draw" style={{ animationDelay: "0.2s" }} d="M 180 180 L 240 180 L 240 280 L 280 280" />
            
            {/* L3: C2 top to C3 left-upper */}
            <path className="animate-draw" style={{ animationDelay: "0.4s" }} d="M 340 220 L 340 90 L 508 90" />
            
            {/* L4: C3 right to C4 top */}
            <path className="animate-draw" style={{ animationDelay: "0.6s" }} d="M 620 120 L 780 120 L 780 220" />
            
            {/* L5: C3 bottom to C4 left */}
            <path className="animate-draw" style={{ animationDelay: "0.7s" }} d="M 560 180 L 560 280 L 720 280" />
            
            {/* L6: Bottom trunk (C1 bottom to C4 bottom) */}
            <path className="animate-draw" style={{ animationDelay: "0.3s" }} d="M 120 240 L 120 380 L 780 380 L 780 340" />
            
            {/* L7: C2 bottom to Bottom trunk */}
            <path className="animate-draw" style={{ animationDelay: "0.5s" }} d="M 340 340 L 340 380" />
            
            {/* L8: Bottom trunk to C3 left-lower */}
            <path className="animate-draw" style={{ animationDelay: "0.5s" }} d="M 460 380 L 460 150 L 508 150" />
          </g>

          {/* Node 1: Reclamations recues */}
          <g className="animate-node" style={{ animationDelay: "0.2s" }}>
            <circle cx="120" cy="180" r="60" className="fill-sovereign stroke-white/40" strokeWidth="3" />
            <foreignObject x="60" y="120" width="120" height="120">
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
                <span className="text-3xl font-bold text-white">{totalComplaints}</span>
                <span className="text-[10px] font-bold text-white/70 uppercase leading-tight mt-1 tracking-wider">
                  Reclamations recues
                </span>
              </div>
            </foreignObject>
          </g>

          {/* Node 2: Reclamations traitees */}
          <g className="animate-node" style={{ animationDelay: "0.5s" }}>
            <circle cx="340" cy="280" r="60" className="fill-sovereign stroke-white/40" strokeWidth="3" />
            <foreignObject x="280" y="220" width="120" height="120">
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
                <span className="text-3xl font-bold text-white">{resolvedComplaints}</span>
                <span className="text-[10px] font-bold text-white/70 uppercase leading-tight mt-1 tracking-wider">
                  Reclamations traitees
                </span>
              </div>
            </foreignObject>
          </g>

          {/* Node 3: Delai moyen */}
          <g className="animate-node" style={{ animationDelay: "0.8s" }}>
            <circle cx="560" cy="120" r="60" className="fill-sovereign stroke-white/40" strokeWidth="3" />
            <foreignObject x="500" y="60" width="120" height="120">
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
                <span className="text-3xl font-bold text-white">{averageDays}</span>
                <span className="text-[10px] font-bold text-white/70 uppercase leading-tight mt-1 tracking-wider">
                  Delai moyen
                </span>
              </div>
            </foreignObject>
          </g>

          {/* Node 4: Taux de resolution */}
          <g className="animate-node" style={{ animationDelay: "1.1s" }}>
            <circle cx="780" cy="280" r="60" className="fill-sovereign stroke-white/40" strokeWidth="3" />
            <foreignObject x="720" y="220" width="120" height="120">
              <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-transparent">
                <span className="text-3xl font-bold text-white">{resolutionRate}</span>
                <span className="text-[10px] font-bold text-white/70 uppercase leading-tight mt-1 tracking-wider">
                  Taux de resolution
                </span>
              </div>
            </foreignObject>
          </g>
        </svg>
      </div>
    </div>
  );
}
