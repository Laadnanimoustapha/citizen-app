import React from "react";
import {
  FileText,
  Cpu,
  Split,
  CheckCircle,
  XCircle,
  Database,
  Scale,
  Zap
} from "lucide-react";

export default function WorkflowDiagram() {
  return (
    <div className="w-full overflow-x-auto py-12 hide-scrollbar">
      <div className="min-w-[980px] max-w-5xl mx-auto flex justify-center">
        {/* We use a fixed aspect ratio SVG container */}
        <svg
          viewBox="0 0 980 440"
          className="w-full h-auto text-ink font-sans drop-shadow-sm"
          style={{ maxHeight: "500px" }}
        >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="6"
              markerHeight="6"
              refX="6"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 6 3, 0 6" className="fill-border" />
            </marker>
          </defs>

          {/* Lines */}
          <g className="stroke-border" fill="none" strokeWidth="2">
            {/* 1 to 2 */}
            <path d="M 212 225 C 246 225, 246 225, 280 225" />
            {/* 2 to 3 */}
            <path d="M 472 225 C 506 225, 506 225, 540 225" />
            {/* 3 to 4 (Valide) */}
            <path d="M 680 205 C 720 205, 720 132, 760 132" />
            {/* 3 to 5 (Invalide) */}
            <path d="M 680 245 C 720 245, 720 318, 760 318" />

            {/* Sub-node lines (dashed) */}
            <path
              d="M 330 257 C 330 288, 330 288, 330 320"
              strokeDasharray="4 4"
            />
            <path
              d="M 420 257 C 420 288, 420 288, 420 320"
              strokeDasharray="4 4"
            />
          </g>

          {/* Line Labels */}
          <text x="695" y="195" className="text-[10px] font-mono fill-muted uppercase tracking-wider">
            Valide
          </text>
          <text x="695" y="255" className="text-[10px] font-mono fill-muted uppercase tracking-wider">
            Invalide
          </text>

          {/* Lightning Bolt Start */}
          <foreignObject x="0" y="217" width="16" height="16">
            <Zap className="w-4 h-4 text-sovereign/70 fill-sovereign/20" strokeWidth={1.5} />
          </foreignObject>

          {/* Node 1: Depot Citoyen */}
          <foreignObject x="20" y="193" width="192" height="64">
            <div className="h-full w-full bg-surface-raised border border-border rounded-md shadow-sm flex items-center p-2 gap-3 relative">
              <div className="w-10 h-10 rounded bg-sovereign/10 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-sovereign" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">Depot Citoyen</p>
                <p className="text-[10px] text-muted truncate">Soumission formulaire</p>
              </div>
            </div>
          </foreignObject>
          <circle cx="212" cy="225" r="4" className="fill-surface-raised stroke-border stroke-[2]" />

          {/* Node 2: Agent de Tri */}
          <foreignObject x="280" y="193" width="192" height="64">
            <div className="h-full w-full bg-surface-raised border border-sovereign/30 rounded-md shadow-[0_0_15px_rgba(139,26,26,0.1)] flex items-center p-2 gap-3 relative">
              <div className="w-10 h-10 rounded bg-ink flex items-center justify-center shrink-0">
                <Cpu className="w-5 h-5 text-surface-raised" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">Agent de Tri IA</p>
                <p className="text-[10px] text-muted truncate">Analyse semantique</p>
              </div>
            </div>
          </foreignObject>
          <circle cx="280" cy="225" r="4" className="fill-surface-raised stroke-border stroke-[2]" />
          <circle cx="472" cy="225" r="4" className="fill-surface-raised stroke-border stroke-[2]" />
          <circle cx="330" cy="257" r="4" className="fill-surface-raised stroke-border stroke-[2]" />
          <circle cx="420" cy="257" r="4" className="fill-surface-raised stroke-border stroke-[2]" />

          {/* Sub Node 1: Memoire */}
          <foreignObject x="290" y="320" width="80" height="80">
            <div className="h-full w-full flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 rounded-full border border-border bg-surface-raised shadow-sm flex items-center justify-center relative">
                <Database className="w-5 h-5 text-civic" strokeWidth={1.5} />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-civic rounded-full border-2 border-surface-raised" />
              </div>
              <p className="text-[10px] font-mono text-muted text-center leading-tight">Historique</p>
            </div>
          </foreignObject>
          <circle cx="330" cy="320" r="3" className="fill-surface-raised stroke-border stroke-[2]" />

          {/* Sub Node 2: Articles de Loi */}
          <foreignObject x="380" y="320" width="80" height="80">
            <div className="h-full w-full flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 rounded-full border border-border bg-surface-raised shadow-sm flex items-center justify-center relative">
                <Scale className="w-5 h-5 text-ink" strokeWidth={1.5} />
              </div>
              <p className="text-[10px] font-mono text-muted text-center leading-tight">Base Legale</p>
            </div>
          </foreignObject>
          <circle cx="420" cy="320" r="3" className="fill-surface-raised stroke-border stroke-[2]" />

          {/* Node 3: Validation (Router) */}
          <foreignObject x="540" y="193" width="140" height="64">
            <div className="h-full w-full bg-surface-raised border border-border rounded-md shadow-sm flex items-center p-2 gap-3 relative">
              <div className="w-10 h-10 rounded bg-border/50 flex items-center justify-center shrink-0">
                <Split className="w-5 h-5 text-ink" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">Validation</p>
              </div>
            </div>
          </foreignObject>
          <circle cx="540" cy="225" r="4" className="fill-surface-raised stroke-border stroke-[2]" />
          <circle cx="680" cy="205" r="4" className="fill-surface-raised stroke-border stroke-[2]" />
          <circle cx="680" cy="245" r="4" className="fill-surface-raised stroke-border stroke-[2]" />

          {/* Node 4: Traitement */}
          <foreignObject x="760" y="100" width="192" height="64">
            <div className="h-full w-full bg-surface-raised border border-border rounded-md shadow-sm flex items-center p-2 gap-3 relative">
              <div className="w-10 h-10 rounded bg-civic/10 flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5 text-civic" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">Traitement</p>
                <p className="text-[10px] text-muted truncate">Assignation au service</p>
              </div>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 border border-border rounded flex items-center justify-center bg-surface-sunken">
                <span className="text-[10px] text-muted font-mono">+</span>
              </div>
            </div>
          </foreignObject>
          <circle cx="760" cy="132" r="4" className="fill-surface-raised stroke-border stroke-[2]" />

          {/* Node 5: Rejet */}
          <foreignObject x="760" y="286" width="192" height="64">
            <div className="h-full w-full bg-surface-raised border border-border rounded-md shadow-sm flex items-center p-2 gap-3 relative">
              <div className="w-10 h-10 rounded bg-danger/10 flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5 text-danger" strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">Rejet Motive</p>
                <p className="text-[10px] text-muted truncate">Notification citoyen</p>
              </div>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 border border-border rounded flex items-center justify-center bg-surface-sunken">
                <span className="text-[10px] text-muted font-mono">+</span>
              </div>
            </div>
          </foreignObject>
          <circle cx="760" cy="318" r="4" className="fill-surface-raised stroke-border stroke-[2]" />

        </svg>
      </div>
    </div>
  );
}
