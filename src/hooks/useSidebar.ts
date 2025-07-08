import { useState, useEffect } from 'react';
import { useScreenSize } from './useScreenSize'; 

export function useSidebar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const { isLargeScreen } = useScreenSize();

  useEffect(() => {
    if (isLargeScreen && isSidebarOpen) {
      setSidebarPinned(true);
    } else if (!isSidebarOpen) {
      setSidebarPinned(false);
    }
  }, [isLargeScreen, isSidebarOpen]);

  const toggleSidebar = () => {
    const newSidebarState = !isSidebarOpen;
    setIsSidebarOpen(newSidebarState);
    if (isLargeScreen) {
      setSidebarPinned(newSidebarState);
    }
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
    setSidebarPinned(false);
  };

  return {
    isSidebarOpen,
    sidebarPinned,
    isLargeScreen,
    toggleSidebar,
    closeSidebar,
  };
}