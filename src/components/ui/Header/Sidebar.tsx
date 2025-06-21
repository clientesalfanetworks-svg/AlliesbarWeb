import { FaTimes } from "react-icons/fa";
import { Link } from "react-router-dom";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  menuOptions: { name: string; path: string }[];
}

export default function Sidebar({ isOpen, onClose, menuOptions }: SidebarProps) {
   const handleClose = () => {
    onClose();
  };
    return (
    <>
      {/* Sidebar overlay - solo visible en móviles */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-primary-900 text-white z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          ${isOpen ? "md:translate-x-0" : "md:-translate-x-full"}`}
        style={{ backgroundColor: '#1a202c' }} // Color oscuro sólido como fallback
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between p-4 border-b border-primary-700" style={{ backgroundColor: '#1a202c' }}>
          <div className="flex items-center">
            <span className="font-bold text-xl mr-1">ALLIES</span>
            <span className="font-bold text-amber-400 text-xl">BAR</span>
          </div>
          <button
            className="text-white hover:text-amber-400"
            onClick={handleClose}
            aria-label="Close sidebar"
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        {/* Sidebar content */}
        <nav className="py-4 bg-primary-900" style={{ backgroundColor: '#1a202c' }}>
          <ul className="space-y-1">
            {menuOptions.map((option, index) => (
              <li key={index}>
                <Link
                  to={option.path}
                  className="px-4 py-3 hover:bg-primary-700 transition-colors flex items-center"
                  onClick={onClose}
                >
                  {option.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}