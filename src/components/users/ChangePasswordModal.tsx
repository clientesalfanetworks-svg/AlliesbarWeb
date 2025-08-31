import { FaSave, FaSpinner, FaUserEdit} from "react-icons/fa";
import {IoClose} from "react-icons/io5";
import {type ChangeEvent, useRef, useState} from "react";
import type {UpdateUserDto } from "@/core/models/user.ts";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onChangePassword: (idUser:  number, userData: UpdateUserDto) => void;
    isLoading: boolean;
    userId: number;
}


const ChangePasswordModal = ({
                            onClose,
                            onChangePassword, isOpen, userId, isLoading }: Props) => {
    const [newPassword, setNewPassword] = useState("");

    const modalContentRef = useRef<HTMLDivElement>(null);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        e.preventDefault()
        setNewPassword(e.target.value);
    }

    if (!isOpen) return null;


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

            // Filtrar campos vacíos o undefined para enviar solo los que han cambiado
            const filteredData: UpdateUserDto = {};

            if (newPassword !== "" && newPassword !== undefined && newPassword !== null) {
                filteredData.password = newPassword;
            }

        onChangePassword(userId, filteredData);
    };
    return (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="bg-navy-700 rounded-t-lg px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
                    <h3 className="text-lg font-bold flex items-center">
                        <FaUserEdit className="mr-2" />
                        Change Password
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-white hover:text-gray-200 transition-colors"
                    >
                        <IoClose size={24} />
                    </button>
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

                    <div>
                        <label htmlFor="password" className="block text-gray-700 text-sm font-medium mb-2">
                            New Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={newPassword || ""}
                            onChange={handleChange}
                            placeholder="Leave empty to keep the current one"
                            className="shadow-sm border border-gray-300 rounded-md w-full py-2.5 px-3 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#092360]"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Min 6 characters if you want change
                        </p>
                    </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-center sticky bottom-0">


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
                                    Update Password
                                </>
                            )}
                        </button>
                </div>

              </div>
        </div>
    )
}

export default ChangePasswordModal;