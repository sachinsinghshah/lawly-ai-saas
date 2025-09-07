import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AuthCodeErrorPageProps {
  searchParams: {
    error?: string;
  };
}

export default function AuthCodeErrorPage({
  searchParams,
}: AuthCodeErrorPageProps) {
  const errorMessage = searchParams.error;
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Authentication Error
          </CardTitle>
          <CardDescription>
            There was a problem verifying your email or signing you in.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorMessage && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
              <p className="text-red-800 dark:text-red-200 text-sm">
                <strong>Error:</strong> {decodeURIComponent(errorMessage)}
              </p>
            </div>
          )}

          <div className="text-center text-sm text-muted-foreground">
            <p className="mb-4">This could happen if:</p>
            <ul className="text-left space-y-2 mb-4">
              <li>• The verification link has expired</li>
              <li>• The link has already been used</li>
              <li>• There was a network error</li>
              <li>• The link was corrupted</li>
            </ul>
          </div>

          <div className="space-y-3">
            <Link href="/auth/verify-email" className="block">
              <Button className="w-full">
                <RefreshCw className="mr-2 h-4 w-4" />
                Resend verification email
              </Button>
            </Link>

            <Link href="/auth/login" className="block">
              <Button variant="outline" className="w-full">
                Try signing in
              </Button>
            </Link>

            <Link href="/auth/signup" className="block">
              <Button variant="ghost" className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to signup
              </Button>
            </Link>
          </div>

          <div className="text-center text-xs text-muted-foreground pt-4 border-t">
            <p>
              Still having trouble?{" "}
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
