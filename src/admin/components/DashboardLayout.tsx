import { Suspense, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../../redux/hooks";
import { logoutAdmin } from "../../redux/slices/authSlice";
import PageLoader from "../../components/Loader";
import Sidebar, { menu, items, groupHas } from "./Sidebar";
import Header from "./Header";

export default function DashboardLayout() {
  const [open, setOpen] = useState<any>(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  // accordion: only one sidebar dropdown open at a time
  const [openGroup, setOpenGroup] = useState<any>(() => menu.find((m) => m.children && groupHas(m, pathname))?.label ?? null);
  useEffect(() => {
    const g = menu.find((m) => m.children && groupHas(m, pathname));
    if (g) setOpenGroup(g.label);
  }, [pathname]);
  const title = pathname === "/notifications/all" ? "All Notifications" : (items.find((i) => pathname === i.to) || items.find((i) => i.to !== "/" && pathname.startsWith(i.to)))?.label || "Dashboard";

  const dispatch = useAppDispatch();
  const logout = () => {
    dispatch(logoutAdmin());
    nav("/login", { replace: true });
  };

  return (
    <div className="app">
      <Sidebar
        open={open}
        onClose={() => setOpen(false)}
        openGroup={openGroup}
        onToggleGroup={(label) => setOpenGroup(openGroup === label ? null : label)}
        onLogout={logout}
      />
      <div className="main">
        <Header title={title} onMenuClick={() => setOpen(!open)} onLogout={logout} />
        <main className="content"><Suspense fallback={<PageLoader />}><Outlet /></Suspense></main>
      </div>
    </div>
  );
}
