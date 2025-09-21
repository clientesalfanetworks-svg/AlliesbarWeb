import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MdEmail, MdArrowBack, MdLockOutline, MdSecurity } from "react-icons/md";
import { FaUserAstronaut } from "react-icons/fa";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { Toast } from "@/components/ui/Toast";
import CopaIcon from "@/components/icons/CopaIcon";
import {useNavigate} from "react-router-dom";
import {useAuthContext} from "@/context/AuthContext.tsx";

// Schemas de validación
const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

const otpSchema = z.object({
  otp: z.string().min(6, "OTP must be 6 digits").max(6, "OTP must be 6 digits"),
});

const passwordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string().min(8, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type EmailFormData = z.infer<typeof emailSchema>;
type OtpFormData = z.infer<typeof otpSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;



export default function ForgotPassword() {
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const {forgotPassword, validOtp, resetPassword} = useAuthContext();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const navigate = useNavigate();

  // Forms
  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: "" },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
  };

  // Enviar email para recuperación
  const onSubmitEmail = async (data: EmailFormData) => {
    setIsLoading(true);
    clearMessages();

    try {
       await forgotPassword(data.email);
      setEmail(data.email);
      setStep("otp");
      setSuccess("Recovery code sent to your email");
    } catch (err) {
        if (typeof err === "object" && err !== null && "statusCode" in err && (err as any).statusCode === 404) {
            setError("Email not found");
        } else {
            setError("Too many request or some error");
        }
    } finally {
      setIsLoading(false);
    }
  };

  // Validar OTP
  const onSubmitOtp = async (data: OtpFormData) => {
    setIsLoading(true);
    clearMessages();

    try {
      await validOtp({email, otp: data.otp});

      setSuccess("OTP verified successfully");
      setOtp(data.otp);
      setStep("password");
    } catch (err) {
        setError("Invalid OTP");
    } finally {
      setIsLoading(false);
    }
  };

  // Cambiar contraseña
  const onSubmitPassword = async (data: PasswordFormData) => {
    setIsLoading(true);
    clearMessages();

    try {

        await resetPassword(
            { email, newPassword: data.password, otp})

      setSuccess("Password reset successfully!");
        setOtp("");
      setTimeout(() => onBack(), 2000);
    } catch (err) {
      setError("Failed to reset password. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getStepContent = () => {
    switch (step) {
      case "email":
        return {
          title: "Forgot Password",
          subtitle: "Enter your email address to receive a recovery code",
          icon: <MdEmail className="text-2xl text-navy-700 mr-2" />,
        };
      case "otp":
        return {
          title: "Enter Recovery Code",
          subtitle: "Please enter the 6-digit code sent to your email",
          icon: <MdSecurity className="text-2xl text-navy-700 mr-2" />,
        };
      case "password":
        return {
          title: "Reset Password",
          subtitle: "Enter your new password",
          icon: <MdLockOutline className="text-2xl text-navy-700 mr-2" />,
        };
    }
  };

  const stepContent = getStepContent();

  const onBack = () => {navigate("/") }

  return (
    <div className="flex flex-col items-center min-h-screen bg-gradient-to-b from-gray-100 to-gray-50 p-4 relative">
      {/* Botón de regresar */}
      <button
        type="button"
        onClick={step === "email" ? onBack : () => setStep(step === "otp" ? "email" : "otp")}
        className="fixed top-4 left-4 z-10 flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium transition-all duration-300 ease-in-out transform hover:scale-110 backdrop-blur-sm shadow-lg border bg-slate-100/80 text-navy-700 hover:bg-slate-200/90 border-slate-200/50"
        title="Go back"
      >
        <MdArrowBack className="w-3 h-3" />
        <span className="hidden sm:inline">Back</span>
      </button>

      <header className="flex flex-col items-center mb-4">
        <div className="flex justify-center items-center rounded-full bg-navy-700 p-2 shadow-lg mb-8 aspect-square">
          <CopaIcon className="w-16 h-16 text-white" />
        </div>
        <h1 className="text-6xl font-bold mb-1 text-navy-900 luxury-font">
          ALLIES BAR
        </h1>
        <p className="text-md text-navy-700 font-medium">Inventory System</p>
      </header>

      <main className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg flex flex-col items-center border border-gray-200">
        <header>
          <div className="flex items-center justify-center mb-2">
            {stepContent.icon}
            <h2 className="text-3xl font-bold text-navy-900 text-center">
              {stepContent.title}
            </h2>
          </div>
          <p className="text-sm text-gray-500 text-center mb-6">
            {stepContent.subtitle}
          </p>
        </header>

        {/* Step 1: Email Input */}
        {step === "email" && (
          <form className="w-full" onSubmit={emailForm.handleSubmit(onSubmitEmail)}>
            <div className="mb-6">
              <FloatingInput
                id="email"
                label="Email Address"
                type="email"
                registration={emailForm.register("email")}
                error={emailForm.formState.errors.email}
                icon={<FaUserAstronaut size={18} />}
                required={true}
              />
            </div>

            <button className="w-full" type="submit" disabled={isLoading}>
              <div className={`bg-navy-700 flex items-center justify-center text-white px-4 py-3 rounded-lg shadow hover:bg-navy-800 transition-all duration-300 ease-out font-bold hover:shadow-lg hover:scale-105 transform hover:cursor-pointer ${isLoading ? "opacity-70 cursor-not-allowed" : ""}`}>
                {isLoading ? "Sending..." : "Send Recovery Code"}
              </div>
            </button>
          </form>
        )}

        {/* Step 2: OTP Input */}
        {step === "otp" && (
          <form className="w-full" onSubmit={otpForm.handleSubmit(onSubmitOtp)}>
            <div className="mb-4">
              <p className="text-sm text-gray-600 text-center mb-4">
                Code sent to: <strong>{email}</strong>
              </p>
            </div>

            <div className="mb-6">
              <FloatingInput
                id="otp"
                label="6-Digit Code"
                type="text"
                // maxLength={6}
                registration={otpForm.register("otp")}
                error={otpForm.formState.errors.otp}
                icon={<MdSecurity size={18} />}
                required={true}
              />
            </div>

            <button className="w-full" type="submit" disabled={isLoading}>
              <div className={`bg-navy-700 flex items-center justify-center text-white px-4 py-3 rounded-lg shadow hover:bg-navy-800 transition-all duration-300 ease-out font-bold hover:shadow-lg hover:scale-105 transform hover:cursor-pointer ${isLoading ? "opacity-70 cursor-not-allowed" : ""}`}>
                {isLoading ? "Verifying..." : "Verify Code"}
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSubmitEmail({ email })}
              className="w-full mt-3 text-sm text-navy-700 hover:underline"
              disabled={isLoading}
            >
              Didn't receive the code? Resend
            </button>
          </form>
        )}

        {/* Step 3: New Password */}
        {step === "password" && (
          <form className="w-full" onSubmit={passwordForm.handleSubmit(onSubmitPassword)}>
            <div className="flex flex-col gap-4 mb-6">
              <FloatingInput
                id="password"
                label="New Password"
                type="password"
                registration={passwordForm.register("password")}
                error={passwordForm.formState.errors.password}
                icon={<MdLockOutline size={18} />}
                required={true}
              />
              <FloatingInput
                id="confirmPassword"
                label="Confirm Password"
                type="password"
                registration={passwordForm.register("confirmPassword")}
                error={passwordForm.formState.errors.confirmPassword}
                icon={<MdLockOutline size={18} />}
                required={true}
              />
            </div>

            <button className="w-full" type="submit" disabled={isLoading}>
              <div className={`bg-navy-700 flex items-center justify-center text-white px-4 py-3 rounded-lg shadow hover:bg-navy-800 transition-all duration-300 ease-out font-bold hover:shadow-lg hover:scale-105 transform hover:cursor-pointer ${isLoading ? "opacity-70 cursor-not-allowed" : ""}`}>
                {isLoading ? "Resetting..." : "Reset Password"}
              </div>
            </button>
          </form>
        )}
      </main>

      {/* Toast Messages */}
      {error && (
        <Toast
          type="error"
          message={error}
          onClose={() => setError(null)}
          duration={5000}
        />
      )}
      {success && (
        <Toast
          type="success"
          message={success}
          onClose={() => setSuccess(null)}
          duration={3000}
        />
      )}
    </div>
  );
}