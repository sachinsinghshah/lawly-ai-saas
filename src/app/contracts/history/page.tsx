"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import {
  FileText,
  Search,
  MoreVertical,
  Edit,
  Download,
  Copy,
  Trash2,
  Eye,
  Plus,
  Calendar,
  Filter,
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

export default function ContractsHistoryPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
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
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (error) {
        toast.error("Failed to fetch contracts");
        return;
      }

      setContracts(data || []);
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const filteredContracts = contracts.filter((contract) => {
    const matchesSearch =
      contract.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !selectedStatus || contract.status === selectedStatus;
    const matchesType = !selectedType || contract.type === selectedType;

    return matchesSearch && matchesStatus && matchesType;
  });

  const uniqueTypes = [...new Set(contracts.map((c) => c.type))];
  const uniqueStatuses = [...new Set(contracts.map((c) => c.status))];

  const handleEdit = (contract: Contract) => {
    // Store contract data in localStorage for editing
    localStorage.setItem("editingContract", JSON.stringify(contract));
    router.push(`/contracts?edit=${contract.id}`);
  };

  const handleView = (contract: Contract) => {
    // Store contract data for viewing
    localStorage.setItem("viewingContract", JSON.stringify(contract));
    router.push(`/contracts/view/${contract.id}`);
  };

  const handleDuplicate = async (contract: Contract) => {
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
      fetchContracts();
    } catch (error) {
      toast.error("Failed to duplicate contract");
    }
  };

  const handleDelete = async (contractId: string) => {
    try {
      setDeletingId(contractId);

      const { error } = await supabase
        .from("contracts")
        .delete()
        .eq("id", contractId);

      if (error) {
        toast.error("Failed to delete contract");
        return;
      }

      toast.success("Contract deleted successfully");
      setContracts(contracts.filter((c) => c.id !== contractId));
    } catch (error) {
      toast.error("Failed to delete contract");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExport = async (contract: Contract, format: "pdf" | "docx") => {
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
        <div className="grid gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Contract History
          </h1>
          <p className="text-muted-foreground">
            Manage and view your generated contracts
          </p>
        </div>
        <Button onClick={() => router.push("/contracts")}>
          <Plus className="h-4 w-4 mr-2" />
          New Contract
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search contracts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex gap-2">
          {/* Status Filter */}
          <Button
            variant={!selectedStatus ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedStatus("")}
          >
            All Status
          </Button>
          {uniqueStatuses.map((status) => (
            <Button
              key={status}
              variant={selectedStatus === status ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedStatus(status)}
            >
              {statusLabels[status]}
            </Button>
          ))}
        </div>

        <div className="flex gap-2">
          {/* Type Filter */}
          <Button
            variant={!selectedType ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedType("")}
          >
            All Types
          </Button>
          {uniqueTypes.map((type) => (
            <Button
              key={type}
              variant={selectedType === type ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType(type)}
            >
              {type}
            </Button>
          ))}
        </div>
      </div>

      {/* Contracts Grid */}
      <div className="grid gap-4">
        {filteredContracts.map((contract) => (
          <Card key={contract.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <FileText className="h-5 w-5 text-primary mt-1" />
                  <div>
                    <CardTitle className="text-lg">{contract.title}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary">{contract.type}</Badge>
                      <Badge variant={statusColors[contract.status]}>
                        {statusLabels[contract.status]}
                      </Badge>
                    </CardDescription>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleView(contract)}>
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEdit(contract)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDuplicate(contract)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Duplicate
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleExport(contract, "pdf")}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleExport(contract, "docx")}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export DOCX
                    </DropdownMenuItem>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem
                          className="text-red-600 focus:text-red-600"
                          onSelect={(e) => e.preventDefault()}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Contract</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{contract.title}"?
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(contract.id)}
                            disabled={deletingId === contract.id}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            {deletingId === contract.id
                              ? "Deleting..."
                              : "Delete"}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Created{" "}
                    {formatDistanceToNow(new Date(contract.created_at), {
                      addSuffix: true,
                    })}
                  </span>
                  {contract.updated_at !== contract.created_at && (
                    <span>
                      Updated{" "}
                      {formatDistanceToNow(new Date(contract.updated_at), {
                        addSuffix: true,
                      })}
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleView(contract)}
                  >
                    View
                  </Button>
                  <Button size="sm" onClick={() => handleEdit(contract)}>
                    Edit
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredContracts.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No contracts found</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || selectedStatus || selectedType
              ? "Try adjusting your search criteria"
              : "You haven't created any contracts yet"}
          </p>
          <Button onClick={() => router.push("/contracts")}>
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Contract
          </Button>
        </div>
      )}
    </div>
  );
}
