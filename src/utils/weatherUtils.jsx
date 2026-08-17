import { 
  Sun, Moon, Cloud, CloudRain, Snowflake, CloudLightning, CloudFog, CloudDrizzle 
} from 'lucide-react';

// Map WMO Weather Code to Text description, Icon, and background Theme Class
export function getWeatherDetails(code, isDay = true) {
  switch (code) {
    case 0:
      return {
        text: 'Clear Sky',
        icon: isDay ? <Sun className="text-[#F5A623] animate-[rotateSun_12s_linear_infinite]" /> : <Moon className="text-[#4DA3FF]" />,
        themeClass: isDay ? 'theme-sunny' : 'theme-clear-night'
      };
    case 1:
    case 2:
    case 3:
      return {
        text: code === 1 ? 'Mainly Clear' : code === 2 ? 'Partly Cloudy' : 'Overcast',
        icon: <Cloud className="text-[#9CA3AF]" />,
        themeClass: 'theme-cloudy'
      };
    case 45:
    case 48:
      return {
        text: 'Fog / Mist',
        icon: <CloudFog className="text-[#9CA3AF]" />,
        themeClass: 'theme-mist'
      };
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return {
        text: 'Drizzle',
        icon: <CloudDrizzle className="text-[#4DA3FF]" />,
        themeClass: 'theme-rain'
      };
    case 61:
    case 63:
    case 65:
    case 66:
    case 67:
      return {
        text: 'Rain',
        icon: <CloudRain className="text-[#4DA3FF]" />,
        themeClass: 'theme-rain'
      };
    case 71:
    case 73:
    case 75:
    case 77:
      return {
        text: 'Snowfall',
        icon: <Snowflake className="text-[#F5F5F5]" />,
        themeClass: 'theme-snow'
      };
    case 80:
    case 81:
    case 82:
      return {
        text: 'Rain Showers',
        icon: <CloudRain className="text-[#4DA3FF]" />,
        themeClass: 'theme-rain'
      };
    case 85:
    case 86:
      return {
        text: 'Snow Showers',
        icon: <Snowflake className="text-[#F5F5F5]" />,
        themeClass: 'theme-snow'
      };
    case 95:
    case 96:
    case 99:
      return {
        text: 'Thunderstorm',
        icon: <CloudLightning className="text-[#F5A623]" />,
        themeClass: 'theme-storm'
      };
    default:
      return {
        text: 'Clear Sky',
        icon: <Sun className="text-[#F5A623]" />,
        themeClass: 'theme-sunny'
      };
  }
}
