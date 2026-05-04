import { ChatPanel } from "@/components/ChatPanel";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";

const DEFAULT_PILOT_EMAIL = "you@example.com";

export default function Home() {
  const pilotEmail =
    process.env.NEXT_PUBLIC_PILOT_EMAIL?.trim() || DEFAULT_PILOT_EMAIL;
  const pilotHref = `mailto:${pilotEmail}?subject=${encodeURIComponent(
    "Sovra AI Pilot Request"
  )}`;

  return (
    <main className="relative">
      <header className="sticky top-0 z-40 border-b border-sovra-border/80 bg-sovra-bg/85 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <span className="font-display font-semibold text-lg tracking-tight text-white">
            Sovra AI
          </span>
          <nav className="hidden sm:flex gap-6 text-sm text-sovra-muted">
            <a href="#tech" className="hover:text-sovra-accent transition-colors">
              Technology
            </a>
            <a href="#automotive" className="hover:text-sovra-accent transition-colors">
              Automotive
            </a>
            <a href="#demo" className="hover:text-sovra-accent transition-colors">
              Demo
            </a>
            <a href="#value" className="hover:text-sovra-accent transition-colors">
              Value
            </a>
            <a href="#architecture" className="hover:text-sovra-accent transition-colors">
              Architecture
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-20 md:pt-24 md:pb-28">
        <p className="text-sovra-accent font-medium text-sm uppercase tracking-widest mb-4">
          Sovereign Intelligence
        </p>
        <h1 className="font-display text-4xl md:text-6xl font-bold text-white tracking-tight max-w-3xl leading-tight">
          Sovra AI
        </h1>
        <p className="mt-4 text-xl md:text-2xl text-slate-300 font-display font-medium">
          Sovereign Intelligence. Private by Design.
        </p>
        <p className="mt-6 text-lg text-sovra-muted max-w-2xl leading-relaxed">
          Sovra AI is a <strong className="text-slate-200 font-semibold">private AI stack</strong>{" "}
          for automotive and enterprise: inference stays on the device or inside your perimeter—no
          dependency on public cloud for every question. That means{" "}
          <strong className="text-slate-200">on-device and on-prem inference</strong>,{" "}
          <strong className="text-slate-200">low latency</strong> in the vehicle or VPC, and{" "}
          <strong className="text-slate-200">stronger security</strong> for proprietary data and
          driver context.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a
            href="#demo"
            className="inline-flex items-center justify-center rounded-xl bg-sovra-accent text-sovra-bg font-semibold px-8 py-3.5 hover:brightness-110 transition-all shadow-lg shadow-sovra-accent/20"
          >
            Try Demo
          </a>
          <a
            href={pilotHref}
            className="inline-flex items-center justify-center rounded-xl border border-sovra-border bg-sovra-surface px-8 py-3.5 font-semibold text-slate-100 hover:border-sovra-accent/40 hover:bg-sovra-bg transition-all"
          >
            Request Pilot
          </a>
        </div>
      </section>

      {/* Technology */}
      <section id="tech" className="border-t border-sovra-border bg-sovra-surface/30 py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white">
            Technology
          </h2>
          <p className="mt-3 text-sovra-muted max-w-2xl">
            Built from primitives that run where you need them—in the cabin, on the factory floor,
            or in your data center.
          </p>
          <div className="mt-12 grid md:grid-cols-2 gap-8">
            <TechCard
              title="Small LLMs & local inference"
              body="Compact models and quantized weights run on NPUs, GPUs, or CPUs at the edge. You trade unlimited model size for control, latency, and offline operation—exactly what production vehicles and regulated enterprises require."
            />
            <TechCard
              title="RAG on private data"
              body="Retrieval-augmented generation grounds answers in your manuals, policies, and diagnostics—indexed locally. The model reasons over retrieved snippets so responses stay tied to your corpus, not the public internet."
            />
            <TechCard
              title="llama.cpp & lightweight runtimes"
              body="Runtimes like llama.cpp load GGUF weights efficiently without a heavy framework stack—ideal for embedded targets and air-gapped servers. The same pattern extends to other ONNX or vendor SDKs your OEM stack already uses."
            />
            <TechCard
              title="Why not default cloud AI?"
              body="Cloud models add round-trip latency, network fragility, and data-handling questions for every prompt. Local and on-prem inference keeps VIN-level data, employee queries, and fleet manuals under your governance—with predictable cost per vehicle or seat."
            />
          </div>
        </div>
      </section>

      {/* Automotive */}
      <section id="automotive" className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white">
            Automotive use case
          </h2>
          <p className="mt-3 text-sovra-muted max-w-2xl">
            Give drivers a voice-first assistant that reads the real manual—without sending cabin
            audio or personal context to a shared cloud endpoint.
          </p>
          <div className="mt-10 rounded-2xl border border-sovra-border bg-sovra-surface/50 p-8">
            <p className="text-sm text-sovra-muted uppercase tracking-wider mb-4">
              Example queries
            </p>
            <ul className="grid sm:grid-cols-2 gap-4">
              {[
                "How do I enable lane assist?",
                "What should I do if tire pressure is low?",
                "How do I connect my phone to the car?",
                "Explain adaptive cruise control",
              ].map((q) => (
                <li
                  key={q}
                  className="flex items-start gap-3 text-slate-200 rounded-xl border border-sovra-border/80 bg-sovra-bg/40 px-4 py-3"
                >
                  <span className="text-sovra-accent mt-0.5">→</span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Demo */}
      <section id="demo" className="border-t border-sovra-border bg-sovra-surface/20 py-20 scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white">
            Functional AI demo
          </h2>
          <p className="mt-3 text-sovra-muted max-w-2xl">
            This prototype runs a <strong className="text-slate-300">FastAPI</strong> backend with a{" "}
            <strong className="text-slate-300">TF-IDF RAG pipeline</strong> over a small automotive
            and enterprise JSON knowledge base. Swap the retriever or add a local GGUF model to
            mirror a production stack—still with no required cloud call.
          </p>
          <div className="mt-10 max-w-3xl">
            <ChatPanel />
          </div>
        </div>
      </section>

      {/* Customer value */}
      <section id="value" className="py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white">
            Customer value
          </h2>
          <div className="mt-12 grid md:grid-cols-2 gap-10">
            <div>
              <h3 className="font-display text-xl font-semibold text-sovra-accent mb-6">
                Automotive OEMs & fleets
              </h3>
              <ul className="space-y-4 text-sovra-muted">
                <ValueLi title="Offline capability" text="Highway dead zones and underground parking don’t block critical answers." />
                <ValueLi title="Faster response" text="No WAN hop—sub-second retrieval and generation targets for in-car UX." />
                <ValueLi title="Better in-car UX" text="Natural language over dense PDF manuals; consistent with brand tone." />
                <ValueLi title="Data privacy" text="Driver utterances and location context stay on device or regional edge." />
              </ul>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-sovra-accent2 mb-6">
                Enterprise
              </h3>
              <ul className="space-y-4 text-sovra-muted">
                <ValueLi title="Secure document assistant" text="HR, legal, and engineering docs stay inside the retrieval index—never used to train a public model." />
                <ValueLi title="On-prem deployment" text="Kubernetes or bare-metal in your VPC; integrate with IdP and DLP." />
                <ValueLi title="No data leakage" text="Prompts and retrieved chunks remain auditable and region-bound." />
                <ValueLi title="Internal workflow automation" text="Route tickets, summarize incidents, and draft from approved templates—all locally." />
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section id="architecture" className="border-t border-sovra-border bg-sovra-surface/30 py-20 scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white">
            Architecture
          </h2>
          <p className="mt-3 text-sovra-muted max-w-2xl">
            A thin API fronts local retrieval and optional generation—all backed by a private
            knowledge base you control.
          </p>
          <div className="mt-10">
            <ArchitectureDiagram />
          </div>
        </div>
      </section>

      {/* Demo scenarios */}
      <section className="py-20 border-t border-sovra-border">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white">
            Demo scenarios
          </h2>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            <ScenarioCard
              n={1}
              title="Vehicle manual assistant"
              desc="Drivers ask how to enable ADAS features, pair phones, or read warnings—answers grounded in OEM manuals indexed per SKU."
            />
            <ScenarioCard
              n={2}
              title="Troubleshooting assistant"
              desc="Technicians and owners walk through pressure warnings, check-engine behavior, and EV charging guidance without exposing VIN-linked logs."
            />
            <ScenarioCard
              n={3}
              title="Enterprise private assistant"
              desc="Employees query policies and runbooks; retrieval and inference stay in the corporate network with full audit trails."
            />
          </div>
        </div>
      </section>

      <footer className="border-t border-sovra-border py-12 bg-sovra-bg">
        <div className="mx-auto max-w-6xl px-4 flex flex-col sm:flex-row justify-between gap-6 text-sm text-sovra-muted">
          <span>© {new Date().getFullYear()} Sovra AI — MVP evaluation build</span>
          <span className="font-mono text-xs">
            FastAPI · Next.js · local RAG · no cloud inference required
          </span>
        </div>
      </footer>
    </main>
  );
}

function TechCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-sovra-border bg-sovra-bg/50 p-6 hover:border-sovra-accent/25 transition-colors">
      <h3 className="font-display font-semibold text-lg text-white">{title}</h3>
      <p className="mt-3 text-sovra-muted leading-relaxed">{body}</p>
    </div>
  );
}

function ValueLi({ title, text }: { title: string; text: string }) {
  return (
    <li className="flex gap-3">
      <span className="text-sovra-accent shrink-0">✓</span>
      <span>
        <strong className="text-slate-200">{title}</strong> — {text}
      </span>
    </li>
  );
}

function ScenarioCard({ n, title, desc }: { n: number; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-sovra-border bg-sovra-surface/40 p-6 flex flex-col">
      <span className="text-xs font-mono text-sovra-accent mb-2">Scenario {n}</span>
      <h3 className="font-display font-semibold text-lg text-white">{title}</h3>
      <p className="mt-3 text-sovra-muted text-sm leading-relaxed flex-1">{desc}</p>
    </div>
  );
}
