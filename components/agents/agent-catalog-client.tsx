"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { agentsCatalog, type AgentCategory, type AgentTool } from "@/lib/data/agents"
import { payrollToArchitectureMapping } from "@/lib/data/process-mapping"
import type { ProcessMappingLane } from "@/lib/data/process-mapping"
import { AgentFilters } from "./agent-filters"
import { AgentCard } from "./agent-card"
import { Bot } from "lucide-react"
import { useSearchParams } from "next/navigation"

const ALL_LANES: ProcessMappingLane[] = ["data", "control", "agents"]

export function AgentCatalogClient() {
  const searchParams = useSearchParams()
  const [query, setQuery] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<AgentCategory[]>([])
  const [selectedLanes, setSelectedLanes] = useState<ProcessMappingLane[]>([])
  const [selectedTools, setSelectedTools] = useState<AgentTool[]>([])
  const [requiresApprovalOnly, setRequiresApprovalOnly] = useState(false)

  useEffect(() => {
    const q = searchParams.get("q")
    if (!q) return
    setQuery(q)
  }, [searchParams])

  const stepNameById = useMemo(() => {
    const map: Record<string, string> = {}
    for (const s of payrollToArchitectureMapping) map[s.id] = s.name
    return map
  }, [])

  const categories = useMemo(() => {
    const set = new Set<AgentCategory>()
    for (const a of agentsCatalog) set.add(a.category)
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [])

  const tools = useMemo(() => {
    const set = new Set<AgentTool>()
    for (const a of agentsCatalog) {
      a.tools.required.forEach((t) => set.add(t))
      a.tools.optional?.forEach((t) => set.add(t))
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [])

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase()
    return agentsCatalog.filter((a) => {
      const matchesQuery =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.responsibilities.some((r) => r.toLowerCase().includes(q)) ||
        a.tools.required.some((t) => t.toLowerCase().includes(q)) ||
        (a.tools.optional?.some((t) => t.toLowerCase().includes(q)) ?? false)

      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(a.category)
      const matchesLane =
        selectedLanes.length === 0 || selectedLanes.some((l) => a.runsOn.lanes.includes(l))
      const allAgentTools = [...a.tools.required, ...(a.tools.optional ?? [])]
      const matchesTool = selectedTools.length === 0 || selectedTools.some((t) => allAgentTools.includes(t))
      const matchesApproval = !requiresApprovalOnly || Boolean(a.guardrails.requiresApproval)

      return matchesQuery && matchesCategory && matchesLane && matchesTool && matchesApproval
    })
  }, [query, selectedCategories, selectedLanes, selectedTools, requiresApprovalOnly])

  const toggleCategory = (c: AgentCategory) =>
    setSelectedCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))
  const toggleLane = (l: ProcessMappingLane) =>
    setSelectedLanes((prev) => (prev.includes(l) ? prev.filter((x) => x !== l) : [...prev, l]))
  const toggleTool = (t: AgentTool) =>
    setSelectedTools((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]))

  return (
    <div className="min-h-screen bg-background">
      <Header
        breadcrumb={
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-block"
          >
            ← Back to Architecture Roadmap
          </Link>
        }
        title="Agent Catalog"
        description="Agent types required for an end-to-end payroll platform (tools + guardrails included)."
        actions={
          <Link
            href="/process-mapping"
            className="px-3 py-2 rounded-lg border border-border bg-background hover:bg-muted/40 transition-colors text-sm font-medium flex items-center gap-2"
          >
            <Bot className="w-4 h-4" />
            Process Mapping
          </Link>
        }
      />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <Card className="h-fit lg:sticky lg:top-6">
            <CardHeader>
              <CardTitle className="text-base">Filters</CardTitle>
            </CardHeader>
            <CardContent>
              <AgentFilters
                query={query}
                onChangeQuery={setQuery}
                categories={categories}
                selectedCategories={selectedCategories}
                onToggleCategory={toggleCategory}
                lanes={ALL_LANES}
                selectedLanes={selectedLanes}
                onToggleLane={toggleLane}
                tools={tools}
                selectedTools={selectedTools}
                onToggleTool={toggleTool}
                requiresApprovalOnly={requiresApprovalOnly}
                onToggleRequiresApprovalOnly={() => setRequiresApprovalOnly((v) => !v)}
              />
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm text-muted-foreground">
                Showing <span className="font-medium text-foreground">{filteredAgents.length}</span> of{" "}
                <span className="font-medium text-foreground">{agentsCatalog.length}</span> agent types
              </div>
              <button
                onClick={() => {
                  setQuery("")
                  setSelectedCategories([])
                  setSelectedLanes([])
                  setSelectedTools([])
                  setRequiresApprovalOnly(false)
                }}
                className="text-xs px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted/40 transition-colors"
              >
                Reset
              </button>
            </div>

            {filteredAgents.length ? (
              <div className="space-y-4">
                {filteredAgents.map((a) => (
                  <AgentCard key={a.id} agent={a} stepNameById={stepNameById} />
                ))}
              </div>
            ) : (
              <Card className="bg-muted/20">
                <div className="px-6 py-8 text-center">
                  <div className="text-sm font-medium">No results</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    Try clearing filters or searching for a tool (e.g., PolicyEngine, AuditLog).
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}


