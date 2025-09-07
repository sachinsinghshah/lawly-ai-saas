"use client";

import { useState, useEffect } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Users,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface ComplianceCategory {
  id: string;
  name: string;
  description: string;
  totalItems: number;
  completedItems: number;
  score: number;
  status: "excellent" | "good" | "needs_attention" | "critical";
  icon: React.ElementType;
  color: string;
}

interface ComplianceItem {
  id: string;
  user_id: string;
  category: string;
  item: string;
  is_completed: boolean;
  notes: string | null;
  due_date: string | null;
  priority: "low" | "medium" | "high";
  created_at: string;
  updated_at: string;
}

export function ComplianceScoreWidget() {
  const [overallScore, setOverallScore] = useState(0);
  const [categories, setCategories] = useState<ComplianceCategory[]>([]);
  const [checklist, setChecklist] = useState<ComplianceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const supabase = createClient();

  useEffect(() => {
    loadComplianceData();
  }, []);

  const loadComplianceData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      // Load checklist items
      const { data: checklistData, error: checklistError } = await supabase
        .from("compliance_checklist")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (checklistError) {
        throw checklistError;
      }

      setChecklist(checklistData || []);

      // Calculate category scores
      const categoryStats = calculateCategoryStats(checklistData || []);
      setCategories(categoryStats);

      // Calculate overall score
      const total = categoryStats.reduce((sum, cat) => sum + cat.totalItems, 0);
      const completed = categoryStats.reduce(
        (sum, cat) => sum + cat.completedItems,
        0
      );
      const overall = total > 0 ? Math.round((completed / total) * 100) : 0;
      setOverallScore(overall);

      // Initialize with default checklist if empty
      if (!checklistData || checklistData.length === 0) {
        await initializeDefaultChecklist(user.id);
      }
    } catch (error) {
      toast.error("Failed to load compliance data");
      console.error("Compliance data error:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCategoryStats = (
    items: ComplianceItem[]
  ): ComplianceCategory[] => {
    const defaultCategories = [
      {
        name: "GST Compliance",
        description: "Goods and Services Tax requirements",
        icon: FileText,
        color: "text-blue-600",
      },
      {
        name: "Income Tax",
        description: "Income tax filings and payments",
        icon: Target,
        color: "text-green-600",
      },
      {
        name: "Labor Law",
        description: "Employment and labor compliance",
        icon: Users,
        color: "text-purple-600",
      },
      {
        name: "Data Protection",
        description: "Privacy and data security compliance",
        icon: Shield,
        color: "text-orange-600",
      },
    ];

    return defaultCategories.map((category, index) => {
      const categoryItems = items.filter(
        (item) => item.category === category.name
      );
      const totalItems = Math.max(categoryItems.length, 5); // Minimum 5 items per category
      const completedItems = categoryItems.filter(
        (item) => item.is_completed
      ).length;
      const score =
        totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

      let status: "excellent" | "good" | "needs_attention" | "critical";
      if (score >= 90) status = "excellent";
      else if (score >= 75) status = "good";
      else if (score >= 50) status = "needs_attention";
      else status = "critical";

      return {
        id: `category-${index}`,
        name: category.name,
        description: category.description,
        totalItems,
        completedItems,
        score,
        status,
        icon: category.icon,
        color: category.color,
      };
    });
  };

  const initializeDefaultChecklist = async (userId: string) => {
    const defaultItems = [
      // GST Compliance
      {
        category: "GST Compliance",
        item: "GST Registration obtained",
        priority: "high" as const,
      },
      {
        category: "GST Compliance",
        item: "Monthly GSTR-1 filing setup",
        priority: "high" as const,
      },
      {
        category: "GST Compliance",
        item: "Monthly GSTR-3B filing setup",
        priority: "high" as const,
      },
      {
        category: "GST Compliance",
        item: "Annual GSTR-9 preparation",
        priority: "medium" as const,
      },
      {
        category: "GST Compliance",
        item: "GST audit and reconciliation",
        priority: "medium" as const,
      },

      // Income Tax
      {
        category: "Income Tax",
        item: "TAN registration completed",
        priority: "high" as const,
      },
      {
        category: "Income Tax",
        item: "TDS compliance setup",
        priority: "high" as const,
      },
      {
        category: "Income Tax",
        item: "Quarterly TDS returns filing",
        priority: "high" as const,
      },
      {
        category: "Income Tax",
        item: "Annual ITR filing process",
        priority: "medium" as const,
      },
      {
        category: "Income Tax",
        item: "Advance tax payment setup",
        priority: "medium" as const,
      },

      // Labor Law
      {
        category: "Labor Law",
        item: "PF registration completed",
        priority: "high" as const,
      },
      {
        category: "Labor Law",
        item: "ESI registration completed",
        priority: "high" as const,
      },
      {
        category: "Labor Law",
        item: "Labor license obtained",
        priority: "medium" as const,
      },
      {
        category: "Labor Law",
        item: "Minimum wage compliance",
        priority: "high" as const,
      },
      {
        category: "Labor Law",
        item: "Gratuity compliance setup",
        priority: "low" as const,
      },

      // Data Protection
      {
        category: "Data Protection",
        item: "Privacy policy published",
        priority: "high" as const,
      },
      {
        category: "Data Protection",
        item: "Data processing consent mechanism",
        priority: "high" as const,
      },
      {
        category: "Data Protection",
        item: "Data breach response plan",
        priority: "medium" as const,
      },
      {
        category: "Data Protection",
        item: "Regular security audits scheduled",
        priority: "medium" as const,
      },
      {
        category: "Data Protection",
        item: "Employee data protection training",
        priority: "low" as const,
      },
    ];

    try {
      const { error } = await supabase.from("compliance_checklist").insert(
        defaultItems.map((item) => ({
          user_id: userId,
          category: item.category,
          item: item.item,
          priority: item.priority,
          is_completed: false,
        }))
      );

      if (error) {
        throw error;
      }

      // Reload data after initialization
      loadComplianceData();
    } catch (error) {
      console.error("Error initializing checklist:", error);
    }
  };

  const toggleItemCompletion = async (itemId: string, isCompleted: boolean) => {
    try {
      const { error } = await supabase
        .from("compliance_checklist")
        .update({ is_completed: !isCompleted })
        .eq("id", itemId);

      if (error) {
        throw error;
      }

      // Update local state
      setChecklist((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, is_completed: !isCompleted } : item
        )
      );

      // Recalculate scores
      const updatedChecklist = checklist.map((item) =>
        item.id === itemId ? { ...item, is_completed: !isCompleted } : item
      );

      const categoryStats = calculateCategoryStats(updatedChecklist);
      setCategories(categoryStats);

      const total = categoryStats.reduce((sum, cat) => sum + cat.totalItems, 0);
      const completed = categoryStats.reduce(
        (sum, cat) => sum + cat.completedItems,
        0
      );
      const overall = total > 0 ? Math.round((completed / total) * 100) : 0;
      setOverallScore(overall);

      toast.success(
        !isCompleted ? "Item marked as completed" : "Item marked as incomplete"
      );
    } catch (error) {
      toast.error("Failed to update item");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "excellent":
        return "bg-green-100 text-green-800";
      case "good":
        return "bg-blue-100 text-blue-800";
      case "needs_attention":
        return "bg-yellow-100 text-yellow-800";
      case "critical":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 75) return "text-blue-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4" />
            <div className="h-8 bg-muted rounded" />
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Compliance Score
            </CardTitle>
            <CardDescription>
              Track your legal compliance across key areas
            </CardDescription>
          </div>
          <div className="text-right">
            <div
              className={`text-3xl font-bold ${getScoreColor(overallScore)}`}
            >
              {overallScore}%
            </div>
            <p className="text-sm text-muted-foreground">Overall Score</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="checklist">Checklist</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="space-y-4">
              {categories.map((category) => (
                <div key={category.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <category.icon className={`h-4 w-4 ${category.color}`} />
                      <span className="font-medium">{category.name}</span>
                      <Badge className={getStatusColor(category.status)}>
                        {category.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <span
                      className={`font-bold ${getScoreColor(category.score)}`}
                    >
                      {category.score}%
                    </span>
                  </div>
                  <Progress value={category.score} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {category.completedItems} of {category.totalItems} items
                    completed
                  </p>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="checklist" className="space-y-4">
            <div className="space-y-2">
              <div className="flex gap-2">
                <Button
                  variant={!selectedCategory ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory("")}
                >
                  All
                </Button>
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    variant={
                      selectedCategory === category.name ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedCategory(category.name)}
                  >
                    {category.name}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2 max-h-64 overflow-auto">
              {checklist
                .filter(
                  (item) =>
                    !selectedCategory || item.category === selectedCategory
                )
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <button
                      onClick={() =>
                        toggleItemCompletion(item.id, item.is_completed)
                      }
                      className="flex-shrink-0"
                    >
                      {item.is_completed ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <Clock className="h-5 w-5 text-muted-foreground" />
                      )}
                    </button>
                    <div className="flex-1">
                      <p
                        className={`text-sm font-medium ${
                          item.is_completed
                            ? "line-through text-muted-foreground"
                            : ""
                        }`}
                      >
                        {item.item}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {item.category}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            item.priority === "high"
                              ? "border-red-200 text-red-700"
                              : item.priority === "medium"
                                ? "border-yellow-200 text-yellow-700"
                                : "border-green-200 text-green-700"
                          }`}
                        >
                          {item.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}





