"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DollarSign,
  Calculator,
  Minus,
  Shield,
  TrendingDown,
  Check,
  ChevronRight,
  Info,
  ArrowRight,
  Sparkles,
  Zap,
  Target,
  Bot,
  ChevronDown,
} from "lucide-react"

interface CalculationStep {
  id: string
  title: string
  icon: React.ReactNode
  description: string
  formula: string
  components: string[]
  example: {
    input: string
    output: string
  }
  dependencies: string[]
  color: string
  bgColor: string
  borderColor: string
  agentAssistance: {
    automation: string[]
    accuracy: string[]
    efficiency: string[]
  }
}

const calculationSteps: CalculationStep[] = [
  {
    id: "gross-earnings",
    title: "1. Calculate Gross Earnings",
    icon: <DollarSign className="w-5 h-5" />,
    description: "Total compensation before any deductions or taxes",
    formula: "Gross Pay = Base Salary + Overtime + Bonuses + Commissions + Other Earnings",
    components: [
      "Base Salary/Hourly Rate × Hours Worked",
      "Overtime Hours × Overtime Rate (typically 1.5×)",
      "Performance Bonuses",
      "Sales Commissions",
      "Shift Differentials",
      "Holiday Pay",
      "Allowances (car, phone, etc.)",
    ],
    example: {
      input: "$50/hr × 80hrs + $200 OT + $500 bonus",
      output: "$4,700 Gross Earnings",
    },
    dependencies: [],
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    agentAssistance: {
      automation: [
        "Auto-imports timesheet data from HR systems",
        "Calculates overtime rates based on labor rules",
        "Aggregates variable compensation from multiple sources",
        "Validates pay rates against employment contracts",
      ],
      accuracy: [
        "Detects missing time entries or anomalies",
        "Cross-references with work schedules",
        "Flags discrepancies in overtime calculations",
        "Ensures compliance with minimum wage laws",
      ],
      efficiency: [
        "Reduces manual data entry by 95%",
        "Processes earnings in real-time",
        "Handles complex pay structures automatically",
        "Eliminates calculation errors from manual input",
      ],
    },
  },
  {
    id: "pre-tax-deductions",
    title: "2. Subtract Pre-Tax Deductions",
    icon: <Minus className="w-5 h-5" />,
    description: "Deductions that reduce taxable income (taken before tax calculation)",
    formula: "Taxable Income = Gross Pay - Pre-Tax Deductions",
    components: [
      "401(k) / Retirement Contributions",
      "Health Insurance Premiums",
      "Dental/Vision Insurance",
      "Health Savings Account (HSA)",
      "Flexible Spending Account (FSA)",
      "Commuter Benefits",
      "Dependent Care FSA",
    ],
    example: {
      input: "$4,700 - $300 (401k) - $150 (health ins)",
      output: "$4,250 Taxable Income",
    },
    dependencies: ["gross-earnings"],
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    agentAssistance: {
      automation: [
        "Pulls deduction elections from benefits system",
        "Applies percentage-based deductions automatically",
        "Tracks contribution limits (401k, HSA, FSA)",
        "Updates deductions when benefits change",
      ],
      accuracy: [
        "Prevents over-contribution to capped accounts",
        "Validates deduction eligibility per employee",
        "Ensures catch-up contributions for age 50+",
        "Monitors IRS annual limit changes",
      ],
      efficiency: [
        "Eliminates manual deduction tracking",
        "Processes multiple benefit elections simultaneously",
        "Handles mid-year benefit changes automatically",
        "Reduces processing time by 80%",
      ],
    },
  },
  {
    id: "tax-withholding",
    title: "3. Calculate Tax Withholding",
    icon: <Shield className="w-5 h-5" />,
    description: "Mandatory tax deductions based on taxable income",
    formula: "Total Taxes = Federal Tax + State Tax + Local Tax + FICA",
    components: [
      "Federal Income Tax (based on W-4 & tax brackets)",
      "State Income Tax (varies by state)",
      "Local/City Tax (if applicable)",
      "Social Security Tax (6.2% up to wage base)",
      "Medicare Tax (1.45%)",
      "Additional Medicare Tax (0.9% over threshold)",
    ],
    example: {
      input: "$4,250 taxable × rates",
      output: "$850 Total Taxes",
    },
    dependencies: ["pre-tax-deductions"],
    color: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    agentAssistance: {
      automation: [
        "Applies current federal/state tax tables automatically",
        "Calculates multi-state taxation for remote workers",
        "Handles FICA wage base limits dynamically",
        "Updates tax rates when regulations change",
      ],
      accuracy: [
        "Uses IRS Publication 15-T algorithms",
        "Prevents under/over-withholding based on W-4",
        "Validates tax calculations across jurisdictions",
        "Ensures compliance with latest tax code updates",
      ],
      efficiency: [
        "Processes complex tax scenarios in milliseconds",
        "Eliminates manual tax table lookups",
        "Handles supplemental wage taxation automatically",
        "Reduces tax calculation errors to near zero",
      ],
    },
  },
  {
    id: "post-tax-deductions",
    title: "4. Subtract Post-Tax Deductions",
    icon: <TrendingDown className="w-5 h-5" />,
    description: "Deductions taken after taxes are calculated",
    formula: "After-Tax Income = (Gross Pay - Pre-Tax Deductions - Taxes) - Post-Tax Deductions",
    components: [
      "Roth 401(k) Contributions",
      "Wage Garnishments",
      "Child Support Payments",
      "Union Dues",
      "Charitable Contributions",
      "Life Insurance (if not pre-tax)",
      "Disability Insurance (if not pre-tax)",
    ],
    example: {
      input: "$3,400 - $100 (union dues) - $50 (life ins)",
      output: "$3,250 After Deductions",
    },
    dependencies: ["tax-withholding"],
    color: "text-purple-700",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    agentAssistance: {
      automation: [
        "Applies garnishment orders from court documents",
        "Enforces garnishment priority rules automatically",
        "Tracks garnishment balances and payoff dates",
        "Manages multiple concurrent garnishments",
      ],
      accuracy: [
        "Ensures garnishments never exceed legal limits",
        "Validates child support calculation methods",
        "Prevents over-deduction when pay is insufficient",
        "Applies protected earnings calculations",
      ],
      efficiency: [
        "Automates complex garnishment hierarchy",
        "Eliminates manual garnishment tracking",
        "Generates compliance reports automatically",
        "Reduces garnishment errors by 90%",
      ],
    },
  },
  {
    id: "net-pay",
    title: "5. Arrive at Net Pay (Take-Home)",
    icon: <Check className="w-5 h-5" />,
    description: "Final amount deposited to employee's account",
    formula: "Net Pay = Gross Pay - All Deductions - All Taxes",
    components: [
      "Final calculation verification",
      "Rounding adjustments (if needed)",
      "Direct deposit allocation",
      "Pay stub generation",
      "Record retention",
    ],
    example: {
      input: "All calculations complete",
      output: "$3,250 Net Pay (Take-Home)",
    },
    dependencies: ["post-tax-deductions"],
    color: "text-indigo-700",
    bgColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
    agentAssistance: {
      automation: [
        "Generates pay stubs with full calculation breakdown",
        "Initiates direct deposit transactions automatically",
        "Allocates net pay across multiple bank accounts",
        "Creates audit trail for compliance",
      ],
      accuracy: [
        "Validates final net pay against business rules",
        "Detects negative net pay scenarios",
        "Verifies bank account information",
        "Cross-checks all calculation steps",
      ],
      efficiency: [
        "Completes entire payroll cycle in minutes",
        "Eliminates manual pay stub creation",
        "Provides real-time payroll insights",
        "Reduces end-to-end processing time by 75%",
      ],
    },
  },
]

export default function PayCalculationFlow() {
  const [expandedStep, setExpandedStep] = useState<string | null>("gross-earnings")
  const [showFormulas, setShowFormulas] = useState(true)
  const [showAgentAssistance, setShowAgentAssistance] = useState(true)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-8 bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-50 rounded-lg">
                  <Calculator className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900">Perfect Pay Calculation Process</h1>
                  <p className="text-sm text-gray-600 mt-1">Step-by-step payroll calculation with AI automation</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-md border border-indigo-200">
              <Bot className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-medium text-indigo-700">AI-Enhanced</span>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => setShowFormulas(!showFormulas)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              showFormulas ? "bg-gray-900 text-white" : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            {showFormulas ? "Hide" : "Show"} Formulas
          </button>
          <button
            onClick={() => setShowAgentAssistance(!showAgentAssistance)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              showAgentAssistance
                ? "bg-indigo-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {showAgentAssistance ? "Hide" : "Show"} Agent Assistance
          </button>
        </div>

        <Card className="mb-6 border-gray-200 shadow-sm">
          <CardHeader className="border-b border-gray-200 bg-white">
            <CardTitle className="text-lg font-semibold text-gray-900">Calculation Flow Overview</CardTitle>
            <CardDescription className="text-gray-600">From gross earnings to final take-home pay</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 bg-white">
            <div className="flex items-center justify-between gap-3 overflow-x-auto pb-2">
              {calculationSteps.map((step, index) => (
                <div key={step.id} className="flex items-center flex-shrink-0">
                  <button
                    onClick={() => setExpandedStep(step.id)}
                    className={`flex flex-col items-center p-4 rounded-lg border transition-all min-w-[110px] ${
                      expandedStep === step.id
                        ? "border-indigo-600 bg-indigo-50 shadow-sm"
                        : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${expandedStep === step.id ? "bg-indigo-100" : "bg-gray-100"}`}>
                      <div className={expandedStep === step.id ? "text-indigo-600" : "text-gray-600"}>{step.icon}</div>
                    </div>
                    <span
                      className={`text-xs font-medium mt-2 text-center ${
                        expandedStep === step.id ? "text-indigo-700" : "text-gray-700"
                      }`}
                    >
                      Step {index + 1}
                    </span>
                  </button>
                  {index < calculationSteps.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-gray-300 mx-2 flex-shrink-0" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6 border-gray-200 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-700 font-medium mb-4">Complete Calculation Example</p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Gross Earnings</p>
                  <p className="text-xl font-semibold text-gray-900">$4,700</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400" />
                <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Pre-Tax Deductions</p>
                  <p className="text-xl font-semibold text-gray-900">-$450</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400" />
                <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Taxes</p>
                  <p className="text-xl font-semibold text-gray-900">-$850</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400" />
                <div className="bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Post-Tax Deductions</p>
                  <p className="text-xl font-semibold text-gray-900">-$150</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400" />
                <div className="bg-indigo-600 rounded-lg px-4 py-3 shadow-sm">
                  <p className="text-xs text-indigo-200 mb-1">Net Pay</p>
                  <p className="text-xl font-bold text-white">$3,250</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          {calculationSteps.map((step, index) => {
            const isExpanded = expandedStep === step.id
            const prevStep = index > 0 ? calculationSteps[index - 1] : null

            return (
              <div key={step.id}>
                {/* Dependency Indicator */}
                {prevStep && (
                  <div className="flex justify-center py-2">
                    <ChevronDown className="w-5 h-5 text-gray-300" />
                  </div>
                )}

                {/* Step Card */}
                <Card
                  className={`overflow-hidden transition-all shadow-sm ${
                    isExpanded ? "border-indigo-600 shadow-md" : "border-gray-200"
                  }`}
                >
                  <CardHeader
                    className={`cursor-pointer bg-white hover:bg-gray-50 transition-colors ${
                      isExpanded ? "border-b border-gray-200" : ""
                    }`}
                    onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${isExpanded ? "bg-indigo-50" : "bg-gray-50"}`}>
                          <div className={isExpanded ? "text-indigo-600" : "text-gray-600"}>{step.icon}</div>
                        </div>
                        <div>
                          <CardTitle className="text-base font-semibold text-gray-900">{step.title}</CardTitle>
                          <CardDescription className="mt-1 text-sm text-gray-600">{step.description}</CardDescription>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                      />
                    </div>

                    {/* Formula */}
                    {showFormulas && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
                        <p className="text-xs text-gray-600 font-medium mb-1">Formula:</p>
                        <code className="text-sm text-gray-900 font-mono">{step.formula}</code>
                      </div>
                    )}
                  </CardHeader>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <CardContent className="pt-6 bg-white">
                      <div className="grid md:grid-cols-2 gap-6 mb-6">
                        {/* Components */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 text-sm">Components Included</h4>
                          <ul className="space-y-2">
                            {step.components.map((component, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                                <Check className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                                <span>{component}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Example Calculation */}
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-3 text-sm flex items-center gap-2">
                            <Calculator className="w-4 h-4 text-gray-600" />
                            Example Calculation
                          </h4>
                          <div className="space-y-3">
                            <div className="p-4 bg-gray-50 rounded-md border border-gray-200">
                              <p className="text-xs text-gray-600 font-medium mb-1">Input:</p>
                              <p className="text-sm font-mono text-gray-900">{step.example.input}</p>
                            </div>
                            <div className="p-4 bg-indigo-50 rounded-md border border-indigo-200">
                              <p className="text-xs text-gray-600 font-medium mb-1">Output:</p>
                              <p className="text-lg font-semibold text-indigo-700">{step.example.output}</p>
                            </div>
                          </div>

                          {/* Dependencies */}
                          {step.dependencies.length > 0 && (
                            <div className="mt-4">
                              <p className="text-xs text-gray-600 font-medium mb-2">Depends on:</p>
                              <div className="flex flex-wrap gap-2">
                                {step.dependencies.map((depId) => {
                                  const depStep = calculationSteps.find((s) => s.id === depId)
                                  return (
                                    <button
                                      key={depId}
                                      onClick={() => setExpandedStep(depId)}
                                      className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded text-xs font-medium text-gray-700 border border-gray-200 transition-colors"
                                    >
                                      {depStep?.title}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {showAgentAssistance && (
                        <div className="border-t border-gray-200 pt-6">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                              <Sparkles className="w-5 h-5 text-indigo-600" />
                            </div>
                            <h4 className="font-semibold text-gray-900 text-sm">
                              How Agentic Platform Enhances This Step
                            </h4>
                          </div>

                          <div className="grid md:grid-cols-3 gap-4">
                            {/* Automation */}
                            <div className="bg-white rounded-lg p-4 border border-gray-200">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-blue-50 rounded">
                                  <Zap className="w-4 h-4 text-blue-600" />
                                </div>
                                <h5 className="font-semibold text-gray-900 text-sm">Automation</h5>
                              </div>
                              <ul className="space-y-2">
                                {step.agentAssistance.automation.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Accuracy */}
                            <div className="bg-white rounded-lg p-4 border border-gray-200">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-green-50 rounded">
                                  <Target className="w-4 h-4 text-green-600" />
                                </div>
                                <h5 className="font-semibold text-gray-900 text-sm">Accuracy</h5>
                              </div>
                              <ul className="space-y-2">
                                {step.agentAssistance.accuracy.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-600 mt-1.5 flex-shrink-0" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Efficiency */}
                            <div className="bg-white rounded-lg p-4 border border-gray-200">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-purple-50 rounded">
                                  <Sparkles className="w-4 h-4 text-purple-600" />
                                </div>
                                <h5 className="font-semibold text-gray-900 text-sm">Efficiency</h5>
                              </div>
                              <ul className="space-y-2">
                                {step.agentAssistance.efficiency.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                                    <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5 flex-shrink-0" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              </div>
            )
          })}
        </div>

        <Card className="mt-6 border-gray-200 bg-white shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Info className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Key Principles</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Pre-tax deductions reduce taxable income</strong> - taken before tax calculation
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Post-tax deductions do not reduce taxes</strong> - taken after tax calculation
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Order matters</strong> - calculations must follow the exact sequence for accuracy
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Each step depends on the previous</strong> - errors cascade through the calculation
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Agentic platform streamlines the entire process</strong> - reducing errors, saving time,
                      and ensuring compliance
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
