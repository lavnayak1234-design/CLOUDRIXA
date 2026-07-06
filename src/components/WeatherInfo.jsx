import { 
  Sun, Moon, Cloud, CloudRain, Snowflake, CloudLightning, CloudFog, CloudDrizzle,
  Wind, Droplets, Gauge, Compass, Eye, Thermometer 
} from 'lucide-react';

// Helper: map WMO Code to Text and React Icon
export function getWeatherDetails(code, isDay = true) {
  switch (code) {
    case 0:
      return {
        text: 'Clear Sky',
        icon: isDay ? <Sun className="text-amber-500 animate-[rotateSun_12s_linear_infinite] drop-shadow-[0_0_4px_rgba(245,158,11,0.4)]" /> : <Moon className="text-indigo-200" />,
        themeClass: isDay ? 'theme-sunny' : 'theme-clear-night'
      };
    case 1:
    case 2:
    case 3:
      return {
        text: code === 1 ? 'Mainly Clear' : code === 2 ? 'Partly Cloudy' : 'Overcast',
        icon: <Cloud className="text-slate-300 animate-[floatCloud_4s_ease-in-out_infinite_alternate]" />,
        themeClass: 'theme-cloudy'
      };
    case 45:
    case 48:
      return {
        text: 'Fog / Mist',
        icon: <CloudFog className="text-slate-400" />,
        themeClass: 'theme-mist'
      };
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return {
        text: 'Drizzle',
        icon: <CloudDrizzle className="text-sky-400" />,
        themeClass: 'theme-rain'
      };
    case 61:
    case 63:
    case 65:
    case 66:
    case 67:
      return {
        text: 'Rain',
        icon: <CloudRain className="text-sky-400" />,
        themeClass: 'theme-rain'
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        text: 'Snowfall',
        icon: <Snowflake className="text-slate-200 animate-[spinSnow_4s_ease-in-out_infinite_alternate]" />,
        themeClass: 'theme-snow'
      };
    case 80:
    case 81:
    case 82:
      return {
        text: 'Rain Showers',
        icon: <CloudRain className="text-sky-400" />,
        themeClass: 'theme-rain'
      };
    case 85:
    case 86:
      return {
        text: 'Snow Showers',
        icon: <Snowflake className="text-slate-200 animate-[spinSnow_4s_ease-in-out_infinite_alternate]" />,
        themeClass: 'theme-snow'
      };
    case 95:
    case 96:
    case 99:
      return {
        text: 'Thunderstorm',
        icon: <CloudLightning className="text-purple-500 animate-[pulseStorm_1.5s_infinite]" />,
        themeClass: 'theme-storm'
      };
    default:
      return {
        text: 'Clear Sky',
        icon: <Sun />,
        themeClass: 'theme-sunny'
      };
  }
}

export default function WeatherInfo({ weather, city }) {
  const current = weather.current;
  const isDay = current.is_day === 1;
  const details = getWeatherDetails(current.weather_code, isDay);

  return (
    <div className="bg-slate-900/40 border border-white/8 backdrop-blur-md rounded-3xl shadow-2xl p-6 transition-all duration-300 hover:border-white/15 flex flex-col gap-6 animate-[fadeIn_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards]">
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">{city.name}</h2>
          <p className="text-sm text-slate-300">
            {city.admin1 ? `${city.admin1}, ` : ''}
            {city.country}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 border border-white/8 px-3.5 py-1.5 rounded-full">
          <div className="w-5 h-5 flex items-center justify-center">{details.icon}</div>
          <span className="text-[0.85rem] font-semibold tracking-wide text-slate-100">{details.text}</span>
        </div>
      </div>

      <div className="flex items-baseline gap-5">
        <div className="flex items-start">
          <span className="text-[4rem] font-black leading-none tracking-tighter bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">{Math.round(current.temperature_2m)}</span>
          <span className="text-3xl font-semibold text-cyan-400 mt-1.5 ml-0.5">&deg;C</span>
        </div>
        <div className="flex items-center gap-1.5 bg-white/5 px-3 py-1 rounded-lg text-[0.8rem]">
          <Thermometer size={16} className="text-slate-400" />
          <span className="text-slate-300">
            Feels like <strong className="text-slate-100">{Math.round(current.apparent_temperature)}&deg;C</strong>
          </span>
        </div>
      </div>

      {/* Grid structure for detailed parameters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white/[0.02] border border-white/[0.03] rounded-2xl p-3.5 hover:bg-white/5 hover:border-white/8 transition-all duration-300">
          <div className="flex items-center gap-2 text-[0.75rem] text-slate-400 mb-1.5">
            <Droplets size={16} className="text-cyan-400" />
            <span>Humidity</span>
          </div>
          <p className="text-lg font-bold text-slate-100">{current.relative_humidity_2m}%</p>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.03] rounded-2xl p-3.5 hover:bg-white/5 hover:border-white/8 transition-all duration-300">
          <div className="flex items-center gap-2 text-[0.75rem] text-slate-400 mb-1.5">
            <Wind size={16} className="text-teal-400" />
            <span>Wind Speed</span>
          </div>
          <p className="text-lg font-bold text-slate-100">{current.wind_speed_10m} km/h</p>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.03] rounded-2xl p-3.5 hover:bg-white/5 hover:border-white/8 transition-all duration-300">
          <div className="flex items-center gap-2 text-[0.75rem] text-slate-400 mb-1.5">
            <Compass size={16} className="text-sky-400" />
            <span>Wind Direction</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold text-slate-100">{current.wind_direction_10m}&deg;</p>
            <Compass 
              size={14} 
              className="text-cyan-400 transition-transform duration-500 ease-out"
              style={{ transform: `rotate(${current.wind_direction_10m}deg)` }}
            />
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.03] rounded-2xl p-3.5 hover:bg-white/5 hover:border-white/8 transition-all duration-300">
          <div className="flex items-center gap-2 text-[0.75rem] text-slate-400 mb-1.5">
            <Eye size={16} className="text-emerald-400" />
            <span>Cloud Cover</span>
          </div>
          <p className="text-lg font-bold text-slate-100">{current.cloud_cover}%</p>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.03] rounded-2xl p-3.5 hover:bg-white/5 hover:border-white/8 transition-all duration-300">
          <div className="flex items-center gap-2 text-[0.75rem] text-slate-400 mb-1.5">
            <Gauge size={16} className="text-indigo-400" />
            <span>Pressure</span>
          </div>
          <p className="text-lg font-bold text-slate-100">{Math.round(current.pressure_msl)} hPa</p>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.03] rounded-2xl p-3.5 hover:bg-white/5 hover:border-white/8 transition-all duration-300">
          <div className="flex items-center gap-2 text-[0.75rem] text-slate-400 mb-1.5">
            <CloudRain size={16} className="text-violet-400" />
            <span>Precipitation</span>
          </div>
          <p className="text-lg font-bold text-slate-100">{current.precipitation} mm</p>
        </div>
      </div>
    </div>
  );
}
