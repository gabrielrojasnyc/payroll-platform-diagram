"use client"

import type React from "react"

import { useState } from "react"
import {
  ChevronRight,
  DollarSign,
  FileText,
  Calculator,
  ShieldCheck,
  CheckCircle2,
  Users,
  Database,
  GitBranch,
  Lock,
  Bot,
  Rocket,
} from "lucide-react"
import Link from "next/link"

interface PayrollStep {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  realExample: {
    scenario: string
    input: string
    process: string
    output: string
  }
  architecturePhases: {
    phase: string
    steps: string[]
    howItHelps: string
    example: string
  }[]
}

const payrollToArchitectureMapping: PayrollStep[] = [
  {
    id: "collect-data",
    name: "1. Collect Employee Data",
    description: "Gather time worked, rates, benefits enrollment, tax forms",
    icon: <Users className="w-6 h-6" />,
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
      },
      {
        phase: "Data Layer",
        steps: ["Step 3: Unified Payroll Schema", "Step 4: Observability"],
        howItHelps:
          "Provides standardized schema for all employee data and monitoring to detect missing or corrupt data",
        example:
          "Time data from ADP (45 hours) is transformed into unified schema. System detects Sarah's manager hasn't approved overtime yet and sends alert: 'Timecard approval required for Sarah J. - 5 OT hours pending'",
      },
    ],
  },
  {
    id: "calc-gross",
    name: "2. Calculate Gross Earnings",
    description: "Base salary + overtime + bonuses + commissions",
    icon: <DollarSign className="w-6 h-6" />,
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
      },
      {
        phase: "Agents",
        steps: ["Step 11: Agentic Calculation Layer"],
        howItHelps:
          "AI agents validate calculations, detect anomalies, and suggest corrections for unusual pay scenarios",
        example:
          "Agent detects: 'Sarah's gross pay increased 18% from last period. Expected range: -5% to +10%.' Agent reviews: OT hours approved ✓, Rate unchanged ✓, Calculation correct ✓. Flags for HR review: 'Unusual OT spike—verify workload.'",
      },
    ],
  },
  {
    id: "pre-tax-deductions",
    name: "3. Apply Pre-Tax Deductions",
    description: "401(k), health insurance, HSA, FSA contributions",
    icon: <FileText className="w-6 h-6" />,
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
      },
      {
        phase: "Agents",
        steps: ["Step 11: Agentic Calculation Layer"],
        howItHelps: "Agents verify contribution limits, flag over-contributions, and recommend adjustments",
        example:
          "Agent optimization suggestion: 'Sarah is contributing 6% ($142.50). Employer match maxes at 5% ($118.75). Consider reducing to 5% and directing excess to Roth 401k for tax diversification.'",
      },
    ],
  },
  {
    id: "calc-taxes",
    name: "4. Calculate Tax Withholding",
    description: "Federal, state, local, FICA (Social Security + Medicare)",
    icon: <Calculator className="w-6 h-6" />,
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
      },
      {
        phase: "Controls",
        steps: ["Step 6: Policy & Business Rules"],
        howItHelps: "Applies IRS tax tables, state withholding rules, and local tax rates automatically",
        example:
          "System applies: 2024 IRS Publication 15-T tables based on $2,132.50 taxable, married, semi-monthly payroll = $298 federal. California 2024 withholding schedules for married, 2 allowances = $85. FICA: 6.2% SS + 1.45% Medicare = $181.",
      },
      {
        phase: "Safety & Governance",
        steps: ["Step 13: Compliance Layer"],
        howItHelps: "Ensures calculations meet IRS, DOL, and state regulatory requirements with audit trails",
        example:
          "Audit trail generated: Federal tax calculated using 2024 IRS tables (last updated: 1/1/2024). W-4 on file dated 1/15/2024. Calculation reviewed and approved by payroll system v2.3.1. Compliant with IRS Notice 1036.",
      },
    ],
  },
  {
    id: "post-tax-deductions",
    name: "5. Apply Post-Tax Deductions",
    description: "Garnishments, union dues, charitable contributions",
    icon: <FileText className="w-6 h-6" />,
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
      },
      {
        phase: "Orchestration",
        steps: ["Step 5: DAG or Workflow Engine"],
        howItHelps: "Manages priority order for multiple garnishments and ensures proper sequencing",
        example:
          "Priority workflow: 1) Child support garnishment (highest priority), 2) Federal tax levy, 3) Student loan garnishment, 4) Credit card garnishment. System calculates each in sequence, ensuring disposable income limits aren't exceeded.",
      },
    ],
  },
  {
    id: "calc-net",
    name: "6. Calculate Net Pay",
    description: "Final take-home amount after all deductions and taxes",
    icon: <CheckCircle2 className="w-6 h-6" />,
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
      },
      {
        phase: "Data Layer",
        steps: ["Step 4: Observability & Monitoring"],
        howItHelps: "Tracks calculation performance, errors, and provides real-time alerts for anomalies",
        example:
          "Dashboard shows: 2,847 employees processed, 2,843 auto-approved (99.86%), 4 flagged for review (0.14%). Average processing time: 1.2 seconds/employee. Zero calculation errors. Alert: '3 employees have net pay <$100—verify hours worked.'",
      },
    ],
  },
  {
    id: "validate-review",
    name: "7. Validate & Review",
    description: "Audit calculations, check for errors, review exceptions",
    icon: <ShieldCheck className="w-6 h-6" />,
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
      },
      {
        phase: "Safety & Governance",
        steps: ["Step 12: Agent Testing & Evals", "Step 13: Compliance Layer"],
        howItHelps: "Runs automated tests on calculations and maintains compliance audit trails",
        example:
          "Automated tests run on 100% of paychecks: Gross pay calculations: 100% pass. Tax withholding: 100% pass. FLSA overtime compliance: 100% pass. Minimum wage compliance: 100% pass. Complete audit trail generated for all 2,847 payments.",
      },
      {
        phase: "Data Layer",
        steps: ["Step 4: Observability & Monitoring"],
        howItHelps: "Provides dashboards showing calculation accuracy, error rates, and processing times",
        example:
          "Real-time dashboard: Processing status: 100% complete. Error rate: 0.14% (4 flagged). Average processing time: 1.2s/employee (target: <2s ✓). Calculation accuracy: 99.86%. Manager approval pending on $4.2M total payroll.",
      },
    ],
  },
  {
    id: "process-payment",
    name: "8. Process Payment",
    description: "Generate paychecks, direct deposits, pay stubs",
    icon: <Rocket className="w-6 h-6" />,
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
      },
      {
        phase: "Controls",
        steps: ["Step 9: Approval Gates", "Step 10: Rollback & Recovery"],
        howItHelps: "Final approval before payment processing with ability to rollback if issues detected",
        example:
          "Final approval gate: CFO reviews: Total amount: $4.2M matches forecast ✓. All exceptions resolved ✓. Bank file validated ✓. Approves with 2FA. If error detected: Rollback plan ready—recall ACH file (available until 8 PM), regenerate corrected file, resubmit.",
      },
    ],
  },
]

export default function ProcessMappingPage() {
  const [selectedStep, setSelectedStep] = useState<string | null>(null)
  const [expandedPhases, setExpandedPhases] = useState<{ [key: string]: boolean }>({})
  const [showExamples, setShowExamples] = useState(true)

  const togglePhase = (stepId: string, phaseIndex: number) => {
    const key = `${stepId}-${phaseIndex}`
    setExpandedPhases((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const phaseIcons = {
    Foundation: <Database className="w-4 h-4" />,
    "Data Layer": <FileText className="w-4 h-4" />,
    Orchestration: <GitBranch className="w-4 h-4" />,
    Controls: <Lock className="w-4 h-4" />,
    Agents: <Bot className="w-4 h-4" />,
    "Safety & Governance": <ShieldCheck className="w-4 h-4" />,
    Rollout: <Rocket className="w-4 h-4" />,
  }

  const phaseColors = {
    Foundation: "bg-slate-50 border-slate-200 text-slate-700",
    "Data Layer": "bg-blue-50 border-blue-200 text-blue-700",
    Orchestration: "bg-cyan-50 border-cyan-200 text-cyan-700",
    Controls: "bg-emerald-50 border-emerald-200 text-emerald-700",
    Agents: "bg-orange-50 border-orange-200 text-orange-700",
    "Safety & Governance": "bg-red-50 border-red-200 text-red-700",
    Rollout: "bg-green-50 border-green-200 text-green-700",
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/" className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-block">
                ← Back to Architecture Roadmap
              </Link>
              <h1 className="text-3xl font-semibold text-gray-900">Payroll Process → Architecture Mapping</h1>
              <p className="text-gray-600 mt-2">
                How each technical phase enables the payroll calculation workflow with real examples
              </p>
            </div>
            <button
              onClick={() => setShowExamples(!showExamples)}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              {showExamples ? "Hide" : "Show"} Examples
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Overview Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-2xl font-semibold text-gray-900">8</div>
            <div className="text-sm text-gray-600">Payroll Process Steps</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-2xl font-semibold text-gray-900">16</div>
            <div className="text-sm text-gray-600">Architecture Components</div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="text-2xl font-semibold text-gray-900">7</div>
            <div className="text-sm text-gray-600">Technical Phases</div>
          </div>
        </div>

        {/* Process Flow with Architecture Mapping */}
        <div className="space-y-4">
          {payrollToArchitectureMapping.map((step) => (
            <div
              key={step.id}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden transition-all hover:shadow-md"
            >
              {/* Step Header */}
              <button
                onClick={() => setSelectedStep(selectedStep === step.id ? null : step.id)}
                className="w-full px-6 py-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-700">
                    {step.icon}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold text-gray-900">{step.name}</div>
                    <div className="text-sm text-gray-600">{step.description}</div>
                  </div>
                </div>
                <ChevronRight
                  className={`w-5 h-5 text-gray-400 transition-transform ${selectedStep === step.id ? "rotate-90" : ""}`}
                />
              </button>

              {/* Expanded Content */}
              {selectedStep === step.id && (
                <div className="border-t border-gray-200 bg-gray-50">
                  {/* Real Example Section */}
                  {showExamples && (
                    <div className="px-6 py-5 bg-blue-50 border-b border-blue-100">
                      <div className="text-sm font-semibold text-blue-900 mb-3">Real-World Example:</div>
                      <div className="space-y-3">
                        <div>
                          <div className="text-xs font-medium text-blue-700 mb-1">Scenario:</div>
                          <div className="text-sm text-blue-900">{step.realExample.scenario}</div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <div className="text-xs font-medium text-blue-700 mb-1">Input:</div>
                            <div className="text-xs text-blue-900">{step.realExample.input}</div>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-blue-700 mb-1">Process:</div>
                            <div className="text-xs text-blue-900">{step.realExample.process}</div>
                          </div>
                          <div>
                            <div className="text-xs font-medium text-blue-700 mb-1">Output:</div>
                            <div className="text-xs text-blue-900">{step.realExample.output}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Architecture Phases */}
                  <div className="px-6 py-5">
                    <div className="text-sm font-medium text-gray-700 mb-4">
                      Architecture Phases Supporting This Step:
                    </div>

                    <div className="space-y-3">
                      {step.architecturePhases.map((phase, phaseIndex) => {
                        const key = `${step.id}-${phaseIndex}`
                        const isExpanded = expandedPhases[key]

                        return (
                          <div
                            key={phaseIndex}
                            className={`rounded-lg border-2 overflow-hidden ${phaseColors[phase.phase as keyof typeof phaseColors]}`}
                          >
                            <button
                              onClick={() => togglePhase(step.id, phaseIndex)}
                              className="w-full px-4 py-3 flex items-center justify-between hover:opacity-80 transition-opacity"
                            >
                              <div className="flex items-center gap-3">
                                <div className="flex-shrink-0">
                                  {phaseIcons[phase.phase as keyof typeof phaseIcons]}
                                </div>
                                <div className="text-left">
                                  <div className="font-medium text-sm">{phase.phase}</div>
                                  <div className="text-xs opacity-75">
                                    {phase.steps.length} step{phase.steps.length > 1 ? "s" : ""}
                                  </div>
                                </div>
                              </div>
                              <ChevronRight
                                className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                              />
                            </button>

                            {isExpanded && (
                              <div className="px-4 pb-4 space-y-3">
                                {/* How It Helps */}
                                <div className="bg-white/50 rounded p-3">
                                  <div className="text-xs font-medium mb-1">How It Helps:</div>
                                  <div className="text-xs opacity-90">{phase.howItHelps}</div>
                                </div>

                                {/* Concrete Example */}
                                {showExamples && (
                                  <div className="bg-white/70 rounded p-3 border-l-2 border-current">
                                    <div className="text-xs font-medium mb-1">Concrete Example:</div>
                                    <div className="text-xs opacity-90 leading-relaxed">{phase.example}</div>
                                  </div>
                                )}

                                {/* Related Steps */}
                                <div className="bg-white/50 rounded p-3">
                                  <div className="text-xs font-medium mb-2">Related Architecture Steps:</div>
                                  <div className="space-y-1">
                                    {phase.steps.map((stepName, idx) => (
                                      <div key={idx} className="text-xs opacity-90 flex items-start gap-2">
                                        <span className="flex-shrink-0">•</span>
                                        <span>{stepName}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">View Complete Architecture Roadmap</h3>
              <p className="text-sm text-gray-600">See all 16 technical steps with timelines and dependencies</p>
            </div>
            <Link
              href="/"
              className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors text-sm font-medium"
            >
              View Roadmap
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
