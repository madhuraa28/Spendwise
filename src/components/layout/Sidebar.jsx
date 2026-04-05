import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ArrowLeftRight, Lightbulb, X, Sparkles, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { path: "/insights", label: "Insights", icon: Lightbulb },
];

export default function Sidebar({ open, onClose }) {
  const location = useLocation();

  return (
    <>
      <aside className="hidden lg:flex flex-col w-60 min-h-screen bg-sidebar text-sidebar-foreground fixed left-0 top-0 z-30">
        <SidebarContent pathname={location.pathname} />
      </aside>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -260 }} animate={{ x: 0 }} exit={{ x: -260 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="fixed left-0 top-0 w-60 min-h-screen bg-sidebar text-sidebar-foreground z-50 lg:hidden"
            >
              <button onClick={onClose} className="absolute top-5 right-4 p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors">
                <X className="w-4 h-4" />
              </button>
              <SidebarContent pathname={location.pathname} onNavigate={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarContent({ pathname, onNavigate }) {
  const { logout, user } = useAuth();
  
  const userInitials = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="px-6 pt-7 pb-8">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sidebar-primary flex items-center justify-center shadow-lg shadow-sidebar-primary/30">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight leading-none">SpendWise</h1>
            <p className="text-[10px] text-sidebar-foreground/40 mt-0.5 leading-none">Personal Finance</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <div className="px-3 flex-1">
        <p className="text-[9px] font-semibold uppercase tracking-widest text-sidebar-foreground/30 px-3 mb-2">Menu</p>
        <nav className="space-y-0.5">
          {navItems.map((item) => {
            const active = pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onNavigate}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? "bg-sidebar-primary/15 text-sidebar-primary"
                    : "text-sidebar-foreground/50 hover:text-sidebar-foreground/80 hover:bg-sidebar-accent/60"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-sidebar-primary rounded-full"
                  />
                )}
                <item.icon className={`w-4 h-4 flex-shrink-0 ${active ? "text-sidebar-primary" : ""}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="px-3 py-6 border-t border-sidebar-border/50">
        <div className="flex items-center justify-between px-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sidebar-primary to-purple-500 flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-white shadow-lg shadow-sidebar-primary/20">
              {userInitials}
            </div>
            <div className="flex flex-col min-w-0">
              <p className="text-xs font-semibold leading-none text-sidebar-foreground/80 truncate">
                {user?.name || "User"}
              </p>
              <p className="text-[10px] text-sidebar-foreground/40 mt-1 truncate">
                {user?.email || "user@example.com"}
              </p>
            </div>
          </div>
          <button 
            onClick={() => {
              logout();
              if (onNavigate) onNavigate();
            }}
            className="p-2 rounded-xl text-sidebar-foreground/40 hover:text-red-500 hover:bg-red-500/10 transition-all duration-200"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}