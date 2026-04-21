import React, { useState, useEffect } from "react";
import { DistrictMap } from "../components/DistrictMap";
import { BANGLADESH_DISTRICTS, DistrictData } from "../data/districts";
import { classifyArea } from "../lib/ml";
import { 
  Thermometer, Leaf, Droplets, Wind, HeartPulse, Building2, 
  Home as HomeIcon, TreePine, ShoppingBag, CloudSun, 
  TrendingUp, Activity, ExternalLink, BrainCircuit, Waves
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { fetchRealTimeWeather, WeatherData, getDetailedProjection } from "../services/weatherService";

export const Home: React.FC = () => {
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData>(BANGLADESH_DISTRICTS[0]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<typeof selectedDistrict.localPlaces[0] | null>(null);
  const [hotspotWeather, setHotspotWeather] = useState<WeatherData | null>(null);
  const [loadingHotspotWeather, setLoadingHotspotWeather] = useState(false);
  
  const analysis = classifyArea(selectedDistrict);
  const projection = getDetailedProjection(selectedDistrict.lst, analysis.category);

  useEffect(() => {
    const loadWeather = async () => {
      setIsLoadingWeather(true);
      const data = await fetchRealTimeWeather(selectedDistrict.lat, selectedDistrict.lon);
      setWeather(data);
      setIsLoadingWeather(false);
    };
    loadWeather();
    setSelectedHotspot(null);
    setHotspotWeather(null);
  }, [selectedDistrict]);

  useEffect(() => {
    const loadHotspotWeather = async () => {
      if (selectedHotspot) {
        setLoadingHotspotWeather(true);
        const data = await fetchRealTimeWeather(selectedHotspot.lat, selectedHotspot.lon);
        setHotspotWeather(data);
        setLoadingHotspotWeather(false);
      }
    };
    loadHotspotWeather();
  }, [selectedHotspot]);

  const hotspots = [...selectedDistrict.localPlaces].sort((a, b) => b.lst_offset - a.lst_offset);

  const stats = [
    { label: "Ground Temp", value: `${selectedDistrict.lst}°C`, icon: Thermometer, color: "text-red-500" },
    { label: "Greenery Density", value: selectedDistrict.ndvi.toFixed(2), icon: Leaf, color: "text-green-600" },
    { label: "Air Quality", value: selectedDistrict.aqi, icon: Wind, color: "text-amber-500" },
    { label: "Annual Rainfall", value: `${selectedDistrict.rainfall}mm`, icon: Droplets, color: "text-blue-500" },
  ];

  const getLocalIcon = (type: string) => {
    switch (type) {
      case "Industrial": return <Building2 size={16} />;
      case "Residential": return <HomeIcon size={16} />;
      case "Park": return <TreePine size={16} />;
      case "Market": return <ShoppingBag size={16} />;
      default: return <Building2 size={16} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-32">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Map */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          <header className="mb-4">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-6xl font-display font-bold tracking-tight text-earth-900 leading-none"
            >
              SUDEEGI <span className="text-eco-600">ACTION.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-4 text-xl text-earth-900/70 max-w-2xl"
            >
              Building heat-resilient cities for a better tomorrow. We use advanced satellite mapping to detect urban heat zones and guide local planting efforts across all 64 districts.
            </motion.p>
          </header>

          <DistrictMap onSelectDistrict={setSelectedDistrict} />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {/* Weather Card First */}
             <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass p-4 rounded-2xl flex flex-col gap-1 shadow-sm border-eco-500/10 bg-eco-50/30"
              >
                <div className="flex items-center justify-between">
                  <CloudSun className="text-eco-600" size={18} />
                  <span className="text-xs font-bold text-eco-600 uppercase tracking-wider">Live Weather</span>
                </div>
                <div className="text-2xl font-display font-bold text-earth-900 mt-1">
                  {isLoadingWeather ? "..." : `${weather?.temp}°C`}
                </div>
                <div className="text-xs font-bold text-earth-900/50 uppercase">{weather?.condition}</div>
              </motion.div>

            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="glass p-4 rounded-2xl flex flex-col gap-1 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <stat.icon className={stat.color} size={18} />
                  <span className="text-xs font-bold text-earth-900/50 uppercase tracking-wider">{stat.label}</span>
                </div>
                <div className="text-2xl font-display font-bold text-earth-900 mt-1">{stat.value}</div>
              </motion.div>
            ))}
          </div>

          {/* Root-Level Hotspot Analysis & Plantation Priority */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-[2.5rem] p-8 border-none shadow-xl"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
              <div>
                <h3 className="text-2xl font-display font-bold text-earth-900 flex items-center gap-2">
                  <Activity className="text-red-500" size={24} />
                  Local Heat Hotspots & Action Plan
                </h3>
                <p className="text-earth-900/50 text-sm font-bold uppercase tracking-wider mt-1">Current Urban Heat Impact Analysis</p>
              </div>
              <div className="flex items-center gap-2 bg-eco-50 px-4 py-2 rounded-full border border-eco-100">
                <span className="text-xs uppercase font-black text-eco-700 tracking-tight">Active Local Analysis</span>
              </div>
            </div>

            <div className="grid gap-6">
              {hotspots.length > 0 ? (
                hotspots.map((place, idx) => {
                  const placePriority = place.lst_offset > 3 ? "Critical" : place.lst_offset > 1.5 ? "High" : "Optimal";
                  const isSelected = selectedHotspot?.name === place.name;
                  const hotspotProj = getDetailedProjection(selectedDistrict.lst + place.lst_offset, placePriority === "Optimal" ? "Green Space" : "Heat Island");

                  return (
                    <motion.div
                      key={place.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      onClick={() => setSelectedHotspot(place)}
                      className={`p-6 border rounded-3xl group transition-all shadow-sm cursor-pointer ${
                        isSelected ? "bg-earth-900 border-earth-900 text-white" : "bg-white/40 border-white/20 hover:bg-white/60"
                      }`}
                    >
                       <div className="flex flex-col lg:flex-row justify-between gap-6">
                         <div className="flex-grow">
                            <div className="flex items-center gap-2 mb-2">
                               <div className={`w-2 h-2 rounded-full animate-pulse ${
                                 placePriority === "Critical" ? "bg-red-500" : placePriority === "High" ? "bg-amber-500" : "bg-green-500"
                               }`} />
                               <span className={`text-xs font-black uppercase tracking-wider ${
                                 isSelected ? "text-eco-300" :
                                 placePriority === "Critical" ? "text-red-600" : placePriority === "High" ? "text-amber-600" : "text-eco-600"
                               }`}>Planting Priority: {placePriority}</span>
                            </div>
                            <h4 className={`text-2xl font-display font-bold ${isSelected ? "text-white" : "text-earth-900"}`}>{place.name}</h4>
                            <div className="flex items-center gap-4 mt-3">
                               <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${isSelected ? "bg-white/10 text-white/70" : "bg-earth-100 text-earth-900/60"}`}>{place.type}</div>
                               <div className={`flex items-center gap-1 text-xs font-black uppercase tracking-tight ${isSelected ? "text-red-400" : "text-red-500"}`}>
                                 <TrendingUp size={12} />
                                 Heat Spike: +{place.lst_offset}°C
                               </div>
                            </div>
                         </div>

                         {/* Dynamic Weather & Projections */}
                         <div className={`flex gap-4 p-4 rounded-2xl min-w-[350px] ${isSelected ? "bg-white/10" : "bg-earth-900/5"}`}>
                            {isSelected && loadingHotspotWeather ? (
                              <div className="flex-1 flex items-center justify-center text-xs font-bold animate-pulse uppercase">Reading Local Sensors...</div>
                            ) : isSelected && hotspotWeather ? (
                              <>
                                <div className="flex-1 text-center">
                                  <span className={`text-[10px] font-black uppercase block mb-1 ${isSelected ? "text-white/40" : "text-earth-900/30"}`}>Current Heat</span>
                                  <div className="text-xl font-bold leading-tight">{hotspotWeather.temp}°C</div>
                                  <div className="text-xs opacity-70 mt-0.5 uppercase">{hotspotWeather.condition}</div>
                                </div>
                                <div className={`w-[1px] ${isSelected ? "bg-white/20" : "bg-earth-200"}`} />
                                <div className="flex-1">
                                  <span className={`text-[10px] font-black uppercase block mb-1 ${isSelected ? "text-white/40" : "text-earth-900/30"}`}>Risk Warning (No Action)</span>
                                  <p className={`text-xs font-medium leading-relaxed italic ${isSelected ? "text-white/80" : "text-earth-900/50"}`}>{hotspotProj.futureBAU.humanFeeling}</p>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="flex-1">
                                  <span className="text-[10px] font-black text-earth-900/40 uppercase block mb-1">Our Environment in 2011</span>
                                  <span className="text-xs font-bold text-eco-600 leading-tight block">Comfortable & Cool</span>
                                  <p className="text-[11px] text-earth-900/50 italic mt-1 leading-relaxed line-clamp-3">{hotspotProj.past.humanFeeling}</p>
                                </div>
                                <div className="w-[1px] bg-earth-200" />
                                <div className="flex-1">
                                  <span className="text-[10px] font-black text-earth-900/40 uppercase block mb-1">Warning: Future in 2036</span>
                                  <span className="text-xs font-bold text-red-500 leading-tight block">Dangerous Heat Levels</span>
                                  <p className="text-[11px] text-earth-900/50 italic mt-1 leading-relaxed line-clamp-3">{hotspotProj.futureBAU.humanFeeling}</p>
                                </div>
                              </>
                            )}
                         </div>

                         <div className="flex flex-col justify-center items-center gap-2 min-w-[150px]">
                            {placePriority === "Critical" || placePriority === "High" ? (
                              <button className={`text-xs font-black uppercase tracking-wider px-6 py-4 rounded-2xl transition-all shadow-lg w-full border-none ${
                                isSelected ? "bg-eco-500 text-white hover:bg-eco-600" : "bg-red-500 text-white shadow-red-500/20 hover:bg-red-600"
                              }`}>
                                {isSelected ? "Start Project" : "Take Action"}
                              </button>
                            ) : (
                              <div className={`text-xs font-black uppercase tracking-wider px-6 py-4 rounded-2xl w-full text-center ${
                                isSelected ? "bg-white/20 text-white" : "bg-eco-100 text-eco-700"
                              }`}>
                                Safe Zone
                              </div>
                            )}
                         </div>
                       </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-earth-900/40 font-medium">No root-level sensors detected for {selectedDistrict.name}.</div>
              )}
            </div>
          </motion.div>

          {/* New: NASA Datasets & Projections Section */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Future Projection Card */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass rounded-3xl p-6 bg-earth-900 text-white"
            >
               <div className="flex items-center gap-2 mb-6">
                 <BrainCircuit className="text-eco-400" size={24} />
                 <h3 className="text-lg font-display font-bold">2036 Climate Forecast</h3>
               </div>
               
               <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white/10 rounded-2xl border border-white/20">
                       <span className="text-xs uppercase font-bold text-white/50 block mb-1">Doing Nothing</span>
                       <div className="text-2xl font-bold text-red-400">{projection.futureBAU.temp.toFixed(1)}°C</div>
                       <p className="text-[10px] text-white/50 mt-1">{projection.futureBAU.feel}</p>
                    </div>
                    <div className="p-4 bg-eco-500/30 rounded-2xl border border-eco-500/40">
                       <span className="text-xs uppercase font-bold text-eco-400 block mb-1">With Planting Plan</span>
                       <div className="text-2xl font-bold text-eco-400">{projection.futureMitigated.temp.toFixed(1)}°C</div>
                       <p className="text-[10px] text-eco-400/80 mt-1">{projection.futureMitigated.feel}</p>
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-white/20">
                    <h4 className="text-xs uppercase font-bold tracking-widest text-white/50">Human Impact Warning</h4>
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-red-500/30 rounded-xl shrink-0">
                          <Thermometer className="text-red-500" size={20} />
                       </div>
                       <div>
                          <div className="text-sm font-bold text-red-400">Extreme Heat Risk</div>
                          <p className="text-xs text-white/80 italic leading-normal">{projection.futureBAU.humanFeeling}</p>
                       </div>
                    </div>
                    <div className="flex items-center gap-4">
                       <div className="p-3 bg-eco-500/30 rounded-xl shrink-0">
                          <Activity className="text-eco-400" size={20} />
                       </div>
                       <div>
                          <div className="text-sm font-bold text-eco-400">Cooler Tomorrow</div>
                          <p className="text-xs text-white/80 italic leading-normal">{projection.futureMitigated.humanFeeling}</p>
                       </div>
                    </div>
                  </div>
               </div>
            </motion.div>

            {/* NASA Attribution Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass rounded-3xl p-6 border-earth-900/10"
            >
               <div className="flex items-center gap-2 mb-4">
                 <Waves className="text-blue-500" size={20} />
                 <h3 className="text-lg font-display font-bold text-earth-900">Climate Data Sources</h3>
               </div>
               <p className="text-sm text-earth-900/60 mb-6 leading-relaxed">
                 Our predictions are based on 15 years of satellite data from NASA. You can explore the raw environmental datasets below:
               </p>
               <div className="space-y-3">
                  {[
                    { name: "Ground Temperature Data", url: "https://lpdaac.usgs.gov/products/mod11a2v061/" },
                    { name: "Greenery & Forest Levels", url: "https://lpdaac.usgs.gov/products/mod13a2v061/" },
                    { name: "Rainfall Patterns", url: "https://gpm.nasa.gov/data/imerg" },
                    { name: "Air Pollution Data", url: "https://sedac.ciesin.columbia.edu/data/set/aqdh-fine-particulate-matter-concentration-2020" }
                  ].map((ds) => (
                    <a 
                      key={ds.name} 
                      href={ds.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 bg-earth-100/50 hover:bg-earth-100 rounded-xl transition-colors group"
                    >
                      <span className="text-xs font-bold text-earth-900/70 uppercase">{ds.name}</span>
                      <ExternalLink size={12} className="text-earth-900/30 group-hover:text-eco-600 transition-colors" />
                    </a>
                  ))}
               </div>

               <div className="space-y-3 mt-6">
                  <h4 className="text-xs uppercase font-black tracking-widest text-earth-900/50 mb-2">Download Application Data</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <a 
                      href="/districts_summary.csv" 
                      download="sudeeqi_districts_summary.csv"
                      className="flex items-center justify-center gap-2 p-4 bg-eco-600 hover:bg-eco-700 text-white rounded-2xl transition-all shadow-lg shadow-eco-600/20 group"
                    >
                      <span className="text-xs font-bold uppercase">Download CSV</span>
                      <ExternalLink size={12} className="opacity-70" />
                    </a>
                    <a 
                      href="/data/bangladesh_climate_data.json" 
                      target="_blank"
                      className="flex items-center justify-center gap-2 p-4 bg-earth-900 hover:bg-black text-white rounded-2xl transition-all shadow-lg shadow-black/10 group"
                    >
                      <span className="text-xs font-bold uppercase">View JSON</span>
                      <Activity size={12} className="opacity-70" />
                    </a>
                  </div>
               </div>
            </motion.div>
          </div>
        </div>

        {/* Right Column: District Details */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDistrict.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="lg:col-span-4 glass rounded-[2.5rem] p-8 h-full sticky top-12"
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-3xl font-display font-bold text-earth-900">{selectedDistrict.name}</h3>
                <span className="text-xs font-bold text-earth-900/50 uppercase tracking-widest">District Data Profile</span>
              </div>
              <div className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest ${
                analysis.category === "Heat Island" ? "bg-red-100 text-red-600" :
                analysis.category === "Green Space" ? "bg-green-100 text-green-600" :
                "bg-amber-100 text-amber-600"
              }`}>
                {analysis.category}
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-bold text-earth-900/60 uppercase">Urgency Score</span>
                  <span className="text-sm font-bold text-earth-900">{analysis.urgencyScore.toFixed(0)} / 100</span>
                </div>
                <div className="h-4 bg-earth-200 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${analysis.urgencyScore}%` }}
                    className={`h-full ${analysis.urgencyScore > 70 ? "bg-red-500" : analysis.urgencyScore > 40 ? "bg-amber-500" : "bg-green-500"}`}
                  />
                </div>
                <p className="text-[11px] mt-2 text-earth-900/50 font-bold uppercase tracking-tight">Priority Level calculated from climate patterns</p>
              </div>

              <div className="flex gap-4 items-start border-t border-earth-900/10 pt-6">
                <div className="bg-eco-100 p-3 rounded-2xl text-eco-700">
                  <HeartPulse size={24} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-earth-900 mb-1">Local Health Impact</h4>
                  <p className="text-sm leading-relaxed text-earth-900/60">{analysis.reasoning}</p>
                </div>
              </div>

              <div className="p-8 bg-earth-900 text-white rounded-[2rem] relative overflow-hidden shadow-2xl">
                <div className="relative z-10">
                  <h4 className="text-2xl font-display font-bold leading-tight mb-3">Greenery Saves<br/>Lives.</h4>
                  <p className="text-xs uppercase tracking-widest opacity-60 mb-6">Support your neighborhood</p>
                  <button className="bg-eco-500 hover:bg-eco-600 transition-all text-white px-6 py-4 rounded-2xl text-xs font-black uppercase tracking-widest w-full shadow-xl shadow-eco-900/40">
                    Apply for Funding
                  </button>
                </div>
                <div className="absolute -right-6 -bottom-6 opacity-10 transform rotate-12">
                   <Leaf size={140} />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
