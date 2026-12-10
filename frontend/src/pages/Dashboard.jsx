import {
  Database,
  ChartColumn,
  Sparkles,
  Activity,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import AgentCopilot from '../components/ui/AgentCopilot'

const data = [
  { month: 'Jan', uploads: 18 },
  { month: 'Feb', uploads: 30 },
  { month: 'Mar', uploads: 24 },
  { month: 'Apr', uploads: 42 },
  { month: 'May', uploads: 35 },
  { month: 'Jun', uploads: 55 },
]

const stats = [
  { title: 'Total Datasets', value: '128', icon: Database },
  { title: 'AI Insights', value: '64', icon: Sparkles },
  { title: 'Visualizations', value: '32', icon: ChartColumn },
  { title: 'System Status', value: 'Active', icon: Activity },
]

function Dashboard() {
  return (
    <div className="space-y-8 p-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">
          Dashboard
        </h1>
        <p className="mt-2 text-slate-500">
          Overview of your data intelligence workspace.
        </p>
      </div>

      {/* Live AI Agent + HITL Approval Interface */}
      <AgentCopilot />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div
              key={stat.title}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {stat.title}
                </p>
                <Icon className="h-5 w-5 text-blue-600" />
              </div>

              <h2 className="mt-4 text-2xl font-bold text-slate-900">
                {stat.value}
              </h2>
            </div>
          )
        })}
      </div>

      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-xl font-semibold">
          Dataset Upload Activity
        </h2>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="uploads"
                fill="#2563eb"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default Dashboard