import { useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { BarChartComponent, LineChartComponent, PieChartComponent, AreaChartComponent } from "@/components/ChartComponents";
import { trpc } from "@/lib/trpc";
import WorkflowAutomation from "@/components/WorkflowAutomation";
import { Streamdown } from "streamdown";

// Domain metadata
const DOMAIN_CONFIG: Record<string, any> = {
  transportation: {
    name: "Urban Mobility & Transportation",
    icon: "🚗",
    color: "bg-blue-50",
    metrics: ["Transit Efficiency", "Congestion Index", "Vehicle Count", "Incident Rate"]
  },
  safety: {
    name: "Public Safety & Emergency",
    icon: "🚨",
    color: "bg-red-50",
    metrics: ["Crime Incidents", "Response Time", "Emergency Calls", "Resolved Cases"]
  },
  health: {
    name: "Healthcare & Wellness",
    icon: "🏥",
    color: "bg-green-50",
    metrics: ["Hospital Capacity", "Patient Count", "Disease Trends", "Vaccination Rate"]
  },
  environment: {
    name: "Environmental Sustainability",
    icon: "🌍",
    color: "bg-emerald-50",
    metrics: ["Air Quality Index", "Pollution Level", "Temperature", "Humidity"]
  },
  energy: {
    name: "Energy & Utilities",
    icon: "⚡",
    color: "bg-yellow-50",
    metrics: ["Energy Usage", "Grid Efficiency", "Renewable %", "Peak Demand"]
  },
  waste: {
    name: "Waste Management",
    icon: "♻️",
    color: "bg-orange-50",
    metrics: ["Collection Rate", "Recycling %", "Landfill Capacity", "Waste Volume"]
  },
  education: {
    name: "Education & Learning",
    icon: "📚",
    color: "bg-purple-50",
    metrics: ["Enrollment", "Graduation Rate", "Literacy Rate", "School Capacity"]
  },
  citizen_services: {
    name: "Citizen Engagement & Services",
    icon: "👥",
    color: "bg-pink-50",
    metrics: ["Satisfaction Score", "Service Requests", "Response Time", "Resolution Rate"]
  }
};

// Sample data generators
const generateTimeSeriesData = (count = 12) => {
  return Array.from({ length: count }, (_, i) => ({
    name: `Month ${i + 1}`,
    value: Math.floor(Math.random() * 100) + 50,
    trend: Math.floor(Math.random() * 30) - 15
  }));
};

const generateCategoryData = () => {
  return [
    { name: "Category A", value: 45 },
    { name: "Category B", value: 32 },
    { name: "Category C", value: 18 },
    { name: "Category D", value: 5 }
  ];
};

export default function DomainAnalytics() {
  const [location, navigate] = useLocation();
  const domain = new URLSearchParams(location.split('?')[1]).get('domain') || 'transportation';
  const config = DOMAIN_CONFIG[domain] || DOMAIN_CONFIG.transportation;

  const { data: kpis } = trpc.analytics.getDomainData.useQuery({ domain });
  const { data: predictions } = trpc.analytics.getPredictions.useQuery({ domain });
  const { data: anomalies } = trpc.analytics.getAnomalies.useQuery({ domain });
  const { data: narrative } = trpc.analytics.getNarrativeSummary.useQuery({ domain });

  const timeSeriesData = generateTimeSeriesData();
  const categoryData = generateCategoryData();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <span>{config.icon}</span>
              {config.name}
            </h1>
            <p className="text-muted-foreground">Detailed analytics and insights</p>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {config.metrics.map((metric: string, idx: number) => (
            <Card key={idx}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{metric}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.floor(Math.random() * 100)}</div>
                <p className="text-xs text-muted-foreground">+{Math.floor(Math.random() * 20)}% vs last month</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Narrative Summary */}
            <Card className="border-8 border-[#311B5E] bg-[#311B5E] text-white">
              <CardHeader>
                <CardTitle className="text-xl font-bold uppercase tracking-tight text-[#D4FF1E]">
                  AI Narrative Insight
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-lg leading-relaxed text-[#EAF4F4]">
                  {narrative ? (
                    <Streamdown>{narrative}</Streamdown>
                  ) : (
                    "Generating real-time insights for this domain..."
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <BarChartComponent
                title="Metric Comparison"
                description="Distribution across categories"
                data={categoryData}
                dataKey="value"
                xAxisKey="name"
              />
              <LineChartComponent
                title="Trend Analysis"
                description="12-month historical trend"
                data={timeSeriesData}
                dataKey="value"
                xAxisKey="name"
              />
              <AreaChartComponent
                title="Growth Pattern"
                description="Cumulative growth over time"
                data={timeSeriesData}
                dataKey="value"
                xAxisKey="name"
              />
              <PieChartComponent
                title="Distribution"
                description="Breakdown by category"
                data={categoryData}
                dataKey="value"
                nameKey="name"
              />
            </div>
          </div>

          {/* Sidebar: Recommendations & Anomalies */}
          <div className="space-y-6">
            <WorkflowAutomation domain={domain} />
            
            {anomalies && anomalies.length > 0 && (
              <Card className="border-8 border-[#311B5E]">
                <CardHeader>
                  <CardTitle>Detected Anomalies</CardTitle>
                  <CardDescription>Unusual patterns requiring attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {anomalies.slice(0, 5).map((anomaly: any, idx: number) => (
                      <div key={idx} className="flex items-start justify-between p-3 bg-muted rounded-lg">
                        <div className="flex-1">
                          <p className="font-medium">{anomaly.metricName}</p>
                          <p className="text-sm text-muted-foreground">{anomaly.description}</p>
                        </div>
                        <Badge variant={anomaly.severity === 'critical' ? 'destructive' : 'secondary'}>
                          {anomaly.severity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Data Table */}
        <Card>
          <CardHeader>
            <CardTitle>Detailed Data</CardTitle>
            <CardDescription>Sortable and filterable metrics data</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 font-semibold">Metric</th>
                    <th className="text-right p-2 font-semibold">Value</th>
                    <th className="text-right p-2 font-semibold">Change</th>
                    <th className="text-right p-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {config.metrics.map((metric: string, idx: number) => {
                    const change = Math.floor(Math.random() * 40) - 20;
                    return (
                      <tr key={idx} className="border-b hover:bg-muted/50">
                        <td className="p-2">{metric}</td>
                        <td className="text-right p-2 font-semibold">{Math.floor(Math.random() * 1000)}</td>
                        <td className="text-right p-2">
                          <span className={change > 0 ? "text-green-600" : "text-red-600"}>
                            {change > 0 ? "+" : ""}{change}%
                          </span>
                        </td>
                        <td className="text-right p-2">
                          <Badge variant={change > 0 ? "default" : "secondary"}>
                            {change > 0 ? "↑ Up" : "↓ Down"}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Predictions */}
        {predictions && predictions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Predictive Forecast</CardTitle>
              <CardDescription>AI-generated trend projections with confidence intervals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {predictions.slice(0, 5).map((pred, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{pred.metricName}</p>
                      <p className="text-sm text-muted-foreground">
                        Predicted: {pred.predictedValue} ({pred.confidenceInterval}% confidence)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">Range: {pred.lowerBound} - {pred.upperBound}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Anomalies */}
        {anomalies && anomalies.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Detected Anomalies</CardTitle>
              <CardDescription>Unusual patterns requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {anomalies.slice(0, 5).map((anomaly, idx) => (
                  <div key={idx} className="flex items-start justify-between p-3 bg-muted rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{anomaly.metricName}</p>
                      <p className="text-sm text-muted-foreground">{anomaly.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Detected: {anomaly.detectedValue} (Expected: {anomaly.expectedValue})
                      </p>
                    </div>
                    <Badge variant={anomaly.severity === 'critical' ? 'destructive' : 'secondary'}>
                      {anomaly.severity}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
