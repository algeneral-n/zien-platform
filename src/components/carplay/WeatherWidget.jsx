import React, { useState, useEffect } from "react";
import { Cloud, CloudRain, Sun, Wind, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function WeatherWidget({ location }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location) {
      fetchWeather();
    }
  }, [location]);

  const fetchWeather = async () => {
    if (!location) return;
    
    setLoading(true);
    try {
      const response = await base44.integrations.Core.InvokeLLM({
        prompt: `Get current weather for location: ${location.lat}, ${location.lng}. 
        Provide temperature in Celsius, condition, and wind speed.`,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            temperature: { type: "number" },
            condition: { type: "string" },
            wind_speed: { type: "number" },
            city: { type: "string" }
          }
        }
      });

      setWeather(response);
    } catch (error) {
      console.error('Weather fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-blue-600/30 to-cyan-600/30 backdrop-blur-xl rounded-xl p-3 border border-cyan-400/30">
        <Loader2 className="w-5 h-5 text-cyan-300 animate-spin mx-auto" />
      </div>
    );
  }

  if (!weather) return null;

  const getWeatherIcon = () => {
    const condition = weather.condition?.toLowerCase() || '';
    if (condition.includes('rain')) return <CloudRain className="w-8 h-8 text-blue-300" />;
    if (condition.includes('cloud')) return <Cloud className="w-8 h-8 text-gray-300" />;
    return <Sun className="w-8 h-8 text-yellow-300" />;
  };

  return (
    <div className="bg-gradient-to-br from-blue-600/30 to-cyan-600/30 backdrop-blur-xl rounded-xl p-3 border border-cyan-400/30">
      <div className="flex items-center gap-3">
        {getWeatherIcon()}
        <div>
          <p className="text-2xl font-bold text-white">{weather.temperature}°C</p>
          <p className="text-xs text-cyan-200">{weather.city || 'موقعك'}</p>
        </div>
        <div className="mr-auto flex items-center gap-1">
          <Wind className="w-4 h-4 text-cyan-300" />
          <span className="text-xs text-cyan-200">{weather.wind_speed} km/h</span>
        </div>
      </div>
    </div>
  );
}