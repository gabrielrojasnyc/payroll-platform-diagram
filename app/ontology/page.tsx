"use client"

import React from "react"

import { useState, useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import {
  ArrowLeft,
  Users,
  DollarSign,
  FileText,
  TrendingUp,
  Clock,
  Building2,
  Maximize2,
  Filter,
  FileCheck,
  Calculator,
} from "lucide-react"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"

interface Entity {
  id: string
  type:
    | "employee"
    | "contract"
    | "timesheet"
    | "payperiod"
    | "grosspay"
    | "pretax"
    | "taxwithholding"
    | "posttax"
    | "netpay"
    | "costcenter"
  label: string
  size?: number
  color?: string
  data?: Record<string, any>
  group: "input" | "processing" | "output"
}

interface Relationship {
  from: string
  to: string
  label: string
  type: "flow" | "defines" | "calculates"
}

const employees = [
  {
    id: "emp1",
    name: "Sarah Johnson",
    role: "Senior Engineer",
    department: "Engineering",
    salary: 95000,
    hoursWorked: 160,
    overtime: 8,
  },
  {
    id: "emp2",
    name: "Michael Chen",
    role: "Product Manager",
    department: "Product",
    salary: 110000,
    hoursWorked: 160,
    overtime: 0,
  },
  {
    id: "emp3",
    name: "Emily Rodriguez",
    role: "Sales Director",
    department: "Sales",
    salary: 85000,
    hoursWorked: 160,
    overtime: 5,
    commission: 8500,
  },
  {
    id: "emp4",
    name: "James Wilson",
    role: "DevOps Engineer",
    department: "Engineering",
    salary: 92000,
    hoursWorked: 168,
    overtime: 16,
  },
  {
    id: "emp5",
    name: "Lisa Anderson",
    role: "HR Manager",
    department: "HR",
    salary: 78000,
    hoursWorked: 160,
    overtime: 0,
    bonus: 3000,
  },
]

const entityTypes = {
  employee: { color: "bg-blue-500 border-blue-600 text-white", icon: Users, fillColor: "#3b82f6", group: "input" },
  contract: {
    color: "bg-indigo-500 border-indigo-600 text-white",
    icon: FileCheck,
    fillColor: "#6366f1",
    group: "input",
  },
  timesheet: { color: "bg-cyan-500 border-cyan-600 text-white", icon: Clock, fillColor: "#06b6d4", group: "input" },
  payperiod: { color: "bg-teal-500 border-teal-600 text-white", icon: FileText, fillColor: "#14b8a6", group: "input" },
  grosspay: {
    color: "bg-emerald-500 border-emerald-600 text-white",
    icon: Calculator,
    fillColor: "#10b981",
    group: "processing",
  },
  pretax: {
    color: "bg-amber-500 border-amber-600 text-white",
    icon: TrendingUp,
    fillColor: "#f59e0b",
    group: "processing",
  },
  taxwithholding: {
    color: "bg-orange-500 border-orange-600 text-white",
    icon: FileText,
    fillColor: "#f97316",
    group: "processing",
  },
  posttax: {
    color: "bg-red-500 border-red-600 text-white",
    icon: TrendingUp,
    fillColor: "#ef4444",
    group: "processing",
  },
  netpay: {
    color: "bg-green-600 border-green-700 text-white",
    icon: DollarSign,
    fillColor: "#16a34a",
    group: "output",
  },
  costcenter: {
    color: "bg-slate-600 border-slate-700 text-white",
    icon: Building2,
    fillColor: "#475569",
    group: "output",
  },
}

export default function PayrollOntology() {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>("emp1")
  const [showAllRelationships, setShowAllRelationships] = useState(false)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [is3D, setIs3D] = useState(false)
  const [selectedEntityType, setSelectedEntityType] = useState<string | null>(null)
  const [showEdgeLabels, setShowEdgeLabels] = useState(true)
  const canvasRef = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  const [draggedNode, setDraggedNode] = useState<string | null>(null)
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)

  const generateEntitiesForEmployee = (emp: (typeof employees)[0]): Entity[] => {
    const hourlyRate = emp.salary / 2080
    const overtimePay = emp.overtime * hourlyRate * 1.5
    const grossPay = emp.salary / 26 + overtimePay + (emp.commission || 0) + (emp.bonus || 0)

    const federalTax = grossPay * 0.22
    const stateTax = grossPay * 0.05
    const socialSecurity = grossPay * 0.062
    const medicare = grossPay * 0.0145
    const totalTax = federalTax + stateTax + socialSecurity + medicare

    const health = 150
    const retirement = grossPay * 0.06
    const totalPreTax = health + retirement

    const netPay = grossPay - totalPreTax - totalTax

    return [
      {
        id: `emp-${emp.id}`,
        type: "employee",
        label: emp.name,
        group: "input",
        color: entityTypes.employee.fillColor,
        data: {
          role: emp.role,
          department: emp.department,
          baseSalary: `$${emp.salary.toLocaleString()}`,
        },
      },
      {
        id: `contract-${emp.id}`,
        type: "contract",
        label: "Employment Contract",
        group: "input",
        color: entityTypes.contract.fillColor,
        data: {
          baseSalary: `$${emp.salary.toLocaleString()}/year`,
          payFrequency: "Bi-weekly",
          hourlyRate: `$${hourlyRate.toFixed(2)}/hr`,
        },
      },
      {
        id: `timesheet-${emp.id}`,
        type: "timesheet",
        label: "Time Sheet",
        group: "input",
        color: entityTypes.timesheet.fillColor,
        data: {
          regularHours: emp.hoursWorked,
          overtimeHours: emp.overtime,
          totalHours: emp.hoursWorked + emp.overtime,
        },
      },
      {
        id: `period-${emp.id}`,
        type: "payperiod",
        label: "Pay Period",
        group: "input",
        color: entityTypes.payperiod.fillColor,
        data: {
          period: "Dec 1-15, 2025",
          payDate: "Dec 20, 2025",
        },
      },
      {
        id: `gross-${emp.id}`,
        type: "grosspay",
        label: `Gross Pay: $${grossPay.toFixed(2)}`,
        group: "processing",
        color: entityTypes.grosspay.fillColor,
        data: {
          baseEarnings: `$${(emp.salary / 26).toFixed(2)}`,
          overtimeEarnings: `$${overtimePay.toFixed(2)}`,
          bonuses: `$${(emp.bonus || 0).toFixed(2)}`,
          commissions: `$${(emp.commission || 0).toFixed(2)}`,
          total: `$${grossPay.toFixed(2)}`,
        },
      },
      {
        id: `pretax-${emp.id}`,
        type: "pretax",
        label: `Pre-Tax: $${totalPreTax.toFixed(2)}`,
        group: "processing",
        color: entityTypes.pretax.fillColor,
        data: {
          health: `$${health.toFixed(2)}`,
          retirement401k: `$${retirement.toFixed(2)}`,
          total: `$${totalPreTax.toFixed(2)}`,
        },
      },
      {
        id: `tax-${emp.id}`,
        type: "taxwithholding",
        label: `Taxes: $${totalTax.toFixed(2)}`,
        group: "processing",
        color: entityTypes.taxwithholding.fillColor,
        data: {
          federal: `$${federalTax.toFixed(2)}`,
          state: `$${stateTax.toFixed(2)}`,
          socialSecurity: `$${socialSecurity.toFixed(2)}`,
          medicare: `$${medicare.toFixed(2)}`,
          total: `$${totalTax.toFixed(2)}`,
        },
      },
      {
        id: `net-${emp.id}`,
        type: "netpay",
        label: `Net Pay: $${netPay.toFixed(2)}`,
        group: "output",
        color: entityTypes.netpay.fillColor,
        data: {
          grossPay: `$${grossPay.toFixed(2)}`,
          deductions: `$${(totalPreTax + totalTax).toFixed(2)}`,
          netPay: `$${netPay.toFixed(2)}`,
          paymentMethod: "Direct Deposit",
        },
      },
      {
        id: `cost-${emp.id}`,
        type: "costcenter",
        label: `Cost Center: ${emp.department}`,
        group: "output",
        color: entityTypes.costcenter.fillColor,
        data: {
          department: emp.department,
          totalCost: `$${grossPay.toFixed(2)}`,
          budgetCode: `CC-${emp.department.substring(0, 3).toUpperCase()}`,
        },
      },
    ]
  }

  const generateRelationships = (empId: string): Relationship[] => {
    return [
      { from: `emp-${empId}`, to: `contract-${empId}`, label: "works under", type: "defines" },
      { from: `emp-${empId}`, to: `timesheet-${empId}`, label: "submits", type: "flow" },
      { from: `timesheet-${empId}`, to: `period-${empId}`, label: "belongs to", type: "flow" },
      { from: `contract-${empId}`, to: `gross-${empId}`, label: "defines base rate", type: "defines" },
      { from: `timesheet-${empId}`, to: `gross-${empId}`, label: "calculates hours", type: "calculates" },
      { from: `period-${empId}`, to: `gross-${empId}`, label: "determines payment", type: "flow" },
      { from: `gross-${empId}`, to: `pretax-${empId}`, label: "minus", type: "calculates" },
      { from: `pretax-${empId}`, to: `tax-${empId}`, label: "results in taxable", type: "calculates" },
      { from: `tax-${empId}`, to: `net-${empId}`, label: "results in", type: "calculates" },
      { from: `net-${empId}`, to: `cost-${empId}`, label: "allocated to", type: "flow" },
      { from: `emp-${empId}`, to: `net-${empId}`, label: "receives", type: "flow" },
    ]
  }

  const generateNetworkData = () => {
    const allEntities: Entity[] = []
    const allRelationships: Relationship[] = []

    if (showAllRelationships) {
      employees.forEach((emp) => {
        allEntities.push(...generateEntitiesForEmployee(emp))
        allRelationships.push(...generateRelationships(emp.id))
      })
    } else if (selectedEmployee) {
      const selectedEmp = employees.find((e) => e.id === selectedEmployee)
      if (selectedEmp) {
        allEntities.push(...generateEntitiesForEmployee(selectedEmp))
        allRelationships.push(...generateRelationships(selectedEmployee))
      }
    }

    return { entities: allEntities, relationships: allRelationships }
  }

  const { entities, relationships } = generateNetworkData()

  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({})

  useEffect(() => {
    const centerX = 500
    const centerY = 400
    const positions: Record<string, { x: number; y: number }> = {}

    const groups = {
      input: entities.filter((e) => e.group === "input"),
      processing: entities.filter((e) => e.group === "processing"),
      output: entities.filter((e) => e.group === "output"),
    }

    // Input layer (left side)
    groups.input.forEach((entity, idx) => {
      const angle = (idx / groups.input.length) * Math.PI - Math.PI / 2
      positions[entity.id] = {
        x: centerX - 350 + Math.cos(angle) * 100,
        y: centerY + Math.sin(angle) * 180,
      }
    })

    // Processing layer (center)
    groups.processing.forEach((entity, idx) => {
      positions[entity.id] = {
        x: centerX,
        y: centerY - 150 + idx * 100,
      }
    })

    // Output layer (right side)
    groups.output.forEach((entity, idx) => {
      const angle = (idx / groups.output.length) * Math.PI - Math.PI / 2
      positions[entity.id] = {
        x: centerX + 350 + Math.cos(angle) * 80,
        y: centerY + Math.sin(angle) * 120,
      }
    })

    setNodePositions(positions)
  }, [entities.length, showAllRelationships, selectedEmployee])

  const getNodeSize = (entity: Entity) => {
    if (entity.type === "employee") return 90
    if (entity.type === "grosspay" || entity.type === "netpay") return 85
    return 75
  }

  const filteredEntities = selectedEntityType ? entities.filter((e) => e.type === selectedEntityType) : entities

  const filteredRelationships = selectedEntityType
    ? relationships.filter(
        (r) =>
          entities.find((e) => e.id === r.from)?.type === selectedEntityType ||
          entities.find((e) => e.id === r.to)?.type === selectedEntityType,
      )
    : relationships

  const selectedEmp = employees.find((e) => e.id === selectedEmployee)

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation()
    const svg = svgRef.current
    if (!svg) return

    const point = svg.createSVGPoint()
    point.x = e.clientX
    point.y = e.clientY
    const svgPoint = point.matrixTransform(svg.getScreenCTM()?.inverse())

    setDraggedNode(nodeId)
    setDragStart({ x: svgPoint.x / zoom, y: svgPoint.y / zoom })
    setIsDragging(false)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedNode || !svgRef.current || !dragStart) return

    const svg = svgRef.current
    const point = svg.createSVGPoint()
    point.x = e.clientX
    point.y = e.clientY
    const svgPoint = point.matrixTransform(svg.getScreenCTM()?.inverse())

    const currentX = svgPoint.x / zoom
    const currentY = svgPoint.y / zoom

    const dragDistance = Math.sqrt(Math.pow(currentX - dragStart.x, 2) + Math.pow(currentY - dragStart.y, 2))

    if (dragDistance > 5) {
      setIsDragging(true)
    }

    if (isDragging || dragDistance > 5) {
      setNodePositions((prev) => ({
        ...prev,
        [draggedNode]: {
          x: currentX,
          y: currentY,
        },
      }))
    }
  }

  const handleMouseUp = () => {
    if (draggedNode && !isDragging && dragStart) {
      setSelectedNode(draggedNode)
    }
    setDraggedNode(null)
    setDragStart(null)
    setIsDragging(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1600px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 mb-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Roadmap
              </Link>
              <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-1">Payroll Entity Ontology</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Semantic network graph showing payroll calculation flow from employee data to net pay
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowEdgeLabels(!showEdgeLabels)}
                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                  showEdgeLabels
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                {showEdgeLabels ? "Hide" : "Show"} Labels
              </button>
              <button
                onClick={() => setShowAllRelationships(!showAllRelationships)}
                className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm font-medium"
              >
                {showAllRelationships ? "Single Employee" : "All Employees"}
              </button>
              <button className="px-4 py-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors text-sm font-medium">
                Export {entities.length} entities
              </button>
              <ThemeToggle />
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex items-center gap-3 pb-2">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Filter:</span>
            </div>
            <button
              onClick={() => setSelectedEntityType(null)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                selectedEntityType === null
                  ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              All Entities
            </button>
            {Object.entries(entityTypes).map(([type, config]) => {
              const Icon = config.icon
              const count = entities.filter((e) => e.type === type).length
              return (
                <button
                  key={type}
                  onClick={() => setSelectedEntityType(type)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                    selectedEntityType === type
                      ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {type.charAt(0).toUpperCase() + type.slice(1).replace(/([A-Z])/g, " $1")}
                  <span className="text-[10px] opacity-70">({count})</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0 space-y-4">
            <Card className="p-4 dark:bg-slate-900 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Employees</h3>
              <div className="space-y-2">
                {employees.map((emp) => (
                  <button
                    key={emp.id}
                    onClick={() => {
                      setSelectedEmployee(emp.id)
                      setShowAllRelationships(false)
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                      selectedEmployee === emp.id && !showAllRelationships
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100 font-medium"
                        : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <div className="font-medium">{emp.name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">{emp.department}</div>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-4 dark:bg-slate-900 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">Layer Groups</h3>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2 p-2 rounded bg-blue-50 dark:bg-blue-900/30">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Input Layer</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-amber-50 dark:bg-amber-900/30">
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Processing Layer</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded bg-green-50 dark:bg-green-900/30">
                  <div className="w-3 h-3 rounded-full bg-green-600"></div>
                  <span className="text-slate-700 dark:text-slate-300 font-medium">Output Layer</span>
                </div>
              </div>
            </Card>

            <Card className="p-4 dark:bg-slate-900 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center justify-between">
                Graph Stats
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Nodes:</span>
                  <span className="font-medium text-slate-900 dark:text-white">{filteredEntities.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Relationships:</span>
                  <span className="font-medium text-slate-900 dark:text-white">{filteredRelationships.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Employees:</span>
                  <span className="font-medium text-slate-900 dark:text-white">{showAllRelationships ? 5 : 1}</span>
                </div>
              </div>
            </Card>

            {selectedNode && (
              <Card className="p-5 dark:bg-slate-900 dark:border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">Entity Details</h3>
                  <button onClick={() => setSelectedNode(null)} className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 p-1">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                {(() => {
                  const entity = entities.find((e) => e.id === selectedNode)
                  if (!entity) return null

                  const connectedEdges = relationships.filter((r) => r.from === entity.id || r.to === entity.id)
                  const connectedEntities = connectedEdges.map((edge) => {
                    const connectedId = edge.from === entity.id ? edge.to : edge.from
                    return {
                      entity: entities.find((e) => e.id === connectedId),
                      relationship: edge.label,
                      direction: edge.from === entity.id ? "outgoing" : "incoming",
                    }
                  })

                  const config = entityTypes[entity.type]

                  return (
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 pb-4 border-b border-slate-200 dark:border-slate-700">
                        <div
                          className="w-12 h-12 rounded-lg flex items-center justify-center text-white"
                          style={{ backgroundColor: entity.color }}
                        >
                          {React.createElement(config.icon, { className: "w-6 h-6" })}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900 dark:text-white text-base">{entity.label}</h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 capitalize mt-0.5">
                            {entity.type.replace(/([A-Z])/g, " $1").trim()}
                          </p>
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-medium mt-2 ${
                              entity.group === "input"
                                ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                                : entity.group === "processing"
                                  ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300"
                                  : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300"
                            }`}
                          >
                            {entity.group.toUpperCase()} LAYER
                          </span>
                        </div>
                      </div>

                      {entity.data && Object.keys(entity.data).length > 0 && (
                        <div>
                          <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-2">
                            Attributes
                          </h5>
                          <div className="space-y-2">
                            {Object.entries(entity.data).map(([key, value]) => (
                              <div key={key} className="flex justify-between text-sm">
                                <span className="text-slate-600 dark:text-slate-400 capitalize">
                                  {key.replace(/([A-Z])/g, " $1").trim()}:
                                </span>
                                <span className="font-medium text-slate-900 dark:text-white">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {connectedEntities.length > 0 && (
                        <div>
                          <h5 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-3">
                            Relationships ({connectedEntities.length})
                          </h5>
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {connectedEntities.map((conn, idx) => {
                              if (!conn.entity) return null
                              const connConfig = entityTypes[conn.entity.type]
                              return (
                                <div
                                  key={idx}
                                  className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                                  onClick={() => setSelectedNode(conn.entity!.id)}
                                >
                                  <div
                                    className="w-8 h-8 rounded flex items-center justify-center text-white"
                                    style={{ backgroundColor: conn.entity.color }}
                                  >
                                    {React.createElement(connConfig.icon, { className: "w-4 h-4" })}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{conn.entity.label}</p>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                      {conn.direction === "outgoing" ? "→" : "←"} {conn.relationship}
                                    </p>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })()}
              </Card>
            )}
          </div>

          {/* Main Graph Canvas */}
          <div className="flex-1">
            <Card className="p-0 overflow-hidden dark:bg-slate-900 dark:border-slate-700">
              <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Maximize2 className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    Click nodes for details • Drag to reposition • Labeled relationships show data flow
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                    className="px-2 py-1 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                  >
                    -
                  </button>
                  <span className="text-xs text-slate-600 dark:text-slate-400 w-12 text-center">{Math.round(zoom * 100)}%</span>
                  <button
                    onClick={() => setZoom(Math.min(2, zoom + 0.1))}
                    className="px-2 py-1 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <div
                ref={canvasRef}
                className="relative bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800"
                style={{ height: "800px", overflow: "hidden" }}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <svg
                  ref={svgRef}
                  width="100%"
                  height="100%"
                  viewBox="0 0 1000 800"
                  style={{ cursor: draggedNode ? "grabbing" : "default" }}
                >
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="10"
                      markerHeight="8"
                      refX="9"
                      refY="4"
                      orient="auto"
                      fill="#64748b"
                    >
                      <polygon points="0 0, 10 4, 0 8" />
                    </marker>
                    <marker
                      id="arrowhead-dark"
                      markerWidth="10"
                      markerHeight="8"
                      refX="9"
                      refY="4"
                      orient="auto"
                      fill="#94a3b8"
                    >
                      <polygon points="0 0, 10 4, 0 8" />
                    </marker>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
                      <feOffset dx="2" dy="3" result="offsetblur" />
                      <feComponentTransfer>
                        <feFuncA type="linear" slope="0.25" />
                      </feComponentTransfer>
                      <feMerge>
                        <feMergeNode />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <filter id="strongShadow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
                      <feOffset dx="3" dy="4" result="offsetblur" />
                      <feComponentTransfer>
                        <feFuncA type="linear" slope="0.4" />
                      </feComponentTransfer>
                      <feMerge>
                        <feMergeNode />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <g transform={`scale(${zoom}) translate(${pan.x}, ${pan.y})`}>
                    {filteredRelationships.map((rel, idx) => {
                      const fromPos = nodePositions[rel.from]
                      const toPos = nodePositions[rel.to]
                      if (!fromPos || !toPos) return null

                      const isHighlighted =
                        selectedNode === rel.from ||
                        selectedNode === rel.to ||
                        hoveredNode === rel.from ||
                        hoveredNode === rel.to

                      const midX = (fromPos.x + toPos.x) / 2
                      const midY = (fromPos.y + toPos.y) / 2

                      return (
                        <g key={idx}>
                          <line
                            x1={fromPos.x}
                            y1={fromPos.y}
                            x2={toPos.x}
                            y2={toPos.y}
                            stroke={isHighlighted ? "#3b82f6" : "#94a3b8"}
                            strokeWidth={isHighlighted ? "3" : "2"}
                            markerEnd={isHighlighted ? "url(#arrowhead)" : "url(#arrowhead-dark)"}
                            opacity={isHighlighted ? 0.9 : 0.5}
                            style={{
                              transition: "all 0.2s ease-out",
                            }}
                          />
                          {showEdgeLabels && (
                            <g>
                              <rect
                                x={midX - 40}
                                y={midY - 10}
                                width="80"
                                height="20"
                                fill="white"
                                stroke="#e2e8f0"
                                strokeWidth="1"
                                rx="4"
                                opacity={isHighlighted ? 1 : 0.9}
                                style={{
                                  fill: "var(--color-card)",
                                  stroke: "var(--color-border)",
                                }}
                              />
                              <text
                                x={midX}
                                y={midY + 4}
                                textAnchor="middle"
                                className="text-[10px] fill-slate-700 dark:fill-slate-300 font-medium"
                                style={{ pointerEvents: "none", userSelect: "none" }}
                              >
                                {rel.label}
                              </text>
                            </g>
                          )}
                        </g>
                      )
                    })}

                    {filteredEntities.map((entity) => {
                      const pos = nodePositions[entity.id]
                      if (!pos) return null

                      const size = getNodeSize(entity)
                      const color = entity.color || "#94a3b8"
                      const isHovered = hoveredNode === entity.id
                      const isSelected = selectedNode === entity.id
                      const isBeingDragged = draggedNode === entity.id
                      const config = entityTypes[entity.type]

                      return (
                        <g
                          key={entity.id}
                          onMouseEnter={() => !draggedNode && setHoveredNode(entity.id)}
                          onMouseLeave={() => setHoveredNode(null)}
                          onMouseDown={(e) => handleNodeMouseDown(e, entity.id)}
                          style={{ cursor: isBeingDragged ? "grabbing" : "grab" }}
                        >
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r={size / 2}
                            fill={color}
                            opacity={isBeingDragged ? 0.8 : isSelected ? 1 : isHovered ? 0.95 : 0.9}
                            stroke={isSelected ? "#1e40af" : isBeingDragged ? "#3b82f6" : "white"}
                            strokeWidth={isSelected ? "8" : isBeingDragged ? "6" : "5"}
                            filter={
                              isSelected
                                ? "url(#strongShadow)"
                                : isHovered || isBeingDragged
                                  ? "url(#glow)"
                                  : "url(#shadow)"
                            }
                            style={{
                              transition: isBeingDragged ? "none" : "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                            }}
                          />
                          <foreignObject
                            x={pos.x - 15}
                            y={pos.y - 15}
                            width="30"
                            height="30"
                            style={{ pointerEvents: "none" }}
                          >
                            <div className="flex items-center justify-center w-full h-full text-white">
                              {React.createElement(config.icon, { className: "w-5 h-5" })}
                            </div>
                          </foreignObject>
                          {(isHovered || isSelected || isBeingDragged) && (
                            <g style={{ pointerEvents: "none" }}>
                              <rect
                                x={pos.x - 90}
                                y={pos.y + size / 2 + 12}
                                width="180"
                                height="50"
                                fill="white"
                                stroke={isSelected ? "#2563eb" : "#e2e8f0"}
                                strokeWidth={isSelected ? "3" : "2"}
                                rx="8"
                                filter="url(#strongShadow)"
                                opacity="0.98"
                                style={{
                                  fill: "var(--color-card)",
                                  stroke: isSelected ? "#2563eb" : "var(--color-border)",
                                }}
                              />
                              <text
                                x={pos.x}
                                y={pos.y + size / 2 + 32}
                                textAnchor="middle"
                                className="text-sm font-bold fill-slate-900 dark:fill-white"
                                style={{ pointerEvents: "none", userSelect: "none" }}
                              >
                                {entity.label.length > 22 ? entity.label.substring(0, 22) + "..." : entity.label}
                              </text>
                              <text
                                x={pos.x}
                                y={pos.y + size / 2 + 50}
                                textAnchor="middle"
                                className="text-xs fill-slate-600 dark:fill-slate-400 capitalize"
                                style={{ pointerEvents: "none", userSelect: "none" }}
                              >
                                {entity.type.replace(/([A-Z])/g, " $1").trim()}
                              </text>
                            </g>
                          )}
                        </g>
                      )
                    })}
                  </g>
                </svg>

                {!selectedNode && (
                  <div className="absolute top-4 left-4 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-lg shadow-lg px-4 py-3 border border-slate-200 dark:border-slate-700">
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mb-2">Semantic Ontology:</p>
                    <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      <li>• Relationships show data flow</li>
                      <li>• Nodes grouped by layer</li>
                      <li>• Click nodes for details</li>
                      <li>• Drag to reorganize</li>
                    </ul>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
