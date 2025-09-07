import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, AlertCircle, TrendingUp } from "lucide-react";

export default function ComplianceScorePage() {
  const complianceItems = [
    {
      id: 1,
      category: "GST Compliance",
      status: "completed",
      score: 100,
      lastUpdated: "2 days ago",
    },
    {
      id: 2,
      category: "TDS Filing",
      status: "pending",
      score: 60,
      lastUpdated: "1 week ago",
    },
    {
      id: 3,
      category: "DPDP Compliance",
      status: "completed",
      score: 95,
      lastUpdated: "3 days ago",
    },
    {
      id: 4,
      category: "Labour Law",
      status: "warning",
      score: 75,
      lastUpdated: "5 days ago",
    },
    {
      id: 5,
      category: "Environmental",
      status: "completed",
      score: 88,
      lastUpdated: "1 day ago",
    },
    {
      id: 6,
      category: "Corporate Filing",
      status: "pending",
      score: 45,
      lastUpdated: "2 weeks ago",
    },
  ];

  const overallScore = Math.round(
    complianceItems.reduce((acc, item) => acc + item.score, 0) /
      complianceItems.length
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Compliance Score</h1>
          <p className="text-muted-foreground">
            Monitor your organization's compliance status across all areas
          </p>
        </div>

        {/* Overall Score */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Overall Compliance Score
              </CardTitle>
              <CardDescription>
                Your current compliance rating across all categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold">{overallScore}%</span>
                  <Badge
                    variant={
                      overallScore >= 90
                        ? "default"
                        : overallScore >= 70
                          ? "secondary"
                          : "destructive"
                    }
                  >
                    {overallScore >= 90
                      ? "Excellent"
                      : overallScore >= 70
                        ? "Good"
                        : "Needs Attention"}
                  </Badge>
                </div>
                <Progress value={overallScore} className="h-3" />
                <p className="text-sm text-muted-foreground">
                  You're performing better than 85% of similar organizations
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Completed</span>
                <span className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  3/6
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Pending</span>
                <span className="flex items-center gap-1">
                  <XCircle className="h-4 w-4 text-red-500" />
                  2/6
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Warnings</span>
                <span className="flex items-center gap-1">
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                  1/6
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Compliance Categories</CardTitle>
            <CardDescription>
              Detailed breakdown of compliance status by category
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {complianceItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      {item.status === "completed" && (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      )}
                      {item.status === "pending" && (
                        <XCircle className="h-5 w-5 text-red-500" />
                      )}
                      {item.status === "warning" && (
                        <AlertCircle className="h-5 w-5 text-yellow-500" />
                      )}
                      <div>
                        <h3 className="font-medium">{item.category}</h3>
                        <p className="text-sm text-muted-foreground">
                          Last updated {item.lastUpdated}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-medium">{item.score}%</div>
                      <Progress value={item.score} className="h-2 w-20" />
                    </div>
                    <Button variant="outline" size="sm">
                      Review
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>Recommendations</CardTitle>
            <CardDescription>
              Actions to improve your compliance score
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">Complete TDS Filing</h4>
                  <p className="text-sm text-muted-foreground">
                    Your TDS filing is overdue. Complete it within 7 days to
                    avoid penalties.
                  </p>
                  <Button size="sm" className="mt-2">
                    File Now
                  </Button>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <XCircle className="h-5 w-5 text-red-600 dark:text-red-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">Update Corporate Filing</h4>
                  <p className="text-sm text-muted-foreground">
                    Corporate filing documents need immediate attention.
                    Critical compliance issue.
                  </p>
                  <Button size="sm" className="mt-2" variant="destructive">
                    Urgent Action Required
                  </Button>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">Improve Labour Law Compliance</h4>
                  <p className="text-sm text-muted-foreground">
                    Review recent labour law changes and update your policies
                    accordingly.
                  </p>
                  <Button size="sm" className="mt-2" variant="outline">
                    Learn More
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}





