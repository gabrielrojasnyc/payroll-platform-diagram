"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { calculationSteps } from "@/lib/data/pay-calculation"
import { getIcon } from "@/lib/icons"
import {
  Calculator,
  ChevronRight,
  Info,
  ArrowRight,
  Sparkles,
  Zap,
  Target,
  Check,
  ChevronDown,
} from "lucide-react"

export function PayCalculationClient() {
  const [expandedStep, setExpandedStep] = useState<string | null>("gross-earnings")
  const [showFormulas, setShowFormulas] = useState(true)
  const [showAgentAssistance, setShowAgentAssistance] = useState(true)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="mb-8 bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-700 p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                  <Calculator className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Perfect Pay Calculation Process</h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Step-by-step payroll calculation with AI automation</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-md border border-indigo-200 dark:border-indigo-700">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">AI-Enhanced</span>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center gap-3">
          <button
            onClick={() => setShowFormulas(!showFormulas)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              showFormulas
                ? "bg-gray-900 dark:bg-slate-100 text-white dark:text-slate-900"
                : "bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700"
            }`}
          >
            {showFormulas ? "Hide" : "Show"} Formulas
          </button>
          <button
            onClick={() => setShowAgentAssistance(!showAgentAssistance)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              showAgentAssistance
                ? "bg-indigo-600 dark:bg-indigo-500 text-white"
                : "bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {showAgentAssistance ? "Hide" : "Show"} Agent Assistance
          </button>
        </div>

        <Card className="mb-6 border-gray-200 dark:border-slate-700 shadow-sm">
          <CardHeader className="border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Calculation Flow Overview</CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-400">From gross earnings to final take-home pay</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3 overflow-x-auto pb-2">
              {calculationSteps.map((step, index) => {
                const icon = getIcon(step.iconKey, "w-5 h-5")
                return (
                  <div key={step.id} className="flex items-center flex-shrink-0">
                    <button
                      onClick={() => setExpandedStep(step.id)}
                      className={`flex flex-col items-center p-4 rounded-lg border transition-all min-w-[110px] ${
                        expandedStep === step.id
                          ? "border-indigo-600 dark:border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 shadow-sm"
                          : "border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-gray-300 dark:hover:border-slate-600 hover:shadow-sm"
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg ${
                          expandedStep === step.id ? "bg-indigo-100 dark:bg-indigo-800" : "bg-gray-100 dark:bg-slate-700"
                        }`}
                      >
                        <div className={expandedStep === step.id ? "text-indigo-600 dark:text-indigo-400" : "text-gray-600 dark:text-gray-400"}>
                          {icon}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-medium mt-2 text-center ${
                          expandedStep === step.id
                            ? "text-indigo-700 dark:text-indigo-300"
                            : "text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        Step {index + 1}
                      </span>
                    </button>
                    {index < calculationSteps.length - 1 && (
                      <ArrowRight className="w-5 h-5 text-gray-300 dark:text-slate-600 mx-2 flex-shrink-0" />
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-gray-700 dark:text-gray-300 font-medium mb-4">Complete Calculation Example</p>
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <div className="bg-gray-50 dark:bg-slate-800 rounded-lg px-4 py-3 border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Gross Earnings</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">$4,700</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 dark:text-slate-600" />
                <div className="bg-gray-50 dark:bg-slate-800 rounded-lg px-4 py-3 border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Pre-Tax Deductions</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">-$450</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 dark:text-slate-600" />
                <div className="bg-gray-50 dark:bg-slate-800 rounded-lg px-4 py-3 border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Taxes</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">-$850</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 dark:text-slate-600" />
                <div className="bg-gray-50 dark:bg-slate-800 rounded-lg px-4 py-3 border border-gray-200 dark:border-slate-700">
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Post-Tax Deductions</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">-$150</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400 dark:text-slate-600" />
                <div className="bg-indigo-600 dark:bg-indigo-500 rounded-lg px-4 py-3 shadow-sm">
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
            const icon = getIcon(step.iconKey, "w-5 h-5")

            return (
              <div key={step.id}>
                {/* Dependency Indicator */}
                {prevStep && (
                  <div className="flex justify-center py-2">
                    <ChevronDown className="w-5 h-5 text-gray-300 dark:text-slate-600" />
                  </div>
                )}

                {/* Step Card */}
                <Card
                  className={`overflow-hidden transition-all shadow-sm ${
                    isExpanded ? "border-indigo-600 dark:border-indigo-500 shadow-md" : "border-gray-200 dark:border-slate-700"
                  }`}
                >
                  <CardHeader
                    className={`cursor-pointer bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors ${
                      isExpanded ? "border-b border-gray-200 dark:border-slate-700" : ""
                    }`}
                    onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-lg ${
                            isExpanded ? "bg-indigo-50 dark:bg-indigo-900/30" : "bg-gray-50 dark:bg-slate-800"
                          }`}
                        >
                          <div className={isExpanded ? "text-indigo-600 dark:text-indigo-400" : "text-gray-600 dark:text-gray-400"}>
                            {icon}
                          </div>
                        </div>
                        <div>
                          <CardTitle className="text-base font-semibold text-gray-900 dark:text-white">{step.title}</CardTitle>
                          <CardDescription className="mt-1 text-sm text-gray-600 dark:text-gray-400">{step.description}</CardDescription>
                        </div>
                      </div>
                      <ChevronRight
                        className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? "rotate-90" : ""}`}
                      />
                    </div>

                    {/* Formula */}
                    {showFormulas && (
                      <div className="mt-4 p-3 bg-gray-50 dark:bg-slate-800 rounded-md border border-gray-200 dark:border-slate-700">
                        <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-1">Formula:</p>
                        <code className="text-sm text-gray-900 dark:text-gray-100 font-mono">{step.formula}</code>
                      </div>
                    )}
                  </CardHeader>

                  {/* Expanded Content */}
                  {isExpanded && (
                    <CardContent className="pt-6 bg-white dark:bg-slate-900">
                      <div className="grid md:grid-cols-2 gap-6 mb-6">
                        {/* Components */}
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Components Included</h4>
                          <ul className="space-y-2">
                            {step.components.map((component, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                                <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                                <span>{component}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Example Calculation */}
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-2">
                            <Calculator className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                            Example Calculation
                          </h4>
                          <div className="space-y-3">
                            <div className="p-4 bg-gray-50 dark:bg-slate-800 rounded-md border border-gray-200 dark:border-slate-700">
                              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-1">Input:</p>
                              <p className="text-sm font-mono text-gray-900 dark:text-gray-100">{step.example.input}</p>
                            </div>
                            <div className={`p-4 ${step.bgColor} rounded-md border ${step.borderColor}`}>
                              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-1">Output:</p>
                              <p className={`text-lg font-semibold ${step.color}`}>{step.example.output}</p>
                            </div>
                          </div>

                          {/* Dependencies */}
                          {step.dependencies.length > 0 && (
                            <div className="mt-4">
                              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium mb-2">Depends on:</p>
                              <div className="flex flex-wrap gap-2">
                                {step.dependencies.map((depId) => {
                                  const depStep = calculationSteps.find((s) => s.id === depId)
                                  return (
                                    <button
                                      key={depId}
                                      onClick={() => setExpandedStep(depId)}
                                      className="px-3 py-1 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 rounded text-xs font-medium text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700 transition-colors"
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
                        <div className="border-t border-gray-200 dark:border-slate-700 pt-6">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg">
                              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                              How Agentic Platform Enhances This Step
                            </h4>
                          </div>

                          <div className="grid md:grid-cols-3 gap-4">
                            {/* Automation */}
                            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-gray-200 dark:border-slate-700">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-blue-50 dark:bg-blue-900/30 rounded">
                                  <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                </div>
                                <h5 className="font-semibold text-gray-900 dark:text-white text-sm">Automation</h5>
                              </div>
                              <ul className="space-y-2">
                                {step.agentAssistance.automation.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 mt-1.5 flex-shrink-0" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Accuracy */}
                            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-gray-200 dark:border-slate-700">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-green-50 dark:bg-green-900/30 rounded">
                                  <Target className="w-4 h-4 text-green-600 dark:text-green-400" />
                                </div>
                                <h5 className="font-semibold text-gray-900 dark:text-white text-sm">Accuracy</h5>
                              </div>
                              <ul className="space-y-2">
                                {step.agentAssistance.accuracy.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-600 dark:bg-green-400 mt-1.5 flex-shrink-0" />
                                    <span>{item}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Efficiency */}
                            <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-gray-200 dark:border-slate-700">
                              <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 bg-purple-50 dark:bg-purple-900/30 rounded">
                                  <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                </div>
                                <h5 className="font-semibold text-gray-900 dark:text-white text-sm">Efficiency</h5>
                              </div>
                              <ul className="space-y-2">
                                {step.agentAssistance.efficiency.map((item, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                                    <div className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400 mt-1.5 flex-shrink-0" />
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

        <Card className="mt-6 border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
                <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Key Principles</h4>
                <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Pre-tax deductions reduce taxable income</strong> - taken before tax calculation
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Post-tax deductions do not reduce taxes</strong> - taken after tax calculation
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Order matters</strong> - calculations must follow the exact sequence for accuracy
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                    <span>
                      <strong>Each step depends on the previous</strong> - errors cascade through the calculation
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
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

