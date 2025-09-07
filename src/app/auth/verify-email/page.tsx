"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mail, CheckCircle, RefreshCw, ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

export default function VerifyEmailPage() {
  const [isResending, setIsResending] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [manualEmail, setManualEmail] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    // Get the user's email from the session
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.email) {
        setUserEmail(user.email);
      } else {
        // No active session, show manual input
        setShowManualInput(true);
      }
    };
    getUser();
  }, [supabase.auth]);

  const handleResendEmail = async () => {
    const emailToUse = userEmail || manualEmail;

    if (!emailToUse) {
      toast.error("Please enter an email address.");
      return;
    }

    if (showManualInput && !manualEmail.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsResending(true);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: emailToUse,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Verification email sent!");
      if (showManualInput) {
        toast.success("Check your email for the verification link!");
      }
    } catch (error) {
      toast.error("Failed to resend verification email");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <Mail className="h-6 w-6 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Verify your email
          </CardTitle>
          <CardDescription>
            {showManualInput ? (
              "Enter your email address to resend the verification link"
            ) : (
              <>
                We've sent a verification link to
                {userEmail && (
                  <>
                    <br />
                    <strong>{userEmail}</strong>
                  </>
                )}
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {showManualInput && (
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
              />
            </div>
          )}

          <div className="text-center text-sm text-muted-foreground">
            <p className="mb-4">
              Click the verification link in the email to activate your account.
              If you don't see the email, check your spam folder.
            </p>

            <div className="bg-muted/50 rounded-lg p-3">
              <CheckCircle className="h-4 w-4 inline mr-1 text-green-600" />
              <span className="text-xs">
                Once verified, you'll be able to sign in to your account
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full"
              onClick={handleResendEmail}
              disabled={isResending || (!userEmail && !manualEmail)}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${isResending ? "animate-spin" : ""}`}
              />
              {isResending ? "Sending..." : "Resend verification email"}
            </Button>

            <div className="text-center text-sm">
              <Link
                href="/auth/login"
                className="text-primary hover:underline inline-flex items-center"
              >
                <ArrowLeft className="mr-1 h-3 w-3" />
                Back to login
              </Link>
            </div>
          </div>

          <div className="text-center text-xs text-muted-foreground">
            <p>
              Having trouble?{" "}
              <Link href="/contact" className="text-primary hover:underline">
                Contact support
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
