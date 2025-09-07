"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, Plus, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const reminderSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  deadline_date: z.date({
    required_error: "Deadline date is required",
  }),
  category: z.string().min(1, "Category is required"),
  reminder_date: z.date({
    required_error: "Reminder date is required",
  }),
  reminder_type: z.enum(["email", "sms", "whatsapp"]),
  is_recurring: z.boolean().default(false),
  recurrence_pattern: z.string().optional(),
});

type ReminderFormData = z.infer<typeof reminderSchema>;

interface AddReminderDialogProps {
  onReminderAdded?: () => void;
}

export function AddReminderDialog({ onReminderAdded }: AddReminderDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const supabase = createClient();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
    watch,
  } = useForm<ReminderFormData>({
    resolver: zodResolver(reminderSchema),
    defaultValues: {
      reminder_type: "email",
      is_recurring: false,
    },
  });

  const isRecurring = watch("is_recurring");

  const onSubmit = async (data: ReminderFormData) => {
    setIsLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("You must be logged in to add reminders");
        return;
      }

      // First, create or find the compliance deadline
      const { data: deadlineData, error: deadlineError } = await supabase
        .from("compliance_deadlines")
        .insert({
          title: data.title,
          description: data.description || null,
          deadline_date: data.deadline_date.toISOString().split("T")[0],
          category: data.category,
          priority_level: "medium", // Default priority for custom reminders
          is_recurring: data.is_recurring,
          recurrence_pattern: data.recurrence_pattern || null,
          is_system_generated: false,
          created_by: user.id,
        })
        .select()
        .single();

      if (deadlineError) {
        console.error("Error creating deadline:", deadlineError);
        toast.error(`Failed to create deadline: ${deadlineError.message}`);
        return;
      }

      // Then create the user reminder
      const { error: reminderError } = await supabase
        .from("user_reminders")
        .insert({
          user_id: user.id,
          deadline_id: deadlineData.id,
          reminder_date: data.reminder_date.toISOString(),
          reminder_type: data.reminder_type,
          is_sent: false,
        });

      if (reminderError) {
        console.error("Error creating reminder:", reminderError);
        toast.error(`Failed to create reminder: ${reminderError.message}`);
        return;
      }

      toast.success("Reminder added successfully!");
      reset();
      setOpen(false);
      onReminderAdded?.();
    } catch (error: any) {
      console.error("Error adding reminder:", error);
      toast.error(
        `Failed to add reminder: ${error?.message || "Unknown error"}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    "GST",
    "TDS",
    "Income Tax",
    "PF/ESI",
    "Company Law",
    "Data Protection",
    "Custom",
  ];

  const recurrenceOptions = [
    "Monthly",
    "Quarterly",
    "Half-yearly",
    "Yearly",
    "Custom",
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Reminder
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add Custom Reminder</DialogTitle>
          <DialogDescription>
            Create a custom compliance deadline and set up reminders
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                placeholder="Enter deadline title"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-sm text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.category && (
                <p className="text-sm text-destructive">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Optional description"
              {...register("description")}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Deadline Date *</Label>
              <Controller
                name="deadline_date"
                control={control}
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick deadline date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.deadline_date && (
                <p className="text-sm text-destructive">
                  {errors.deadline_date.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Reminder Date *</Label>
              <Controller
                name="reminder_date"
                control={control}
                render={({ field }) => (
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? (
                          format(field.value, "PPP")
                        ) : (
                          <span>Pick reminder date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                )}
              />
              {errors.reminder_date && (
                <p className="text-sm text-destructive">
                  {errors.reminder_date.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Reminder Type</Label>
            <Controller
              name="reminder_type"
              control={control}
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Controller
              name="is_recurring"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="is_recurring"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <Label htmlFor="is_recurring">This is a recurring deadline</Label>
          </div>

          {isRecurring && (
            <div className="space-y-2">
              <Label htmlFor="recurrence_pattern">Recurrence Pattern</Label>
              <Controller
                name="recurrence_pattern"
                control={control}
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select recurrence" />
                    </SelectTrigger>
                    <SelectContent>
                      {recurrenceOptions.map((option) => (
                        <SelectItem key={option} value={option.toLowerCase()}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          )}
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Add Reminder
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
