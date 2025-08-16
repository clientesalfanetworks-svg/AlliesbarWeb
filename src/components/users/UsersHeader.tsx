import { useState } from "react";
import type { IconType } from "react-icons";
import { FaUsers, FaUserPlus, FaSearch } from "react-icons/fa";
import { MdOutlineDisabledByDefault } from "react-icons/md";

interface UsersHeaderProps {
  onAddBtn: () => void;
  onSearch: (term: string) => void;
  totalItems: number;
  title: string;
  icon: IconType;
  itemsName: string;
  labelAddBtn: string;
  btnAddIcon: IconType;
}

export function UsersHeader({
  onAddBtn,
  onSearch,
  totalItems,
  title,
  icon,
  itemsName,
  labelAddBtn,
  btnAddIcon,
}: UsersHeaderProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    onSearch(e.target.value);
  };

  const HeaderIcon: IconType = icon || MdOutlineDisabledByDefault;
  const ButtonAddIcon: IconType = btnAddIcon || MdOutlineDisabledByDefault;

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg mb-6 border border-gray-100 overflow-hidden">
      {/* Header con los colores de la nueva paleta */}
      <div className="bg-navy-700 text-white p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="bg-white/20 p-2 rounded-lg mr-3">
              <HeaderIcon className="text-xl" />
            </div>
            <h1 className="text-xl font-bold">{title}</h1>
          </div>

          <button
            onClick={onAddBtn}
            className="bg-amber-400 hover:bg-amber-500 text-black px-4 py-2 rounded-lg shadow-sm flex items-center transition-all duration-200 transform hover:scale-105 w-full sm:w-auto justify-center sm:justify-start"
          >
            <ButtonAddIcon className="mr-2" />
            <span>{labelAddBtn}</span>
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder={`Search ${itemsName}...`}
            value={searchTerm}
            onChange={handleSearchChange}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-[#092360] focus:border-[#092360]"
          />
        </div>

        <div className="text-[#092360] text-sm bg-amber-400/20 px-3 py-1 rounded-lg border border-[#fcd34d]/50">
          <span className="font-medium">{totalItems}</span>{" "}
          {totalItems === 1
            ? `${itemsName.replace("s", "")} found`
            : `${itemsName} found`}
        </div>
      </div>
    </div>
  );
}
