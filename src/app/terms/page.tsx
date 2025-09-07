import Link from "next/link";
import { ArrowLeft, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TermsPage() {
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
            <Link href="/auth/signup">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to signup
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
              Terms of Service
            </h1>
            <p className="text-xl text-muted-foreground">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>

          <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4">
                1. Acceptance of Terms
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing and using LawlyAI ("the Service"), you accept and
                agree to be bound by the terms and provision of this agreement.
                If you do not agree to abide by the above, please do not use
                this service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                2. Description of Service
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                LawlyAI is an AI-powered legal automation platform that
                provides:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Contract generation and management tools</li>
                <li>Compliance calendar and reminder services</li>
                <li>AI legal assistant for basic legal queries</li>
                <li>Document templates and legal resources</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                3. User Responsibilities
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You are responsible for:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>
                  Maintaining the confidentiality of your account credentials
                </li>
                <li>All activities that occur under your account</li>
                <li>Ensuring the accuracy of information you provide</li>
                <li>Complying with all applicable laws and regulations</li>
                <li>Using the service only for lawful purposes</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                4. Legal Disclaimer
              </h2>
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <p className="text-amber-800 dark:text-amber-200 font-medium mb-2">
                  ⚠️ Important Legal Notice
                </p>
                <p className="text-amber-700 dark:text-amber-300 text-sm leading-relaxed">
                  LawlyAI is not a law firm and does not provide legal advice.
                  The information and tools provided are for general
                  informational purposes only and should not be considered as
                  legal advice. Always consult with qualified legal
                  professionals for specific legal matters.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                5. Privacy and Data
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Your privacy is important to us. Please review our Privacy
                Policy, which also governs your use of the Service, to
                understand our practices.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                6. Service Availability
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We strive to provide reliable service but do not guarantee 100%
                uptime. The service may be temporarily unavailable for
                maintenance, updates, or due to technical issues.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                7. Limitation of Liability
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                LawlyAI and its affiliates shall not be liable for any indirect,
                incidental, special, consequential, or punitive damages,
                including without limitation, loss of profits, data, use,
                goodwill, or other intangible losses.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">8. Termination</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may terminate or suspend your account immediately, without
                prior notice or liability, for any reason whatsoever, including
                without limitation if you breach the Terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                9. Changes to Terms
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right to modify or replace these Terms at any
                time. If a revision is material, we will try to provide at least
                30 days notice prior to any new terms taking effect.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                10. Contact Information
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about these Terms of Service, please
                contact us at:
              </p>
              <div className="bg-muted/50 rounded-lg p-4 mt-4">
                <p className="text-sm">
                  <strong>Email:</strong> legal@lawlyai.com
                  <br />
                  <strong>Address:</strong> [Your Business Address]
                </p>
              </div>
            </section>
          </div>

          <div className="text-center pt-8 border-t">
            <p className="text-muted-foreground text-sm">
              By using LawlyAI, you acknowledge that you have read and
              understood these terms.
            </p>
            <div className="mt-4 space-x-4">
              <Link href="/auth/signup">
                <Button>Accept and Continue</Button>
              </Link>
              <Link href="/privacy">
                <Button variant="outline">View Privacy Policy</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}





