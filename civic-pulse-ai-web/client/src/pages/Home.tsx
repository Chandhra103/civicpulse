import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, BarChart3, MessageSquare, Zap } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * CivicPulse AI - Smart City Decision Intelligence Platform
 * Landing page with role-based access and feature overview
 */
export default function Home() {
  let { user, loading, error, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Authenticated user - show dashboard access
  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <div className="mb-12 text-center">
              <h1 className="text-4xl font-bold mb-3">Welcome back, {user.name}!</h1>
              <p className="text-xl text-muted-foreground">Access your smart city analytics dashboard</p>
            </div>

            <div className="mb-12">
              <Button
                size="lg"
                onClick={() => navigate("/dashboard")}
                className="w-full md:w-auto gap-2"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-12">
              <Card>
                <CardHeader>
                  <BarChart3 className="w-8 h-8 text-blue-600 mb-2" />
                  <CardTitle>Multi-Domain Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Real-time insights across urban mobility, public safety, healthcare, environment, energy, waste, education, and citizen services.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <MessageSquare className="w-8 h-8 text-green-600 mb-2" />
                  <CardTitle>Conversational AI</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Ask natural language questions about community data and get instant insights powered by advanced LLMs.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Zap className="w-8 h-8 text-yellow-600 mb-2" />
                  <CardTitle>Predictive Forecasting</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Trend projections and anomaly detection to help you stay ahead of community challenges.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>

            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                Role: <span className="font-semibold capitalize">{user.role}</span>
              </p>
              <Button variant="outline" onClick={logout}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Unauthenticated user - show landing page
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <nav className="border-b border-slate-700">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold">CivicPulse AI</div>
          <Button onClick={() => window.location.href = getLoginUrl()}>
            Sign In
          </Button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Transform Community Data into Actionable Intelligence
          </h1>
          <p className="text-xl text-slate-300 mb-8">
            An AI-powered decision intelligence platform that helps cities, organizations, and communities make better decisions through real-time analytics, conversational AI, and predictive forecasting.
          </p>
          <Button
            size="lg"
            onClick={() => window.location.href = getLoginUrl()}
            className="gap-2"
          >
            Get Started <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="bg-slate-800/50 border-t border-slate-700">
        <div className="container mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold mb-12 text-center">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: BarChart3,
                title: "Real-Time Analytics",
                description: "Monitor KPIs across 8 smart city domains with live data feeds"
              },
              {
                icon: MessageSquare,
                title: "Conversational AI",
                description: "Ask questions in plain English and get instant insights"
              },
              {
                icon: Zap,
                title: "Predictive Intelligence",
                description: "Forecast trends and detect anomalies before they become problems"
              }
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div key={idx} className="text-center">
                  <Icon className="w-12 h-12 mx-auto mb-4 text-blue-400" />
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-slate-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
