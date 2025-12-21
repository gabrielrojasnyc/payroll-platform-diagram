import type { ProcessMappingLane } from "./process-mapping"

export type ArchitectureDomain = "eks" | "agentcore" | "bedrock" | "memory" | "tools" | "observability"

export type ArchitectureEntityType =
  | "User"
  | "UI"
  | "Ingress"
  | "EKSService"
  | "AgentOrchestrator"
  | "AgentCoreRuntime"
  | "AgentCoreGateway"
  | "AgentCoreMemory"
  | "BedrockConverseAPI"
  | "ModelRouter"
  | "AmazonNova"
  | "AnthropicClaude"
  | "BedrockMemory"
  | "MCPTool"
  | "InternalAPI"
  | "ExternalSaaS"
  | "EvalsRunner"
  | "TraceStore"
  | "QualityGate"

export interface ArchitectureEntity {
  id: string
  type: ArchitectureEntityType
  label: string
  domain: ArchitectureDomain
  lanes: ProcessMappingLane[]
  description: string
  attributes?: Record<string, string>
}

export type ArchitectureEdgeType = "data" | "control" | "tool" | "memory" | "telemetry"

export interface ArchitectureRelationship {
  from: string
  to: string
  label: string
  type: ArchitectureEdgeType
}

export const architectureEntities: ArchitectureEntity[] = [
  {
    id: "user",
    type: "User",
    label: "User",
    domain: "eks",
    lanes: ["data"],
    description: "End user interacting with the system (chat / UI).",
  },
  {
    id: "ui",
    type: "UI",
    label: "WebApp",
    domain: "eks",
    lanes: ["data"],
    description: "Frontend UI (could be served via CDN or as a Next.js app).",
  },
  {
    id: "ingress",
    type: "Ingress",
    label: "Ingress(ALB)",
    domain: "eks",
    lanes: ["control"],
    description: "Ingress/load balancing into EKS services.",
    attributes: {
      note: "Logical-only: omits networking/IAM/service-mesh detail per scope.",
    },
  },
  {
    id: "api",
    type: "EKSService",
    label: "APISvc",
    domain: "eks",
    lanes: ["control"],
    description: "API layer on EKS (auth, rate limits, request shaping, session identifiers).",
  },
  {
    id: "orchestrator",
    type: "AgentOrchestrator",
    label: "AgentOrchestrator",
    domain: "eks",
    lanes: ["agents", "control"],
    description: "Orchestrates requests, invokes AgentCore + Bedrock, and manages the run state.",
    attributes: {
      runtime: "Kubernetes pods (EKS)",
      pattern: "Supervisor/worker or workflow-style orchestration",
    },
  },
  {
    id: "agentcore-runtime",
    type: "AgentCoreRuntime",
    label: "AgentCoreRuntime",
    domain: "agentcore",
    lanes: ["agents", "control"],
    description: "Managed runtime for hosting and executing agent workloads.",
  },
  {
    id: "agentcore-gateway",
    type: "AgentCoreGateway",
    label: "AgentCoreGateway",
    domain: "agentcore",
    lanes: ["agents", "control"],
    description:
      "Tool plane that exposes APIs/Lambda/MCP servers as MCP-compatible tools with managed auth and discovery.",
    attributes: {
      inputs: "OpenAPI, Smithy, Lambda, MCP servers",
      output: "MCP tools available via Gateway endpoint",
    },
  },
  {
    id: "agentcore-memory",
    type: "AgentCoreMemory",
    label: "AgentCoreMemory",
    domain: "memory",
    lanes: ["data", "agents"],
    description:
      "Memory store with short-term events and extracted long-term records, controlled by memory strategies and namespaces.",
    attributes: {
      shortTerm: "Events (multi-turn context)",
      longTerm: "Records (extracted insights; semantic retrieval; deletable)",
    },
  },
  {
    id: "bedrock-converse",
    type: "BedrockConverseAPI",
    label: "BedrockConverse",
    domain: "bedrock",
    lanes: ["agents"],
    description:
      "Unified Bedrock conversation surface (Converse / ConverseStream) for multi-model inference + tool use + guardrails.",
  },
  {
    id: "model-router",
    type: "ModelRouter",
    label: "ModelRouter",
    domain: "bedrock",
    lanes: ["control", "agents"],
    description:
      "Routing layer that selects Nova vs Claude based on task, cost/latency budget, and eval/quality signals.",
  },
  {
    id: "nova",
    type: "AmazonNova",
    label: "AmazonNova",
    domain: "bedrock",
    lanes: ["agents"],
    description: "Amazon Nova foundation model family used via Bedrock.",
  },
  {
    id: "claude",
    type: "AnthropicClaude",
    label: "Claude(Bedrock)",
    domain: "bedrock",
    lanes: ["agents"],
    description: "Anthropic Claude models accessed through Bedrock (kept generic).",
  },
  {
    id: "bedrock-memory",
    type: "BedrockMemory",
    label: "BedrockMemory",
    domain: "memory",
    lanes: ["data", "agents"],
    description:
      "Represents Bedrock-side memory capabilities. Shown separately to clarify relationship to AgentCore Memory.",
    attributes: {
      note: "Modeled as distinct from AgentCore Memory; page explains how you can standardize on one or bridge both.",
    },
  },
  {
    id: "mcp-tools",
    type: "MCPTool",
    label: "MCPToolsCatalog",
    domain: "tools",
    lanes: ["agents"],
    description: "Tool catalog exposed to agents via AgentCore Gateway (discoverable + callable tools).",
  },
  {
    id: "internal-apis",
    type: "InternalAPI",
    label: "InternalAPIs",
    domain: "tools",
    lanes: ["data", "control"],
    description: "Internal services/APIs (often on EKS) that the agent can call directly or via Gateway.",
  },
  {
    id: "external-saas",
    type: "ExternalSaaS",
    label: "ExternalSaaS",
    domain: "tools",
    lanes: ["data"],
    description: "External SaaS tools (e.g., Jira/Slack/Salesforce), typically integrated through Gateway.",
  },
  {
    id: "evals",
    type: "EvalsRunner",
    label: "EvalsRunner",
    domain: "observability",
    lanes: ["control", "agents"],
    description:
      "Automated evals that score outputs and tool traces; drives quality gates and improves routing/prompting.",
  },
  {
    id: "traces",
    type: "TraceStore",
    label: "TraceStore",
    domain: "observability",
    lanes: ["data"],
    description: "Central trace/telemetry store (e.g., CloudWatch GenAI Observability + OTEL pipelines).",
  },
  {
    id: "quality-gate",
    type: "QualityGate",
    label: "QualityGate",
    domain: "observability",
    lanes: ["control"],
    description: "Gate that blocks risky actions and requires fallbacks when eval/trust signals are low.",
  },
]

export const architectureRelationships: ArchitectureRelationship[] = [
  { from: "user", to: "ui", label: "interactsWith", type: "data" },
  { from: "ui", to: "ingress", label: "HTTPSRequest", type: "data" },
  { from: "ingress", to: "api", label: "routesTo", type: "control" },
  { from: "api", to: "orchestrator", label: "dispatches", type: "control" },

  { from: "orchestrator", to: "agentcore-runtime", label: "executesAgent", type: "control" },
  { from: "orchestrator", to: "agentcore-memory", label: "writeEvents", type: "memory" },
  { from: "agentcore-memory", to: "orchestrator", label: "retrieveContext", type: "memory" },

  { from: "orchestrator", to: "agentcore-gateway", label: "discoverTools", type: "tool" },
  { from: "agentcore-gateway", to: "mcp-tools", label: "exposes", type: "tool" },
  { from: "mcp-tools", to: "internal-apis", label: "calls", type: "tool" },
  { from: "mcp-tools", to: "external-saas", label: "calls", type: "tool" },
  { from: "orchestrator", to: "internal-apis", label: "directCall(hybrid)", type: "tool" },

  { from: "orchestrator", to: "bedrock-converse", label: "Converse/Stream", type: "data" },
  { from: "bedrock-converse", to: "model-router", label: "routes", type: "control" },
  { from: "model-router", to: "nova", label: "invokeModel", type: "data" },
  { from: "model-router", to: "claude", label: "invokeModel", type: "data" },

  { from: "bedrock-memory", to: "model-router", label: "providesContext", type: "memory" },
  { from: "agentcore-memory", to: "bedrock-memory", label: "optionalBridge", type: "memory" },

  { from: "orchestrator", to: "traces", label: "emitTraces", type: "telemetry" },
  { from: "agentcore-runtime", to: "traces", label: "emitTraces", type: "telemetry" },
  { from: "agentcore-gateway", to: "traces", label: "emitTraces", type: "telemetry" },
  { from: "bedrock-converse", to: "traces", label: "emitTraces", type: "telemetry" },

  { from: "traces", to: "evals", label: "feeds", type: "telemetry" },
  { from: "evals", to: "quality-gate", label: "drives", type: "control" },
  { from: "quality-gate", to: "orchestrator", label: "allowOrBlock", type: "control" },
  { from: "evals", to: "model-router", label: "improvesRouting", type: "control" },
]


