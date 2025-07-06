import { PiWineBold } from "react-icons/pi";
import { IoIosFingerPrint } from "react-icons/io";
import { FaUserAstronaut } from "react-icons/fa";
import { MdLockOutline } from "react-icons/md";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authService } from "@/services/auth";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { startAuthentication } from "@simplewebauthn/browser";

const formSchema = z.object({
  email: z.string().min(2, {
    message: "email must be at least 2 characters.",
  }),
  password: z.string().min(4, {
    message: "Password must be at least 8 characters.",
  }),
});

export default function Signin() {
  const navigate = useNavigate();
  const [isBiometricLoading, setIsBiometricLoading] = useState(false);
  const [biometricError, setBiometricError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await authService.login(values);
      if(!response.access_token) {
        throw new Error("Login failed: No access token received.");
      }
      navigate("/dashboard");
    } catch (error) {
      console.error("Error en inicio de sesión:", error);
    }
  }

  // Nueva función para manejar la autenticación biométrica
  async function handleBiometricLogin() {
    setIsBiometricLoading(true);
    setBiometricError(null);

    try {
      // 1. Obtener desafío del servidor
      const challengeResponse = await authService.startBiometricLogin();

      // 2. Usar WebAuthn para solicitar la credencial biométrica
      const authenticationResponse = await startAuthentication({
        optionsJSON: {
          challenge: challengeResponse.challenge,
          allowCredentials: [], // El servidor determinará qué credenciales son válidas
          timeout: 60000,
          userVerification: "preferred",
          rpId: window.location.hostname,
        },
      });


      // 3. Verificar la autenticación con el servidor
      const authResult = await authService.verifyBiometricLogin({
        challengeId: challengeResponse.challengeId,
        credentialId: authenticationResponse.id,
        clientDataJSON: authenticationResponse.response.clientDataJSON,
        authenticatorData: authenticationResponse.response.authenticatorData,
        signature: authenticationResponse.response.signature,
      });
      if (!authResult || !authResult.access_token) {
        throw new Error("Autenticación biométrica fallida: No se recibió token de acceso.");
      }
      // 4. Redirigir al dashboard
      navigate("/dashboard");
    } catch (error) {
      console.error("Error en autenticación biométrica:", error);

      // Mejorar los mensajes de error para ser más informativos
      if (error instanceof Error) {
        if (error.name === "AbortError" || error.message.includes("timeout")) {
          setBiometricError(
            "La autenticación fue cancelada o expiró. Inténtalo nuevamente."
          );
        } else if (error.message.includes("available authenticator")) {
          setBiometricError(
            "No se encontraron credenciales biométricas registradas para este dispositivo."
          );
        } else {
          setBiometricError(error.message);
        }
      } else {
        setBiometricError("Error desconocido en la autenticación biométrica");
      }
    } finally {
      setIsBiometricLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-primary-gradient p-4">
      <header className="flex flex-col items-center mb-4">
        <div className="rounded-full bg-accent p-2 shadow-lg mb-8 aspect-square">
          <PiWineBold className="text-2xl text-primary-600 mb-4" />
        </div>
        <h1 className="text-6xl font-bold mb-1 text-light luxury-font">
          ALLIES BAR
        </h1>
        <p className="text-md text-accent font-medium">Inventory System</p>
      </header>
      <main className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg flex flex-col items-center">
        <header>
          <h2 className="text-3xl font-bold mb-1 text-dark text-center">
            Sign in
          </h2>
          <p className="text-sm text-secondary text-center mb-6">
            Access to your account to manage your inventory
          </p>
        </header>

        <form className="w-full" onSubmit={form.handleSubmit(onSubmit)}>
          {/* AQUÍ AÑADIMOS onClick Y EL ESTADO LOADING */}
          <button
            className="w-full group"
            type="button"
            onClick={handleBiometricLogin}
            disabled={isBiometricLoading}
          >
            <div
              className={`flex items-center justify-center bg-primary text-white px-4 py-3 rounded-lg shadow 
                   hover:bg-primary-800 transition-all duration-300 ease-out font-bold 
                   group-hover:shadow-lg group-hover:scale-105 transform hover:cursor-pointer
                   ${
                     isBiometricLoading ? "opacity-70 cursor-not-allowed" : ""
                   }`}
            >
              <IoIosFingerPrint
                className={`text-xl mr-2 ${
                  isBiometricLoading
                    ? "animate-pulse"
                    : "group-hover:animate-pulse"
                }`}
              />
              {isBiometricLoading ? "Autenticando..." : "Biometric Access"}
            </div>
          </button>

          {/* Mostrar errores de autenticación biométrica */}
          {biometricError && (
            <p className="text-red-500 text-sm mt-2 text-center">
              {biometricError}
            </p>
          )}

          <div className="flex items-center my-4">
            <hr className="flex-1 border-t border-secondary" />
            <span className="px-4 text-sm text-secondary">
              or continue with
            </span>
            <hr className="flex-1 border-t border-secondary" />
          </div>

          {/* Resto del formulario igual */}
          <div className="flex flex-col gap-4 mb-6">
            <FloatingInput
              id="email"
              label="Email"
              registration={form.register("email")}
              error={form.formState.errors.email}
              icon={<FaUserAstronaut size={18} />}
              required={true}
            />
            <FloatingInput
              id="password"
              label="Password"
              type="password"
              registration={form.register("password")}
              error={form.formState.errors.password}
              icon={<MdLockOutline size={18} />}
              required={true}
            />
          </div>

          <div className="flex">
            <div>
              <input type="checkbox" id="remember" className="mr-2" />
              <label htmlFor="remember" className="text-sm text-secondary">
                Remember me
              </label>
            </div>
            <a
              href="#"
              className="ml-auto text-sm text-primary hover:underline"
            >
              Forgot password?
            </a>
          </div>

          <button className="w-full mt-6" type="submit">
            <div className="bg-accent-gradient flex items-center justify-center bg-primary text-dark px-4 py-3 rounded-lg shadow  hover:bg-primary-800 transition-all duration-300 ease-out font-bold  hover:shadow-lg hover:scale-105 transform hover:cursor-pointer">
              Sign in
            </div>
          </button>

          <p className="text-sm text-secondary mt-4 text-center">
            Need help?{" "}
            <a href="#" className="text-primary hover:underline">
              Contact the administrator
            </a>
          </p>
        </form>
      </main>
    </div>
  );
}
