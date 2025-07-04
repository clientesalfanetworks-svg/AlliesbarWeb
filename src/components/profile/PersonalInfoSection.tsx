import React from 'react';
import type { UserInfo } from '../../core/models/types';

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
    <div className="bg-white rounded-lg shadow-md mb-6 overflow-hidden">
      <div className="bg-primary-800 text-white p-3 flex items-center">
        <span className="text-lg font-medium">Información Personal</span>
      </div>
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-1">Nombre:</p>
          <p className="border p-2 rounded">{firstName}</p>
        </div>
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-1">Apellidos:</p>
          <p className="border p-2 rounded">{lastName}</p>
        </div>
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-1">Email:</p>
          <p className="border p-2 rounded">{user?.email || ""}</p>
        </div>
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-1">Rol:</p>
          <p className="border p-2 rounded">{user?.role || ""}</p>
        </div>
      </div>
    </div>
  );
};