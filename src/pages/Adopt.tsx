import React, { useState, useMemo, useEffect } from "react";
import { BANGLADESH_DISTRICTS } from "../data/districts";
import { predictTreeHealth } from "../lib/ml";
import { TreePine, Droplets, Sun, MapPin, Sparkles, RefreshCcw, HeartPulse } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const Adopt: React.FC = () => {
  const [selectedId, setSelectedId] = useState(BANGLADESH_DISTRICTS[0].id);
  const district = BANGLADESH_DISTRICTS.find(d => d.id === selectedId)!;

  const health = useMemo(() => predictTreeHealth({
    temp: district.lst,
    aqi: district.aqi,
    rainfall: district.rainfall
  }), [district]);

  const treeNames = ["Neem Guardian", "Mango Spirit", "Banyan Sage", "Kadam Dream", "Rain Tree Sentinel"];
  const [treeName] = useState(treeNames[Math.floor(Math.random() * treeNames.length)]);

  const careTips = [
    { label: "Vibe", tip: health.status === "Healthy" ? "I'm vibing!" : health.status === "At Risk" ? "Feeling a bit lonely" : "I need help, really.", icon: Sparkles },
    { label: "Thirst", tip: health.status === "Healthy" ? "I'm well hydrated" : "I am very thirsty!", icon: Droplets },
    { label: "Environment", tip: district.lst > 40 ? "It's way too hot here!" : "The weather is nice", icon: Sun },
    { label: "Social", tip: "I love your visits!", icon: HeartPulse },
  ];

  const [message, setMessage] = useState("Hello! I'm happy you're here.");

  useEffect(() => {
    const messages = health.status === "Healthy" 
      ? ["Thanks for the fresh air!", "I love this neighborhood.", "Look at my leaves! ✨", "Growing every day thanks to you."]
      : health.status === "At Risk"
      ? ["It's getting a bit warm, isn't it?", "Could use a bit more shade today.", "I'm trying my best to stay green.", "Is the AQI high today? I feel it."]
      : ["Water... please...", "I'm struggling to breathe here.", "The concrete is getting too hot.", "Don't let me wither away..."];
    
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % messages.length;
      setMessage(messages[i]);
    }, 5000);
    return () => clearInterval(interval);
  }, [health.status]);

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-32">
      <header className="mb-12">
        <h1 className="text-5xl font-display font-bold text-earth-900 tracking-tight">Adopt Your <span className="text-eco-600">Digital twin.</span></h1>
        <p className="text-earth-900/50 mt-2 text-lg">Connect emotionally with your local ecosystem through your personal adopted tree.</p>
      </header>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="glass p-12 rounded-[3.5rem] flex flex-col items-center justify-center relative overflow-hidden h-[600px] border-none shadow-inner">
             {/* Tree Speech Bubble */}
             <AnimatePresence mode="wait">
               <motion.div
                 key={message}
                 initial={{ opacity: 0, scale: 0.8, y: 10 }}
                 animate={{ opacity: 1, scale: 1, y: 0 }}
                 exit={{ opacity: 0, scale: 0.8, y: -10 }}
                 className="absolute top-20 bg-white px-6 py-3 rounded-2xl shadow-xl z-20 border border-eco-100"
               >
                 <div className="text-sm font-bold text-earth-900">{message}</div>
                 {/* Speech bubble arrow */}
                 <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-b border-r border-eco-100 rotate-45" />
               </motion.div>
             </AnimatePresence>

             {/* Dynamic Tree Visualizer */}
             <motion.div 
               key={selectedId}
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className={`relative z-10 transition-colors duration-1000 ${
                 health.status === "Healthy" ? "text-eco-600" : 
                 health.status === "At Risk" ? "text-amber-500" : "text-red-400"
               }`}
             >
                <div className="relative">
                  <TreePine size={240} strokeWidth={1} className={health.status !== "Healthy" ? "opacity-70" : ""} />
                  {health.status === "Healthy" && (
                    <motion.div 
                      animate={{ rotate: 360 }}
                      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                      className="absolute -top-4 -right-4 text-amber-300"
                    >
                       <Sparkles size={40} />
                    </motion.div>
                  )}
                </div>
             </motion.div>

             <div className="mt-12 text-center relative z-10">
                <h2 className="text-4xl font-display font-bold text-earth-900 mb-2">{treeName}</h2>
                <div className="flex items-center justify-center gap-2 text-earth-900/40 font-bold uppercase text-[10px] tracking-widest">
                   <MapPin size={12} />
                   Located in {district.name}
                </div>
             </div>

             {/* Background Atmosphere */}
             <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
                <div className={`w-full h-full ${
                  health.status === "Healthy" ? "bg-radial-gradient(circle from green-100 to transparent)" : 
                  health.status === "At Risk" ? "bg-radial-gradient(circle from amber-100 to transparent)" : "bg-radial-gradient(circle from red-100 to transparent)"
                }`} />
             </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {careTips.map((tip) => (
               <div key={tip.label} className="glass p-6 rounded-3xl flex flex-col items-center text-center gap-2">
                  <tip.icon size={20} className="text-eco-600 mb-2" />
                  <span className="text-[10px] font-bold text-earth-900/40 uppercase tracking-widest">{tip.label}</span>
                  <span className="text-xs font-bold text-earth-900">{tip.tip}</span>
               </div>
             ))}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass p-8 rounded-[2.5rem]">
            <h3 className="text-lg font-bold mb-6 flex items-center justify-between">
              Tree Settings
              <RefreshCcw size={16} className="text-earth-900/40 cursor-pointer hover:rotate-180 transition-transform" />
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-earth-900/40 uppercase tracking-widest mb-2 block">Link Local District</label>
                <select 
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full glass bg-transparent border-earth-200 rounded-2xl p-4 text-sm font-bold appearance-none outline-none focus:ring-2 ring-eco-600 transition-all"
                >
                  {BANGLADESH_DISTRICTS.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className={`p-6 rounded-3xl mt-4 border-2 transition-colors ${
                health.status === "Healthy" ? "bg-green-50 border-green-200 text-green-800" : 
                health.status === "At Risk" ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-red-50 border-red-200 text-red-800"
              }`}>
                <div className="flex items-center gap-3 mb-3">
                   <div className={`w-3 h-3 rounded-full animate-pulse ${
                     health.status === "Healthy" ? "bg-green-500" : 
                     health.status === "At Risk" ? "bg-amber-500" : "bg-red-500"
                   }`} />
                   <span className="font-display font-black uppercase text-xs tracking-widest">{health.status} STATUS</span>
                </div>
                <p className="text-xs leading-relaxed font-medium">{health.message}</p>
              </div>
            </div>

            <button className="w-full bg-eco-600 text-white font-bold py-5 rounded-3xl mt-8 text-xs uppercase tracking-widest hover:bg-eco-700 shadow-lg shadow-eco-600/20 transition-all">
              Claim Your Tree Badge
            </button>
          </div>

          <div className="glass p-8 rounded-[2.5rem] bg-gradient-to-br from-white to-eco-50">
             <h4 className="font-bold text-earth-900 mb-2">Why Adopt?</h4>
             <p className="text-xs text-earth-900/60 leading-relaxed">By linking your digital tree to a district, you're tracking the real environmental health of your home. If your digital tree thrives, it means we are winning the urban green battle.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
