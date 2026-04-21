
/**
 * Weather Service for SUDEEGI
 * Uses Open-Meteo API (Free for non-commercial use)
 */

export interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  condition: string;
}

export const fetchRealTimeWeather = async (lat: number, lon: number): Promise<WeatherData> => {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Weather fetch failed");
    
    const data = await response.json();
    const current = data.current;
    
    return {
      temp: current.temperature_2m,
      humidity: current.relative_humidity_2m,
      windSpeed: current.wind_speed_10m,
      condition: getWeatherCondition(current.weather_code)
    };
  } catch (error) {
    console.error("Weather Service Error:", error);
    return {
      temp: 0,
      humidity: 0,
      windSpeed: 0,
      condition: "Data unavailable"
    };
  }
};

const getWeatherCondition = (code: number): string => {
  // Simple WMO weather code mapping
  if (code === 0) return "Clear sky";
  if (code >= 1 && code <= 3) return "Partly cloudy";
  if (code >= 45 && code <= 48) return "Foggy";
  if (code >= 51 && code <= 67) return "Rainy";
  if (code >= 71 && code <= 77) return "Snowy";
  if (code >= 80 && code <= 99) return "Stormy";
  return "Cloudy";
};

/**
 * Historical Simulation Engine
 * Simulates NASA Earth Data trends over 15 years
 */
export const getHistoricalTrends = (baseTemp: number) => {
  const years = Array.from({ length: 15 }, (_, i) => 2011 + i);
  // Average global warming + local urban heat island intensity
  return years.map((year, i) => ({
    year,
    temp: baseTemp - (1.5 - (i * 0.12)) + (Math.random() * 0.5), // Upward trend
  }));
};

/**
 * Future Projection Engine
 * Compares scenarios for the next 10 years with human sentiment
 */
export const getDetailedProjection = (baseTemp: number, category: string) => {
  const baseIncrease = category === "Heat Island" ? 3.5 : 1.8;
  const mititationEffect = 0.75; // SUDEEGI impact factor
  
  const pastTemp = baseTemp - 2.1; // Simulated 15 years ago
  const futureBAU = baseTemp + baseIncrease;
  const futureMitigated = baseTemp + (baseIncrease * (1 - mititationEffect));

  return {
    past: {
      temp: pastTemp,
      feel: "Pleasant & Airy",
      humanFeeling: "You could walk miles during the day without sweating much. The cities felt cleaner and breeze was cool."
    },
    present: {
      temp: baseTemp,
      feel: "Warm & Humid",
      humanFeeling: "Sticky and tiring. You look for AC or active fans constantly. The asphalt radiates heat into your shoes."
    },
    futureBAU: {
      temp: futureBAU,
      feel: "Extremely Oppressive",
      humanFeeling: "Like being trapped in a closed oven. 2.7x more hot than today. Even nights won't provide relief; the concrete never cools down."
    },
    futureMitigated: {
      temp: futureMitigated,
      feel: "Balanced & Sustainable",
      humanFeeling: "0.7x less hot than today. Leafy canopies provide 5-8°C cooling locally. You can actually enjoy a walk in your neighborhood again."
    },
    plantationUrgency: category === "Heat Island" ? "Critical" : category === "Green Space" ? "Maintain" : "High"
  };
};
