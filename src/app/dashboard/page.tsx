import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Calendar,
  Bot,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/auth/login");
  }

  // Fetch user profile data
  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  // Fetch real data for dashboard stats
  const [contractsData, deadlinesData, chatData] = await Promise.all([
    // Get contracts count and recent activity
    supabase
      .from("contracts")
      .select("id, title, type, status, created_at, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),

    // Get upcoming compliance deadlines
    supabase
      .from("compliance_deadlines")
      .select("*")
      .gte("deadline_date", new Date().toISOString().split("T")[0])
      .order("deadline_date", { ascending: true })
      .limit(10),

    // Get chat history count
    supabase
      .from("chat_history")
      .select("id, created_at")
      .eq("user_id", user.id)
      .gte(
        "created_at",
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      ),
  ]);

  const contracts = contractsData.data || [];
  const deadlines = deadlinesData.data || [];
  const chats = chatData.data || [];

  // Calculate real stats
  const totalContracts = contracts.length;
  const activeContracts = contracts.filter(
    (c) => c.status === "draft" || c.status === "generated"
  ).length;
  const upcomingDeadlines = deadlines.filter((d) => {
    const deadlineDate = new Date(d.deadline_date);
    const today = new Date();
    const diffTime = deadlineDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30; // Next 30 days
  }).length;
  const todayDeadlines = deadlines.filter((d) => {
    const deadlineDate = new Date(d.deadline_date);
    const today = new Date();
    return deadlineDate.toDateString() === today.toDateString();
  }).length;
  const monthlyChats = chats.length;

  // Calculate compliance score (simplified version)
  const totalPossibleDeadlines = deadlines.length;
  const overdueTasks = deadlines.filter(
    (d) => new Date(d.deadline_date) < new Date()
  ).length;
  const complianceScore =
    totalPossibleDeadlines > 0
      ? Math.max(
          0,
          Math.round(
            ((totalPossibleDeadlines - overdueTasks) / totalPossibleDeadlines) *
              100
          )
        )
      : 100;

  const stats = [
    {
      title: "Total Contracts",
      value: totalContracts.toString(),
      change:
        activeContracts > 0
          ? `${activeContracts} active`
          : "No active contracts",
      icon: FileText,
      description: "Generated contracts",
    },
    {
      title: "Upcoming Deadlines",
      value: upcomingDeadlines.toString(),
      change: todayDeadlines > 0 ? `${todayDeadlines} today` : "None today",
      icon: Calendar,
      description: "Next 30 days",
    },
    {
      title: "AI Consultations",
      value: monthlyChats.toString(),
      change: monthlyChats > 0 ? "This month" : "Start chatting",
      icon: Bot,
      description: "Monthly interactions",
    },
    {
      title: "Compliance Score",
      value: `${complianceScore}%`,
      change: overdueTasks > 0 ? `${overdueTasks} overdue` : "On track",
      icon: Target,
      description: "Current status",
    },
  ];

  // Generate recent activity from real data
  const recentActivity = [
    ...contracts.slice(0, 2).map((contract) => ({
      action: "Contract Generated",
      item: contract.title,
      time: formatDistanceToNow(new Date(contract.created_at), {
        addSuffix: true,
      }),
      status: "completed" as const,
    })),
    ...deadlines.slice(0, 2).map((deadline) => ({
      action: "Upcoming Deadline",
      item: deadline.title,
      time: `Due ${formatDistanceToNow(new Date(deadline.deadline_date), { addSuffix: true })}`,
      status:
        new Date(deadline.deadline_date) < new Date()
          ? ("overdue" as const)
          : ("pending" as const),
    })),
  ].slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back{profile?.full_name ? `, ${profile.full_name}` : ""}!
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of your legal compliance activities.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">{stat.change}</span>{" "}
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Your latest compliance and legal activities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      {activity.status === "completed" ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : activity.status === "overdue" ? (
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-yellow-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-sm text-muted-foreground">
                        {activity.item}
                      </p>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {activity.time}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6">
                  <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No recent activity
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Start generating contracts or managing compliance deadlines
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Frequently used features</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <Link
                href="/contracts"
                className="flex items-center gap-3 p-3 text-left hover:bg-muted rounded-lg transition-colors"
              >
                <FileText className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Generate Contract</p>
                  <p className="text-sm text-muted-foreground">
                    Create a new legal document
                  </p>
                </div>
              </Link>
              <Link
                href="/calendar"
                className="flex items-center gap-3 p-3 text-left hover:bg-muted rounded-lg transition-colors"
              >
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">View Calendar</p>
                  <p className="text-sm text-muted-foreground">
                    Check compliance deadlines
                  </p>
                </div>
              </Link>
              <Link
                href="/ai-assistant"
                className="flex items-center gap-3 p-3 text-left hover:bg-muted rounded-lg transition-colors"
              >
                <Bot className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">Ask AI Assistant</p>
                  <p className="text-sm text-muted-foreground">
                    Get legal guidance
                  </p>
                </div>
              </Link>
              <Link
                href="/contracts/history"
                className="flex items-center gap-3 p-3 text-left hover:bg-muted rounded-lg transition-colors"
              >
                <FileText className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">View Contracts</p>
                  <p className="text-sm text-muted-foreground">
                    Manage your contract history
                  </p>
                </div>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Compliance Alerts
          </CardTitle>
          <CardDescription>
            Important deadlines and compliance matters requiring attention
          </CardDescription>
        </CardHeader>
        <CardContent>
          {deadlines.length > 0 ? (
            <div className="space-y-3">
              {deadlines.slice(0, 5).map((deadline) => {
                const deadlineDate = new Date(deadline.deadline_date);
                const today = new Date();
                const diffTime = deadlineDate.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                let variant: "destructive" | "outline" | "secondary" =
                  "outline";
                let timeText = "";

                if (diffDays < 0) {
                  variant = "destructive";
                  timeText = `Overdue by ${Math.abs(diffDays)} days`;
                } else if (diffDays === 0) {
                  variant = "destructive";
                  timeText = "Due today";
                } else if (diffDays <= 3) {
                  variant = "destructive";
                  timeText = `Due in ${diffDays} day${diffDays === 1 ? "" : "s"}`;
                } else if (diffDays <= 7) {
                  variant = "secondary";
                  timeText = `Due in ${diffDays} days`;
                } else {
                  variant = "outline";
                  timeText = formatDistanceToNow(deadlineDate, {
                    addSuffix: true,
                  });
                }

                return (
                  <div
                    key={deadline.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{deadline.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {timeText}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={variant}>
                        {deadline.priority_level === "high"
                          ? "High Priority"
                          : deadline.priority_level === "medium"
                            ? "Medium Priority"
                            : "Low Priority"}
                      </Badge>
                    </div>
                  </div>
                );
              })}
              {deadlines.length > 5 && (
                <div className="text-center pt-3">
                  <Link href="/calendar">
                    <Button variant="outline" size="sm">
                      View All Deadlines
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                No upcoming deadlines
              </h3>
              <p className="text-muted-foreground mb-4">
                You're all caught up with your compliance requirements!
              </p>
              <Link href="/calendar">
                <Button variant="outline">View Compliance Calendar</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
