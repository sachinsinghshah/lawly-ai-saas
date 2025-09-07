import Link from "next/link";
import { ArrowLeft, Scale, Shield, Eye, Database, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrivacyPage() {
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
              Privacy Policy
            </h1>
            <p className="text-xl text-muted-foreground">
              Last updated: {new Date().toLocaleDateString()}
            </p>
            <div className="flex justify-center">
              <div className="bg-primary/10 rounded-full p-3">
                <Shield className="h-8 w-8 text-primary" />
              </div>
            </div>
          </div>

          <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <Eye className="h-6 w-6 text-primary" />
                1. Information We Collect
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We collect information you provide directly to us, including:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>
                  <strong>Account Information:</strong> Name, email address,
                  password
                </li>
                <li>
                  <strong>Profile Data:</strong> Professional information,
                  preferences
                </li>
                <li>
                  <strong>Usage Data:</strong> How you interact with our
                  services
                </li>
                <li>
                  <strong>Document Data:</strong> Contracts and legal documents
                  you create
                </li>
                <li>
                  <strong>Communication Data:</strong> Messages sent through our
                  platform
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <Database className="h-6 w-6 text-primary" />
                2. How We Use Your Information
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We use the information we collect to:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>Provide, maintain, and improve our services</li>
                <li>Process transactions and send related information</li>
                <li>Send technical notices, updates, and support messages</li>
                <li>Respond to your comments and questions</li>
                <li>Provide compliance reminders and notifications</li>
                <li>Analyze usage patterns to improve our AI models</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
                <Lock className="h-6 w-6 text-primary" />
                3. Data Security
              </h2>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
                <p className="text-blue-800 dark:text-blue-200 font-medium mb-2">
                  🔒 Your Security is Our Priority
                </p>
                <p className="text-blue-700 dark:text-blue-300 text-sm leading-relaxed">
                  We implement industry-standard security measures to protect
                  your personal information and legal documents.
                </p>
              </div>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>End-to-end encryption for sensitive documents</li>
                <li>Secure data centers with 24/7 monitoring</li>
                <li>Regular security audits and penetration testing</li>
                <li>Multi-factor authentication support</li>
                <li>Employee access controls and training</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                4. Information Sharing
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                We do not sell, trade, or otherwise transfer your personal
                information to third parties, except:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>With your explicit consent</li>
                <li>To comply with legal obligations</li>
                <li>To protect our rights and safety</li>
                <li>
                  With trusted service providers (under strict agreements)
                </li>
                <li>In connection with a business transfer or merger</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">5. Data Retention</h2>
              <p className="text-muted-foreground leading-relaxed">
                We retain your information for as long as your account is active
                or as needed to provide services. You may request deletion of
                your account and associated data at any time through your
                account settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                6. Your Rights (GDPR & DPDP Compliance)
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                You have the right to:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Access & Portability</h4>
                  <p className="text-sm text-muted-foreground">
                    Request a copy of your data in a portable format
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Rectification</h4>
                  <p className="text-sm text-muted-foreground">
                    Correct inaccurate or incomplete information
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Erasure</h4>
                  <p className="text-sm text-muted-foreground">
                    Request deletion of your personal data
                  </p>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Restriction</h4>
                  <p className="text-sm text-muted-foreground">
                    Limit processing of your information
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                7. Cookies and Tracking
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We use cookies and similar technologies to enhance your
                experience, analyze usage, and provide personalized content. You
                can control cookie preferences through your browser settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                8. Third-Party Services
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Our service integrates with third-party providers:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                <li>
                  <strong>Supabase:</strong> Database and authentication
                  services
                </li>
                <li>
                  <strong>Google AI:</strong> AI processing for contract
                  generation
                </li>
                <li>
                  <strong>Stripe/Razorpay:</strong> Payment processing
                </li>
                <li>
                  <strong>SendGrid:</strong> Email delivery services
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                9. Children's Privacy
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Our service is not directed to children under 18. We do not
                knowingly collect personal information from children under 18.
                If you become aware that a child has provided us with personal
                information, please contact us.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">
                10. Updates to Privacy Policy
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update this Privacy Policy from time to time. We will
                notify you of any changes by posting the new Privacy Policy on
                this page and updating the "Last updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">11. Contact Us</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                If you have any questions about this Privacy Policy, please
                contact us:
              </p>
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <strong>Email:</strong> privacy@lawlyai.com
                    <br />
                    <strong>Data Protection Officer:</strong> dpo@lawlyai.com
                  </div>
                  <div>
                    <strong>Address:</strong> [Your Business Address]
                    <br />
                    <strong>Phone:</strong> [Your Contact Number]
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="text-center pt-8 border-t">
            <p className="text-muted-foreground text-sm mb-4">
              By using LawlyAI, you acknowledge that you have read and
              understood this Privacy Policy.
            </p>
            <div className="space-x-4">
              <Link href="/auth/signup">
                <Button>Accept and Continue</Button>
              </Link>
              <Link href="/terms">
                <Button variant="outline">View Terms of Service</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}





