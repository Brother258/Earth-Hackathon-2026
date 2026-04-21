import React, { useState } from "react";
import { BANGLADESH_DISTRICTS, DistrictData } from "../data/districts";
import { classifyArea, AreaType } from "../lib/ml";
import { AlertCircle, CheckCircle2, Waves, Thermometer, ShieldAlert, ChevronDown, ChevronUp, MapPin, Activity, History } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { fetchRealTimeWeather, getDetailedProjection, WeatherData } from "../services/weatherService";

const DistrictCard: React.FC<{ district: DistrictData; i: number }> = ({ district, i }) => {
  const [expanded, setExpanded] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  const analysis = classifyArea(district);

  const getTypeIcon = (type: AreaType) => {
    switch (type) {
      case "Heat Island": return <ShieldAlert className="text-red-500" />;
      case "Somehow Green": return <AlertCircle className="text-amber-500" />;
      case "Green Space": return <CheckCircle2 className="text-green-500" />;
    }
  };

  const getRecommendation = (type: AreaType) => {
    if (type === "Heat Island") {
      return { 
        tag: "Urgent Action", 
        action: "Tree plantation & rooftop gardening awareness.", 
        theme: "bg-red-50 text-red-700" 
      };
    } else if (type === "Green Space") {
      return { 
        tag: "Conservation", 
        action: "Focus on maintenance and eco-volunteering.", 
        theme: "bg-green-50 text-green-700" 
      };
    }
    return { 
      tag: "Protection", 
      action: "Monitor expansion and prevent deforestation.", 
      theme: "bg-amber-50 text-amber-700" 
    };
  };

  const rec = getRecommendation(analysis.category);

  const toggleExpand = async () => {
    setExpanded(!expanded);
    if (!expanded && !weather) {
      setLoading(true);
      const data = await fetchRealTimeWeather(district.lat, district.lon);
      setWeather(data);
      setLoading(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass rounded-[2rem] overflow-hidden border border-white/40"
    >
      <div 
        onClick={toggleExpand}
        className="p-6 flex flex-col md:flex-row items-start md:items-center gap-8 cursor-pointer hover:bg-white/30 transition-colors"
      >
        <div className="flex items-center gap-4 min-w-[200px]">
          <div className="p-3 bg-white rounded-2xl shadow-sm">
            {getTypeIcon(analysis.category)}
          </div>
          <div>
            <h3 className="font-bold text-2xl text-earth-900">{district.name}</h3>
            <p className="text-xs font-bold text-earth-900/50 uppercase tracking-wider">{analysis.category}</p>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-3 gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase font-bold text-earth-900/60">Surface Heat</span>
            <div className="flex items-center gap-2">
              <Thermometer size={16} className="text-red-400" />
              <span className="text-base font-bold">{district.lst}°C</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase font-bold text-earth-900/60">Vegetation</span>
            <div className="flex items-center gap-2">
              <Waves size={16} className="text-green-400" />
              <span className="text-base font-bold">{(district.ndvi * 100).toFixed(0)}%</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-right md:text-left">
            <span className="text-xs uppercase font-bold text-earth-900/60">Action Priority</span>
            <div className={`text-sm font-black p-1 px-2 rounded-lg inline-block w-fit ${analysis.urgencyScore > 70 ? "bg-red-100 text-red-600" : "bg-eco-100 text-eco-600"}`}>
              {analysis.urgencyScore > 75 ? "PRIORITY" : "NORMAL"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className={`px-4 py-2 rounded-xl text-xs font-bold ${rec.theme} flex-1 md:flex-none text-center shadow-sm`}>
            {rec.tag}
          </div>
          <div className="text-earth-900/60 group-hover:text-eco-600 transition-colors">
            {expanded ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-earth-100 bg-earth-50/50"
          >
            <div className="p-8">
              <div className="grid lg:grid-cols-3 gap-12">
                {/* Column 1: Sub-Places */}
                <div className="space-y-6">
                  <h4 className="text-xs uppercase font-black tracking-widest text-earth-900/50 flex items-center gap-2">
                    <MapPin size={14} /> Local Areas & Communities ({district.localPlaces.length})
                  </h4>
                  <div className="grid grid-cols-1 gap-2">
                    {district.localPlaces.length > 0 ? (
                      district.localPlaces.map(place => (
                        <div key={place.name} className="flex items-center justify-between p-4 bg-white rounded-2xl text-xs font-bold border border-earth-100 shadow-sm hover:border-eco-200 transition-colors">
                          <span className="text-earth-900">{place.name}</span>
                          <span className={`px-3 py-1 rounded-xl ${place.lst_offset > 0 ? "bg-red-50 text-red-600" : "bg-eco-50 text-eco-600"}`}>
                            {place.lst_offset > 0 ? "+" : ""}{place.lst_offset.toFixed(1)}°C Variation
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-earth-900/40 italic">Planning local data coverage...</p>
                    )}
                  </div>
                </div>

                {/* Column 2: Current Real Weather */}
                <div className="space-y-6">
                  <h4 className="text-xs uppercase font-black tracking-widest text-earth-900/50 flex items-center gap-2">
                    <Activity size={14} /> Current Local Conditions
                  </h4>
                  {loading ? (
                    <div className="h-32 flex items-center justify-center text-eco-600 animate-pulse text-sm font-bold">
                      CONNECTING TO LOCAL SENSORS...
                    </div>
                  ) : weather ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-6 bg-earth-900 text-white rounded-[2rem] shadow-xl">
                        <div>
                          <div className="text-4xl font-display font-bold leading-none">{weather.temp}°</div>
                          <div className="text-xs font-bold uppercase opacity-60 tracking-widest mt-2">{weather.condition}</div>
                        </div>
                        <Thermometer className="text-eco-400" size={40} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white rounded-2xl border border-earth-100 shadow-sm text-center">
                          <div className="text-xs uppercase font-bold text-earth-900/40 mb-1">Humidity</div>
                          <div className="text-lg font-bold">{weather.humidity}%</div>
                        </div>
                        <div className="p-4 bg-white rounded-2xl border border-earth-100 shadow-sm text-center">
                          <div className="text-xs uppercase font-bold text-earth-900/40 mb-1">Wind</div>
                          <div className="text-lg font-bold">{weather.windSpeed} km/h</div>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Column 3: Projections & Human Feel */}
                <div className="space-y-6">
                  <h4 className="text-xs uppercase font-black tracking-widest text-earth-900/50 flex items-center gap-2">
                    <History size={14} /> Future Life Forecast
                  </h4>
                  <div className="space-y-4">
                    {(() => {
                      const proj = getDetailedProjection(district.lst, analysis.category);
                      return (
                        <>
                          <div className="p-5 bg-red-500/5 rounded-[1.5rem] border border-red-500/10">
                            <div className="text-[10px] font-black text-red-600 uppercase mb-2">IF WE DO NOTHING</div>
                            <div className="text-base font-bold leading-tight mb-2">2.7x hotter than regular years.</div>
                            <p className="text-xs text-earth-900/70 italic leading-relaxed">"{proj.futureBAU.humanFeeling}"</p>
                          </div>
                          <div className="p-5 bg-eco-500/5 rounded-[1.5rem] border border-eco-500/10">
                            <div className="text-[10px] font-black text-eco-600 uppercase mb-2">WITH PLANTING PROJECTS</div>
                            <div className="text-base font-bold leading-tight mb-2">Cooler and more pleasant life.</div>
                            <p className="text-xs text-earth-900/70 italic leading-relaxed">"{proj.futureMitigated.humanFeeling}"</p>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const Areas: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState<AreaType | "All">("All");

  const classifiedDistricts = BANGLADESH_DISTRICTS.map(d => ({
    ...d,
    analysis: classifyArea(d)
  })).sort((a, b) => b.analysis.urgencyScore - a.analysis.urgencyScore);

  const filteredDistricts = activeTab === "All" 
    ? classifiedDistricts 
    : classifiedDistricts.filter(d => d.analysis.category === activeTab);

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-32">
      <header className="mb-12">
        <h1 className="text-5xl font-display font-bold text-earth-900 tracking-tight">Zone <span className="text-eco-600">Classification.</span></h1>
        <p className="text-earth-900/50 mt-2 text-lg">Detailed classification of regions based on satellite-derived climate vectors.</p>
        
        <div className="flex flex-wrap gap-3 mt-8">
          {["All", "Heat Island", "Somehow Green", "Green Space"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-8 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all shadow-md ${
                activeTab === tab 
                  ? "bg-earth-900 text-white shadow-xl scale-105" 
                  : "bg-white text-earth-900/50 hover:bg-earth-100 hover:text-earth-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-6">
        <AnimatePresence mode="popLayout">
          {filteredDistricts.map((district, i) => (
            <DistrictCard key={district.id} district={district} i={i} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
