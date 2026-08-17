import { useState, useEffect } from 'react';
import { CloudSun, RefreshCw, AlertCircle, Navigation, X } from 'lucide-react';
import { fetchWeather, getCityFromCoords } from './services/weatherApi';

// Components
import CitySearch from './components/CitySearch';
import WeatherInfo from './components/WeatherInfo';
import { getWeatherDetails } from './utils/weatherUtils';
import Forecast from './components/Forecast';

const FALLBACK_CITY = {
  id: 10001,
  name: 'New Delhi',
  admin1: 'Delhi',
  country: 'India',
  latitude: 28.6139,
  longitude: 77.2090,
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [locationNotice, setLocationNotice] = useState(null);
  const [locating, setLocating] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);

  // 1. Initial Load: Request user's live browser location
  useEffect(() => {
    let isMounted = true;

    const requestUserLocation = () => {
      if (!navigator.geolocation) {
        if (isMounted) {
          setLocationNotice('Location access is disabled. Please allow location access or search for a city.');
          setSelectedCity(FALLBACK_CITY);
        }
        return;
      }

      setLocating(true);
      setLoading(true);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (!isMounted) return;
          const { latitude, longitude } = position.coords;
          try {
            const city = await getCityFromCoords(latitude, longitude);
            if (isMounted) {
              setSelectedCity(city);
              setLocationNotice(null);
            }
          } catch (err) {
            console.error('Reverse geocode error:', err);
            if (isMounted) {
              setSelectedCity({
                id: Date.now(),
                name: 'Current Location',
                latitude,
                longitude,
                country: '',
              });
            }
          } finally {
            if (isMounted) setLocating(false);
          }
        },
        (geoError) => {
          console.warn('Geolocation error:', geoError.message);
          if (isMounted) {
            setLocating(false);
            setLocationNotice('Location access is disabled. Please allow location access or search for a city.');
            setSelectedCity(FALLBACK_CITY);
          }
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    };

    requestUserLocation();

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Fetch weather when selectedCity or refresh trigger changes
  useEffect(() => {
    if (!selectedCity) return;

    let isMounted = true;
    const loadWeather = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchWeather(selectedCity.latitude, selectedCity.longitude);
        if (isMounted) {
          setWeatherData(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load weather data. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadWeather();

    return () => {
      isMounted = false;
    };
  }, [selectedCity, refreshCount]);

  const handleSelectCity = (city) => {
    setSelectedCity(city);
    setError(null);
  };

  const handleRefresh = () => {
    setRefreshCount((prev) => prev + 1);
  };

  const handleManualLocate = () => {
    if (!navigator.geolocation) {
      setLocationNotice('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    setLoading(true);
    setLocationNotice(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const city = await getCityFromCoords(latitude, longitude);
          setSelectedCity(city);
        } catch (err) {
          console.error('Locate error:', err);
          setSelectedCity({
            id: Date.now(),
            name: 'Current Location',
            latitude,
            longitude,
            country: '',
          });
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
        setLoading(false);
        setLocationNotice('Location access is disabled. Please allow location access or search for a city.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Determine background weather theme class
  const weatherThemeClass = weatherData
    ? getWeatherDetails(weatherData.current.weather_code, weatherData.current.is_day === 1).themeClass
    : 'theme-sunny';

  return (
    <div className={`min-h-screen flex flex-col relative p-4 sm:p-6 md:p-8 transition-colors duration-500 overflow-x-hidden ${weatherThemeClass}`}>
      {/* Header */}
      <header className="premium-card px-5 sm:px-8 py-4 flex flex-col sm:flex-row justify-between items-center z-30 relative mb-6 gap-4">
        <div className="flex items-center gap-3">
          <CloudSun className="text-[#F5A623] shrink-0" size={30} />
          <h1 className="text-xl sm:text-2xl font-bold tracking-wide text-[#F5F5F5]">
            WEATHER<span className="text-[#F5A623]">APP</span>
          </h1>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <CitySearch onSelectCity={handleSelectCity} />

          {/* Current Location Button */}
          <button
            type="button"
            className={`premium-btn w-10 h-10 sm:w-11 sm:h-11 shrink-0 ${locating ? 'opacity-70' : ''}`}
            onClick={handleManualLocate}
            disabled={loading}
            title="Use current location"
            aria-label="Use current location"
          >
            <Navigation size={18} className={locating ? 'animate-pulse text-[#F5A623]' : 'text-[#9CA3AF] hover:text-[#F5F5F5]'} />
          </button>

          {/* Refresh Button */}
          <button
            type="button"
            className="premium-btn w-10 h-10 sm:w-11 sm:h-11 shrink-0"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh weather data"
            aria-label="Refresh weather data"
          >
            <RefreshCw size={18} className={loading && !locating ? 'animate-spin text-[#F5A623]' : 'text-[#9CA3AF] hover:text-[#F5F5F5]'} />
          </button>
        </div>
      </header>

      {/* Location Access Disabled Notice */}
      {locationNotice && (
        <div className="z-30 relative max-w-4xl mx-auto w-full mb-6 animate-fade-in">
          <div className="bg-[#1D2126] border border-[#2A2F35] text-[#F5F5F5] px-5 py-3 rounded-xl flex items-center justify-between gap-3 text-sm">
            <div className="flex items-center gap-2.5">
              <AlertCircle size={18} className="text-[#F5A623] shrink-0" />
              <span>{locationNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setLocationNotice(null)}
              className="bg-transparent border-none text-[#9CA3AF] hover:text-[#F5F5F5] cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto w-full flex-grow z-10 relative">
        {/* Loading State */}
        {loading && !weatherData && (
          <div className="premium-card p-12 flex flex-col items-center justify-center text-center my-8 min-h-[350px]">
            <CloudSun size={56} className="text-[#F5A623] animate-pulse mb-4" />
            <p className="text-base font-semibold text-[#9CA3AF]">Loading weather...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="premium-card p-10 flex flex-col items-center justify-center text-center gap-4 my-8 animate-fade-in">
            <AlertCircle className="text-red-400" size={44} />
            <h3 className="text-xl font-bold text-[#F5F5F5]">Weather Error</h3>
            <p className="text-sm text-[#9CA3AF] max-w-md">{error}</p>
            <button
              type="button"
              className="premium-btn px-6 py-2.5 font-semibold text-sm hover:text-[#F5A623] mt-2"
              onClick={handleRefresh}
            >
              Retry
            </button>
          </div>
        )}

        {/* Weather Data Display */}
        {weatherData && selectedCity && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Weather Metrics */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <WeatherInfo weather={weatherData} city={selectedCity} />
            </div>

            {/* Right Column: Forecast Overview */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <Forecast weather={weatherData} />
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 text-center py-4 text-xs text-[#6B7280] border-t border-[#2A2F35] z-10 relative">
        <p>Made with ❤️ by lav nayak</p>
      </footer>
    </div>
  );
}
