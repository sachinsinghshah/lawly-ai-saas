"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Phone, ArrowLeft, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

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
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

const phoneSchema = z.object({
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
});

const otpSchema = z.object({
  otp: z.string().min(6, "OTP must be 6 digits"),
});

type PhoneFormData = z.infer<typeof phoneSchema>;
type OTPFormData = z.infer<typeof otpSchema>;

function PhoneAuthPageContent() {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [isLoading, setIsLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams?.get("mode") || "login"; // login or signup
  const supabase = createClient();

  const phoneForm = useForm<PhoneFormData>({
    resolver: zodResolver(phoneSchema),
  });

  const otpForm = useForm<OTPFormData>({
    resolver: zodResolver(otpSchema),
  });

  const formatPhoneNumber = (phone: string) => {
    // Add country code if not present (assuming +91 for India)
    if (!phone.startsWith("+")) {
      return `+91${phone}`;
    }
    return phone;
  };

  // For testing purposes - remove in production
  const isTestMode = process.env.NODE_ENV === "development";
  const testOTP = "123456";

  const onPhoneSubmit = async (data: PhoneFormData) => {
    setIsLoading(true);
    const formattedPhone = formatPhoneNumber(data.phone);

    try {
      // In development mode, simulate OTP sending
      if (isTestMode) {
        setPhoneNumber(formattedPhone);
        setStep("otp");
        toast.success(`Test OTP sent! Use: ${testOTP}`);
        setIsLoading(false);
        return;
      }

      const { error } = await supabase.auth.signInWithOtp({
        phone: formattedPhone,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      setPhoneNumber(formattedPhone);
      setStep("otp");
      toast.success("OTP sent to your phone!");
    } catch (error) {
      toast.error("Failed to send OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const onOTPSubmit = async (data: OTPFormData) => {
    setIsLoading(true);

    try {
      // In development mode, simulate OTP verification
      if (isTestMode) {
        if (data.otp === testOTP) {
          toast.success("Successfully authenticated! (Test Mode)");
          router.push("/dashboard");
          router.refresh();
        } else {
          toast.error(`Invalid OTP. Use: ${testOTP}`);
        }
        setIsLoading(false);
        return;
      }

      const { error } = await supabase.auth.verifyOtp({
        phone: phoneNumber,
        token: data.otp,
        type: "sms",
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Successfully authenticated!");
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error("Invalid OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const resendOTP = async () => {
    setIsLoading(true);

    try {
      // In development mode, simulate OTP resending
      if (isTestMode) {
        toast.success(`Test OTP resent! Use: ${testOTP}`);
        setIsLoading(false);
        return;
      }

      const { error } = await supabase.auth.signInWithOtp({
        phone: phoneNumber,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("OTP resent to your phone!");
    } catch (error) {
      toast.error("Failed to resend OTP");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center px-4">
          <Link href="/" className="flex items-center gap-2">
            <Phone className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">LawlyAI</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card>
            <CardHeader className="space-y-1">
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.back()}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <CardTitle className="text-2xl font-bold">
                    {mode === "signup" ? "Sign up" : "Sign in"} with Phone
                  </CardTitle>
                  <CardDescription>
                    {step === "phone"
                      ? "Enter your phone number to receive an OTP"
                      : "Enter the 6-digit code sent to your phone"}
                    {isTestMode && (
                      <div className="mt-2 text-xs bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded">
                        🧪 Test Mode: Use OTP <strong>{testOTP}</strong>
                      </div>
                    )}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {step === "phone" ? (
                <form
                  onSubmit={phoneForm.handleSubmit(onPhoneSubmit)}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="Enter your phone number"
                        className="pl-10"
                        {...phoneForm.register("phone")}
                      />
                    </div>
                    {phoneForm.formState.errors.phone && (
                      <p className="text-sm text-destructive">
                        {phoneForm.formState.errors.phone.message}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Country code will be added automatically (+91)
                    </p>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending OTP...
                      </>
                    ) : (
                      "Send OTP"
                    )}
                  </Button>
                </form>
              ) : (
                <form
                  onSubmit={otpForm.handleSubmit(onOTPSubmit)}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label htmlFor="otp">Verification Code</Label>
                    <div className="flex justify-center">
                      <InputOTP
                        maxLength={6}
                        {...otpForm.register("otp")}
                        onChange={(value) => otpForm.setValue("otp", value)}
                      >
                        <InputOTPGroup>
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                          <InputOTPSlot index={4} />
                          <InputOTPSlot index={5} />
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    {otpForm.formState.errors.otp && (
                      <p className="text-sm text-destructive text-center">
                        {otpForm.formState.errors.otp.message}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground text-center">
                      Code sent to {phoneNumber}
                    </p>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Verify & Continue"
                    )}
                  </Button>

                  <div className="text-center">
                    <Button
                      variant="ghost"
                      onClick={resendOTP}
                      disabled={isLoading}
                      className="text-sm"
                    >
                      Didn't receive code? Resend OTP
                    </Button>
                  </div>

                  <div className="text-center">
                    <Button
                      variant="ghost"
                      onClick={() => setStep("phone")}
                      className="text-sm"
                    >
                      Change phone number
                    </Button>
                  </div>
                </form>
              )}

              <div className="text-center text-sm">
                {mode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <Link
                      href="/auth/login"
                      className="text-primary hover:underline"
                    >
                      Sign in
                    </Link>
                  </>
                ) : (
                  <>
                    Don't have an account?{" "}
                    <Link
                      href="/auth/signup"
                      className="text-primary hover:underline"
                    >
                      Sign up
                    </Link>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

export default function PhoneAuthPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    }>
      <PhoneAuthPageContent />
    </Suspense>
  );
}
