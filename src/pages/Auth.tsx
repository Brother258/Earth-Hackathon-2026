import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { motion, AnimatePresence } from "motion/react";
import { LogIn, UserPlus, Mail, Lock, User, TreePine, ArrowRight } from "lucide-react";

export const Auth: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { login, register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        const success = await login(email, password);
        if (success) onComplete();
        else setError("Invalid email or password");
      } else {
        const success = await register(name, email, password);
        if (success) onComplete();
        else setError("Email already registered");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass w-full max-w-md p-8 md:p-12 rounded-[3.5rem] relative overflow-hidden"
      >
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-eco-600 text-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-eco-600/20">
            <TreePine size={32} />
          </div>
          <h1 className="text-3xl font-display font-bold text-earth-900">
            {isLogin ? "Welcome Back." : "Join the Green."}
          </h1>
          <p className="text-earth-900/40 text-sm mt-2 font-medium">
            {isLogin ? "Login to track your environmental impact." : "Create an account to start adopting trees."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-earth-900/30" size={18} />
                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    className="w-full glass bg-white/50 border-white/40 pl-12 pr-4 py-4 rounded-2xl text-sm font-bold outline-none ring-eco-600/20 focus:ring-4 transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-earth-900/30" size={18} />
            <input
              type="email"
              placeholder="Email Address"
              required
              className="w-full glass bg-white/50 border-white/40 pl-12 pr-4 py-4 rounded-2xl text-sm font-bold outline-none ring-eco-600/20 focus:ring-4 transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-earth-900/30" size={18} />
            <input
              type="password"
              placeholder="Password"
              required
              className="w-full glass bg-white/50 border-white/40 pl-12 pr-4 py-4 rounded-2xl text-sm font-bold outline-none ring-eco-600/20 focus:ring-4 transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <motion.p 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="text-red-500 text-xs font-bold text-center"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-earth-900 text-white font-bold py-5 rounded-3xl mt-4 flex items-center justify-center gap-2 hover:bg-earth-800 transition-all hover:gap-4 disabled:opacity-50"
          >
            {loading ? "Processing..." : (
              <>
                {isLogin ? "Login Now" : "Create Account"}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-earth-900/40 font-bold">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="ml-2 text-eco-600 hover:underline"
            >
              {isLogin ? "Register here" : "Login here"}
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
