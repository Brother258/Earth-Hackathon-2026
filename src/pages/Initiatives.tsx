import React, { useState } from "react";
import { TreePine, Calendar, Users, Droplets, MapPin, ExternalLink, Heart, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const Initiatives: React.FC = () => {
  const [joined, setJoined] = useState<string[]>([]);
  const [pledges, setPledges] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<string | null>(null);

  const initialInitiatives = [
    {
      id: "dhaka-1",
      title: "Dhaka Green Roof Project",
      type: "Heat Island",
      description: "Convert 100 industrial rooftops into vertical gardens to reduce local surface temperature by 3°C.",
      date: "May 15, 2026",
      volunteers: 124,
      location: "Dhaka North",
      icon: <Droplets className="text-blue-500" />
    },
    {
      id: "sylhet-1",
      title: "Sylhet Forest Extension",
      type: "Green Space",
      description: "Community monitoring and boundary expansion for the existing green belt in the Sylhet tea garden regions.",
      date: "June 05, 2026",
      volunteers: 89,
      location: "Sylhet",
      icon: <TreePine className="text-green-600" />
    },
    {
      id: "rajshahi-1",
      title: "Rajshahi Shade Belt",
      type: "Heat Island",
      description: "Planting native rain trees along the Padma banks to combat desertification and creating a heat buffer.",
      date: "May 22, 2026",
      volunteers: 210,
      location: "Rajshahi",
      icon: <Users className="text-amber-600" />
    },
    {
      id: "chattogram-1",
      title: "Chattogram Mangrove Watch",
      type: "Somehow Green",
      description: "Satellite-guided coastal plantation to prevent erosion and increase carbon sequestration.",
      date: "July 12, 2026",
      volunteers: 45,
      location: "Chattogram",
      icon: <MapPin className="text-eco-600" />
    }
  ];

  const toggleJoin = (id: string, title: string) => {
    if (joined.includes(id)) {
      setJoined(joined.filter(i => i !== id));
      showToast(`Left ${title}. We'll miss you!`);
    } else {
      setJoined([...joined, id]);
      showToast(`Welcome to the team for ${title}! 🌱`);
    }
  };

  const addPledge = (id: string) => {
    setPledges(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    showToast("Pledge recorded! Every seed counts. ✨");
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-32 relative">
      {/* Interaction Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-32 left-1/2 z-50 bg-earth-900 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-3 border border-white/10"
          >
            <div className="w-2 h-2 bg-eco-400 rounded-full animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-5xl font-display font-bold text-earth-900 tracking-tight">Active <span className="text-eco-600">Initiatives.</span></h1>
          <p className="text-earth-900/50 mt-2 text-lg">Direct interventions tailored to the environmental needs of each region.</p>
        </div>
        <div className="glass p-4 rounded-3xl flex items-center gap-4">
          <div className="bg-eco-600 text-white p-3 rounded-2xl">
            <TreePine size={24} />
          </div>
          <div>
            <div className="text-2xl font-display font-bold text-earth-900">{(12402 + (Object.values(pledges) as number[]).reduce((a, b) => a + b, 0)).toLocaleString()}</div>
            <div className="text-xs font-bold text-earth-900/50 uppercase tracking-wider">Total Trees Pledged</div>
          </div>
        </div>
      </header>

      <div className="grid md:grid-cols-2 gap-6">
        {initialInitiatives.map((init, i) => (
          <motion.div
            key={init.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-8 rounded-[2.5rem] flex flex-col h-full card-hover relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="p-4 bg-white rounded-2xl shadow-sm">
                {init.icon}
              </div>
              <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${
                init.type === "Heat Island" ? "bg-red-100 text-red-600" :
                init.type === "Green Space" ? "bg-green-100 text-green-600" :
                "bg-amber-100 text-amber-600"
              }`}>
                {init.type} Area
              </div>
            </div>

            <h3 className="text-2xl font-display font-bold text-earth-900 mb-2 relative z-10">{init.title}</h3>
            <p className="text-sm text-earth-900/60 leading-relaxed mb-8 flex-1 relative z-10">{init.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-8 relative z-10">
              <div className="flex items-center gap-2 text-earth-900/70">
                <Calendar size={14} className="opacity-40" />
                <span className="text-xs font-bold">{init.date}</span>
              </div>
              <div className="flex items-center gap-2 text-earth-900/70">
                <Users size={14} className="opacity-40" />
                <span className="text-xs font-bold">{init.volunteers + (joined.includes(init.id) ? 1 : 0)} Volunteers</span>
              </div>
              <div className="flex items-center gap-2 text-earth-900/70">
                <MapPin size={14} className="opacity-40" />
                <span className="text-xs font-bold">{init.location}</span>
              </div>
              <div className="flex items-center gap-2 text-eco-600">
                <Heart size={14} className={pledges[init.id] ? "fill-current" : ""} />
                <span className="text-xs font-bold">{pledges[init.id] || 0} Pledges</span>
              </div>
            </div>

            <div className="flex gap-4 relative z-10">
              <button 
                onClick={() => toggleJoin(init.id, init.title)}
                className={`flex-1 font-bold py-4 rounded-3xl text-sm flex items-center justify-center gap-2 transition-all ${
                  joined.includes(init.id) 
                    ? "bg-eco-100 text-eco-700 hover:bg-eco-200" 
                    : "bg-earth-900 text-white hover:bg-earth-800"
                }`}
              >
                {joined.includes(init.id) ? <CheckCircle2 size={18} /> : null}
                {joined.includes(init.id) ? "Joined" : "Join Event"}
              </button>
              <button 
                onClick={() => addPledge(init.id)}
                className="w-14 h-14 bg-white border border-earth-200 rounded-3xl flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors"
              >
                <Heart size={20} className={pledges[init.id] ? "fill-current" : ""} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-12 bg-eco-600 rounded-[2.5rem] p-12 text-white relative overflow-hidden"
      >
        <div className="relative z-10 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-4xl font-display font-bold leading-none mb-4">Donation Impact.</h2>
            <p className="text-lg opacity-80 mb-8 max-w-md">One donated tree absorbs 22kg of CO2 per year and provides critical shade for 3 households in urban heat islands.</p>
            <div className="flex gap-4">
              <button 
                onClick={() => showToast("Redirecting to sustainable payment gateway... 💳")}
                className="bg-white text-eco-700 font-bold px-8 py-4 rounded-2xl hover:bg-eco-50 transition-colors"
              >
                Donate a Tree ($5)
              </button>
              <button 
                onClick={() => showToast("Opening impact report v2.4... 📄")}
                className="bg-eco-700 font-bold px-8 py-4 rounded-2xl hover:bg-eco-800 transition-colors"
              >
                Learn More
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-white/10 p-6 rounded-3xl backdrop-blur-sm">
                <div className="text-3xl font-display font-bold">2.4 Tons</div>
                <div className="text-xs uppercase font-bold tracking-widest opacity-70">Pollution Offset</div>
             </div>
             <div className="bg-white/10 p-6 rounded-3xl backdrop-blur-sm">
                <div className="text-3xl font-display font-bold">15 Districts</div>
                <div className="text-xs uppercase font-bold tracking-widest opacity-70">Active Projects</div>
             </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
           <TreePine size={240} />
        </div>
      </motion.div>
    </div>
  );
};
