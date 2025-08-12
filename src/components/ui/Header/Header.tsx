import { FaBars } from "react-icons/fa";
import { Link } from "react-router-dom";
import Sidebar from "./Sidebar";
import SearchBar from "./SearchBar";
import NotificationMenu from "./NotificationMenu";
import UserMenu from "./UserMenu";
import { useSidebar } from "@/hooks/useSidebar";
import { useUser } from "@/hooks/useUser";
import { UserRole } from "@/core/models/user";

export default function Header() {
  const {
    isSidebarOpen,
    sidebarPinned,
    toggleSidebar,
    closeSidebar,
    isLargeScreen,
  } = useSidebar();
  const { user } = useUser();
  // Show notifications for all except super admins
  const shouldShowNotifications =
    user && user.role !== UserRole.UNIVERSAL_SUPER_ADMIN;

  return (
    <div
      className={`${
        sidebarPinned && isLargeScreen ? "md:pl-64" : ""
      } transition-all duration-300 `}
    >
      <header className="bg-navy-700 text-white shadow-lg fixed top-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          {/* Hamburger menu */}
          <div className="flex items-center space-x-6">
            <button
              className="text-white focus:outline-none hover:text-amber-400 transition-colors"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <FaBars className="text-xl" />
            </button>

            {/* Logo & Title */}
            <div className="flex items-center">
              <Link to="/dashboard" className="text-white flex items-center">
                <span className="font-bold text-xl mr-1">ALLIES</span>
                <span className="font-bold text-amber-400 text-xl">BAR</span>
              </Link>
            </div>
          </div>

          {/* Search bar */}
          <SearchBar />

          {/* Right section - notifications & user */}
          <div className="flex items-center space-x-4">
            {shouldShowNotifications && <NotificationMenu />}
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Sidebar Component */}
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />

      {/* Spacer for fixed header */}
      <div className="h-16"></div>
    </div>
  );
}
