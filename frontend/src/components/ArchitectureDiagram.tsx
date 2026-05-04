export function ArchitectureDiagram() {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-sovra-border bg-sovra-bg/60 p-6 md:p-8">
      <svg
        viewBox="0 0 800 100"
        className="w-full min-w-[640px] h-[100px]"
        role="img"
        aria-label="User connects to API, then local model, then knowledge base"
      >
        <defs>
          <marker
            id="sovra-arrow"
            markerWidth="8"
            markerHeight="8"
            refX="7"
            refY="4"
            orient="auto"
          >
            <path d="M0,0 L8,4 L0,8 Z" fill="#3ecf8e" />
          </marker>
        </defs>

        <StageBox x={8} y={12} w={160} h={76} title="User" subtitle="Driver / fleet / employee" />
        <ArrowLine x1={176} y1={50} x2={208} y2={50} />

        <StageBox
          x={212}
          y={12}
          w={168}
          h={76}
          title="API"
          subtitle="FastAPI edge"
          highlight
        />
        <ArrowLine x1={386} y1={50} x2={418} y2={50} />

        <StageBox
          x={422}
          y={12}
          w={180}
          h={76}
          title="Local inference"
          subtitle="RAG + optional LLM"
        />
        <ArrowLine x1={608} y1={50} x2={640} y2={50} />

        <StageBox x={644} y={12} w={148} h={76} title="Knowledge base" subtitle="Private index" />
      </svg>
      <p className="text-center text-xs text-sovra-muted mt-3">
        User → API → Local model layer → Knowledge base (no required cloud hop)
      </p>
    </div>
  );
}

function StageBox({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  highlight,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle: string;
  highlight?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={highlight ? "rgba(62, 207, 142, 0.12)" : "#121922"}
        stroke={highlight ? "rgba(62, 207, 142, 0.45)" : "#1e2a38"}
        strokeWidth={1.5}
      />
      <text x={x + w / 2} y={y + 36} textAnchor="middle" fill="#f1f5f9" fontSize="13" fontWeight="600">
        {title}
      </text>
      <text x={x + w / 2} y={y + 56} textAnchor="middle" fill="#64748b" fontSize="10">
        {subtitle}
      </text>
    </g>
  );
}

function ArrowLine({
  x1,
  y1,
  x2,
  y2,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="rgba(62, 207, 142, 0.55)"
      strokeWidth={2}
      markerEnd="url(#sovra-arrow)"
    />
  );
}
