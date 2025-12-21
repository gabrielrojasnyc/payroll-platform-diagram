import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type ValuePropRow = {
  dimension: string
  manual: string[]
  agentic: string[]
}

const VALUE_PROP_ROWS: ValuePropRow[] = [
  {
    dimension: "Inputs & data quality",
    manual: ["Chasing missing time/benefits changes via email + spreadsheets", "Late corrections discovered after payroll runs"],
    agentic: ["Immutable run snapshot + deterministic validations before calculation", "Missing/invalid inputs become tracked exceptions"],
  },
  {
    dimension: "Tax/benefit rule changes",
    manual: ["Manual table lookups and config edits", "High risk of stale tables across jurisdictions"],
    agentic: ["Versioned rate/tax tables with provenance + effective dates", "Agents propose changes; controls gate what can ship"],
  },
  {
    dimension: "Calculation execution",
    manual: ["Batch spreadsheets + point fixes", "Hard to reproduce a run exactly"],
    agentic: ["Reproducible engine execution against a frozen snapshot", "Deterministic outputs; agentic assistance for setup + diagnostics"],
  },
  {
    dimension: "Exceptions & investigations",
    manual: ["Tribal knowledge + ad-hoc queries", "Long lead times to isolate root cause"],
    agentic: ["Structured evidence + explainable decision trail", "Agents summarize deltas, likely causes, and remediation options"],
  },
  {
    dimension: "Approvals & controls",
    manual: ["Sign-offs via email/Slack; inconsistent checklists", "Policy enforcement is manual and uneven"],
    agentic: ["Policy gates (SoD, thresholds, anomaly checks) enforced by the platform", "Human approvals become explicit, auditable steps"],
  },
  {
    dimension: "Audit & compliance posture",
    manual: ["Reconstructing “why” after the fact is slow", "Evidence scattered across systems and people"],
    agentic: ["Tamper-evident run artifacts (inputs, tables, decisions, approvals)", "Audit-ready by default; replayable runs"],
  },
  {
    dimension: "Cycle time & throughput",
    manual: ["Payroll close dominated by coordination + rework", "Scaling requires more operators"],
    agentic: ["Parallelizable workflows with automated checks and routing", "Scale via software; humans focus on exceptions"],
  },
  {
    dimension: "Cost & risk profile",
    manual: ["Higher operational load + error-driven remediation costs", "Key-person risk; brittle processes"],
    agentic: ["Lower manual touch for steady state; fewer high-severity mistakes", "Controls reduce blast radius; knowledge is codified"],
  },
  {
    dimension: "Employee experience",
    manual: ["Slower resolution for pay issues; inconsistent explanations", "Limited transparency into calculations"],
    agentic: ["Faster, better explanations with citations to inputs/tables", "Clear ticketing + status for exceptions"],
  },
]

export function ValuePropTable() {
  return (
    <Card className="dark:bg-slate-900 dark:border-slate-800">
      <CardHeader className="pb-0">
        <CardTitle className="text-lg">Value Proposition: Manual vs. Agentic Payroll</CardTitle>
        <CardDescription>
          Agentic payroll isn’t “AI does payroll”—it’s deterministic controls + immutable inputs, with agents accelerating setup,
          investigations, and governance.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto rounded-lg border border-border">
          <table className="w-full text-sm border-separate border-spacing-0">
            <thead className="sticky top-0 z-10 bg-background">
              <tr>
                <th className="text-left font-medium border-b border-border px-3 py-2 w-[220px]">Dimension</th>
                <th className="text-left font-medium border-b border-border px-3 py-2 min-w-[360px]">Manual payroll</th>
                <th className="text-left font-medium border-b border-border px-3 py-2 min-w-[360px]">
                  Agentic payroll (controls + agents)
                </th>
              </tr>
            </thead>
            <tbody>
              {VALUE_PROP_ROWS.map((row, idx) => (
                <tr key={row.dimension} className={idx % 2 === 0 ? "bg-muted/20" : "bg-background"}>
                  <td className="align-top border-b border-border px-3 py-3 font-medium">{row.dimension}</td>
                  <td className="align-top border-b border-border px-3 py-3">
                    <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                      {row.manual.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="align-top border-b border-border px-3 py-3">
                    <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                      {row.agentic.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}


