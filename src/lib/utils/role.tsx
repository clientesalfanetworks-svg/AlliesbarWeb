import { FaShieldAlt } from "react-icons/fa";
import { MdAdminPanelSettings, MdSecurity, MdVerifiedUser } from "react-icons/md";

// Función para obtener el ícono del scope
export const getScopeIcon = (scope: string) => {
    switch (scope) {
        case "GLOBAL":
            return <MdAdminPanelSettings className="text-red-600" />;
        case "REGIONAL":
            return <MdVerifiedUser className="text-blue-600" />;
        case "STATION":
            return <MdSecurity className="text-green-600" />;
        default:
            return <FaShieldAlt className="text-gray-600" />;
    }
};
