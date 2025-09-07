"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { AlertTriangle, CheckCircle, Mail } from "lucide-react";

export default function VerifyUserPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const supabase = createClient();

  const handleManualVerify = async () => {
    if (!email) {
      toast.error("Please enter an email address");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // This is for development only - normally you'd need admin privileges
      // We'll call a custom API route that uses the service role key
      const response = await fetch("/api/admin/verify-user", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setResult("success");
        toast.success("User manually verified!");
      } else {
        setResult(`error: ${data.error}`);
        toast.error(data.error || "Failed to verify user");
      }
    } catch (error) {
      setResult(`error: ${error}`);
      toast.error("Failed to verify user");
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      toast.error("Please enter an email address");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Verification email sent!");
      }
    } catch (error) {
      toast.error("Failed to resend verification email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            Development: User Verification Helper
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This page is for development purposes only. It allows manual
              verification of user accounts when email verification links expire
              or fail.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div>
              <Label htmlFor="email">User Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter email address to verify"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleResendVerification}
                disabled={loading}
                variant="outline"
                className="flex-1"
              >
                <Mail className="mr-2 h-4 w-4" />
                Resend Verification Email
              </Button>

              <Button
                onClick={handleManualVerify}
                disabled={loading}
                className="flex-1"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Manual Verify (Dev Only)
              </Button>
            </div>
          </div>

          {result && (
            <Alert
              className={
                result === "success"
                  ? "border-green-200 bg-green-50"
                  : "border-red-200 bg-red-50"
              }
            >
              <AlertDescription>
                {result === "success" ? (
                  <span className="text-green-800">
                    ✅ User successfully verified! They can now sign in.
                  </span>
                ) : (
                  <span className="text-red-800">❌ {result}</span>
                )}
              </AlertDescription>
            </Alert>
          )}

          <div className="text-sm text-muted-foreground space-y-2">
            <h4 className="font-medium">Instructions:</h4>
            <ol className="list-decimal list-inside space-y-1">
              <li>Enter the email address that needs verification</li>
              <li>Try "Resend Verification Email" first</li>
              <li>If that fails, use "Manual Verify" for development</li>
              <li>
                Check the debug page at <code>/debug-auth</code> to verify the
                user state
              </li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}


