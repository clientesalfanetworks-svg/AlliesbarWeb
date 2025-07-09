import { PiWineBold } from "react-icons/pi";
import { IoIosFingerPrint } from "react-icons/io";
import { FaUserAstronaut, FaUserShield } from "react-icons/fa";
import { MdLockOutline, MdSwapHoriz } from "react-icons/md";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FloatingInput } from "@/components/ui/FloatingInput";
import { useAuthContext } from "@/context/AuthContext";
import { Toast } from "@/components/ui/Toast";
import { useState } from "react";

const formSchema = z.object({
  email: z.string().min(2, {
    message: "email must be at least 2 characters.",
  }),
  password: z.string().min(4, {
    message: "Password must be at least 8 characters.",
  }),
});

export default function Signin() {
  const [isAdminMode, setIsAdminMode] = useState(false);
  
  const { 
    loginUser, 
    loginAdmin, 
    handleBiometricLogin, 
    isBiometricLoading, 
    biometricError, 
    error, 
    clearError, 
    typeError, 
    isLoading 
  } = useAuthContext();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Función para cambiar de modo
  const toggleMode = () => {
    setIsAdminMode(!isAdminMode);
    // Limpiar errores al cambiar de modo
    clearError();
    // Opcional: limpiar el formulario
    form.reset();
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (isAdminMode) {
      await loginAdmin(values);
    } else {
      await loginUser(values);
    }
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-primary-gradient p-4 relative">
      {/* Botón discreto en esquina superior derecha */}
      <button
        type="button"
        onClick={toggleMode}
        className={`
          fixed top-4 right-4 z-10
          flex items-center gap-2 px-3 py-2 rounded-full text-xs font-medium
          transition-all duration-300 ease-in-out transform hover:scale-110
          backdrop-blur-sm shadow-lg border
          ${isAdminMode 
            ? 'bg-red-100/90 text-red-700 hover:bg-red-200/90 border-red-200' 
            : 'bg-white/80 text-blue-700 hover:bg-white/90 border-white/50'
          }
        `}
        title={isAdminMode ? 'Switch to User Mode' : 'Switch to Admin Mode'}
      >
        <MdSwapHoriz className="w-3 h-3" />
        <span className="hidden sm:inline">
          {isAdminMode ? 'User' : 'Admin'}
        </span>
      </button>

      <header className="flex flex-col items-center mb-4">
        <div className="flex justify-center items-center rounded-full bg-accent p-2 shadow-lg mb-8 aspect-square">
          <PiWineBold className="text-2xl text-primary-600 m-1" />
        </div>
        <h1 className="text-6xl font-bold mb-1 text-light luxury-font">
          ALLIES BAR
        </h1>
        <p className="text-md text-accent font-medium">Inventory System</p>
      </header>
      
      <main className="w-full max-w-md bg-white p-8 rounded-lg shadow-lg flex flex-col items-center">
        <header>
          <div className="flex items-center justify-center mb-2">
            {isAdminMode ? (
              <FaUserShield className="text-2xl text-primary mr-2" />
            ) : (
              <FaUserAstronaut className="text-2xl text-primary mr-2" />
            )}
            <h2 className="text-3xl font-bold text-dark text-center">
              {isAdminMode ? "Admin Access" : "Sign in"}
            </h2>
          </div>
          <p className="text-sm text-secondary text-center mb-6">
            {isAdminMode 
              ? "Administrator access to manage the system" 
              : "Access to your account to manage your inventory"
            }
          </p>
        </header>

        <form className="w-full" onSubmit={form.handleSubmit(onSubmit)}>
          {/* Solo mostrar biométrico si NO es modo admin */}
          {!isAdminMode && (
            <>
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
                       ${isBiometricLoading ? "opacity-70 cursor-not-allowed" : ""
                    }`}
                >
                  <IoIosFingerPrint
                    className={`text-xl mr-2 ${isBiometricLoading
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
            </>
          )}

          {/* Formulario de email/password */}
          <div className="flex flex-col gap-4 mb-6">
            <FloatingInput
              id="email"
              label={isAdminMode ? "Admin Email" : "Email"}
              registration={form.register("email")}
              error={form.formState.errors.email}
              icon={isAdminMode ? <FaUserShield size={18} /> : <FaUserAstronaut size={18} />}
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

          {!isAdminMode && (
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
          )}

          <button className="w-full mt-6" type="submit" disabled={isLoading}>
            <div className={`
              bg-accent-gradient flex items-center justify-center bg-primary text-dark px-4 py-3 rounded-lg shadow 
              hover:bg-primary-800 transition-all duration-300 ease-out font-bold hover:shadow-lg hover:scale-105 transform hover:cursor-pointer
              ${isLoading ? "opacity-70 cursor-not-allowed" : ""}
            `}>
              {isLoading ? "Signing in..." : (isAdminMode ? "Admin Sign in" : "Sign in")}
            </div>
          </button>

          {!isAdminMode && (
            <p className="text-sm text-secondary mt-4 text-center">
              Need help?{" "}
              <a href="#" className="text-primary hover:underline">
                Contact the administrator
              </a>
            </p>
          )}
        </form>
      </main>
      
      {error && (
        <Toast
          type={typeError || "error"}
          message={error}
          onClose={clearError}
          duration={5000}
        />
      )}
    </div>
  );
}