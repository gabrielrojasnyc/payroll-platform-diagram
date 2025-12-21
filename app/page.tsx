"use client"

import type React from "react"
import Link from "next/link"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import {
  Shield,
  AlertTriangle,
  Database,
  GitBranch,
  Lock,
  CheckCircle2,
  Clock,
  Users,
  Settings,
  Eye,
  ChevronRight,
  ChevronDown,
  Info,
} from "lucide-react"

interface TechnicalStep {
  id: string
  number: number
  title: string
  description: string
  phase: "foundation" | "data" | "orchestration" | "controls" | "agents" | "safety" | "rollout"
  icon: React.ReactNode
  timeline: {
    withoutAI: string
    withAI: string
  }
  dependencies: string[]
  deliverables: string[]
  technicalDetails: string[]
  resources: {
    roles: string[]
    tooling: string[]
  }
  risks: string[]
  platformImpact: string
  children?: TechnicalStep[]
}

const roadmapData: TechnicalStep[] = [
  {
    id: "step-1",
    number: 1,
    title: "Define Product Boundary & Risk Posture",
    description: "Establish agency policy and risk framework before any code",
    phase: "foundation",
    icon: <Shield className="w-5 h-5" />,
    timeline: { withoutAI: "2 weeks", withAI: "1 week" },
    dependencies: [],
    deliverables: [
      "Written Agency Policy (read-only, write, high-risk action tiers)",
      "Severity model (Critical/High/Medium/Low)",
      "Stop-the-line rules defining what blocks Confirm",
      "Dual approval requirements for sensitive actions",
    ],
    technicalDetails: [
      "OWASP LLM Top 10 alignment (Prompt Injection, Excessive Agency)",
      "Action classification: autonomous vs. approval-required",
      "Risk scoring methodology for payroll runs",
    ],
    resources: {
      roles: ["Product Owner", "Payroll Ops Lead", "Security/GRC", "Legal/Compliance"],
      tooling: ["Policy management system", "Risk assessment framework"],
    },
    risks: ["Undefined boundaries lead to uncontrolled agent behavior", "Regulatory non-compliance"],
    platformImpact: "Foundation for all agent guardrails and approval gates",
  },
  {
    id: "step-2",
    number: 2,
    title: "Split Architecture: Data Plane vs Control Plane",
    description: "Separate deterministic payroll engine from agentic orchestration",
    phase: "foundation",
    icon: <GitBranch className="w-5 h-5" />,
    timeline: { withoutAI: "2 weeks", withAI: "1 week" },
    dependencies: ["step-1"],
    deliverables: [
      "Reference architecture diagram",
      "Trust boundary definitions",
      "System of record vs derived system classification",
      "API contract specifications",
    ],
    technicalDetails: [
      "Data Plane: time calc, gross-to-net, tax engine, payment files, GL journals",
      "Control Plane: orchestration, gates, controls, exceptions, evidence, audit",
      "Clear separation ensures payroll math stays deterministic",
    ],
    resources: {
      roles: ["Solution Architect", "Platform Engineering Lead", "Payroll Systems Architect"],
      tooling: ["Architecture modeling tools", "API gateway", "Service mesh"],
    },
    risks: ["Blurred boundaries compromise auditability", "Agents affecting payroll calculations directly"],
    platformImpact: "Architectural foundation ensuring agents operate systems, not calculate payroll",
  },
  {
    id: "step-3",
    number: 3,
    title: "Build Canonical Payroll Data Model",
    description: "Standardize objects so every control/agent speaks the same language",
    phase: "data",
    icon: <Database className="w-5 h-5" />,
    timeline: { withoutAI: "3 weeks", withAI: "2 weeks" },
    dependencies: ["step-2"],
    deliverables: [
      "Canonical object definitions with IDs and effective dates",
      "Relationship graph (joins and temporal relationships)",
      "Data lineage metadata (source, extract time, version)",
      "Schema documentation",
    ],
    technicalDetails: [
      "Core objects: Employee, Employment, Job, Comp, Pay Group, Work Location, Tax Jurisdiction",
      "Transaction objects: Time Entry, Timecard, Earning Line, Deduction, Garnishment, Arrears",
      "Process objects: Pay Run, Pay Result, Funding, GL Distribution, Remittance Batch",
      "Effective dating for temporal accuracy",
    ],
    resources: {
      roles: ["Data Architect", "Payroll Systems Analyst", "Database Engineer"],
      tooling: ["Data modeling tools", "Schema registry", "Data catalog"],
    },
    risks: ["Inconsistent data model causes brittle integrations", "Missing temporal tracking"],
    platformImpact: "Single source of truth enabling reliable controls and agent reasoning",
  },
  {
    id: "step-4",
    number: 4,
    title: "Build Ingestion + Normalization Connectors",
    description: "Pull data reliably with idempotency and schema validation",
    phase: "data",
    icon: <Database className="w-5 h-5" />,
    timeline: { withoutAI: "4 weeks", withAI: "2.5 weeks" },
    dependencies: ["step-3"],
    deliverables: [
      "Connectors for time, HR, benefits, tax, payment, ERP systems",
      "Idempotency key implementation",
      "Schema validation at ingestion boundary",
      "Error handling and retry logic",
      "Data quality dashboards",
    ],
    technicalDetails: [
      "API/file/CDC connector patterns",
      "Duplicate detection and prevention",
      "Early schema validation rejects malformed data",
      "Audit trail for all ingested data",
    ],
    resources: {
      roles: ["Integration Engineer", "Data Engineer", "Platform Engineer"],
      tooling: ["ETL/ELT platform", "Message queue", "API management", "Schema validator"],
    },
    risks: ["Duplicate postings", "Silent data corruption", "Integration downtime during payroll"],
    platformImpact: "Reliable data foundation prevents garbage-in garbage-out scenarios",
  },
  {
    id: "step-5",
    number: 5,
    title: "Implement Run Snapshot (Immutable Input Pack)",
    description: "Make payroll reproducible and auditable",
    phase: "data",
    icon: <Lock className="w-5 h-5" />,
    timeline: { withoutAI: "2 weeks", withAI: "1.5 weeks" },
    dependencies: ["step-4"],
    deliverables: [
      "Snapshot service freezing HR, time, benefits, tax tables, payment methods",
      "Hash + signature for tamper evidence",
      "Late change routing and retro workflow",
      "Snapshot versioning and storage",
    ],
    technicalDetails: [
      "Point-in-time snapshot with cryptographic hash",
      "Immutable storage for audit and replay",
      "Late change detection and controlled retro processing",
      "Snapshot comparison for run-over-run analysis",
    ],
    resources: {
      roles: ["Platform Engineer", "Security Engineer", "Payroll Ops"],
      tooling: ["Immutable storage", "Cryptographic signing", "Version control system"],
    },
    risks: ["Uncontrolled late changes corrupt payroll", "Inability to reproduce past runs"],
    platformImpact: "Foundational for audit, compliance, and deterministic processing",
  },
  {
    id: "step-6",
    number: 6,
    title: "Build Orchestration Engine as State Machine",
    description: "Governed payroll process with explicit transitions and human pauses",
    phase: "orchestration",
    icon: <GitBranch className="w-5 h-5" />,
    timeline: { withoutAI: "4 weeks", withAI: "2.5 weeks" },
    dependencies: ["step-5"],
    deliverables: [
      "State machine: Collect → Freeze → Preflight → Calc → Validate → Pre-Confirm → Fund → Disburse → Remit → Post → Close",
      "Durable execution with resume after failures",
      "Human-in-the-loop pause/approve gates",
      "Transition audit trail",
    ],
    technicalDetails: [
      "Explicit state transitions prevent race conditions",
      "Retry and timeout handling per stage",
      "Support for human approval before critical stages",
      "Integration with LangGraph or similar for durable workflows",
    ],
    resources: {
      roles: ["Platform Engineer", "Workflow Architect", "Payroll Ops"],
      tooling: ["Workflow engine (Temporal, LangGraph)", "State persistence", "Monitoring"],
    },
    risks: ["Spaghetti workflows without clear gates", "Silent failures in transitions"],
    platformImpact: "Core orchestration layer enabling reliable, auditable payroll execution",
  },
  {
    id: "step-7",
    number: 7,
    title: 'Build "Controls as Code" Library',
    description: "Convert payroll operations into deterministic checks",
    phase: "controls",
    icon: <CheckCircle2 className="w-5 h-5" />,
    timeline: { withoutAI: "6 weeks", withAI: "3 weeks" },
    dependencies: ["step-6"],
    deliverables: [
      "Control definition schema (ID, description, severity, inputs, logic, thresholds)",
      "Core control types: Completeness, Consistency, Reasonableness, Reconciliation, Compliance",
      "Evidence output generation",
      "Control execution framework",
    ],
    technicalDetails: [
      "SQL/rules-based control logic (not LLM prompts)",
      "Completeness: missing pay rate, locality, time approval",
      "Consistency: time approved hours = export hours",
      "Reasonableness: gross variance vs baseline",
      "Reconciliation: register ↔ funding ↔ bank; register ↔ GL; register ↔ remits",
      "Compliance: garnishment caps, negative net blocks",
    ],
    resources: {
      roles: ["Payroll Controls Analyst", "Platform Engineer", "Data Analyst", "Compliance"],
      tooling: ["Rules engine", "SQL/query engine", "Evidence storage"],
    },
    risks: ['Controls as "LLM prompts" provide no determinism', "Missing critical controls"],
    platformImpact: "Real IP of the platform - deterministic validation at scale",
  },
  {
    id: "step-8",
    number: 8,
    title: "Build Exception System",
    description: "Routing, SLA tracking, and remediation tools for control failures",
    phase: "controls",
    icon: <AlertTriangle className="w-5 h-5" />,
    timeline: { withoutAI: "3 weeks", withAI: "2 weeks" },
    dependencies: ["step-7"],
    deliverables: [
      "Exception queue with severity, owner, due-by gate",
      "Evidence bundle attachment",
      "Recommended fix actions",
      "Workflow: assign → investigate → resolve → verify → close",
      "Waiver approval with rationale and expiry",
    ],
    technicalDetails: [
      "SLA enforcement per severity level",
      "Integration with orchestration gates",
      "Audit trail of all decisions and waivers",
      "Escalation rules for overdue exceptions",
    ],
    resources: {
      roles: ["Payroll Ops Specialist", "Workflow Engineer", "QA Analyst"],
      tooling: ["Case management system", "Workflow engine", "Notification system"],
    },
    risks: ["Exceptions lost in email threads", "No accountability for resolution"],
    platformImpact: "Converts control failures into trackable, auditable work",
  },
  {
    id: "step-9",
    number: 9,
    title: "Add Risk Scoring",
    description: "Focus human review on high-impact scenarios",
    phase: "controls",
    icon: <AlertTriangle className="w-5 h-5" />,
    timeline: { withoutAI: "2 weeks", withAI: "1 week" },
    dependencies: ["step-8"],
    deliverables: [
      "Employee-level risk score features",
      "Run-level risk score aggregation",
      'Explainability: "risk because X, Y, Z"',
      "Risk threshold configuration",
    ],
    technicalDetails: [
      "Risk factors: high-impact changes (rate/FLSA/location), bank changes in protected window",
      "Multi-state allocation changes, large variances, unresolved exceptions",
      "Arrears/garnishment pressure, new hires",
      "ML-based anomaly detection (optional enhancement)",
    ],
    resources: {
      roles: ["Data Scientist", "Payroll Ops Analyst", "Platform Engineer"],
      tooling: ["Risk scoring engine", "Feature store", "Visualization tools"],
    },
    risks: ["Mystery scores without explainability", "Alert fatigue from false positives"],
    platformImpact: "Directs attention to highest-impact issues, reducing review time",
  },
  {
    id: "step-10",
    number: 10,
    title: "Define Tool Contract Layer",
    description: "Agents interact via tight I/O contracts, not freestyle",
    phase: "agents",
    icon: <Settings className="w-5 h-5" />,
    timeline: { withoutAI: "3 weeks", withAI: "2 weeks" },
    dependencies: ["step-9"],
    deliverables: [
      "Tool registry: read-only, write, high-risk tiers",
      "Tool input/output JSON schemas",
      "MCP-compatible tool server",
      "Tool documentation and examples",
    ],
    technicalDetails: [
      "Structured tool calling with JSON Schema validation",
      "MCP (Model Context Protocol) for tool interoperability",
      "Tools: get_run_snapshot, run_control_pack, create_exception_case, generate_approval_packet",
      "Dynamic tool exposure by workflow state",
    ],
    resources: {
      roles: ["AI Engineer", "API Developer", "Platform Engineer"],
      tooling: ["MCP server", "JSON Schema validator", "API gateway"],
    },
    risks: ["Unconstrained tool access", "Schema drift breaking agent reliability"],
    platformImpact: "Standard interface for agents, enabling reliable and auditable actions",
  },
  {
    id: "step-11",
    number: 11,
    title: "Build Agents as Bounded Workers",
    description: 'Detectors, explainers, certifiers, executors - not "AI interns"',
    phase: "agents",
    icon: <Users className="w-5 h-5" />,
    timeline: { withoutAI: "6 weeks", withAI: "4 weeks" },
    dependencies: ["step-10"],
    deliverables: [
      "Detector Agents: Time Integrity, HR Change, Benefits/Deductions Reconciliation, Tax Jurisdiction, Payment Fraud/Anomaly",
      'Explainer Agents: "Why did net change?", "Why did tax spike?", "What changed in employee record?"',
      "Certifier Agents: Collect sign-offs, enforce separation of duties",
      "Executor Agents: Create cases/tickets, trigger re-exports, generate approval packets",
    ],
    technicalDetails: [
      "Read-only agents for detection and explanation",
      "Write agents heavily restricted and gated",
      "Never: confirm payroll, transmit bank files, issue manual checks without explicit approval",
      "Structured outputs for all agent decisions (severity, owner, evidence, action)",
    ],
    resources: {
      roles: ["AI Engineer", "Prompt Engineer", "Payroll SME", "Platform Engineer"],
      tooling: ["LLM API (OpenAI, Anthropic)", "Agent framework (LangGraph)", "Tool server"],
    },
    risks: ["Agents making unsupervised high-risk decisions", "Unreliable agent behavior"],
    platformImpact: "Operational intelligence layer automating detection and explanation",
  },
  {
    id: "step-12",
    number: 12,
    title: "Guardrails Around Tool Use",
    description: "Prevent agent compromise through untrusted inputs",
    phase: "safety",
    icon: <Shield className="w-5 h-5" />,
    timeline: { withoutAI: "3 weeks", withAI: "2 weeks" },
    dependencies: ["step-11"],
    deliverables: [
      "Content trust model: external inputs treated as untrusted",
      "Prompt injection mitigations: isolate data from instructions",
      "Tool argument validation against schema and policy",
      "Policy engine for tool approval requirements",
    ],
    technicalDetails: [
      "OWASP LLM Top 10: Prompt Injection, Insecure Output Handling, Excessive Agency",
      "Sanitization and allowlisted parsing for external content",
      "Never let retrieved text become system instructions",
      "Dynamic tool exposure by state and user role",
    ],
    resources: {
      roles: ["Security Engineer", "AI Safety Researcher", "Platform Engineer"],
      tooling: ["Input sanitizer", "Policy engine", "Prompt firewall"],
    },
    risks: ["Prompt injection leading to unauthorized actions", "Data exfiltration"],
    platformImpact: "Security layer preventing agent misuse and compromise",
  },
  {
    id: "step-13",
    number: 13,
    title: "Build Evaluation as Production Infrastructure",
    description: "Prove agents behave reliably before touching payroll data",
    phase: "safety",
    icon: <CheckCircle2 className="w-5 h-5" />,
    timeline: { withoutAI: "4 weeks", withAI: "2.5 weeks" },
    dependencies: ["step-12"],
    deliverables: [
      "Gold dataset: sanitized historical runs + synthetic edge cases",
      "Edge case scenarios: multi-state work, retro comp, garnishment max, benefit mid-period changes, negative net, bank changes",
      "Eval harness testing: correct tool choice, arguments, severity, escalation routing, stop vs warn decisions",
      "Regression testing for agent updates",
    ],
    technicalDetails: [
      "OpenAI Evals API for quality measurement",
      "UK AISI Inspect framework for tool-use evaluations",
      "Automated scoring: precision, recall, F1 for control detection",
      "Human eval for explanation quality and tone",
    ],
    resources: {
      roles: ["AI Engineer", "QA Engineer", "Payroll SME", "Data Scientist"],
      tooling: ["Eval framework (Inspect, OpenAI Evals)", "Test data generator", "CI/CD pipeline"],
    },
    risks: ["Agents deployed without validation", "Regression in agent behavior"],
    platformImpact: "Confidence in agent reliability through continuous evaluation",
  },
  {
    id: "step-14",
    number: 14,
    title: "Sandbox Tool Execution",
    description: "Limit blast radius if an agent gets tricked",
    phase: "safety",
    icon: <Lock className="w-5 h-5" />,
    timeline: { withoutAI: "2 weeks", withAI: "1 week" },
    dependencies: ["step-13"],
    deliverables: [
      "Sandboxed execution for code interpreter, file manipulation, batch exports",
      "Network and filesystem restrictions by tool",
      "Resource limits (CPU, memory, execution time)",
      "Audit logging for all sandbox activity",
    ],
    technicalDetails: [
      "Container-based sandboxing (Docker, gVisor)",
      "Network isolation preventing external communication",
      "Filesystem access limited to ephemeral scratch space",
      "UK AISI sandboxing toolkit for agent evaluations",
    ],
    resources: {
      roles: ["Security Engineer", "Platform Engineer", "SRE"],
      tooling: ["Container runtime", "Sandbox toolkit", "Resource governor"],
    },
    risks: ["Unconstrained tool execution", "Resource exhaustion"],
    platformImpact: "Defense in depth limiting damage from compromised agents",
  },
  {
    id: "step-15",
    number: 15,
    title: "Implement Observability + Audit",
    description: "Debug, prove, and govern agent behavior",
    phase: "safety",
    icon: <Eye className="w-5 h-5" />,
    timeline: { withoutAI: "3 weeks", withAI: "2 weeks" },
    dependencies: ["step-14"],
    deliverables: [
      "Full trace per payroll run: controls ran, outputs, severity",
      "Tool call logging: inputs/outputs (PII-redacted)",
      "Gate pass/waive audit with approver identity",
      "Metrics: false positive rate, time to resolve, waiver rate",
      "Audit exports for SOC, internal audit, external auditors",
    ],
    technicalDetails: [
      "Distributed tracing (OpenTelemetry)",
      "Structured logging with correlation IDs",
      "PII redaction in logs and traces",
      "Retention policies aligned with audit requirements",
    ],
    resources: {
      roles: ["SRE", "Platform Engineer", "Compliance", "Data Engineer"],
      tooling: ["Observability platform (Datadog, New Relic)", "Log aggregation", "Audit storage"],
    },
    risks: ["Black box agent behavior", "Inability to prove compliance"],
    platformImpact: "Visibility and auditability required for production operations",
  },
  {
    id: "step-16",
    number: 16,
    title: "Roll Out in Safe Increments",
    description: "Deliver value without creating new failure modes",
    phase: "rollout",
    icon: <CheckCircle2 className="w-5 h-5" />,
    timeline: { withoutAI: "8 weeks", withAI: "5 weeks" },
    dependencies: ["step-15"],
    deliverables: [
      "Phase 1: Read-only preflight (detect + explain + route)",
      "Phase 2: Certification gates + evidence packs",
      "Phase 3: Auto-generated approval packets",
      "Phase 4: Restricted executors (safe re-exports, create cases)",
      "Phase 5: Limited auto-remediation for low-risk actions with rollback",
    ],
    technicalDetails: [
      "Feature flags for progressive rollout",
      "Shadow mode for agent validation",
      "Rollback procedures for each phase",
      "Success criteria and go/no-go gates between phases",
    ],
    resources: {
      roles: ["Product Manager", "Payroll Ops", "Platform Engineer", "Change Management"],
      tooling: ["Feature flag system", "Deployment automation", "Monitoring/alerting"],
    },
    risks: ["Big bang rollout breaks payroll", "Insufficient testing in production-like conditions"],
    platformImpact: "Safe value delivery minimizing operational disruption",
  },
]

export default function PayrollPlatformRoadmap() {
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set())
  const [selectedStep, setSelectedStep] = useState<string | null>(null)
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(true)
  const [selectedPhase, setSelectedPhase] = useState<string | null>(null)

  const toggleStep = (stepId: string) => {
    const newExpanded = new Set(expandedSteps)
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId)
    } else {
      newExpanded.add(stepId)
    }
    setExpandedSteps(newExpanded)
  }

  const phases = [
    { id: "foundation", name: "Foundation", color: "bg-slate-100 text-slate-900 border-slate-300" },
    { id: "data", name: "Data Layer", color: "bg-blue-50 text-blue-900 border-blue-300" },
    { id: "orchestration", name: "Orchestration", color: "bg-cyan-50 text-cyan-900 border-cyan-300" },
    { id: "controls", name: "Controls", color: "bg-emerald-50 text-emerald-900 border-emerald-300" },
    { id: "agents", name: "Agents", color: "bg-orange-50 text-orange-900 border-orange-300" },
    { id: "safety", name: "Safety & Governance", color: "bg-red-50 text-red-900 border-red-300" },
    { id: "rollout", name: "Rollout", color: "bg-green-50 text-green-900 border-green-300" },
  ]

  const getPhaseColor = (phase: string) => {
    return phases.find((p) => p.id === phase)?.color || "bg-slate-100 text-slate-900"
  }

  const filteredSteps = selectedPhase ? roadmapData.filter((step) => step.phase === selectedPhase) : roadmapData

  const totalTimelineWithoutAI = roadmapData.reduce((acc, step) => {
    const weeks = Number.parseInt(step.timeline.withoutAI)
    return acc + weeks
  }, 0)

  const totalTimelineWithAI = roadmapData.reduce((acc, step) => {
    const weeks = Number.parseFloat(step.timeline.withAI)
    return acc + weeks
  }, 0)

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Header Section */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-gray-900 mb-2">Payroll Agentic Platform Roadmap</h1>
              <p className="text-gray-600">Complete technical architecture with 16 implementation steps</p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/process-mapping"
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <GitBranch className="w-4 h-4" />
                Process Mapping
              </Link>
              <Link
                href="/ontology"
                className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                View Ontology
              </Link>
            </div>
          </div>

          {/* Timeline Summary */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card className="p-4">
              <div className="text-sm text-slate-600 mb-1">Total Steps</div>
              <div className="text-3xl font-bold text-slate-900">{roadmapData.length}</div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-slate-600 mb-1">Without AI Tooling</div>
              <div className="text-3xl font-bold text-slate-900">{totalTimelineWithoutAI} weeks</div>
              <div className="text-xs text-slate-500 mt-1">~{Math.round(totalTimelineWithoutAI / 4)} months</div>
            </Card>
            <Card className="p-4 bg-emerald-50 border-emerald-200">
              <div className="text-sm text-emerald-700 mb-1">With AI (6 people)</div>
              <div className="text-3xl font-bold text-emerald-900">{Math.round(totalTimelineWithAI)} weeks</div>
              <div className="text-xs text-emerald-600 mt-1">
                ~{Math.round(totalTimelineWithAI / 4)} months (
                {Math.round(((totalTimelineWithoutAI - totalTimelineWithAI) / totalTimelineWithoutAI) * 100)}% faster)
              </div>
            </Card>
          </div>

          {/* Phase Filter */}
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedPhase(null)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                selectedPhase === null
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
              }`}
            >
              All Phases
            </button>
            {phases.map((phase) => (
              <button
                key={phase.id}
                onClick={() => setSelectedPhase(phase.id)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                  selectedPhase === phase.id
                    ? phase.color
                    : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                }`}
              >
                {phase.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Roadmap Steps */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-4">
          {filteredSteps.map((step, index) => {
            const isExpanded = expandedSteps.has(step.id)
            const isSelected = selectedStep === step.id

            return (
              <Card
                key={step.id}
                className={`transition-all ${
                  isSelected ? "ring-2 ring-slate-900 shadow-lg" : "hover:shadow-md hover:border-slate-300"
                }`}
              >
                {/* Step Header */}
                <div
                  className="p-4 cursor-pointer"
                  onClick={() => {
                    toggleStep(step.id)
                    setSelectedStep(step.id)
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-2 rounded-lg border ${getPhaseColor(step.phase)}`}>{step.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-semibold text-slate-500">Step {step.number}</span>
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-medium border ${getPhaseColor(step.phase)}`}
                          >
                            {phases.find((p) => p.id === step.phase)?.name}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-1">{step.title}</h3>
                        <p className="text-slate-600 text-sm">{step.description}</p>

                        {/* Timeline */}
                        <div className="flex gap-6 mt-3">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span className="text-sm text-slate-600">Without AI: {step.timeline.withoutAI}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-emerald-600" />
                            <span className="text-sm text-emerald-700 font-medium">
                              With AI: {step.timeline.withAI}
                            </span>
                          </div>
                        </div>

                        {/* Dependencies */}
                        {step.dependencies.length > 0 && (
                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-xs text-slate-500">Depends on:</span>
                            {step.dependencies.map((depId) => {
                              const depStep = roadmapData.find((s) => s.id === depId)
                              return (
                                <span key={depId} className="text-xs px-2 py-0.5 bg-slate-100 text-slate-700 rounded">
                                  Step {depStep?.number}
                                </span>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                    <button className="p-1 hover:bg-slate-100 rounded">
                      {isExpanded ? (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="border-t border-slate-200 p-4 bg-slate-50">
                    <div className="grid grid-cols-2 gap-6">
                      {/* Left Column */}
                      <div className="space-y-4">
                        {/* Deliverables */}
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 mb-2">Deliverables</h4>
                          <ul className="space-y-1.5">
                            {step.deliverables.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Technical Details */}
                        {showTechnicalDetails && (
                          <div>
                            <h4 className="text-sm font-semibold text-slate-900 mb-2">Technical Details</h4>
                            <ul className="space-y-1.5">
                              {step.technicalDetails.map((item, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                                  <div className="w-1 h-1 rounded-full bg-slate-400 mt-2 flex-shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Platform Impact */}
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <div className="flex items-start gap-2">
                            <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div>
                              <div className="text-xs font-semibold text-blue-900 mb-1">Platform Impact</div>
                              <div className="text-sm text-blue-800">{step.platformImpact}</div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column */}
                      <div className="space-y-4">
                        {/* Resources */}
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 mb-2">Required Resources</h4>
                          <div className="space-y-3">
                            <div>
                              <div className="text-xs font-medium text-slate-600 mb-1.5">Roles</div>
                              <div className="flex flex-wrap gap-1.5">
                                {step.resources.roles.map((role, i) => (
                                  <span key={i} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded">
                                    {role}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs font-medium text-slate-600 mb-1.5">Tooling</div>
                              <div className="flex flex-wrap gap-1.5">
                                {step.resources.tooling.map((tool, i) => (
                                  <span
                                    key={i}
                                    className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded border border-blue-200"
                                  >
                                    {tool}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Risks */}
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 mb-2">Key Risks</h4>
                          <ul className="space-y-1.5">
                            {step.risks.map((risk, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-red-700">
                                <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                                <span>{risk}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </div>

      {/* MVP Guidance */}
      <div className="max-w-7xl mx-auto px-6 pb-8">
        <Card className="p-6 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-amber-900 mb-2">Correct MVP Sequence</h3>
              <p className="text-sm text-amber-800 mb-3">
                Build <strong>snapshot → controls → exceptions → gates</strong> first. Agents come after, because
                without deterministic controls and stable data, AI just narrates confusion with confidence.
              </p>
              <div className="text-xs text-amber-700">
                Steps 1-9 create the foundation. Steps 10-16 add agentic capabilities on top of reliable infrastructure.
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
