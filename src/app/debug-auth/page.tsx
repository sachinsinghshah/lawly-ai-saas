"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function DebugAuthPage() {
  const [user, setUser] = useState<any>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      console.log("Session:", session);
      console.log("User:", user);
      console.log("Session Error:", sessionError);
      console.log("User Error:", userError);

      setSession(session);
      setUser(user);
      setLoading(false);
    };

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("Auth state changed:", event, session);
      setSession(session);
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="container max-w-4xl mx-auto py-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Auth Debug Page</h1>
          <div className="space-x-2">
            <Link href="/auth/login">
              <Button variant="outline">Login</Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
            {user && (
              <Button onClick={handleSignOut} variant="destructive">
                Sign Out
              </Button>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* User Info */}
          <Card>
            <CardHeader>
              <CardTitle>User Information</CardTitle>
            </CardHeader>
            <CardContent>
              {user ? (
                <div className="space-y-2">
                  <p>
                    <strong>Email:</strong> {user.email}
                  </p>
                  <p>
                    <strong>ID:</strong> {user.id}
                  </p>
                  <p>
                    <strong>Email Confirmed:</strong>{" "}
                    {user.email_confirmed_at ? "Yes" : "No"}
                  </p>
                  <p>
                    <strong>Email Confirmed At:</strong>{" "}
                    {user.email_confirmed_at || "Not confirmed"}
                  </p>
                  <p>
                    <strong>Created At:</strong> {user.created_at}
                  </p>
                  <p>
                    <strong>Role:</strong> {user.role}
                  </p>
                  <details className="mt-4">
                    <summary className="cursor-pointer font-medium">
                      User Metadata
                    </summary>
                    <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto">
                      {JSON.stringify(user.user_metadata, null, 2)}
                    </pre>
                  </details>
                </div>
              ) : (
                <p className="text-muted-foreground">No user logged in</p>
              )}
            </CardContent>
          </Card>

          {/* Session Info */}
          <Card>
            <CardHeader>
              <CardTitle>Session Information</CardTitle>
            </CardHeader>
            <CardContent>
              {session ? (
                <div className="space-y-2">
                  <p>
                    <strong>Access Token:</strong>{" "}
                    {session.access_token ? "Present" : "Missing"}
                  </p>
                  <p>
                    <strong>Refresh Token:</strong>{" "}
                    {session.refresh_token ? "Present" : "Missing"}
                  </p>
                  <p>
                    <strong>Expires At:</strong>{" "}
                    {new Date(session.expires_at * 1000).toLocaleString()}
                  </p>
                  <p>
                    <strong>Token Type:</strong> {session.token_type}
                  </p>
                  <details className="mt-4">
                    <summary className="cursor-pointer font-medium">
                      Full Session
                    </summary>
                    <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto max-h-64">
                      {JSON.stringify(session, null, 2)}
                    </pre>
                  </details>
                </div>
              ) : (
                <p className="text-muted-foreground">No session active</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Debug Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={async () => {
                const { data, error } = await supabase.auth.getSession();
                console.log("Manual session check:", { data, error });
                alert(`Session: ${data?.session ? "Found" : "Not found"}`);
              }}
            >
              Check Session
            </Button>

            <Button
              onClick={async () => {
                const { data, error } = await supabase.auth.getUser();
                console.log("Manual user check:", { data, error });
                alert(`User: ${data?.user ? data.user.email : "Not found"}`);
              }}
            >
              Check User
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


