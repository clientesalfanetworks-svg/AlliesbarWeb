import { useState, useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";
import { FaSave, FaUserEdit, FaSpinner, FaArrowRight, FaArrowLeft } from "react-icons/fa";
import type { UpdateUserDto, Status, User } from "@/core/models/user";
import { useRoles } from "@/context/RoleContext";

interface EditUserModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUpdateUser: (userId: number, userData: UpdateUserDto) => void;
    isLoading: boolean;
    user: User | null;
}

export default function EditUserModal({
    isOpen,
    onClose,
    onUpdateUser,
    isLoading,
    user
}: EditUserModalProps) {
    // Estado para manejar los pasos del formulario
    const [currentStep, setCurrentStep] = useState(1);
    const totalSteps = 2;
    const modalContentRef = useRef<HTMLDivElement>(null);

    const { roles, fetchRoles } = useRoles();

    const [userData, setUserData] = useState<UpdateUserDto>({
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
        id_roles: user?.userRoles?.map(ur => ur.role.id) || [], // Array en lugar de número
    });

    const [errors, setErrors] = useState<{
        [key: string]: string;
        name: string;
        lastName: string;
        email: string;
        post: string;
        employe_number: string;
        whatsapp: string;
    }>({
        name: "",
        lastName: "",
        email: "",
        post: "",
        employe_number: "",
        whatsapp: "",
    });

    useEffect(() => {
        fetchRoles();
    }, []);

    // Cargar datos del usuario cuando se abre el modal
    useEffect(() => {
        if (isOpen && user) {
            // Extraer los IDs de los roles desde userRoles
            const roleIds = user.userRoles?.map(ur => ur.role.id) || [];
            
            setUserData({
                name: user.name || "",
                lastName: user.lastName || "",
                email: user.email || "",
                post: user.post || "",
                status: user.status || "ACTIVE",
                employe_number: user.employe_number || "",
                whatsapp: user.whatsapp || "",
                address: user.address || "",
                blood_type: user.blood_type || "",
                emergency_number: user.emergency_number || "",
                id_roles: roleIds // Usar los IDs extraídos
            });
            setCurrentStep(1);
        }
    }, [isOpen, user]);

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
        if (!userData.name?.trim()) {
            newErrors.name = "Name is required";
            isValid = false;
        } else {
            newErrors.name = "";
        }

        // Validar apellido
        if (!userData.lastName?.trim()) {
            newErrors.lastName = "Lastname is required";
            isValid = false;
        } else {
            newErrors.lastName = "";
        }

        // Validar email
        if (!userData.email?.trim()) {
            newErrors.email = "Email is required";
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
            newErrors.email = "Email is not avalid";
            isValid = false;
        } else {
            newErrors.email = "";
        }

        if (userData.id_roles.length === 0) {
            userData.id_roles = [roles[0].id];
        }

        setErrors(newErrors);
        return isValid;
    };

    const validateStep2 = () => {
        let isValid = true;
        const newErrors = { ...errors };

        // Validar puesto
        if (!userData.post?.trim()) {
            newErrors.post = "Post is required";
            isValid = false;
        } else {
            newErrors.post = "";
        }

        // Validar número de empleado
        if (!userData.employe_number?.trim()) {
            newErrors.employe_number = "Number is required";
            isValid = false;
        } else {
            newErrors.employe_number = "";
        }

        // Validar WhatsApp
        if (!userData.whatsapp?.trim()) {
            newErrors.whatsapp = "Number of whatsapp is required";
            isValid = false;
        } else if (!/^\+?[0-9]{10,15}$/.test(userData.whatsapp)) {
            newErrors.whatsapp = "Invalid whatsapp number";
            isValid = false;
        } else {
            newErrors.whatsapp = "";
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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setUserData(prev => ({ ...prev, [name]: value }));

        // Limpiar error del campo cuando se modifica
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const handleRoleToggle = (roleId: number) => {
        setUserData((prev) => {
            const currentRoles = prev.id_roles;
            const isSelected = currentRoles.includes(roleId);

            return {
                ...prev,
                id_roles: isSelected
                    ? currentRoles.filter((id) => id !== roleId)
                    : [...currentRoles, roleId],
            };
        });

        if (errors.id_roles) {
            setErrors((prev) => ({ ...prev, id_roles: "" }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (currentStep === totalSteps && validateStep2() && user) {
            // Filtrar campos vacíos o undefined para enviar solo los que han cambiado
            const filteredData: UpdateUserDto = { id_roles: [] };

            Object.keys(userData).forEach(key => {
                const value = userData[key as keyof UpdateUserDto];
                if (value !== "" && value !== undefined && value !== null) {
                    (filteredData as any)[key] = value;
                }
            });

            onUpdateUser(user.id, filteredData);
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
            id_roles: []
        });

        setErrors({
            name: "",
            lastName: "",
            email: "",
            post: "",
            employe_number: "",
            whatsapp: "",
        });

        setCurrentStep(1);
        onClose();
    };

    if (!isOpen || !user) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-navy-700 rounded-t-lg px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
                    <h3 className="text-lg font-bold flex items-center">
                        <FaUserEdit className="mr-2" />
                        Edit user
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
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"
                                }`}>
                                1
                            </span>
                            <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                                <div
                                    className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300 ease-in-out"
                                    style={{ width: `${currentStep > 1 ? '100%' : '0%'}` }}
                                ></div>
                            </div>
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"
                                }`}>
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
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#cbd5e0 #f7fafc'
                    }}
                >
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Paso 1: Información básica */}
                        {currentStep === 1 && (
                            <div className="space-y-6">
                                <div className="border-l-4 border-[#092360] pl-3 mb-6">
                                    <h4 className="font-semibold text-[#092360] text-lg">Basic Information</h4>
                                    <p className="text-sm text-gray-500">User main data</p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="name" className="block text-gray-700 text-sm font-medium mb-2">
                                            Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="name"
                                            name="name"
                                            value={userData.name || ""}
                                            onChange={handleChange}
                                            placeholder="Name"
                                            className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${errors.name ? "border-red-500 bg-red-50" : "border-gray-300"
                                                }`}
                                        />
                                        {errors.name && (
                                            <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="lastName" className="block text-gray-700 text-sm font-medium mb-2">
                                            Last Names <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="lastName"
                                            name="lastName"
                                            value={userData.lastName || ""}
                                            onChange={handleChange}
                                            placeholder="Lastanemes"
                                            className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${errors.lastName ? "border-red-500 bg-red-50" : "border-gray-300"
                                                }`}
                                        />
                                        {errors.lastName && (
                                            <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="email" className="block text-gray-700 text-sm font-medium mb-2">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        value={userData.email || ""}
                                        onChange={handleChange}
                                        placeholder="ejemplo@correo.com"
                                        className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${errors.email ? "border-red-500 bg-red-50" : "border-gray-300"
                                            }`}
                                    />
                                    {errors.email && (
                                        <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-gray-700 text-sm font-medium mb-2">
                                        User Roles <span className="text-red-500">*</span>
                                    </label>
                                    <div className={`border rounded-md p-3 space-y-2 ${
                                        errors.id_roles ? "border-red-500 bg-red-50" : "border-gray-300"
                                    }`}>
                                        {roles.map((role) => (
                                            <label
                                                key={role.id}
                                                className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded transition-colors"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={userData.id_roles.includes(role.id)}
                                                    onChange={() => handleRoleToggle(role.id)}
                                                    className="w-4 h-4 text-[#092360] border-gray-300 rounded focus:ring-[#092360]"
                                                />
                                                <span className="text-gray-700 text-sm">
                                                    {role.name}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                    {errors.id_roles && (
                                        <p className="text-red-500 text-xs mt-1">{errors.id_roles}</p>
                                    )}
                                    {userData.id_roles.length > 0 && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            {userData.id_roles.length} role(s) selected
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Paso 2: Información laboral */}
                        {currentStep === 2 && (
                            <div className="space-y-6">
                                <div className="border-l-4 border-[#092360] pl-3 mb-6">
                                    <h4 className="font-semibold text-[#092360] text-lg">Información laboral</h4>
                                    <p className="text-sm text-gray-500">Datos de empleo y puesto</p>
                                </div>

                                <div>
                                    <label htmlFor="post" className="block text-gray-700 text-sm font-medium mb-2">
                                        Position <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="post"
                                        name="post"
                                        value={userData.post || ""}
                                        onChange={handleChange}
                                        placeholder="Job position"
                                        className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${errors.post ? "border-red-500 bg-red-50" : "border-gray-300"
                                            }`}
                                    />
                                    {errors.post && (
                                        <p className="text-red-500 text-xs mt-1">{errors.post}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="employe_number" className="block text-gray-700 text-sm font-medium mb-2">
                                            Employee Number <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="employe_number"
                                            name="employe_number"
                                            value={userData.employe_number || ""}
                                            onChange={handleChange}
                                            placeholder="Ex: EMP-001"
                                            className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${errors.employe_number ? "border-red-500 bg-red-50" : "border-gray-300"
                                                }`}
                                        />
                                        {errors.employe_number && (
                                            <p className="text-red-500 text-xs mt-1">{errors.employe_number}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label htmlFor="status" className="block text-gray-700 text-sm font-medium mb-2">
                                            State <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            id="status"
                                            name="status"
                                            value={userData.status || "ACTIVE"}
                                            onChange={handleChange}
                                            className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] bg-white"
                                        >
                                            <option value="ACTIVE">Active</option>
                                            <option value="SUSPENDED">Suspended</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="border-l-4 border-amber-400 pl-3 my-6">
                                    <h4 className="font-semibold text-gray-800 text-lg">Información de contacto</h4>
                                    <p className="text-sm text-gray-500">Datos para comunicación y emergencias</p>
                                </div>

                                <div>
                                    <label htmlFor="whatsapp" className="block text-gray-700 text-sm font-medium mb-2">
                                        Phone/WhatsApp <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        id="whatsapp"
                                        name="whatsapp"
                                        value={userData.whatsapp || ""}
                                        onChange={handleChange}
                                        placeholder="+5219XXXXXXXXXX"
                                        className={`shadow-sm border rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360] ${errors.whatsapp ? "border-red-500 bg-red-50" : "border-gray-300"
                                            }`}
                                    />
                                    {errors.whatsapp && (
                                        <p className="text-red-500 text-xs mt-1">{errors.whatsapp}</p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="emergency_number" className="block text-gray-700 text-sm font-medium mb-2">
                                            Emergency Phone
                                        </label>
                                        <input
                                            type="tel"
                                            id="emergency_number"
                                            name="emergency_number"
                                            value={userData.emergency_number || ""}
                                            onChange={handleChange}
                                            placeholder="Optional"
                                            className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360]"
                                        />
                                    </div>

                                    <div>
                                        <label htmlFor="blood_type" className="block text-gray-700 text-sm font-medium mb-2">
                                            Blood Type
                                        </label>
                                        <input
                                            type="text"
                                            id="blood_type"
                                            name="blood_type"
                                            value={userData.blood_type || ""}
                                            onChange={handleChange}
                                            placeholder="Optional"
                                            className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="address" className="block text-gray-700 text-sm font-medium mb-2">
                                        Address
                                    </label>
                                    <input
                                        type="text"
                                        id="address"
                                        name="address"
                                        value={userData.address || ""}
                                        onChange={handleChange}
                                        placeholder="Optional"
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
                            Before
                        </button>
                    ) : (
                        <div></div>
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
                                    Updating...
                                </>
                            ) : (
                                <>
                                    <FaSave className="mr-2" />
                                    Update User
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}