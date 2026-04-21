import React from "react";
import { TreePine, LayoutDashboard, Map as MapIcon, Leaf, Heart, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  currentPage: string;
  setPage: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, setPage }) => {
  const { user, logout } = useAuth();

  const links = [
    { id: "home", label: "Home", icon: MapIcon },
    { id: "areas", label: "Areas", icon: Leaf },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "initiatives", label: "Initiatives", icon: TreePine },
    { id: "adopt", label: "Adopt", icon: Heart },
  ];

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 glass px-4 py-3 rounded-[2rem] flex items-center gap-4 md:gap-8 z-50 shadow-2xl border-white/40">
      <div className="flex gap-4 md:gap-8">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = currentPage === link.id;
          return (
            <button
              key={link.id}
              onClick={() => setPage(link.id)}
              className={`flex flex-col items-center gap-1 transition-all group ${
                isActive ? "text-eco-700 scale-110" : "text-earth-900/50 hover:text-earth-900"
              }`}
            >
              <div className={`p-2.5 rounded-2xl transition-colors ${isActive ? "bg-eco-100" : "group-hover:bg-earth-100"}`}>
                <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider">{link.label}</span>
            </button>
          );
        })}
      </div>

      <div className="w-[1px] h-12 bg-earth-200/50 mx-2" />

      {user ? (
        <div className="flex items-center gap-3">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs font-black text-earth-900 uppercase leading-none">{user.name}</span>
            <span className="text-[10px] font-bold text-earth-900/40 uppercase">Guardian</span>
          </div>
          <button 
            onClick={() => {
              logout();
              setPage("home");
            }}
            className="p-3.5 rounded-2xl bg-red-50 text-red-500 hover:bg-red-100 transition-all shadow-sm"
            title="Logout"
          >
            <LogOut size={20} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setPage("auth")}
          className={`flex flex-col items-center gap-1 transition-all group ${
            currentPage === "auth" ? "text-eco-700 scale-110" : "text-earth-900/50 hover:text-earth-900"
          }`}
        >
          <div className={`p-2.5 rounded-2xl transition-colors ${currentPage === "auth" ? "bg-eco-100" : "group-hover:bg-earth-100"}`}>
            <User size={24} />
          </div>
          <span className="text-[10px] font-black uppercase tracking-wider">Login</span>
        </button>
      )}
    </nav>
  );
};
