import Link from "next/link";
import { ArrowLeft, Scale, Mail, MessageSquare, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link href="/" className="flex items-center gap-2">
            <Scale className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">LawlyAI</span>
          </Link>

          <div className="ml-auto">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to login
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold tracking-tight">
              Contact Support
            </h1>
            <p className="text-xl text-muted-foreground">
              Need help? We're here to assist you.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Contact Methods */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    Email Support
                  </CardTitle>
                  <CardDescription>
                    Get help with your account or technical issues
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    We typically respond within 24 hours during business days.
                  </p>
                  <Button asChild className="w-full">
                    <a href="mailto:support@lawlyai.com">
                      <Mail className="mr-2 h-4 w-4" />
                      support@lawlyai.com
                    </a>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    Live Chat
                  </CardTitle>
                  <CardDescription>
                    Real-time assistance during business hours
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Monday - Friday: 9:00 AM - 6:00 PM (IST)
                  </p>
                  <Button variant="outline" className="w-full" disabled>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" />
                    Phone Support
                  </CardTitle>
                  <CardDescription>
                    Speak directly with our support team
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    Available for premium customers
                  </p>
                  <Button variant="outline" className="w-full" disabled>
                    <Phone className="mr-2 h-4 w-4" />
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* FAQ Section */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Frequently Asked Questions</CardTitle>
                  <CardDescription>
                    Quick answers to common questions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">How do I reset my password?</h4>
                    <p className="text-sm text-muted-foreground">
                      Go to the login page and click "Forgot password?" to
                      receive a reset link via email.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">How do I verify my email?</h4>
                    <p className="text-sm text-muted-foreground">
                      Check your inbox for a verification email after signing
                      up. Click the link to verify your account.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Is my data secure?</h4>
                    <p className="text-sm text-muted-foreground">
                      Yes, we use industry-standard encryption and security
                      measures to protect your data.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">Can I export my contracts?</h4>
                    <p className="text-sm text-muted-foreground">
                      Yes, you can export your contracts as PDF or DOCX files
                      from the contract generator.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Other Resources</CardTitle>
                  <CardDescription>Additional ways to get help</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link href="/terms" className="block">
                    <Button variant="ghost" className="w-full justify-start">
                      Terms of Service
                    </Button>
                  </Link>
                  <Link href="/privacy" className="block">
                    <Button variant="ghost" className="w-full justify-start">
                      Privacy Policy
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="w-full justify-start"
                    disabled
                  >
                    Help Documentation (Coming Soon)
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="text-center pt-8 border-t">
            <p className="text-muted-foreground text-sm">
              For urgent matters or account security issues, please email us
              immediately at{" "}
              <a
                href="mailto:urgent@lawlyai.com"
                className="text-primary hover:underline"
              >
                urgent@lawlyai.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}





