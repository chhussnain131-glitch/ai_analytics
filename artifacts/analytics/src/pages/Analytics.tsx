import { useGetFootfallTimeline, useGetFootfallAgeGroups } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { Card } from "@/components/ui/card";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";

export default function Analytics() {
  const { data: timeline } = useGetFootfallTimeline();
  const { data: ageGroups } = useGetFootfallAgeGroups();

  // Process data for the pie chart
  const genderData = [
    { name: 'Male', value: timeline?.reduce((sum, item) => sum + item.maleCount, 0) || 0, color: '#06b6d4' },
    { name: 'Female', value: timeline?.reduce((sum, item) => sum + item.femaleCount, 0) || 0, color: '#f59e0b' }
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card/90 backdrop-blur-md border border-card-border p-4 rounded-lg shadow-xl">
          <p className="font-mono text-sm text-muted-foreground mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} className="font-mono font-medium text-sm flex items-center gap-2" style={{ color: entry.color }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Analytics</h1>
        <p className="text-muted-foreground">Historical trends and detailed demographic breakdowns.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <Card className="glass-card p-6 lg:col-span-2">
          <h3 className="text-sm font-medium text-muted-foreground mb-6 uppercase tracking-wider font-mono">24H Activity Timeline</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeline} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="hour" stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} fontFamily="JetBrains Mono" />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} fontFamily="JetBrains Mono" />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: '12px' }} />
                <Line type="monotone" dataKey="maleCount" name="Male" stroke="#06b6d4" strokeWidth={2} dot={false} activeDot={{ r: 6, fill: "#06b6d4", stroke: "rgba(0,0,0,0.5)", strokeWidth: 2 }} />
                <Line type="monotone" dataKey="femaleCount" name="Female" stroke="#f59e0b" strokeWidth={2} dot={false} activeDot={{ r: 6, fill: "#f59e0b", stroke: "rgba(0,0,0,0.5)", strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="glass-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-6 uppercase tracking-wider font-mono">Overall Gender Distribution</h3>
          <div className="h-[300px] w-full flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-6 mt-4">
              {genderData.map((entry, index) => (
                <div key={index} className="flex items-center gap-2 font-mono text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                  <span className="text-muted-foreground">{entry.name}</span>
                  <span className="font-bold text-white">{entry.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card className="glass-card p-6">
        <h3 className="text-sm font-medium text-muted-foreground mb-6 uppercase tracking-wider font-mono">Age Group Demographics</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ageGroups} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="group" stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} fontFamily="JetBrains Mono" />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickMargin={10} fontFamily="JetBrains Mono" />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Legend iconType="circle" wrapperStyle={{ fontFamily: 'JetBrains Mono', fontSize: '12px' }} />
              <Bar dataKey="maleCount" name="Male" fill="#06b6d4" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="femaleCount" name="Female" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </Layout>
  );
}
