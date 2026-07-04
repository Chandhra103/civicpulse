import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, AlertCircle, Users, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

// Domain definitions for smart city analytics
const DOMAINS = [
  { id: "transportation", name: "Urban Mobility", icon: "🚗", color: "bg-blue-100" },
  { id: "safety", name: "Public Safety", icon: "🚨", color: "bg-red-100" },
  { id: "health", name: "Healthcare", icon: "🏥", color: "bg-green-100" },
  { id: "environment", name: "Environment", icon: "🌍", color: "bg-emerald-100" },
  { id: "energy", name: "Energy", icon: "⚡", color: "bg-yellow-100" },
  { id: "waste", name: "Waste Management", icon: "♻️", color: "bg-orange-100" },
  { id: "education", name: "Education", icon: "📚", color: "bg-purple-100" },
  { id: "citizen_services", name: "Citizen Services", icon: "👥", color: "bg-pink-100" },
];

// KPI Card Component
function KPICard({ title, value, unit, trend, icon: Icon }: {
  title: string;
  value: string | number;
  unit?: string;
  trend?: number;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {Icon && <div className="text-muted-foreground">{Icon}</div>}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {unit && <p className="text-xs text-muted-foreground">{unit}</p>}
        {trend !== undefined && (
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp className="w-4 h-4 text-green-600" />
            <span className="text-xs text-green-600">{trend > 0 ? '+' : ''}{trend}%</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Loading skeleton for KPI cards
function KPICardSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <Skeleton className="h-4 w-20" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-16 mb-2" />
        <Skeleton className="h-3 w-24" />
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { data: kpis, isLoading } = trpc.analytics.getDashboardKPIs.useQuery({});
  const { data: anomalies } = trpc.analytics.getAnomalies.useQuery({});

  // Mock KPI data for demonstration
  const mockKPIs = [
    { title: "Active Incidents", value: 24, unit: "incidents", trend: -12, icon: <AlertCircle className="w-4 h-4" /> },
    { title: "Air Quality Index", value: 68, unit: "AQI", trend: 5 },
    { title: "Transit Efficiency", value: "94%", unit: "on-time", trend: 8 },
    { title: "Energy Usage", value: "2.4M", unit: "kWh", trend: -3 },
    { title: "Citizen Satisfaction", value: "8.2", unit: "/10", trend: 2 },
    { title: "Active Users", value: "12.5K", unit: "users", trend: 15, icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Smart City Analytics</h1>
          <p className="text-muted-foreground mt-2">Real-time insights across all community domains</p>
        </div>

        {/* Real-time KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading ? (
            <>
              {[...Array(6)].map((_, i) => (
                <KPICardSkeleton key={i} />
              ))}
            </>
          ) : (
            mockKPIs.map((kpi, idx) => (
              <KPICard key={idx} {...kpi} />
            ))
          )}
        </div>

        {/* Domain Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Domain Overview</CardTitle>
            <CardDescription>Analytics across all smart city domains</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {DOMAINS.map((domain) => (
                <button
                  key={domain.id}
                  onClick={() => navigate(`/domain?domain=${domain.id}`)}
                  className={`p-4 rounded-lg border-2 border-transparent hover:border-primary transition-all cursor-pointer ${domain.color}`}
                >
                  <div className="text-2xl mb-2">{domain.icon}</div>
                  <div className="text-sm font-medium">{domain.name}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Anomalies & Alerts */}
        {anomalies && anomalies.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Active Anomalies
              </CardTitle>
              <CardDescription>{anomalies.length} anomalies detected</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {anomalies.slice(0, 5).map((anomaly, idx) => (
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
    </DashboardLayout>
  );
}
