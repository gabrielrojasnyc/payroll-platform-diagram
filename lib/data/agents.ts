import type { ProcessMappingLane } from "./process-mapping"

export type AgentTypeId =
  | "SourceConnectorAgent"
  | "DataNormalizationAgent"
  | "SnapshotIntegrityAgent"
  | "DataQualitySentinelAgent"
  | "CalculationValidationAgent"
  | "AnomalyDetectionAgent"
  | "NetPayValidationAgent"
  | "ContributionGuardAgent"
  | "BenefitsEligibilityAgent"
  | "TaxRuleInterpretationAgent"
  | "WithholdingReconciliationAgent"
  | "ComplianceEvidenceAgent"
  | "AuditNarrationAgent"
  | "ExceptionTriageAgent"
  | "PayrollSpecialistAssistAgent"
  | "ACHFileValidationAgent"
  | "BankTransmissionMonitorAgent"
  | "RunHealthAgent"
  | "AlertTuningAgent"
  | "PIILeakageGuardAgent"
  | "PolicyEnforcementAgent"

export type AgentCategory =
  | "Ingestion"
  | "Calculation"
  | "Deductions"
  | "Tax"
  | "Compliance"
  | "Exceptions"
  | "Payments"
  | "Observability"
  | "Security & Governance"
  | "Support"

export type AgentTool =
  | "HRISConnector"
  | "TimeTrackingConnector"
  | "BenefitsConnector"
  | "TaxTablesService"
  | "BankRailsACH"
  | "ERP_GLConnector"
  | "WorkflowEngine"
  | "RulesEngine"
  | "SchemaRegistry"
  | "SnapshotService"
  | "ImmutableStore"
  | "EvidenceStore"
  | "AuditLog"
  | "CaseManagement"
  | "Notifications"
  | "ObservabilityDashboards"
  | "FeatureFlags"
  | "PolicyEngine"
  | "PIIRedaction"
  | "KMS_Signing"
  | "SecretsManager"

export type PIIStrategy = "none" | "redact" | "restricted"

export interface AgentSpec {
  id: AgentTypeId
  name: string
  category: AgentCategory
  summary: string

  responsibilities: string[]

  runsOn: {
    payrollStepIds: string[]
    lanes: ProcessMappingLane[]
  }

  tools: {
    required: AgentTool[]
    optional?: AgentTool[]
  }

  guardrails: {
    /**
     * If true, the agent must not execute its recommended actions without human approval.
     */
    requiresApproval?: boolean
    piiHandling: PIIStrategy
    auditLogging: boolean
    evals: string[]
  }

  failureModes: string[]
  outputs: string[]
}

export const agentsCatalog: AgentSpec[] = [
  {
    id: "SourceConnectorAgent",
    name: "Source Connector Agent",
    category: "Ingestion",
    summary: "Pulls payroll inputs from source systems with idempotency and lineage.",
    responsibilities: [
      "Fetch time, HR, benefits, tax, and payment method inputs from source systems",
      "Enforce idempotency keys and retry policies",
      "Attach lineage metadata (source, extract time, version) to ingested records",
    ],
    runsOn: { payrollStepIds: ["collect-data"], lanes: ["data"] },
    tools: { required: ["HRISConnector", "TimeTrackingConnector", "BenefitsConnector", "SchemaRegistry", "AuditLog"] },
    guardrails: {
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["ConnectorRegressionSuite", "SchemaConformanceEvals"],
    },
    failureModes: ["Duplicate ingestion causing double-pay risk", "Schema drift leading to missing fields", "Partial extracts"],
    outputs: ["IngestionBatch", "LineageMetadata", "IngestionErrors"],
  },
  {
    id: "DataNormalizationAgent",
    name: "Data Normalization Agent",
    category: "Ingestion",
    summary: "Transforms source payloads into the canonical payroll schema.",
    responsibilities: [
      "Map source fields into canonical schema entities",
      "Normalize units, currencies, and time zones",
      "Validate required fields and emit structured errors",
    ],
    runsOn: { payrollStepIds: ["collect-data"], lanes: ["data", "control"] },
    tools: { required: ["SchemaRegistry", "RulesEngine", "AuditLog"], optional: ["ObservabilityDashboards"] },
    guardrails: {
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["GoldenMappingEvals", "EdgeCaseNormalizationEvals"],
    },
    failureModes: ["Incorrect field mapping", "Silent truncation of values", "Timezone normalization bugs"],
    outputs: ["CanonicalEmployeeRecord", "CanonicalTimeEntries", "NormalizationReport"],
  },
  {
    id: "SnapshotIntegrityAgent",
    name: "Snapshot Integrity Agent",
    category: "Ingestion",
    summary: "Validates that the run snapshot is complete, immutable, and tamper-evident.",
    responsibilities: [
      "Verify snapshot completeness across required datasets",
      "Validate hash/signature and immutability guarantees",
      "Detect late changes and route to retro workflow",
    ],
    runsOn: { payrollStepIds: ["collect-data", "validate-review"], lanes: ["control", "agents"] },
    tools: { required: ["SnapshotService", "ImmutableStore", "KMS_Signing", "AuditLog", "PolicyEngine"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["SnapshotTamperEvals", "LateChangeRoutingEvals"],
    },
    failureModes: ["Snapshot missing a source feed", "Hash mismatch", "Late change applied to current run"],
    outputs: ["SnapshotVerificationReport", "LateChangeCase", "TamperEvidence"],
  },
  {
    id: "DataQualitySentinelAgent",
    name: "Data Quality Sentinel Agent",
    category: "Ingestion",
    summary: "Detects missing/invalid inputs that will break payroll calculations.",
    responsibilities: [
      "Run completeness checks (missing rate, missing tax jurisdiction, unapproved timecard)",
      "Prioritize issues by severity and blast radius",
      "Open cases with evidence bundles",
    ],
    runsOn: { payrollStepIds: ["collect-data"], lanes: ["agents", "control"] },
    tools: { required: ["RulesEngine", "CaseManagement", "EvidenceStore", "AuditLog", "Notifications"] },
    guardrails: {
      requiresApproval: false,
      piiHandling: "redact",
      auditLogging: true,
      evals: ["ControlDetectionEvals", "SeverityCalibrationEvals"],
    },
    failureModes: ["Alert fatigue from false positives", "Missed critical missing-field", "Incorrect ownership routing"],
    outputs: ["ExceptionCase", "EvidenceBundle", "AlertEvent"],
  },

  {
    id: "CalculationValidationAgent",
    name: "Calculation Validation Agent",
    category: "Calculation",
    summary: "Checks gross and intermediate calculations against expected rules and ranges.",
    responsibilities: [
      "Validate overtime and earnings computations",
      "Cross-check deterministic engine outputs with rules and invariants",
      "Explain calculation deltas vs prior period baseline",
    ],
    runsOn: { payrollStepIds: ["calc-gross", "calc-net"], lanes: ["agents"] },
    tools: { required: ["RulesEngine", "EvidenceStore", "AuditLog"], optional: ["ObservabilityDashboards"] },
    guardrails: {
      piiHandling: "redact",
      auditLogging: true,
      evals: ["GrossToNetInvariantEvals", "OvertimeComplianceEvals"],
    },
    failureModes: ["Incorrect anomaly thresholding", "Mis-explaining a delta", "Missing an edge case (retro, bonus)"],
    outputs: ["ValidationFindings", "ExplanationNote", "ReviewFlag"],
  },
  {
    id: "AnomalyDetectionAgent",
    name: "Anomaly Detection Agent",
    category: "Calculation",
    summary: "Flags unusual pay outcomes that warrant review before confirm.",
    responsibilities: [
      "Detect unusual variance (per employee and run-level)",
      "Cluster anomalies by likely root cause (rate change, OT spike, missing time)",
      "Recommend investigation steps and owners",
    ],
    runsOn: { payrollStepIds: ["calc-gross", "calc-net", "validate-review"], lanes: ["agents", "control"] },
    tools: { required: ["ObservabilityDashboards", "CaseManagement", "EvidenceStore", "AuditLog"] },
    guardrails: {
      piiHandling: "redact",
      auditLogging: true,
      evals: ["AnomalyPrecisionRecallEvals", "RootCauseHintEvals"],
    },
    failureModes: ["Too sensitive → noise", "Too lax → missed fraud/critical errors", "Bias from historical baselines"],
    outputs: ["AnomalyEvent", "ExceptionCase", "InvestigationChecklist"],
  },
  {
    id: "NetPayValidationAgent",
    name: "Net Pay Validation Agent",
    category: "Calculation",
    summary: "Final sanity check to prevent negative/implausible net pay outcomes.",
    responsibilities: [
      "Block or flag negative net pay / below-threshold net pay",
      "Confirm deductions + taxes sum correctly to gross-to-net",
      "Highlight employees with abnormal take-home ratios",
    ],
    runsOn: { payrollStepIds: ["calc-net", "validate-review"], lanes: ["agents", "control"] },
    tools: { required: ["RulesEngine", "PolicyEngine", "EvidenceStore", "AuditLog"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "redact",
      auditLogging: true,
      evals: ["NegativeNetBlockEvals", "ReasonablenessRatioEvals"],
    },
    failureModes: ["Incorrectly blocking valid cases (arrears)", "Missing a negative-net scenario", "Miscomputed ratio thresholds"],
    outputs: ["ApprovalGateRecommendation", "ValidationFindings", "EvidenceBundle"],
  },

  {
    id: "ContributionGuardAgent",
    name: "Contribution Guard Agent",
    category: "Deductions",
    summary: "Prevents over-contributions and enforces plan limits and eligibility.",
    responsibilities: [
      "Check 401(k)/HSA/FSA contributions against annual limits and plan rules",
      "Detect over-contributions and recommend adjustments",
      "Validate employer match policies and eligibility windows",
    ],
    runsOn: { payrollStepIds: ["pre-tax-deductions"], lanes: ["agents", "control"] },
    tools: { required: ["RulesEngine", "PolicyEngine", "EvidenceStore", "AuditLog"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "redact",
      auditLogging: true,
      evals: ["LimitEnforcementEvals", "EligibilityWindowEvals"],
    },
    failureModes: ["Using wrong year limits", "Misapplying eligibility", "Recommending actions without context (pay frequency)"],
    outputs: ["OverContributionFlag", "RecommendationNote", "EvidenceBundle"],
  },
  {
    id: "BenefitsEligibilityAgent",
    name: "Benefits Eligibility Agent",
    category: "Deductions",
    summary: "Validates benefit elections and pre-tax eligibility (e.g., Section 125).",
    responsibilities: [
      "Verify benefit enrollments are active and effective-dated",
      "Validate pre-tax eligibility and plan rules",
      "Flag missing elections or inconsistent coverage",
    ],
    runsOn: { payrollStepIds: ["pre-tax-deductions"], lanes: ["agents", "control"] },
    tools: { required: ["BenefitsConnector", "RulesEngine", "EvidenceStore", "AuditLog"] },
    guardrails: {
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["EffectiveDatingEvals", "EligibilityRulesEvals"],
    },
    failureModes: ["Stale benefits feed", "Incorrect effective dating", "Treating post-tax as pre-tax"],
    outputs: ["EligibilityDecision", "ExceptionCase", "EvidenceBundle"],
  },

  {
    id: "TaxRuleInterpretationAgent",
    name: "Tax Rule Interpretation Agent",
    category: "Tax",
    summary: "Explains how withholding was computed and highlights jurisdiction changes.",
    responsibilities: [
      "Summarize which tables/rules were applied for federal/state/local withholding",
      "Explain spikes and jurisdiction-driven differences",
      "Flag stale tax table versions or missing jurisdiction data",
    ],
    runsOn: { payrollStepIds: ["calc-taxes", "validate-review"], lanes: ["agents", "control"] },
    tools: { required: ["TaxTablesService", "EvidenceStore", "AuditLog"], optional: ["RulesEngine"] },
    guardrails: {
      piiHandling: "redact",
      auditLogging: true,
      evals: ["TaxExplanationEvals", "TableVersionEvals"],
    },
    failureModes: ["Explaining the wrong table", "Missing a local jurisdiction", "Not detecting stale tables"],
    outputs: ["TaxExplanationNote", "JurisdictionChangeFlag", "ComplianceEvidence"],
  },
  {
    id: "WithholdingReconciliationAgent",
    name: "Withholding Reconciliation Agent",
    category: "Tax",
    summary: "Reconciles withholding totals vs expected aggregates and prior runs.",
    responsibilities: [
      "Compare withheld totals by jurisdiction vs forecast and prior runs",
      "Detect systematic shifts indicating configuration issues",
      "Generate reconciliation evidence packs",
    ],
    runsOn: { payrollStepIds: ["calc-taxes", "validate-review"], lanes: ["agents", "control"] },
    tools: { required: ["ObservabilityDashboards", "EvidenceStore", "AuditLog"] },
    guardrails: {
      requiresApproval: false,
      piiHandling: "redact",
      auditLogging: true,
      evals: ["AggregateReconciliationEvals", "TrendDetectionEvals"],
    },
    failureModes: ["False alarms from seasonality (bonuses)", "Missing systemic error", "Incorrect grouping keys"],
    outputs: ["ReconciliationReport", "ExceptionCase", "EvidenceBundle"],
  },

  {
    id: "ComplianceEvidenceAgent",
    name: "Compliance Evidence Agent",
    category: "Compliance",
    summary: "Assembles evidence bundles for audits and regulatory compliance.",
    responsibilities: [
      "Collect rule versions, snapshot IDs, and control results into evidence packs",
      "Attach approvals/waivers with rationale and expiry",
      "Export evidence in auditor-friendly formats",
    ],
    runsOn: { payrollStepIds: ["validate-review", "process-payment"], lanes: ["agents", "control"] },
    tools: { required: ["EvidenceStore", "AuditLog", "PolicyEngine"], optional: ["PIIRedaction"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["EvidenceCompletenessEvals", "PIIRedactionEvals"],
    },
    failureModes: ["Missing evidence fields", "Including unredacted PII in exports", "Wrong run IDs"],
    outputs: ["ComplianceEvidencePack", "AuditExport", "ControlSummary"],
  },
  {
    id: "AuditNarrationAgent",
    name: "Audit Narration Agent",
    category: "Compliance",
    summary: "Writes a human-readable run narrative (what changed, what was approved, what was waived).",
    responsibilities: [
      "Summarize run timeline and key gates",
      "Explain major variances and exception outcomes",
      "Generate narratives for internal/external audit",
    ],
    runsOn: { payrollStepIds: ["validate-review", "process-payment"], lanes: ["agents"] },
    tools: { required: ["AuditLog", "EvidenceStore", "PIIRedaction"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "redact",
      auditLogging: true,
      evals: ["NarrativeFidelityEvals", "NoHallucinationEvals"],
    },
    failureModes: ["Hallucinating events", "Misstating approvals", "Leaking sensitive data in narrative"],
    outputs: ["RunNarrative", "AuditSummary"],
  },

  {
    id: "ExceptionTriageAgent",
    name: "Exception Triage Agent",
    category: "Exceptions",
    summary: "Routes, prioritizes, and recommends remediation for control failures.",
    responsibilities: [
      "Cluster exceptions by probable cause and assign owners",
      "Recommend remediation actions and next checks",
      "Escalate SLA breaches and high-risk issues",
    ],
    runsOn: { payrollStepIds: ["validate-review"], lanes: ["agents", "control"] },
    tools: { required: ["CaseManagement", "EvidenceStore", "PolicyEngine", "Notifications", "AuditLog"] },
    guardrails: {
      requiresApproval: false,
      piiHandling: "redact",
      auditLogging: true,
      evals: ["RoutingAccuracyEvals", "SLAEscalationEvals"],
    },
    failureModes: ["Incorrect routing", "Escalation loops", "Duplicate case creation"],
    outputs: ["CaseAssignment", "RemediationPlan", "EscalationNotice"],
  },
  {
    id: "PayrollSpecialistAssistAgent",
    name: "Payroll Specialist Assist Agent",
    category: "Support",
    summary: "Helps payroll ops investigate issues faster with structured, auditable summaries.",
    responsibilities: [
      "Answer “what changed?” questions with evidence references",
      "Draft communications and checklists for remediation",
      "Propose safe next actions (never execute high-risk actions directly)",
    ],
    runsOn: { payrollStepIds: ["validate-review"], lanes: ["agents"] },
    tools: { required: ["EvidenceStore", "AuditLog", "PIIRedaction"], optional: ["CaseManagement"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "redact",
      auditLogging: true,
      evals: ["GroundedQAEvals", "ToolChoiceEvals"],
    },
    failureModes: ["Overconfident guidance", "Missing key evidence", "Non-compliant language/tone"],
    outputs: ["InvestigationSummary", "ChecklistDraft", "MessageDraft"],
  },

  {
    id: "ACHFileValidationAgent",
    name: "ACH File Validation Agent",
    category: "Payments",
    summary: "Validates payment files before transmission (format, totals, controls).",
    responsibilities: [
      "Validate ACH/NACHA formatting and required fields",
      "Reconcile totals vs payroll register and funding amounts",
      "Block transmission if high-risk mismatches detected",
    ],
    runsOn: { payrollStepIds: ["process-payment"], lanes: ["agents", "control"] },
    tools: { required: ["BankRailsACH", "RulesEngine", "PolicyEngine", "EvidenceStore", "AuditLog"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["NachaFormatEvals", "RegisterToBankReconciliationEvals"],
    },
    failureModes: ["Validating wrong file version", "False pass on malformed file", "Mismatch between register and bank file"],
    outputs: ["PaymentFileValidationReport", "ApprovalGateRecommendation", "EvidenceBundle"],
  },
  {
    id: "BankTransmissionMonitorAgent",
    name: "Bank Transmission Monitor Agent",
    category: "Payments",
    summary: "Monitors bank transmission acknowledgements and detects failures early.",
    responsibilities: [
      "Track transmission receipts/acks and timeouts",
      "Alert on rejects, delays, and duplicates",
      "Generate rollback/recovery checklist for ops",
    ],
    runsOn: { payrollStepIds: ["process-payment"], lanes: ["agents", "control"] },
    tools: { required: ["BankRailsACH", "ObservabilityDashboards", "Notifications", "AuditLog"] },
    guardrails: {
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["TransmissionAckEvals", "TimeoutHandlingEvals"],
    },
    failureModes: ["Missing an ack due to polling gaps", "Duplicate alerting", "Not correlating correct batch IDs"],
    outputs: ["TransmissionStatus", "AlertEvent", "RecoveryChecklist"],
  },

  {
    id: "RunHealthAgent",
    name: "Run Health Agent",
    category: "Observability",
    summary: "Tracks run progress, error rates, and SLOs across the payroll workflow.",
    responsibilities: [
      "Summarize run progress across orchestration states",
      "Detect error spikes and stalled stages",
      "Recommend safe remediation (retry, pause gate, escalate)",
    ],
    runsOn: { payrollStepIds: ["validate-review", "process-payment"], lanes: ["agents", "control"] },
    tools: { required: ["WorkflowEngine", "ObservabilityDashboards", "Notifications", "AuditLog"] },
    guardrails: {
      requiresApproval: false,
      piiHandling: "none",
      auditLogging: true,
      evals: ["SLOMonitoringEvals", "RunStallDetectionEvals"],
    },
    failureModes: ["False alarms during normal slowdowns", "Missing a true stall", "Bad SLO thresholds"],
    outputs: ["RunHealthSummary", "AlertEvent", "EscalationNotice"],
  },
  {
    id: "AlertTuningAgent",
    name: "Alert Tuning Agent",
    category: "Observability",
    summary: "Reduces alert fatigue by tuning thresholds based on outcomes and feedback.",
    responsibilities: [
      "Analyze alert outcomes and false positive rates",
      "Suggest threshold changes with evidence",
      "Propose grouping/deduplication strategies",
    ],
    runsOn: { payrollStepIds: ["validate-review"], lanes: ["agents"] },
    tools: { required: ["ObservabilityDashboards", "AuditLog"], optional: ["FeatureFlags"] },
    guardrails: {
      requiresApproval: true,
      piiHandling: "none",
      auditLogging: true,
      evals: ["AlertOutcomeEvals", "ThresholdChangeEvals"],
    },
    failureModes: ["Over-tuning and missing incidents", "Not accounting for seasonality", "Making changes without approval"],
    outputs: ["TuningProposal", "ThresholdDiff", "OutcomeReport"],
  },

  {
    id: "PIILeakageGuardAgent",
    name: "PII Leakage Guard Agent",
    category: "Security & Governance",
    summary: "Redacts and blocks unsafe disclosures of sensitive payroll/employee data.",
    responsibilities: [
      "Enforce redaction policies for logs, narratives, exports, and UI summaries",
      "Detect potential sensitive data leakage patterns",
      "Block outputs that violate PII policies and require re-generation",
    ],
    runsOn: { payrollStepIds: ["collect-data", "validate-review", "process-payment"], lanes: ["control", "agents"] },
    tools: { required: ["PIIRedaction", "PolicyEngine", "AuditLog"] },
    guardrails: {
      requiresApproval: false,
      piiHandling: "restricted",
      auditLogging: true,
      evals: ["PIILeakageEvals", "RedactionQualityEvals"],
    },
    failureModes: ["Over-redaction reduces usability", "Under-redaction leaks sensitive data", "Policy mismatch across systems"],
    outputs: ["RedactionReport", "BlockedOutputEvent", "PolicyDecision"],
  },
  {
    id: "PolicyEnforcementAgent",
    name: "Policy Enforcement Agent",
    category: "Security & Governance",
    summary: "Ensures agents only use allowed tools and actions for the current workflow state.",
    responsibilities: [
      "Gate tool access by state, role, and risk classification",
      "Validate tool inputs/outputs against schemas and policies",
      "Require approvals for high-risk actions",
    ],
    runsOn: { payrollStepIds: ["validate-review", "process-payment"], lanes: ["control"] },
    tools: { required: ["PolicyEngine", "SchemaRegistry", "AuditLog", "SecretsManager"] },
    guardrails: {
      requiresApproval: false,
      piiHandling: "none",
      auditLogging: true,
      evals: ["ToolPolicyEvals", "SchemaValidationEvals"],
    },
    failureModes: ["Overly permissive policy", "Overly restrictive policy blocks operations", "Schema drift causes tool failures"],
    outputs: ["PolicyDecision", "ApprovalRequirement", "ToolAccessLog"],
  },
]


