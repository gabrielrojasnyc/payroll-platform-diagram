export type PayCalculationIconKey =
  | "dollar-sign"
  | "minus"
  | "shield"
  | "trending-down"
  | "check"

export interface CalculationStep {
  id: string
  title: string
  iconKey: PayCalculationIconKey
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

export const calculationSteps: CalculationStep[] = [
  {
    id: "gross-earnings",
    title: "1. Calculate Gross Earnings",
    iconKey: "dollar-sign",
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
    color: "text-emerald-700 dark:text-emerald-400",
    bgColor: "bg-emerald-50 dark:bg-emerald-900/30",
    borderColor: "border-emerald-200 dark:border-emerald-700",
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
    iconKey: "minus",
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
    color: "text-blue-700 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-900/30",
    borderColor: "border-blue-200 dark:border-blue-700",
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
    iconKey: "shield",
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
    color: "text-red-700 dark:text-red-400",
    bgColor: "bg-red-50 dark:bg-red-900/30",
    borderColor: "border-red-200 dark:border-red-700",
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
    iconKey: "trending-down",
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
    color: "text-purple-700 dark:text-purple-400",
    bgColor: "bg-purple-50 dark:bg-purple-900/30",
    borderColor: "border-purple-200 dark:border-purple-700",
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
    iconKey: "check",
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
    color: "text-indigo-700 dark:text-indigo-400",
    bgColor: "bg-indigo-50 dark:bg-indigo-900/30",
    borderColor: "border-indigo-200 dark:border-indigo-700",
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

