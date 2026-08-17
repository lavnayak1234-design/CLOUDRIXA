import { 
  Wind, Droplets, Gauge, Eye, Thermometer, Sunrise, Sunset 
} from 'lucide-react';
import { getWeatherDetails } from '../utils/weatherUtils';

export default function WeatherInfo({ weather, city }) {
  const current = weather.current;
  const isDay = current.is_day === 1;
  const details = getWeatherDetails(current.weather_code, isDay);

  const formatTime = (isoString) => {
    if (!isoString) return '--';
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatVisibility = (meters) => {
    if (meters === undefined || meters === null) return '--';
    return `${(meters / 1000).toFixed(1)} km`;
  };

  const sunriseTime = weather.daily?.sunrise?.[0] ? formatTime(weather.daily.sunrise[0]) : '--';
  const sunsetTime = weather.daily?.sunset?.[0] ? formatTime(weather.daily.sunset[0]) : '--';

  return (
    <div className="premium-card p-6 md:p-8 flex flex-col gap-6 animate-fade-in">
      {/* Header section: City & Weather badge */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#F5F5F5]">
            {city.name}
          </h2>
          <p className="text-sm text-[#9CA3AF]">
            {city.admin1 ? `${city.admin1}, ` : ''}
            {city.country || ''}
          </p>
        </div>
        
        <div className="flex items-center gap-2.5 bg-[#1D2126] border border-[#2A2F35] px-4 py-1.5 rounded-full">
          <div className="w-5 h-5 flex items-center justify-center text-lg">{details.icon}</div>
          <span className="text-sm font-semibold tracking-wide text-[#F5F5F5]">{details.text}</span>
        </div>
      </div>

      {/* Main Temperature Display */}
      <div className="flex items-center flex-wrap gap-5 md:gap-7 my-2">
        <div className="flex items-start">
          <span className="text-6xl md:text-7xl font-bold leading-none tracking-tight text-[#F5F5F5]">
            {Math.round(current.temperature_2m)}
          </span>
          <span className="text-3xl md:text-4xl font-semibold text-[#F5A623] mt-1 ml-1">&deg;C</span>
        </div>
        
        <div className="flex items-center gap-2 bg-[#1D2126] border border-[#2A2F35] px-4 py-2 rounded-xl text-sm">
          <Thermometer size={16} className="text-[#F5A623]" />
          <span className="text-[#9CA3AF]">
            Feels like <strong className="text-[#F5F5F5] font-semibold">{Math.round(current.apparent_temperature)}&deg;C</strong>
          </span>
        </div>
      </div>

      {/* Weather Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-3 md:gap-4">
        {/* Humidity */}
        <div className="secondary-card p-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF] uppercase tracking-wider font-medium">
            <Droplets size={16} className="text-[#4DA3FF]" />
            <span>Humidity</span>
          </div>
          <p className="text-xl font-bold text-[#F5F5F5]">{current.relative_humidity_2m}%</p>
        </div>

        {/* Wind Speed */}
        <div className="secondary-card p-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF] uppercase tracking-wider font-medium">
            <Wind size={16} className="text-[#9CA3AF]" />
            <span>Wind Speed</span>
          </div>
          <p className="text-xl font-bold text-[#F5F5F5]">{current.wind_speed_10m} km/h</p>
        </div>

        {/* Pressure */}
        <div className="secondary-card p-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF] uppercase tracking-wider font-medium">
            <Gauge size={16} className="text-[#9CA3AF]" />
            <span>Pressure</span>
          </div>
          <p className="text-xl font-bold text-[#F5F5F5]">{Math.round(current.pressure_msl)} hPa</p>
        </div>

        {/* Visibility */}
        <div className="secondary-card p-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF] uppercase tracking-wider font-medium">
            <Eye size={16} className="text-[#4CAF78]" />
            <span>Visibility</span>
          </div>
          <p className="text-xl font-bold text-[#F5F5F5]">{formatVisibility(current.visibility)}</p>
        </div>

        {/* Sunrise */}
        <div className="secondary-card p-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF] uppercase tracking-wider font-medium">
            <Sunrise size={16} className="text-[#F5A623]" />
            <span>Sunrise</span>
          </div>
          <p className="text-xl font-bold text-[#F5F5F5]">{sunriseTime}</p>
        </div>

        {/* Sunset */}
        <div className="secondary-card p-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF] uppercase tracking-wider font-medium">
            <Sunset size={16} className="text-[#F5A623]" />
            <span>Sunset</span>
          </div>
          <p className="text-xl font-bold text-[#F5F5F5]">{sunsetTime}</p>
        </div>
      </div>
    </div>
  );
}
