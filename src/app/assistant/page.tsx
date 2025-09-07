import { ChatInterface } from "@/components/ai-assistant/chat-interface";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, FileText, Calendar, Shield, Clock, Users } from "lucide-react";

export default function AssistantPage() {
  const features = [
    {
      icon: Brain,
      title: "Legal Expertise",
      description:
        "Get guidance on Indian business laws, compliance, and regulations",
    },
    {
      icon: FileText,
      title: "Contract Review",
      description:
        "Ask questions about contract clauses, terms, and legal implications",
    },
    {
      icon: Calendar,
      title: "Compliance Deadlines",
      description: "Learn about GST, TDS, and other compliance requirements",
    },
    {
      icon: Shield,
      title: "Data Protection",
      description: "Understand GDPR, DPDP Act, and privacy law requirements",
    },
  ];

  const useCases = [
    "Review employment contract clauses",
    "Understand GST filing requirements",
    "Learn about company registration process",
    "Get guidance on labor law compliance",
    "Understand intellectual property basics",
    "Learn about data protection requirements",
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          AI Legal Assistant
        </h1>
        <p className="text-muted-foreground">
          Get expert legal guidance powered by artificial intelligence
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <ChatInterface />
        </div>

        {/* Sidebar Information */}
        <div className="space-y-6">
          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">What I Can Help With</CardTitle>
              <CardDescription>Areas of expertise and guidance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <feature.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-medium text-sm">{feature.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Usage Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Usage Stats</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Avg. Response Time</span>
                  </div>
                  <Badge variant="outline">2.3s</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Satisfaction Rate</span>
                  </div>
                  <Badge variant="outline">94%</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Accuracy</span>
                  </div>
                  <Badge variant="outline">96%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Common Use Cases */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Common Questions</CardTitle>
              <CardDescription>Popular topics users ask about</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {useCases.map((useCase, index) => (
                  <div key={index} className="text-sm p-2 bg-muted/50 rounded">
                    • {useCase}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Important Notice */}
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="text-lg text-yellow-800">
                Important Notice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-yellow-700">
                This AI assistant provides general legal information and should
                not be considered as a substitute for professional legal advice.
                For specific legal matters, please consult with a qualified
                attorney.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}





