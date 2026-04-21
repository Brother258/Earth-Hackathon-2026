import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, Marker, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import { BANGLADESH_DISTRICTS, DistrictData } from "../data/districts";
import { classifyArea } from "../lib/ml";

// Full 64-district GeoJSON for Bangladesh - Using JSDelivr CDN for high reliability
const BD_DISTRICTS_GEOJSON = "https://cdn.jsdelivr.net/gh/Hi-Bangladesh/bangladesh-geojson@master/Districts.json";
const BD_OUTLINE_GEOJSON = "https://cdn.jsdelivr.net/gh/Hi-Bangladesh/bangladesh-geojson@master/bangladesh.json";
const FALLBACK_GEOJSON = "https://cdn.jsdelivr.net/gh/sk-shashi/BD-GeoJSON@master/bd_districts.json";

// Fix Leaflet's marker icon issue with Webpack/Vite
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Dynamic Marker Color Function
const createColoredIcon = (color: string) => {
  return L.divIcon({
    className: "custom-div-icon",
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(0,0,0,0.3); animation: pulse 2s infinite;"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
};

interface DistrictMapProps {
  onSelectDistrict: (district: DistrictData) => void;
}

// Component to handle map centering and finding user
const MapEvents = ({ onLocationFound }: { onLocationFound: (district: DistrictData) => void }) => {
  const map = useMap();

  useEffect(() => {
    map.locate({ setView: false, maxZoom: 10 });
    map.on("locationfound", (e) => {
      // Find nearest district to user coordinates
      const nearest = BANGLADESH_DISTRICTS.reduce((prev, curr) => {
        const prevDist = Math.sqrt(Math.pow(prev.lat - e.latlng.lat, 2) + Math.pow(prev.lon - e.latlng.lng, 2));
        const currDist = Math.sqrt(Math.pow(curr.lat - e.latlng.lat, 2) + Math.pow(curr.lon - e.latlng.lng, 2));
        return currDist < prevDist ? curr : prev;
      });
      if (nearest) {
        onLocationFound(nearest);
        map.flyTo([nearest.lat, nearest.lon], 9);
      }
    });
  }, [map, onLocationFound]);

  return null;
};

export const DistrictMap: React.FC<DistrictMapProps> = ({ onSelectDistrict }) => {
  const [geoData, setGeoData] = useState<any>(null);
  const [outlineData, setOutlineData] = useState<any>(null);

  useEffect(() => {
    const fetchGeoData = async () => {
      try {
        // Fetch District Data
        const response = await fetch(BD_DISTRICTS_GEOJSON);
        if (response.ok) {
          const data = await response.json();
          setGeoData(data);
        }

        // Fetch National Outline
        const outlineRes = await fetch(BD_OUTLINE_GEOJSON);
        if (outlineRes.ok) {
          const data = await outlineRes.json();
          setOutlineData(data);
        }
      } catch (err) {
        console.error("GeoJSON Fetch Failed, trying fallback:", err);
        try {
          const fallbackRes = await fetch(FALLBACK_GEOJSON);
          if (fallbackRes.ok) {
            const data = await fallbackRes.json();
            setGeoData(data);
          }
        } catch (fallbackErr) {
          console.error("GeoJSON Fetch Failed fully:", fallbackErr);
        }
      }
    };
    
    fetchGeoData();
  }, []);

  const getDistrictStyle = (feature: any) => {
    const name = feature.properties.District || feature.properties.NAME_3 || feature.properties.NAME_2;
    const districtData = BANGLADESH_DISTRICTS.find(
      (d) => d.name.toLowerCase() === name?.toLowerCase()
    );

    if (!districtData) return { fillColor: "#f5f5f4", weight: 1.5, color: "#a8a29e", fillOpacity: 0.1 };

    const { category } = classifyArea(districtData);
    const color = category === "Heat Island" ? "#ef4444" : category === "Green Space" ? "#16a34a" : "#f59e0b";

    return {
      fillColor: color,
      weight: 1.5,
      opacity: 1,
      color: "#27272a", // Dark border line as requested
      fillOpacity: 0.4,
    };
  };

  const onEachDistrict = (feature: any, layer: L.Layer) => {
    const name = feature.properties.District || feature.properties.NAME_3 || feature.properties.NAME_2;
    const districtData = BANGLADESH_DISTRICTS.find(
      (d) => d.name.toLowerCase() === name?.toLowerCase()
    );

    layer.on({
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({ fillOpacity: 0.7, weight: 3 });
      },
      mouseout: (e) => {
        const l = e.target;
        l.setStyle({ fillOpacity: 0.4, weight: 1.5 });
      },
      click: () => {
        if (districtData) onSelectDistrict(districtData);
      },
    });

    if (name) {
      layer.bindTooltip(`${name}${districtData ? ` (${classifyArea(districtData).category})` : ""}`, {
        permanent: false,
        direction: "top",
      });
    }
  };

  return (
    <div className="w-full h-[700px] glass rounded-3xl overflow-hidden relative border-none shadow-2xl z-0">
      <div className="absolute top-8 left-8 z-[1000] pointer-events-none">
        <h2 className="text-3xl font-display font-bold text-earth-900 leading-tight drop-shadow-sm">
          National Environmental <br />
          <span className="text-eco-600 underline decoration-eco-600/30">GIS Network.</span>
        </h2>
        <p className="text-earth-900/60 text-[10px] uppercase font-bold tracking-[0.2em] mt-2 bg-white/50 backdrop-blur-sm px-3 py-1 rounded-full inline-block">
          NASA Imagery & Satellite Basemap Enabled
        </p>
      </div>

      <MapContainer
        center={[23.8, 90.3]}
        zoom={7}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
        scrollWheelZoom={false}
      >
        <MapEvents onLocationFound={onSelectDistrict} />
        {/* Real World Imagery Basemap for "Actual Map" feeling */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {/* Optional Satellite Layer (can be switched by user context) */}
        {/* <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution="Esri" /> */}

        {geoData && (
          <GeoJSON
            data={geoData}
            style={getDistrictStyle}
            onEachFeature={onEachDistrict}
          />
        )}

        {outlineData && (
          <GeoJSON 
            data={outlineData} 
            style={{ 
              fillColor: "transparent", 
              weight: 3, 
              color: "#1c1917", 
              opacity: 1,
              fillOpacity: 0 
            }} 
            interactive={false}
          />
        )}

        {BANGLADESH_DISTRICTS.map((district) => {
          const { category } = classifyArea(district);
          const color = category === "Heat Island" ? "#ef4444" : category === "Green Space" ? "#16a34a" : "#f59e0b";
          
          return (
            <Marker 
              key={district.id} 
              position={[district.lat, district.lon]}
              icon={createColoredIcon(color)}
              eventHandlers={{
                click: () => onSelectDistrict(district),
              }}
            >
               <Tooltip direction="top" offset={[0, -10]} opacity={1}>
                  <div className="p-1">
                    <div className="font-bold text-xs">{district.name}</div>
                    <div className={`text-[10px] font-bold uppercase ${
                      category === "Heat Island" ? "text-red-500" : "text-eco-600"
                    }`}>{category}</div>
                  </div>
               </Tooltip>
            </Marker>
          );
        })}
      </MapContainer>

      <div className="absolute top-8 right-8 flex flex-col gap-3 glass p-5 rounded-3xl shadow-sm border-white/50 z-[1000] backdrop-blur-md">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-earth-900/40 mb-1">Environmental Legend</h4>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-red-500/40 border-2 border-zinc-800" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-earth-900">Thermal Anomaly</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-amber-500/40 border-2 border-zinc-800" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-earth-900">Transition Zone</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-green-500/40 border-2 border-zinc-800" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-earth-900">Carbon Sink</span>
        </div>
        <div className="mt-4 pt-4 border-t border-earth-900/10">
           <p className="text-[8px] text-earth-900/40 leading-tight">Geolocation active. Nearest district <br/>detected automatically.</p>
        </div>
      </div>
    </div>
  );
};
