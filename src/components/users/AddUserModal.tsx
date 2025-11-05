import { useState, useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";
import {
  FaSave,
  FaUserPlus,
  FaSpinner,
  FaArrowRight,
  FaArrowLeft,
} from "react-icons/fa";
import type { CreateUserDto, Status } from "@/core/models/user";
import { useRoles } from "@/context/RoleContext";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (userData: CreateUserDto) => void;
  isLoading: boolean;
  clientId?: number;
}

export function AddUserModal({
  isOpen,
  onClose,
  onAddUser,
  isLoading,
  clientId = 1,
}: AddUserModalProps) {
  // Estado para manejar los pasos del formulario
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 2;
  const modalContentRef = useRef<HTMLDivElement>(null);

  const { roles, fetchRoles } = useRoles();

  const [userData, setUserData] = useState<CreateUserDto>({
    name: "",
    lastName: "",
    email: "",
    post: "",
    status: "ACTIVE" as Status,
    employe_number: "",
    whatsapp: "",
    address: "",
    blood_type: "",
    emergency_number: "",
    password: "",
    client_id: clientId,
    id_role: -1,
  });

  const [errors, setErrors] = useState<{
    [key: string]: string;
    name: string;
    lastName: string;
    email: string;
    password: string;
    post: string;
    employe_number: string;
    whatsapp: string;
  }>({
    name: "",
    lastName: "",
    email: "",
    password: "",
    post: "",
    employe_number: "",
    whatsapp: "",
  });

  useEffect(() => {
    fetchRoles();
  }, []);

  // Efecto para manejar el scroll cuando se cambia de paso
  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  const validateStep1 = () => {
    let isValid = true;
    const newErrors = { ...errors };

    // Validar nombre
    if (!userData.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
      isValid = false;
    }

    // Validar apellido
    if (!userData.lastName.trim()) {
      newErrors.lastName = "El apellido es obligatorio";
      isValid = false;
    }

    // Validar email
    if (!userData.email.trim()) {
      newErrors.email = "El email es obligatorio";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
      newErrors.email = "El email no es válido";
      isValid = false;
    }

    // Validar password
    if (!userData.password.trim()) {
      newErrors.password = "La contraseña es obligatoria";
      isValid = false;
    } else if (userData.password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
      isValid = false;
    }

    if (userData.id_role === -1) {
      userData.id_role = roles[0].id;
    }

    setErrors(newErrors);
    return isValid;
  };

  const validateStep2 = () => {
    let isValid = true;
    const newErrors = { ...errors };

    // Validar puesto
    if (!userData.post.trim()) {
      newErrors.post = "El puesto es obligatorio";
      isValid = false;
    }

    // Validar número de empleado
    if (!userData.employe_number.trim()) {
      newErrors.employe_number = "El número de empleado es obligatorio";
      isValid = false;
    }

    // Validar WhatsApp (si es necesario)
    if (!userData.whatsapp.trim()) {
      newErrors.whatsapp = "El número de WhatsApp es obligatorio";
      isValid = false;
    } else if (!/^\+?[0-9]{10,15}$/.test(userData.whatsapp)) {
      newErrors.whatsapp = "Ingrese un número válido";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    let fmtValue: any = value;
    if (name === "id_role") {
      fmtValue = +value;
    }
    setUserData((prev) => ({ ...prev, [name]: fmtValue }));

    // Limpiar error del campo cuando se modifica
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (currentStep === totalSteps && validateStep2()) {
      console.log("Data to add", userData);
      onAddUser(userData);
    }
  };

  // Reiniciar el formulario cuando se cierra
  const handleClose = () => {
    setUserData({
      name: "",
      lastName: "",
      email: "",
      post: "",
      status: "ACTIVE" as Status,
      employe_number: "",
      whatsapp: "",
      address: "",
      blood_type: "",
      emergency_number: "",
      id_role: -1,
      password: "",
      client_id: clientId,
    });

    setErrors({
      name: "",
      lastName: "",
      email: "",
      password: "",
      post: "",
      employe_number: "",
      whatsapp: "",
    });

    setCurrentStep(1);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
          <h3 className="text-lg font-bold flex items-center">
            <FaUserPlus className="mr-2" />
            Add New User
          </h3>
          <button
            onClick={handleClose}
            className="text-white hover:text-gray-200 transition-colors"
          >
            <IoClose size={24} />
          </button>
        </div>

        {/* Indicador de pasos */}
        <div className="px-6 pt-4 pb-0 sticky top-[52px] bg-white z-10 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  currentStep >= 1
                    ? "bg-[#092360] text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                1
              </span>
              <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300 ease-in-out"
                  style={{ width: `${currentStep > 1 ? "100%" : "0%"}` }}
                ></div>
              </div>
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  currentStep >= 2
                    ? "bg-[#092360] text-white"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                2
              </span>
            </div>
            <div className="text-sm text-gray-500 font-medium">
              Step {currentStep} of {totalSteps}
            </div>
          </div>
        </div>

        {/* Contenido scrollable */}
        <div
          ref={modalContentRef}
          className="overflow-y-auto p-6 flex-grow relative"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#cbd5e0 #f7fafc",
          }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Paso 1: Información básica */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="border-l-4 border-[#092360] pl-3 mb-6">
                  <h4 className="font-semibold text-[#092360] text-lg">
                    Basic information
                  </h4>
                  <p className="text-sm text-gray-500">Main user data</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-gray-700 text-sm font-medium mb-2"
                    >
                      Names <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={userData.name}
                      onChange={handleChange}
                      placeholder="Nombre"
                      className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                        errors.name
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300"
                      }`}
                    />
                    {errors.name && (
                      <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lastName"
                      className="block text-gray-700 text-sm font-medium mb-2"
                    >
                      Surnames <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={userData.lastName}
                      onChange={handleChange}
                      placeholder="Surnames"
                      className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                        errors.lastName
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300"
                      }`}
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.lastName}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-gray-700 text-sm font-medium mb-2"
                  >
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={userData.email}
                    onChange={handleChange}
                    placeholder="ejemplo@correo.com"
                    className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                      errors.email
                        ? "border-red-500 bg-red-50"
                        : "border-gray-300"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-gray-700 text-sm font-medium mb-2"
                  >
                    Password <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={userData.password}
                    onChange={handleChange}
                    placeholder="Mínimo 6 caracteres"
                    className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                      errors.password
                        ? "border-red-500 bg-red-50"
                        : "border-gray-300"
                    }`}
                  />
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="id_role"
                    className="block text-gray-700 text-sm font-medium mb-2"
                  >
                    Role of user<span className="text-red-500">*</span>
                  </label>
                  <select
                    id="id_role"
                    name="id_role"
                    value={userData.id_role}
                    onChange={handleChange}
                    className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] bg-white"
                  >
                    {roles.map((r) => {
                      return (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>
            )}

            {/* Paso 2: Información laboral */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="border-l-4 border-[#092360] pl-3 mb-6">
                  <h4 className="font-semibold text-[#092360] text-lg">
                    Información laboral
                  </h4>
                  <p className="text-sm text-gray-500">
                    Datos de empleo y puesto
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="post"
                    className="block text-gray-700 text-sm font-medium mb-2"
                  >
                    Position <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="post"
                    name="post"
                    value={userData.post}
                    onChange={handleChange}
                    placeholder="Cargo o puesto"
                    className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                      errors.post
                        ? "border-red-500 bg-red-50"
                        : "border-gray-300"
                    }`}
                  />
                  {errors.post && (
                    <p className="text-red-500 text-xs mt-1">{errors.post}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="employe_number"
                      className="block text-gray-700 text-sm font-medium mb-2"
                    >
                      Employee number<span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="employe_number"
                      name="employe_number"
                      value={userData.employe_number}
                      onChange={handleChange}
                      placeholder="Ej: EMP-001"
                      className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                        errors.employe_number
                          ? "border-red-500 bg-red-50"
                          : "border-gray-300"
                      }`}
                    />
                    {errors.employe_number && (
                      <p className="text-red-500 text-xs mt-1">
                        {errors.employe_number}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="status"
                      className="block text-gray-700 text-sm font-medium mb-2"
                    >
                      State <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={userData.status}
                      onChange={handleChange}
                      className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] bg-white"
                    >
                      <option value="ACTIVE">Activo</option>
                      <option value="INACTIVE">Inactivo</option>
                    </select>
                  </div>
                </div>

                <div className="border-l-4 border-amber-400 pl-3 my-6">
                  <h4 className="font-semibold text-gray-800 text-lg">
                    Contact information
                  </h4>
                  <p className="text-sm text-gray-500">
                    Datos para comunicación y emergencias
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="whatsapp"
                    className="block text-gray-700 text-sm font-medium mb-2"
                  >
                    Phone/WhatsApp<span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="whatsapp"
                    name="whatsapp"
                    value={userData.whatsapp}
                    onChange={handleChange}
                    placeholder="+5219XXXXXXXXXX"
                    className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${
                      errors.whatsapp
                        ? "border-red-500 bg-red-50"
                        : "border-gray-300"
                    }`}
                  />
                  {errors.whatsapp && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.whatsapp}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="emergency_number"
                      className="block text-gray-700 text-sm font-medium mb-2"
                    >
                      Phone of emergency
                    </label>
                    <input
                      type="tel"
                      id="emergency_number"
                      name="emergency_number"
                      value={userData.emergency_number || ""}
                      onChange={handleChange}
                      placeholder="Opcional"
                      className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="blood_type"
                      className="block text-gray-700 text-sm font-medium mb-2"
                    >
                      Type of blood
                    </label>
                    <input
                      type="text"
                      id="blood_type"
                      name="blood_type"
                      value={userData.blood_type || ""}
                      onChange={handleChange}
                      placeholder="Opcional"
                      className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="address"
                    className="block text-gray-700 text-sm font-medium mb-2"
                  >
                    Address
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={userData.address || ""}
                    onChange={handleChange}
                    placeholder="Opcional"
                    className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360]"
                  />
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Botones de navegación (sticky footer) */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between sticky bottom-0">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePreviousStep}
              className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-4 rounded-lg shadow-sm flex items-center transition-colors"
            >
              <FaArrowLeft className="mr-2" />
              Previous
            </button>
          ) : (
            <div></div> // Espacio vacío para mantener la alineación
          )}

          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-4 rounded-lg shadow-sm flex items-center transition-colors"
            >
              Next
              <FaArrowRight className="ml-2" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="bg-amber-400 hover:bg-amber-500 text-black font-medium py-2 px-4 rounded-lg shadow-sm flex items-center transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <FaSpinner className="animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave className="mr-2" />
                  Saving user
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
