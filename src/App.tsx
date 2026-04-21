import React, { useState } from "react";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { Areas } from "./pages/Areas";
import { Dashboard } from "./pages/Dashboard";
import { Initiatives } from "./pages/Initiatives";
import { Adopt } from "./pages/Adopt";
import { Auth } from "./pages/Auth";
import { AuthProvider } from "./context/AuthContext";
import { AnimatePresence, motion } from "motion/react";

const AppContent: React.FC = () => {
  const [currentPage, setCurrentPage] = useState("home");

  const renderPage = () => {
    switch (currentPage) {
      case "home": return <Home />;
      case "areas": return <Areas />;
      case "dashboard": return <Dashboard />;
      case "initiatives": return <Initiatives />;
      case "adopt": return <Adopt />;
      case "auth": return <Auth onComplete={() => setCurrentPage("home")} />;
      default: return <Home />;
    }
  };

  return (
    <div className="min-h-screen bg-earth-50 text-earth-900 selection:bg-eco-100 selection:text-eco-900 overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed -top-[20%] -right-[10%] w-[60%] h-[60%] bg-eco-100/30 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="fixed -bottom-[10%] -left-[10%] w-[40%] h-[60%] bg-amber-100/20 rounded-full blur-[100px] pointer-events-none z-0" />

      {/* Main Content */}
      <main className="relative z-10 px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Navbar currentPage={currentPage} setPage={setCurrentPage} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
