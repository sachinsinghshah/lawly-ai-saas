"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import { CalendarIcon, Loader2, RefreshCw, Save } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useTemplateCache } from "@/hooks/use-template-cache";
import { toast } from "sonner";

interface TemplateField {
  type: "text" | "textarea" | "select" | "date" | "number" | "email";
  label: string;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  default?: string;
}

interface ContractTemplate {
  id: string;
  name: string;
  type: string;
  template_content: string;
  fields: Record<string, TemplateField>;
}

interface DynamicContractFormProps {
  template: ContractTemplate;
  onSubmit: (data: Record<string, any>) => void;
  isLoading?: boolean;
  initialData?: Record<string, any>;
}

export function DynamicContractForm({
  template,
  onSubmit,
  isLoading = false,
  initialData = {},
}: DynamicContractFormProps) {
  const { getFormDefaults, loading: cacheLoading } = useTemplateCache();
  const [formSchema, setFormSchema] = useState(() => {
    // Create dynamic Zod schema based on template fields
    const schemaFields: Record<string, any> = {};

    Object.entries(template.fields).forEach(([key, field]) => {
      let validator: any;

      switch (field.type) {
        case "email":
          validator = z.string().email("Please enter a valid email address");
          break;
        case "number":
          validator = z.string().refine((val) => !isNaN(Number(val)), {
            message: "Please enter a valid number",
          });
          break;
        case "date":
          validator = z.date({
            required_error: "Please select a date",
          });
          break;
        default:
          validator = z.string();
      }

      if (field.required) {
        validator =
          field.type === "date"
            ? validator
            : validator.min(1, `${field.label} is required`);
      } else {
        validator =
          field.type === "date" ? validator.optional() : validator.optional();
      }

      schemaFields[key] = validator;
    });

    return z.object(schemaFields);
  });

  // Merge template cache defaults with initial data
  const defaultValues = {
    ...getFormDefaults(template.type),
    ...initialData, // Initial data takes precedence over cache
  };

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    reset,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues,
  });

  // Update form when cache data loads
  useEffect(() => {
    if (!cacheLoading) {
      const updatedDefaults = {
        ...getFormDefaults(template.type),
        ...initialData,
      };
      reset(updatedDefaults);
    }
  }, [cacheLoading, getFormDefaults, template.type, initialData, reset]);

  const renderField = (key: string, field: TemplateField) => {
    const error = errors[key];

    switch (field.type) {
      case "textarea":
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-destructive">*</span>}
            </Label>
            <Textarea
              id={key}
              placeholder={field.placeholder}
              {...register(key)}
              className={error ? "border-destructive" : ""}
            />
            {error && (
              <p className="text-sm text-destructive">
                {error.message as string}
              </p>
            )}
          </div>
        );

      case "select":
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-destructive">*</span>}
            </Label>
            <Controller
              name={key}
              control={control}
              render={({ field: controllerField }) => (
                <Select
                  onValueChange={controllerField.onChange}
                  defaultValue={controllerField.value}
                >
                  <SelectTrigger className={error ? "border-destructive" : ""}>
                    <SelectValue
                      placeholder={field.placeholder || `Select ${field.label}`}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {error && (
              <p className="text-sm text-destructive">
                {error.message as string}
              </p>
            )}
          </div>
        );

      case "date":
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-destructive">*</span>}
            </Label>
            <Controller
              name={key}
              control={control}
              render={({ field: controllerField }) => (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !controllerField.value && "text-muted-foreground",
                        error && "border-destructive"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {controllerField.value ? (
                        format(controllerField.value, "PPP")
                      ) : (
                        <span>
                          {field.placeholder || `Select ${field.label}`}
                        </span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={controllerField.value}
                      onSelect={controllerField.onChange}
                      disabled={(date) => date < new Date("1900-01-01")}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
            {error && (
              <p className="text-sm text-destructive">
                {error.message as string}
              </p>
            )}
          </div>
        );

      default:
        return (
          <div key={key} className="space-y-2">
            <Label htmlFor={key}>
              {field.label}
              {field.required && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id={key}
              type={field.type}
              placeholder={field.placeholder}
              {...register(key)}
              className={error ? "border-destructive" : ""}
            />
            {error && (
              <p className="text-sm text-destructive">
                {error.message as string}
              </p>
            )}
          </div>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contract Details</CardTitle>
        <CardDescription>
          Fill in the required information for your {template.name}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {Object.entries(template.fields).map(([key, field]) =>
              renderField(key, field)
            )}
          </div>

          <div className="flex gap-4 pt-6">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Contract
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
