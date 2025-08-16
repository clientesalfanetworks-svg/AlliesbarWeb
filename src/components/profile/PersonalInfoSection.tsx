import React from 'react';
import type { UserInfo } from '../../core/models/types';
import { FaUser, FaEnvelope, FaUserTag, FaIdCard } from 'react-icons/fa';

interface PersonalInfoSectionProps {
  user: UserInfo | null;
  firstName: string;
  lastName: string;
}

export const PersonalInfoSection: React.FC<PersonalInfoSectionProps> = ({
  user,
  firstName,
  lastName
}) => {
  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 border border-gray-100 overflow-hidden">
      {/* Cabecera mejorada con gradiente */}
      <div className="flex items-center justify-between mb-0 p-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg text-white mr-3">
            <FaIdCard className="text-xl" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Personal Information</h2>
        </div>
      </div>
      
      {/* Contenido principal con tarjetas para cada dato */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Nombre */}
        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaUser className="text-sm" />
            </div>
            <p className="font-semibold text-gray-700">First Name</p>
          </div>
          <p className="text-gray-800 bg-white py-2 px-3 rounded-md border border-gray-200 font-medium">
            {firstName || "Not specified"}
          </p>
        </div>
        
        {/* Apellidos */}
        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaUser className="text-sm" />
            </div>
            <p className="font-semibold text-gray-700">Last Name</p>
          </div>
          <p className="text-gray-800 bg-white py-2 px-3 rounded-md border border-gray-200 font-medium">
            {lastName || "Not specified"}
          </p>
        </div>
        
        {/* Email */}
        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaEnvelope className="text-sm" />
            </div>
            <p className="font-semibold text-gray-700">Email</p>
          </div>
          <p className="text-gray-800 bg-white py-2 px-3 rounded-md border border-gray-200 font-medium">
            {user?.email || "Not specified"}
          </p>
        </div>
        
        {/* Rol */}
        <div className="bg-gradient-to-br from-white to-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="flex items-center mb-3">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-md text-white mr-3">
              <FaUserTag className="text-sm" />
            </div>
            <p className="font-semibold text-gray-700">Role</p>
          </div>
          <div className="flex items-center">
            <p className={`py-2 px-3 rounded-full ${
              user?.role === 'admin' 
                ? 'bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 border border-amber-200' 
                : 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border border-blue-200'
            } text-sm font-medium`}>
              {user?.role === 'admin' ? 'Administrator' : user?.role || "Not specified"}
            </p>
          </div>
        </div>
      </div>
      
      {/* Pie con información adicional */}
      <div className="px-6 pb-6 pt-2 text-center">
        <p className="text-xs text-gray-500">
          To update your personal information, contact the system administrator.
        </p>
      </div>
    </div>
  );
};