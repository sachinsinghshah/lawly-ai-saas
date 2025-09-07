"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Building, Save, RefreshCw } from "lucide-react";

const companyInfoSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  entity_type: z.string().min(1, "Entity type is required"),
  incorporation_act: z.string().min(1, "Incorporation act is required"),
  address: z.string().min(1, "Address is required"),
  signatory_name: z.string().min(1, "Signatory name is required"),
  signatory_designation: z.string().min(1, "Signatory designation is required"),
  jurisdiction_location: z.string().min(1, "Jurisdiction is required"),
});

type CompanyInfoFormData = z.infer<typeof companyInfoSchema>;

const entityTypes = [
  "Company",
  "Private Limited Company",
  "Public Limited Company",
  "Limited Liability Partnership",
  "Partnership Firm",
  "Sole Proprietorship",
  "Trust",
  "Society",
];

const incorporationActs = [
  "Companies Act, 2013",
  "Companies Act, 1956",
  "Limited Liability Partnership Act, 2008",
  "Indian Partnership Act, 1932",
  "Indian Trusts Act, 1882",
  "Societies Registration Act, 1860",
];

const jurisdictions = [
  "Gurugram (Haryana)",
  "New Delhi",
  "Mumbai (Maharashtra)",
  "Bangalore (Karnataka)",
  "Chennai (Tamil Nadu)",
  "Hyderabad (Telangana)",
  "Pune (Maharashtra)",
  "Kolkata (West Bengal)",
  "Ahmedabad (Gujarat)",
  "Noida (Uttar Pradesh)",
];

interface CompanyInfoFormProps {
  onSave?: (data: CompanyInfoFormData) => void;
  className?: string;
}

export function CompanyInfoForm({ onSave, className }: CompanyInfoFormProps) {
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const supabase = createClient();

  const form = useForm<CompanyInfoFormData>({
    resolver: zodResolver(companyInfoSchema),
    defaultValues: {
      company_name: "",
      entity_type: "Private Limited Company",
      incorporation_act: "Companies Act, 2013",
      address: "",
      signatory_name: "",
      signatory_designation: "Managing Director",
      jurisdiction_location: "Gurugram (Haryana)",
    },
  });

  useEffect(() => {
    loadCompanyInfo();
  }, []);

  const loadCompanyInfo = async () => {
    try {
      setLoadingData(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await (supabase as any)
        .from("user_preferences")
        .select("preference_data")
        .eq("user_id", user.id)
        .eq("preference_type", "company_info_template")
        .single();

      if (error) {
        // Check if it's a table not found error or no data found
        if (
          error.code === "PGRST106" ||
          error.message.includes("relation") ||
          error.message.includes("does not exist")
        ) {
          console.warn(
            "User preferences table not found. Using default values."
          );
          return;
        }
        if (error.code === "PGRST116") {
          // No rows found - this is normal for new users
          console.log("No company info found. Using default values.");
          return;
        }
        console.error("Error loading company info:", error);
        return;
      }

      if (data && data.preference_data) {
        form.reset(data.preference_data as CompanyInfoFormData);
      }
    } catch (error) {
      console.warn("Could not load company info:", error);
    } finally {
      setLoadingData(false);
    }
  };

  const onSubmit = async (data: CompanyInfoFormData) => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("You must be logged in to save company information");
        return;
      }

      const { error } = await (supabase as any)
        .from("user_preferences")
        .upsert({
          user_id: user.id,
          preference_type: "company_info_template",
          preference_data: data,
          updated_at: new Date().toISOString(),
        });

      if (error) {
        // Check if it's a table not found error
        if (
          error.code === "PGRST106" ||
          error.message?.includes("relation") ||
          error.message?.includes("does not exist") ||
          error.message?.includes("user_preferences")
        ) {
          // Silently handle missing table - just treat it as session-only storage
          toast.success("Company information saved for this session!");
          onSave?.(data);
          return;
        }
        throw error;
      }

      toast.success("Company information saved successfully!");
      onSave?.(data);
    } catch (error) {
      console.error("Error saving company info:", error);
      toast.error("Failed to save company information");
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <Card className={className}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Company Information
        </CardTitle>
        <CardDescription>
          Save your company details for quick use in contract templates
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="company_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., ABC Technologies Private Limited"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="entity_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Entity Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select entity type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {entityTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="incorporation_act"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Incorporation Act</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select incorporation act" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {incorporationActs.map((act) => (
                          <SelectItem key={act} value={act}>
                            {act}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Registered Office Address</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., 3rd Floor, Tech Tower, Sector 44, Gurugram-122003, Haryana"
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="signatory_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Signatory Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Rajesh Kumar" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="signatory_designation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Signatory Designation</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Managing Director" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="jurisdiction_location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jurisdiction</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select jurisdiction" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {jurisdictions.map((jurisdiction) => (
                        <SelectItem key={jurisdiction} value={jurisdiction}>
                          {jurisdiction}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Company Info
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={loadCompanyInfo}
                disabled={loadingData}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${loadingData ? "animate-spin" : ""}`}
                />
                Reset
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
