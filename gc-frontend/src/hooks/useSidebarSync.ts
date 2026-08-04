import { useSidebarStore } from "@/store/useSidebarStore";
import { useEffect } from "react";

const DESKTOP_QUERY = "(min-width: 1024px)";

export const useSidebarSync = () => {
  const setCollapsed = useSidebarStore((s) => s.setCollapsed);
  const closeMobile = useSidebarStore((s) => s.closeMobile);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_QUERY);

    const sync = (isDesktop: boolean) => {
      if (!isDesktop) {
        setCollapsed(false);
      } else {
        closeMobile();
      }
    };

    sync(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => sync(e.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [setCollapsed, closeMobile]);
};