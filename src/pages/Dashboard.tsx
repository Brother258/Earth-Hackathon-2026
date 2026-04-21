import React from "react";
import { BANGLADESH_DISTRICTS } from "../data/districts";
import { classifyArea } from "../lib/ml";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from "recharts";
import { motion } from "motion/react";

export const Dashboard: React.FC = () => {
  const data = BANGLADESH_DISTRICTS.map(d => ({
    name: d.name,
    lst: d.lst,
    ndvi: d.ndvi * 100,
    aqi: d.aqi,
    urgency: classifyArea(d).urgencyScore
  }));

  const categoryCounts = BANGLADESH_DISTRICTS.reduce((acc, d) => {
    const cat = classifyArea(d).category;
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryCounts).map(([name, value]) => ({ name, value }));
  const COLORS = ["#ef4444", "#f59e0b", "#10b981"];

  return (
    <div className="max-w-7xl mx-auto px-6 pt-12 pb-32">
      <header className="mb-12">
        <h1 className="text-5xl font-display font-bold text-earth-900 tracking-tight">Impact <span className="text-eco-600">Analytics.</span></h1>
        <p className="text-earth-900/50 mt-2 text-lg">Cross-referencing temperature trends with vegetation coverage for policy modeling.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Chart: LST vs NDVI */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-8 glass p-8 rounded-[2.5rem] h-[500px]"
        >
          <h3 className="text-xl font-bold mb-6 flex justify-between items-center">
            Heat levels vs Greenery
            <span className="text-sm uppercase font-bold text-earth-900/50">Comparative View</span>
          </h3>
          <ResponsiveContainer width="100%" height="90%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorLst" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorNdvi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
              <XAxis dataKey="name" fontSize={11} axisLine={false} tickLine={false} />
              <YAxis fontSize={11} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" align="right" height={42} wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }} />
              <Area type="monotone" dataKey="lst" name="Temperature (°C)" stroke="#ef4444" fillOpacity={1} fill="url(#colorLst)" strokeWidth={4} />
              <Area type="monotone" dataKey="ndvi" name="Greenery Level (%)" stroke="#10b981" fillOpacity={1} fill="url(#colorNdvi)" strokeWidth={4} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category Distribution */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-4 glass p-8 rounded-[2.5rem] h-[500px]"
        >
          <h3 className="text-xl font-bold mb-6">Area Categories</h3>
          <ResponsiveContainer width="100%" height="70%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-3">
            {pieData.map((d, i) => (
              <div key={d.name} className="flex justify-between items-center bg-white/50 p-3 rounded-xl">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-xs font-black text-earth-900/70 uppercase tracking-tight">{d.name}</span>
                </div>
                <span className="text-sm font-black">{d.value} Areas</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Urgency Score Ranking */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-12 glass p-8 rounded-[2.5rem] h-[400px]"
        >
          <h3 className="text-xl font-bold mb-6">Action Priority (Urgency Level)</h3>
          <ResponsiveContainer width="100%" height="90%">
            <BarChart data={data.sort((a,b) => b.urgency - a.urgency)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e7e5e4" />
              <XAxis dataKey="name" fontSize={11} axisLine={false} tickLine={false} />
              <YAxis fontSize={11} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                contentStyle={{ borderRadius: '20px', border: 'none' }}
              />
              <Bar dataKey="urgency" name="Urgency Score" radius={[12, 12, 0, 0]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.urgency > 70 ? "#ef4444" : entry.urgency > 40 ? "#f59e0b" : "#10b981"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
};
