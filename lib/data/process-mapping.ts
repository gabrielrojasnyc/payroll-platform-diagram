export type ProcessMappingIconKey =
  | "users"
  | "dollar-sign"
  | "file-text"
  | "calculator"
  | "check-circle-2"
  | "shield-check"
  | "rocket"

export type ProcessMappingLane = "data" | "control" | "agents"

export interface ArchitecturePhaseMapping {
  phase: string
  steps: string[]
  howItHelps: string
  example: string
  /**
   * Which conceptual lanes are involved for this mapping.
   * Used by matrix/timeline visualizations to show where Data/Control/Agents participate.
   */
  lanes: ProcessMappingLane[]
  /**
   * Agent types involved at this point (types only, no named instances).
   */
  agentTypes?: string[]
  /**
   * Optional artifacts touched for this mapping (helps render tooltips/details).
   */
  artifacts?: {
    data?: string[]
    controls?: string[]
  }
  /**
   * Optional architecture components involved (useful for tooltips/graph mode).
   */
  components?: string[]
}

export interface PayrollStep {
  id: string
  name: string
  description: string
  iconKey: ProcessMappingIconKey
  realExample: {
    scenario: string
    input: string
    process: string
    output: string
  }
  architecturePhases: ArchitecturePhaseMapping[]
}

export const payrollToArchitectureMapping: PayrollStep[] = [
  {
    id: "collect-data",
    name: "1. Collect Employee Data",
    description: "Gather time worked, rates, benefits enrollment, tax forms",
    iconKey: "users",
    realExample: {
      scenario: "Sarah Johnson, Software Engineer, worked 45 hours this week",
      input: "Time card: 40 regular hours + 5 overtime hours, Rate: $50/hr, 401k: 6%, Health insurance: $200/mo",
      process: "System collects data from ADP time tracking, benefits portal, and HRIS",
      output: "Complete employee record with all inputs validated and timestamped",
    },
    architecturePhases: [
      {
        phase: "Foundation",
        steps: ["Step 1: Requirements & Scope", "Step 2: Data Snapshot"],
        howItHelps:
          "Establishes data sources and creates immutable snapshots of employee records, time cards, and benefit elections",
        example:
          "At 11:59 PM on pay period close, system creates snapshot: Sarah's W-4 shows 'Married, 2 allowances', 401k election: 6%, health plan: PPO Family. This snapshot is immutable—even if Sarah changes her W-4 tomorrow, this paycheck uses today's values.",
        lanes: ["data"],
        artifacts: {
          data: ["EmployeeRecordSnapshot", "TimecardSnapshot", "BenefitsElectionSnapshot", "TaxFormSnapshot"],
        },
        components: ["SnapshotService", "SourceConnectors", "ImmutableStore"],
      },
      {
        phase: "Data Layer",
        steps: ["Step 3: Unified Payroll Schema", "Step 4: Observability"],
        howItHelps:
          "Provides standardized schema for all employee data and monitoring to detect missing or corrupt data",
        example:
          "Time data from ADP (45 hours) is transformed into unified schema. System detects Sarah's manager hasn't approved overtime yet and sends alert: 'Timecard approval required for Sarah J. - 5 OT hours pending'",
        lanes: ["data", "control"],
        artifacts: {
          data: ["UnifiedPayrollSchema", "TimeEntry", "BenefitsEnrollment"],
          controls: ["DataQualityAlert", "ApprovalPendingSignal"],
        },
        components: ["SchemaRegistry", "IngestionPipelines", "ObservabilityDashboard"],
      },
    ],
  },
  {
    id: "calc-gross",
    name: "2. Calculate Gross Earnings",
    description: "Base salary + overtime + bonuses + commissions",
    iconKey: "dollar-sign",
    realExample: {
      scenario: "Calculate Sarah's gross pay including overtime premium",
      input: "40 regular hours × $50/hr, 5 OT hours × $75/hr (1.5x rate)",
      process: "System calculates: Regular: $2,000 + Overtime: $375 = Gross: $2,375",
      output: "Gross earnings: $2,375 with breakdown showing regular vs overtime",
    },
    architecturePhases: [
      {
        phase: "Orchestration",
        steps: ["Step 5: DAG or Workflow Engine"],
        howItHelps:
          "Orchestrates calculation sequence: base pay → overtime → bonuses → commissions with dependency management",
        example:
          "DAG runs: Step 1: Calculate regular hours (40 × $50 = $2,000). Step 2: Calculate OT premium (5 × $50 × 1.5 = $375). Step 3: Sum gross ($2,375). Each step depends on previous completion and validates inputs before proceeding.",
        lanes: ["control"],
        artifacts: {
          controls: ["PayrollRunDAG", "TaskDependencies", "RetriesAndBackoffPolicy"],
        },
        components: ["WorkflowEngine", "TaskQueue", "RunStateStore"],
      },
      {
        phase: "Agents",
        steps: ["Step 11: Agentic Calculation Layer"],
        howItHelps:
          "AI agents validate calculations, detect anomalies, and suggest corrections for unusual pay scenarios",
        example:
          "Agent detects: 'Sarah's gross pay increased 18% from last period. Expected range: -5% to +10%.' Agent reviews: OT hours approved ✓, Rate unchanged ✓, Calculation correct ✓. Flags for HR review: 'Unusual OT spike—verify workload.'",
        lanes: ["agents"],
        agentTypes: ["CalculationValidationAgent", "AnomalyDetectionAgent"],
        artifacts: {
          data: ["GrossPayBreakdown", "PriorPeriodEarnings"],
          controls: ["ReviewFlag", "HRReviewTicket"],
        },
        components: ["AgentRuntime", "PolicyBoundTooling", "AuditLog"],
      },
    ],
  },
  {
    id: "pre-tax-deductions",
    name: "3. Apply Pre-Tax Deductions",
    description: "401(k), health insurance, HSA, FSA contributions",
    iconKey: "file-text",
    realExample: {
      scenario: "Deduct Sarah's retirement and health insurance",
      input: "Gross: $2,375, 401k: 6%, Health insurance: $200/mo (semi-monthly: $100)",
      process: "System calculates: 401k: $142.50, Health: $100 = Total pre-tax: $242.50",
      output: "Taxable income: $2,132.50 (gross minus pre-tax deductions)",
    },
    architecturePhases: [
      {
        phase: "Controls",
        steps: ["Step 6: Policy & Business Rules", "Step 7: Exception Handling"],
        howItHelps:
          "Enforces deduction limits, eligibility rules, and catches exceptions like missing benefit elections",
        example:
          "Rule engine checks: 401k annual limit ($23,000 in 2024). Sarah's YTD: $5,700. This period: $142.50. Remaining: $17,157.50 ✓ Within limits. Health insurance: Active enrollment verified ✓. Pre-tax treatment: Eligible ✓.",
        lanes: ["control"],
        artifacts: {
          data: ["BenefitsElection", "ContributionLimits", "YTDContributions"],
          controls: ["RulesetVersion", "EligibilityDecision", "ExceptionRoute"],
        },
        components: ["RuleEngine", "ExceptionRouter", "PolicyStore"],
      },
      {
        phase: "Agents",
        steps: ["Step 11: Agentic Calculation Layer"],
        howItHelps: "Agents verify contribution limits, flag over-contributions, and recommend adjustments",
        example:
          "Agent optimization suggestion: 'Sarah is contributing 6% ($142.50). Employer match maxes at 5% ($118.75). Consider reducing to 5% and directing excess to Roth 401k for tax diversification.'",
        lanes: ["agents"],
        agentTypes: ["ContributionGuardAgent", "BenefitsEligibilityAgent"],
        artifacts: {
          data: ["DeductionLineItems", "EmployerMatchPolicy"],
          controls: ["RecommendationNote", "OverContributionFlag"],
        },
        components: ["AgentRuntime", "KnowledgeBase", "AuditLog"],
      },
    ],
  },
  {
    id: "calc-taxes",
    name: "4. Calculate Tax Withholding",
    description: "Federal, state, local, FICA (Social Security + Medicare)",
    iconKey: "calculator",
    realExample: {
      scenario: "Calculate all tax withholdings for Sarah",
      input: "Taxable income: $2,132.50, W-4: Married filing jointly, 2 allowances, California resident",
      process: "Federal: $298, CA State: $85, Social Security: $147, Medicare: $34 = Total taxes: $564",
      output: "After-tax amount: $1,568.50 (before post-tax deductions)",
    },
    architecturePhases: [
      {
        phase: "Foundation",
        steps: ["Step 2: Data Snapshot"],
        howItHelps: "Captures W-4 forms, state tax elections, and exemptions at point-in-time",
        example:
          "Snapshot captures: Federal W-4 (2024 form, submitted 1/15/2024): Married filing jointly, Step 3: 2 dependents ($4,000 credit). California DE-4: Married with 2 allowances. SDI: Not exempt.",
        lanes: ["data"],
        artifacts: {
          data: ["W4Snapshot", "StateWithholdingElectionSnapshot", "ExemptionSnapshot"],
        },
        components: ["SnapshotService", "ComplianceDataVault"],
      },
      {
        phase: "Controls",
        steps: ["Step 6: Policy & Business Rules"],
        howItHelps: "Applies IRS tax tables, state withholding rules, and local tax rates automatically",
        example:
          "System applies: 2024 IRS Publication 15-T tables based on $2,132.50 taxable, married, semi-monthly payroll = $298 federal. California 2024 withholding schedules for married, 2 allowances = $85. FICA: 6.2% SS + 1.45% Medicare = $181.",
        lanes: ["control"],
        artifacts: {
          data: ["TaxableWages", "FICABase"],
          controls: ["TaxTableVersion", "WithholdingDecision"],
        },
        components: ["TaxRulesEngine", "RateTableStore", "PolicyStore"],
      },
      {
        phase: "Safety & Governance",
        steps: ["Step 13: Compliance Layer"],
        howItHelps: "Ensures calculations meet IRS, DOL, and state regulatory requirements with audit trails",
        example:
          "Audit trail generated: Federal tax calculated using 2024 IRS tables (last updated: 1/1/2024). W-4 on file dated 1/15/2024. Calculation reviewed and approved by payroll system v2.3.1. Compliant with IRS Notice 1036.",
        lanes: ["control"],
        artifacts: {
          controls: ["ComplianceEvidence", "AuditTrail", "RegulationMapping"],
        },
        components: ["ComplianceLayer", "AuditLog", "EvidenceStore"],
      },
    ],
  },
  {
    id: "post-tax-deductions",
    name: "5. Apply Post-Tax Deductions",
    description: "Garnishments, union dues, charitable contributions",
    iconKey: "file-text",
    realExample: {
      scenario: "Apply Sarah's charitable contribution",
      input: "After-tax amount: $1,568.50, United Way contribution: $25/paycheck",
      process: "System deducts $25 post-tax charitable contribution",
      output: "Amount after post-tax deductions: $1,543.50",
    },
    architecturePhases: [
      {
        phase: "Controls",
        steps: ["Step 7: Exception Handling", "Step 8: Human-in-the-Loop"],
        howItHelps: "Routes complex garnishment orders to payroll specialists for review and approval",
        example:
          "Example: John Doe receives court-ordered garnishment (25% disposable income, max $500/period). System calculates disposable income, applies federal/state exemptions, computes garnishment amount. Routed to specialist: 'Verify garnishment calculation meets CCPA limits.'",
        lanes: ["control"],
        artifacts: {
          data: ["GarnishmentOrder", "DisposableIncome", "ExemptionRules"],
          controls: ["ReviewQueueItem", "ApprovalDecision"],
        },
        components: ["ExceptionRouter", "ReviewQueue", "PolicyStore"],
      },
      {
        phase: "Orchestration",
        steps: ["Step 5: DAG or Workflow Engine"],
        howItHelps: "Manages priority order for multiple garnishments and ensures proper sequencing",
        example:
          "Priority workflow: 1) Child support garnishment (highest priority), 2) Federal tax levy, 3) Student loan garnishment, 4) Credit card garnishment. System calculates each in sequence, ensuring disposable income limits aren't exceeded.",
        lanes: ["control"],
        artifacts: {
          controls: ["PriorityOrderPolicy", "SequentialWorkflow", "LimitEnforcementChecks"],
        },
        components: ["WorkflowEngine", "RuleEngine", "RunStateStore"],
      },
    ],
  },
  {
    id: "calc-net",
    name: "6. Calculate Net Pay",
    description: "Final take-home amount after all deductions and taxes",
    iconKey: "check-circle-2",
    realExample: {
      scenario: "Final net pay calculation for Sarah",
      input: "Gross: $2,375, Pre-tax: -$242.50, Taxes: -$564, Post-tax: -$25",
      process: "Net Pay = $2,375 - $242.50 - $564 - $25 = $1,543.50",
      output: "Sarah's net pay: $1,543.50 (direct deposited to checking account)",
    },
    architecturePhases: [
      {
        phase: "Agents",
        steps: ["Step 11: Agentic Calculation Layer"],
        howItHelps: "Final validation that net pay is reasonable, no negative amounts, and matches expected ranges",
        example:
          "Agent performs final checks: Net pay $1,543.50 is 65% of gross (expected: 60-75% ✓). Compare to last period: $1,487 (3.8% increase, consistent with OT ✓). No negative values ✓. All deductions sum correctly ✓. Ready for approval.",
        lanes: ["agents"],
        agentTypes: ["NetPayValidationAgent", "CalculationValidationAgent"],
        artifacts: {
          data: ["NetPay", "GrossPay", "DeductionSummary", "PriorPeriodNetPay"],
          controls: ["ApprovalReadySignal", "AnomalyFlag"],
        },
        components: ["AgentRuntime", "PolicyBoundTooling", "AuditLog"],
      },
      {
        phase: "Data Layer",
        steps: ["Step 4: Observability & Monitoring"],
        howItHelps: "Tracks calculation performance, errors, and provides real-time alerts for anomalies",
        example:
          "Dashboard shows: 2,847 employees processed, 2,843 auto-approved (99.86%), 4 flagged for review (0.14%). Average processing time: 1.2 seconds/employee. Zero calculation errors. Alert: '3 employees have net pay <$100—verify hours worked.'",
        lanes: ["data", "control"],
        artifacts: {
          data: ["RunMetrics", "ErrorRates", "AnomalyEvents"],
          controls: ["AlertPolicy", "SLOBudget"],
        },
        components: ["MetricsPipeline", "ObservabilityDashboard", "AlertingService"],
      },
    ],
  },
  {
    id: "validate-review",
    name: "7. Validate & Review",
    description: "Audit calculations, check for errors, review exceptions",
    iconKey: "shield-check",
    realExample: {
      scenario: "Payroll manager reviews batch before final approval",
      input: "2,847 processed paychecks, 4 flagged exceptions, $4.2M total payroll",
      process: "System generates summary report, highlights variances, presents exceptions for review",
      output: "Manager approves 2,843, sends 4 exceptions back for correction",
    },
    architecturePhases: [
      {
        phase: "Controls",
        steps: ["Step 8: Human-in-the-Loop", "Step 9: Approval Gates"],
        howItHelps: "Routes exceptions to specialists and requires manager approval for large variances",
        example:
          "Exception routing: Employee #1847 shows 200% salary increase (promotion not in system)—routed to HR. Employee #2103 has negative net pay (excess garnishments)—routed to payroll specialist. Manager dashboard shows: Total payroll variance from forecast: +2.3% (within ±5% tolerance).",
        lanes: ["control"],
        artifacts: {
          data: ["VarianceReport", "ExceptionCases"],
          controls: ["ApprovalGate", "EscalationRoute", "DecisionRecord"],
        },
        components: ["ApprovalService", "ReviewQueue", "ExceptionRouter"],
      },
      {
        phase: "Safety & Governance",
        steps: ["Step 12: Agent Testing & Evals", "Step 13: Compliance Layer"],
        howItHelps: "Runs automated tests on calculations and maintains compliance audit trails",
        example:
          "Automated tests run on 100% of paychecks: Gross pay calculations: 100% pass. Tax withholding: 100% pass. FLSA overtime compliance: 100% pass. Minimum wage compliance: 100% pass. Complete audit trail generated for all 2,847 payments.",
        lanes: ["control"],
        artifacts: {
          controls: ["TestRunEvidence", "EvalReports", "AuditTrail"],
        },
        components: ["EvalsRunner", "ComplianceLayer", "EvidenceStore"],
      },
      {
        phase: "Data Layer",
        steps: ["Step 4: Observability & Monitoring"],
        howItHelps: "Provides dashboards showing calculation accuracy, error rates, and processing times",
        example:
          "Real-time dashboard: Processing status: 100% complete. Error rate: 0.14% (4 flagged). Average processing time: 1.2s/employee (target: <2s ✓). Calculation accuracy: 99.86%. Manager approval pending on $4.2M total payroll.",
        lanes: ["data", "control"],
        artifacts: {
          data: ["ProcessingStatus", "AccuracyMetrics", "TimingMetrics"],
          controls: ["AlertPolicy", "ManagerApprovalPending"],
        },
        components: ["ObservabilityDashboard", "MetricsPipeline", "AlertingService"],
      },
    ],
  },
  {
    id: "process-payment",
    name: "8. Process Payment",
    description: "Generate paychecks, direct deposits, pay stubs",
    iconKey: "rocket",
    realExample: {
      scenario: "Execute direct deposit for all approved employees",
      input: "2,843 approved payments, bank file ready, payday: Friday 5 AM",
      process: "System generates ACH file, encrypts, transmits to bank, generates pay stubs",
      output: "All employees receive direct deposit Friday morning, pay stubs available online",
    },
    architecturePhases: [
      {
        phase: "Rollout",
        steps: ["Step 15: Safe Rollout Strategy", "Step 16: Monitoring & Iteration"],
        howItHelps: "Gradual rollout with canary testing ensures payment accuracy before full deployment",
        example:
          "Canary deployment: Process 50 employees first (1.7% of batch). Verify: Bank ACH accepted ✓, Pay stubs generated ✓, No errors ✓. Process next 250 (10% batch). Monitor for 5 minutes—no issues ✓. Full batch processing initiated for remaining 2,543 employees.",
        lanes: ["control"],
        artifacts: {
          controls: ["CanaryBatchPlan", "RolloutMetrics", "RollbackCriteria"],
        },
        components: ["RolloutController", "MonitoringDashboard", "ReleaseManager"],
      },
      {
        phase: "Controls",
        steps: ["Step 9: Approval Gates", "Step 10: Rollback & Recovery"],
        howItHelps: "Final approval before payment processing with ability to rollback if issues detected",
        example:
          "Final approval gate: CFO reviews: Total amount: $4.2M matches forecast ✓. All exceptions resolved ✓. Bank file validated ✓. Approves with 2FA. If error detected: Rollback plan ready—recall ACH file (available until 8 PM), regenerate corrected file, resubmit.",
        lanes: ["control"],
        artifacts: {
          data: ["ACHFile", "PayStubBatch"],
          controls: ["TwoFactorApproval", "RollbackPlan", "BankTransmissionReceipt"],
        },
        components: ["ApprovalService", "PaymentProcessor", "RecoveryOrchestrator"],
      },
    ],
  },
]

