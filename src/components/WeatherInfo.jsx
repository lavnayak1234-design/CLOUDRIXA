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
        icon: isDay ? <Sun className="text-amber-400 animate-[rotateSun_12s_linear_infinite] drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" /> : <Moon className="text-indigo-200" />,
        themeClass: isDay ? 'theme-sunny' : 'theme-clear-night'
      };
    case 1:
    case 2:
    case 3:
      return {
        text: code === 1 ? 'Mainly Clear' : code === 2 ? 'Partly Cloudy' : 'Overcast',
        icon: <Cloud className="text-slate-200 animate-[floatCloud_4s_ease-in-out_infinite_alternate]" />,
        themeClass: 'theme-cloudy'
      };
    case 45:
    case 48:
      return {
        text: 'Fog / Mist',
        icon: <CloudFog className="text-slate-300" />,
        themeClass: 'theme-mist'
      };
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return {
        text: 'Drizzle',
        icon: <CloudDrizzle className="text-sky-300" />,
        themeClass: 'theme-rain'
      };
    case 61:
    case 63:
    case 65:
    case 66:
    case 67:
      return {
        text: 'Rain',
        icon: <CloudRain className="text-sky-300 animate-pulse" />,
        themeClass: 'theme-rain'
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        text: 'Snowfall',
        icon: <Snowflake className="text-slate-100 animate-[spinSnow_4s_ease-in-out_infinite_alternate]" />,
        themeClass: 'theme-snow'
      };
    case 80:
    case 81:
    case 82:
      return {
        text: 'Rain Showers',
        icon: <CloudRain className="text-sky-300" />,
        themeClass: 'theme-rain'
      };
    case 85:
    case 86:
      return {
        text: 'Snow Showers',
        icon: <Snowflake className="text-slate-100 animate-[spinSnow_4s_ease-in-out_infinite_alternate]" />,
        themeClass: 'theme-snow'
      };
    case 95:
    case 96:
    case 99:
      return {
        text: 'Thunderstorm',
        icon: <CloudLightning className="text-violet-400 animate-[pulseStorm_1.5s_infinite]" />,
        themeClass: 'theme-storm'
      };
    default:
      return {
        text: 'Clear Sky',
        icon: <Sun className="text-amber-400" />,
        themeClass: 'theme-sunny'
      };
  }
}

export default function WeatherInfo({ weather, city }) {
  const current = weather.current;
  const isDay = current.is_day === 1;
  const details = getWeatherDetails(current.weather_code, isDay);

  return (
    <div className="premium-card p-6 md:p-8 flex flex-col gap-6.5 animate-fade-in">
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">{city.name}</h2>
          <p className="text-sm text-text-secondary">
            {city.admin1 ? `${city.admin1}, ` : ''}
            {city.country}
          </p>
        </div>
        <div className="flex items-center gap-2.5 bg-white/5 border border-white/8 px-4 py-1.5 rounded-full backdrop-blur-sm shadow-md">
          <div className="w-5 h-5 flex items-center justify-center">{details.icon}</div>
          <span className="text-[0.85rem] font-semibold tracking-wide text-slate-100">{details.text}</span>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-5 md:gap-7">
        <div className="flex items-start">
          <span className="text-6xl md:text-7xl font-black leading-none tracking-tighter bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
            {Math.round(current.temperature_2m)}
          </span>
          <span className="text-4xl md:text-5xl font-bold text-accent mt-0.5 ml-0.5">&deg;C</span>
        </div>
        <div className="flex items-center gap-2 bg-white/5 border border-white/5 px-4 py-2 rounded-xl text-xs md:text-sm">
          <Thermometer size={16} className="text-text-secondary" />
          <span className="text-slate-300">
            Feels like <strong className="text-slate-50">{Math.round(current.apparent_temperature)}&deg;C</strong>
          </span>
        </div>
      </div>

      {/* Grid structure for detailed parameters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-5">
        <div className="bg-white/[0.03] border border-white/[0.04] rounded-2xl p-4 hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[0.75rem] text-text-secondary">
            <Droplets size={16} className="text-accent" />
            <span className="font-medium tracking-wide uppercase text-[0.65rem]">Humidity</span>
          </div>
          <p className="text-xl font-bold text-slate-100">{current.relative_humidity_2m}%</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.04] rounded-2xl p-4 hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[0.75rem] text-text-secondary">
            <Wind size={16} className="text-teal-300" />
            <span className="font-medium tracking-wide uppercase text-[0.65rem]">Wind Speed</span>
          </div>
          <p className="text-xl font-bold text-slate-100">{current.wind_speed_10m} km/h</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.04] rounded-2xl p-4 hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[0.75rem] text-text-secondary">
            <Compass size={16} className="text-sky-300" />
            <span className="font-medium tracking-wide uppercase text-[0.65rem]">Wind Dir.</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xl font-bold text-slate-100">{current.wind_direction_10m}&deg;</p>
            <Compass 
              size={15} 
              className="text-accent transition-transform duration-700 ease-out"
              style={{ transform: `rotate(${current.wind_direction_10m}deg)` }}
            />
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.04] rounded-2xl p-4 hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[0.75rem] text-text-secondary">
            <Eye size={16} className="text-emerald-300" />
            <span className="font-medium tracking-wide uppercase text-[0.65rem]">Cloud Cover</span>
          </div>
          <p className="text-xl font-bold text-slate-100">{current.cloud_cover}%</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.04] rounded-2xl p-4 hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[0.75rem] text-text-secondary">
            <Gauge size={16} className="text-indigo-300" />
            <span className="font-medium tracking-wide uppercase text-[0.65rem]">Pressure</span>
          </div>
          <p className="text-xl font-bold text-slate-100">{Math.round(current.pressure_msl)} hPa</p>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.04] rounded-2xl p-4 hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-[0.75rem] text-text-secondary">
            <CloudRain size={16} className="text-violet-300" />
            <span className="font-medium tracking-wide uppercase text-[0.65rem]">Precipitation</span>
          </div>
          <p className="text-xl font-bold text-slate-100">{current.precipitation} mm</p>
        </div>
      </div>
    </div>
  );
}
