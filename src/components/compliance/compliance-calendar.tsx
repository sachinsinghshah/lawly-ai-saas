"use client";

import { useState, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  CalendarDays,
  Clock,
  AlertTriangle,
  Plus,
  Filter,
  Download,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  format,
  isSameDay,
  startOfMonth,
  endOfMonth,
  parseISO,
} from "date-fns";
import { AddReminderDialog } from "./add-reminder-dialog";

interface ComplianceDeadline {
  id: string;
  title: string;
  description: string | null;
  deadline_date: string;
  category: string;
  priority_level?: string;
  is_recurring: boolean;
  recurrence_pattern: string | null;
  is_system_generated: boolean;
  created_by: string | null;
}

interface UserReminder {
  id: string;
  user_id: string;
  deadline_id: string;
  reminder_date: string;
  is_sent: boolean;
  reminder_type: "email" | "sms" | "whatsapp";
  deadline: ComplianceDeadline;
}

export function ComplianceCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [deadlines, setDeadlines] = useState<ComplianceDeadline[]>([]);
  const [reminders, setReminders] = useState<UserReminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");

  const supabase = createClient();

  useEffect(() => {
    fetchDeadlinesAndReminders();
  }, [selectedDate]);

  const fetchDeadlinesAndReminders = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch deadlines for the current month
      const monthStart = startOfMonth(selectedDate);
      const monthEnd = endOfMonth(selectedDate);

      const { data: deadlinesData, error: deadlinesError } = await supabase
        .from("compliance_deadlines")
        .select("*")
        .gte("deadline_date", monthStart.toISOString().split("T")[0])
        .lte("deadline_date", monthEnd.toISOString().split("T")[0])
        .order("deadline_date");

      if (deadlinesError) {
        console.error("Error fetching deadlines:", deadlinesError);
        // Don't show error if table doesn't exist yet
        if (
          !deadlinesError.message?.includes("relation") &&
          !deadlinesError.message?.includes("does not exist")
        ) {
          toast.error("Failed to fetch compliance deadlines");
        }
        setDeadlines([]);
      } else {
        setDeadlines(deadlinesData || []);
      }

      // Fetch user reminders
      const { data: remindersData, error: remindersError } = await supabase
        .from("user_reminders")
        .select(
          `
          *,
          deadline:compliance_deadlines(*)
        `
        )
        .eq("user_id", user.id)
        .gte("reminder_date", monthStart.toISOString())
        .lte("reminder_date", monthEnd.toISOString());

      if (remindersError) {
        console.error("Error fetching reminders:", remindersError);
        // Don't show error if table doesn't exist yet
        if (
          !remindersError.message?.includes("relation") &&
          !remindersError.message?.includes("does not exist")
        ) {
          toast.error("Failed to fetch reminders");
        }
        setReminders([]);
      } else {
        setReminders(remindersData || []);
      }
    } catch (error) {
      console.error("Unexpected error:", error);
      setDeadlines([]);
      setReminders([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteReminder = async (
    reminderId: string,
    deadlineId: string,
    isCustomDeadline: boolean
  ) => {
    try {
      console.log("🗑️ Attempting to delete reminder:", {
        reminderId,
        deadlineId,
        isCustomDeadline,
      });

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("You must be logged in to delete reminders");
        return;
      }

      console.log("👤 User ID:", user.id);

      // First delete the user reminder
      const { data: deletedReminder, error: reminderError } = await supabase
        .from("user_reminders")
        .delete()
        .eq("id", reminderId)
        .eq("user_id", user.id)
        .select();

      console.log("📋 Reminder deletion result:", {
        deletedReminder,
        reminderError,
      });

      if (reminderError) {
        console.error("❌ Error deleting reminder:", reminderError);
        toast.error(`Failed to delete reminder: ${reminderError.message}`);
        return;
      }

      if (!deletedReminder || deletedReminder.length === 0) {
        console.warn(
          "⚠️ No reminder was deleted - may not exist or permission denied"
        );
        toast.error("Failed to delete reminder - you may not have permission");
        return;
      }

      // If it's a custom deadline (not system-generated), delete the deadline too
      if (isCustomDeadline) {
        console.log("🎯 Deleting custom deadline:", deadlineId);

        const { data: deletedDeadline, error: deadlineError } = await supabase
          .from("compliance_deadlines")
          .delete()
          .eq("id", deadlineId)
          .eq("created_by", user.id)
          .eq("is_system_generated", false)
          .select();

        console.log("📅 Deadline deletion result:", {
          deletedDeadline,
          deadlineError,
        });

        if (deadlineError) {
          console.error("❌ Error deleting deadline:", deadlineError);
          toast.error(`Failed to delete deadline: ${deadlineError.message}`);
          return;
        }
      }

      toast.success("Reminder deleted successfully!");
      fetchDeadlinesAndReminders(); // Refresh the data
    } catch (error: any) {
      console.error("💥 Error deleting reminder:", error);
      toast.error(
        `Failed to delete reminder: ${error?.message || "Unknown error"}`
      );
    }
  };

  const deleteCustomDeadline = async (deadlineId: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("You must be logged in to delete deadlines");
        return;
      }

      // First delete all associated user reminders
      const { error: remindersError } = await supabase
        .from("user_reminders")
        .delete()
        .eq("deadline_id", deadlineId)
        .eq("user_id", user.id);

      if (remindersError) {
        console.error("Error deleting associated reminders:", remindersError);
        // Continue even if reminder deletion fails
      }

      // Then delete the custom deadline
      const { error: deadlineError } = await supabase
        .from("compliance_deadlines")
        .delete()
        .eq("id", deadlineId)
        .eq("created_by", user.id)
        .eq("is_system_generated", false);

      if (deadlineError) {
        console.error("Error deleting deadline:", deadlineError);
        toast.error(`Failed to delete deadline: ${deadlineError.message}`);
        return;
      }

      toast.success(
        "Custom deadline and all associated reminders deleted successfully!"
      );
      fetchDeadlinesAndReminders(); // Refresh the data
    } catch (error: any) {
      console.error("Error deleting custom deadline:", error);
      toast.error(
        `Failed to delete deadline: ${error?.message || "Unknown error"}`
      );
    }
  };

  const getDeadlinesForDate = (date: Date) => {
    return deadlines.filter((deadline) =>
      isSameDay(parseISO(deadline.deadline_date), date)
    );
  };

  const getRemindersForDate = (date: Date) => {
    return reminders.filter((reminder) =>
      isSameDay(parseISO(reminder.reminder_date), date)
    );
  };

  const getUpcomingDeadlines = () => {
    const today = new Date();
    return deadlines
      .filter((deadline) => parseISO(deadline.deadline_date) >= today)
      .slice(0, 10)
      .sort(
        (a, b) =>
          parseISO(a.deadline_date).getTime() -
          parseISO(b.deadline_date).getTime()
      );
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      GST: "bg-blue-100 text-blue-800",
      TDS: "bg-green-100 text-green-800",
      "Income Tax": "bg-red-100 text-red-800",
      "PF/ESI": "bg-purple-100 text-purple-800",
      "Company Law": "bg-orange-100 text-orange-800",
      "Data Protection": "bg-gray-100 text-gray-800",
    };
    return colors[category] || "bg-gray-100 text-gray-800";
  };

  const getPriorityLevel = (deadlineDate: string) => {
    const today = new Date();
    const deadline = parseISO(deadlineDate);
    const daysUntil = Math.ceil(
      (deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntil < 0)
      return { level: "overdue", color: "bg-red-100 text-red-800" };
    if (daysUntil <= 3)
      return { level: "critical", color: "bg-red-100 text-red-800" };
    if (daysUntil <= 7)
      return { level: "high", color: "bg-yellow-100 text-yellow-800" };
    if (daysUntil <= 14)
      return { level: "medium", color: "bg-blue-100 text-blue-800" };
    return { level: "low", color: "bg-green-100 text-green-800" };
  };

  const categories = [...new Set(deadlines.map((d) => d.category))];

  const filteredDeadlines = selectedCategory
    ? deadlines.filter((d) => d.category === selectedCategory)
    : deadlines;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Compliance Calendar
          </h2>
          <p className="text-muted-foreground">
            Track important deadlines and set reminders
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export Calendar
          </Button>
          <AddReminderDialog onReminderAdded={fetchDeadlinesAndReminders} />
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-2">
            <Button
              variant={!selectedCategory ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("")}
            >
              All Categories
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Calendar and Details */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                {format(selectedDate, "MMMM yyyy")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => date && setSelectedDate(date)}
                className="rounded-md border"
                modifiers={{
                  hasDeadline: (date) => getDeadlinesForDate(date).length > 0,
                  hasReminder: (date) => getRemindersForDate(date).length > 0,
                }}
                modifiersStyles={{
                  hasDeadline: {
                    backgroundColor: "hsl(var(--primary))",
                    color: "hsl(var(--primary-foreground))",
                    borderRadius: "6px",
                  },
                  hasReminder: {
                    border: "2px solid hsl(var(--primary))",
                  },
                }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Selected Date Details */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {format(selectedDate, "EEEE, MMMM d, yyyy")}
              </CardTitle>
              <CardDescription>
                Deadlines and reminders for this date
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {getDeadlinesForDate(selectedDate).map((deadline) => {
                  const priority = getPriorityLevel(deadline.deadline_date);
                  return (
                    <div
                      key={deadline.id}
                      className="flex items-start gap-3 p-3 border rounded-lg"
                    >
                      <AlertTriangle className="h-4 w-4 text-orange-500 mt-0.5" />
                      <div className="flex-1 space-y-1">
                        <p className="font-medium text-sm">{deadline.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {deadline.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={getCategoryColor(deadline.category)}
                          >
                            {deadline.category}
                          </Badge>
                          <Badge variant="outline" className={priority.color}>
                            {priority.level}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {getRemindersForDate(selectedDate).map((reminder) => (
                  <div
                    key={reminder.id}
                    className="flex items-start gap-3 p-3 border rounded-lg bg-blue-50"
                  >
                    <Clock className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div className="flex-1 space-y-1">
                      <p className="font-medium text-sm">Reminder</p>
                      <p className="text-xs text-muted-foreground">
                        {reminder.deadline.title}
                      </p>
                      <Badge variant="outline">{reminder.reminder_type}</Badge>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Reminder</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this reminder for "
                            {reminder.deadline.title}"?
                            {!reminder.deadline.is_system_generated &&
                              " This will also delete the custom deadline."}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() =>
                              deleteReminder(
                                reminder.id,
                                reminder.deadline_id,
                                !reminder.deadline.is_system_generated
                              )
                            }
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                ))}

                {getDeadlinesForDate(selectedDate).length === 0 &&
                  getRemindersForDate(selectedDate).length === 0 && (
                    <div className="text-center py-4 text-muted-foreground">
                      <CalendarDays className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">
                        No deadlines or reminders for this date
                      </p>
                    </div>
                  )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Upcoming Deadlines */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Upcoming Deadlines
          </CardTitle>
          <CardDescription>
            Next 10 compliance deadlines requiring attention
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : getUpcomingDeadlines().length > 0 ? (
                getUpcomingDeadlines().map((deadline) => {
                  const priority = getPriorityLevel(deadline.deadline_date);
                  const daysUntil = Math.ceil(
                    (parseISO(deadline.deadline_date).getTime() -
                      new Date().getTime()) /
                      (1000 * 60 * 60 * 24)
                  );

                  return (
                    <div
                      key={deadline.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="space-y-1">
                        <p className="font-medium">{deadline.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {deadline.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={getCategoryColor(deadline.category)}
                          >
                            {deadline.category}
                          </Badge>
                          <Badge variant="outline" className={priority.color}>
                            {priority.level}
                          </Badge>
                          {!deadline.is_system_generated && (
                            <Badge variant="secondary" className="text-xs">
                              Custom
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="font-medium">
                            {format(parseISO(deadline.deadline_date), "MMM d")}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {daysUntil > 0 ? `${daysUntil} days` : "Today"}
                          </p>
                        </div>
                        {!deadline.is_system_generated && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Custom Deadline
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete the deadline "
                                  {deadline.title}"? This will also delete all
                                  associated reminders.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() =>
                                    deleteCustomDeadline(deadline.id)
                                  }
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-semibold mb-2">
                    No upcoming deadlines
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    You're all caught up! Add custom reminders to get started.
                  </p>
                  <AddReminderDialog
                    onReminderAdded={fetchDeadlinesAndReminders}
                  />
                </div>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
