import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "./contexts/ThemeProvider";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Projects from "@/pages/Projects";
import ProjectDetail from "@/pages/ProjectDetail";
import MakeReady from "@/pages/MakeReady";
import Constraints from "@/pages/Constraints";
import Commitments from "@/pages/Commitments";
import TaskPrioritization from "@/pages/TaskPrioritization"; 
import ConstraintPrediction from "@/pages/ConstraintPrediction";
import RiskAnalysis from "@/pages/RiskAnalysis";
import HowItWorks from "@/pages/HowItWorks";
import Milestones from "@/pages/Milestones";
import PullPlanning from "@/pages/PullPlanning";
import LookaheadPlanning from "@/pages/LookaheadPlanning";
import DailyPlanning from "@/pages/DailyPlanning";
import VarianceAnalysisPage from "@/pages/VarianceAnalysisPage";
import TaskVisualizationPage from "@/pages/TaskVisualizationPage";
import Metrics from "@/pages/Metrics";
import AdvancedMetrics from "@/pages/AdvancedMetrics";
import Settings from "@/pages/Settings";
import Login from "@/pages/Login";
import AppLayout from "@/components/layout/AppLayout";
import { BottomNav } from "@/components/layout/BottomNav";
import ResponsiveProvider from "@/components/layout/ResponsiveContainer";
import { useState, useEffect } from "react";

// Simplified App with direct state management for debugging
function App() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for stored user on app load
  useEffect(() => {
    const storedUser = localStorage.getItem('lastplanner_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('lastplanner_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Simple login handler for debugging
  const handleLogin = (username: string, password: string) => {
    // Hardcoded admin credentials for demo
    if (username === 'admin' && password === 'admin123') {
      const userData = {
        id: 1,
        username: 'admin',
        fullName: 'Admin User',
        email: 'admin@lastplanner.com',
        role: 'admin'
      };
      setUser(userData);
      localStorage.setItem('lastplanner_user', JSON.stringify(userData));
      return Promise.resolve(userData);
    }
    return Promise.reject(new Error('Invalid credentials'));
  };

  // Simple logout handler
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('lastplanner_user');
  };

  // Simplified auth context for debugging
  const authValue = {
    user,
    loading: isLoading,
    login: handleLogin,
    logout: handleLogout
  };

  // Show loading state
  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <ThemeProvider defaultTheme="light" storageKey="lastplanner-theme">
      <ResponsiveProvider>
        <TooltipProvider>
          <Toaster />
          {!user ? (
            <Login onLogin={handleLogin} />
          ) : (
            <AppLayout user={user} onLogout={handleLogout}>
              <Switch>
                <Route path="/" component={Dashboard} />
                <Route path="/projects" component={Projects} />
                <Route path="/projects/:projectId" component={ProjectDetail} />
                <Route path="/howitworks" component={HowItWorks} />
                <Route path="/tasks/prioritization" component={TaskPrioritization} />
                <Route path="/makeready" component={MakeReady} />
                <Route path="/constraints" component={Constraints} />
                <Route path="/commitments" component={Commitments} />
                <Route path="/milestones" component={Milestones} />
                <Route path="/projects/:projectId/milestones" component={Milestones} />
                <Route path="/projects/:projectId/pull-planning" component={PullPlanning} />
                <Route path="/pull-planning" component={PullPlanning} />
                <Route path="/projects/:projectId/pull-planning/:sessionId" component={PullPlanning} />
                <Route path="/projects/:projectId/pull-planning/:sessionId/visualization" component={TaskVisualizationPage} />
                <Route path="/visualization/:sessionId" component={TaskVisualizationPage} />
                <Route path="/projects/:projectId/lookahead-planning" component={LookaheadPlanning} />
                <Route path="/lookahead-planning" component={LookaheadPlanning} />
                <Route path="/projects/:projectId/daily-planning" component={DailyPlanning} />
                <Route path="/daily-planning" component={DailyPlanning} />
                <Route path="/projects/:projectId/variance-analysis" component={VarianceAnalysisPage} />
                <Route path="/variance-analysis" component={VarianceAnalysisPage} />
                <Route path="/ai/constraint-prediction" component={ConstraintPrediction} />
                <Route path="/ai/risk-analysis" component={RiskAnalysis} />
                <Route path="/metrics" component={Metrics} />
                <Route path="/advanced-metrics" component={AdvancedMetrics} />
                <Route path="/settings" component={Settings} />
                <Route component={NotFound} />
              </Switch>
              <BottomNav />
            </AppLayout>
          )}
        </TooltipProvider>
      </ResponsiveProvider>
    </ThemeProvider>
  );
}

export default App;
