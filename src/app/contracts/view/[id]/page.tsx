"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Download,
  Edit,
  Copy,
  Calendar,
  User,
  FileText,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Contract {
  id: string;
  title: string;
  type: string;
  content: string;
  status: "draft" | "generated" | "reviewed" | "finalized";
  template_data: Record<string, any> | null;
  created_at: string;
  updated_at: string;
}

const statusColors = {
  draft: "secondary",
  generated: "default",
  reviewed: "outline",
  finalized: "destructive",
} as const;

const statusLabels = {
  draft: "Draft",
  generated: "Generated",
  reviewed: "Under Review",
  finalized: "Finalized",
};

export default function ContractViewPage() {
  const [contract, setContract] = useState<Contract | null>(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const params = useParams();
  const contractId = params.id as string;
  const supabase = createClient();

  useEffect(() => {
    fetchContract();
  }, [contractId]);

  const fetchContract = async () => {
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/auth/login");
        return;
      }

      const { data, error } = await supabase
        .from("contracts")
        .select("*")
        .eq("id", contractId)
        .eq("user_id", user.id)
        .single();

      if (error) {
        toast.error("Contract not found");
        router.push("/contracts/history");
        return;
      }

      setContract(data);
    } catch (error) {
      toast.error("Failed to load contract");
      router.push("/contracts/history");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (contract) {
      localStorage.setItem("editingContract", JSON.stringify(contract));
      router.push(`/contracts?edit=${contract.id}`);
    }
  };

  const handleDuplicate = async () => {
    if (!contract) return;

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const duplicatedContract = {
        user_id: user.id,
        title: `${contract.title} (Copy)`,
        type: contract.type,
        content: contract.content,
        status: "draft" as const,
        template_data: contract.template_data,
      };

      const { error } = await supabase
        .from("contracts")
        .insert(duplicatedContract);

      if (error) {
        toast.error("Failed to duplicate contract");
        return;
      }

      toast.success("Contract duplicated successfully");
      router.push("/contracts/history");
    } catch (error) {
      toast.error("Failed to duplicate contract");
    }
  };

  const handleExport = async (format: "pdf" | "docx") => {
    if (!contract) return;

    try {
      const response = await fetch("/api/contracts/export", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contract,
          format,
        }),
      });

      if (!response.ok) {
        toast.error("Failed to export contract");
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `${contract.title}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`Contract exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error("Failed to export contract");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="h-96 bg-muted animate-pulse rounded" />
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="text-center py-12">
        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Contract not found</h3>
        <p className="text-muted-foreground mb-4">
          The contract you're looking for doesn't exist or you don't have access
          to it.
        </p>
        <Button onClick={() => router.push("/contracts/history")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Contracts
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/contracts/history")}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {contract.title}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="secondary">{contract.type}</Badge>
              <Badge variant={statusColors[contract.status]}>
                {statusLabels[contract.status]}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleExport("pdf")}>
            <Download className="h-4 w-4 mr-2" />
            PDF
          </Button>
          <Button variant="outline" onClick={() => handleExport("docx")}>
            <Download className="h-4 w-4 mr-2" />
            DOCX
          </Button>
          <Button variant="outline" onClick={handleDuplicate}>
            <Copy className="h-4 w-4 mr-2" />
            Duplicate
          </Button>
          <Button onClick={handleEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
        </div>
      </div>

      {/* Contract Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contract Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                Created{" "}
                {formatDistanceToNow(new Date(contract.created_at), {
                  addSuffix: true,
                })}
              </span>
            </div>
            {contract.updated_at !== contract.created_at && (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  Updated{" "}
                  {formatDistanceToNow(new Date(contract.updated_at), {
                    addSuffix: true,
                  })}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Type: {contract.type}</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                Status: {statusLabels[contract.status]}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contract Content */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Contract Content</CardTitle>
          <CardDescription>Full contract document content</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <div className="whitespace-pre-wrap font-mono text-sm border rounded-lg p-4 bg-muted/30">
              {contract.content}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Template Data */}
      {contract.template_data &&
        Object.keys(contract.template_data).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Template Data</CardTitle>
              <CardDescription>
                Form data used to generate this contract
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {Object.entries(contract.template_data).map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 md:grid-cols-3 gap-2 py-2 border-b last:border-b-0"
                  >
                    <div className="font-medium text-sm">
                      {key
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (l) => l.toUpperCase())}
                    </div>
                    <div className="text-sm text-muted-foreground md:col-span-2">
                      {typeof value === "string"
                        ? value
                        : JSON.stringify(value)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
    </div>
  );
}
