import { useState, useEffect } from 'react';
import { CloudSun, RefreshCw, AlertCircle, Navigation } from 'lucide-react';
import { fetchWeather } from './services/weatherApi';

// Components
import Globe3D from './components/Globe3D';
import WeatherScene3D from './components/WeatherScene3D';
import CitySearch from './components/CitySearch';
import WeatherInfo, { getWeatherDetails } from './components/WeatherInfo';
import Forecast from './components/Forecast';

const DEFAULT_CITY = {
  id: 10001,
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  country: 'United Kingdom',
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [locating, setLocating] = useState(false);

  // Fetch weather when selected city or refresh trigger changes
  useEffect(() => {
    let isMounted = true;
    const getWeatherData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchWeather(selectedCity.latitude, selectedCity.longitude);
        if (isMounted) {
          setWeatherData(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to fetch weather data. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    getWeatherData();

    return () => {
      isMounted = false;
    };
  }, [selectedCity, refreshCount]);

  const handleSelectCity = (city) => {
    setSelectedCity(city);
  };

  const handleRefresh = () => {
    setRefreshCount((prev) => prev + 1);
  };

  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setLoading(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode to get city name
          const response = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          );
          const data = await response.json();
          const cityName = data.city || data.locality || data.principalSubdivision || 'Current Location';
          
          setSelectedCity({
            id: Date.now(),
            name: cityName,
            latitude,
            longitude,
            country: data.countryName || '',
            admin1: data.principalSubdivision || '',
          });
        } catch (err) {
          console.error('Error reverse geocoding:', err);
          setSelectedCity({
            id: Date.now(),
            name: 'My Location',
            latitude,
            longitude,
            country: '',
          });
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setLocating(false);
        setLoading(false);
        let msg = 'Failed to get location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location access denied. Please enable location permissions in your browser settings.';
        }
        alert(msg);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const weatherThemeClass = weatherData
    ? getWeatherDetails(weatherData.current.weather_code, weatherData.current.is_day === 1).themeClass
    : 'theme-sunny';

  return (
    <div className={`min-h-screen flex flex-col relative p-6 transition-all duration-1000 ease-in-out overflow-x-hidden ${weatherThemeClass}`}>
      {/* Background space/ambient overlays */}
      <div className="background-stars"></div>
      <div className="ambient-glow"></div>

      <header className="bg-slate-900/45 border border-white/8 backdrop-blur-md rounded-2xl px-7 py-4 flex flex-col sm:flex-row justify-between items-center z-30 relative shadow-2xl mb-6 gap-4">
        <div className="flex items-center gap-3">
          <CloudSun className="text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" size={32} />
          <h1 className="text-2xl font-extrabold tracking-widest bg-gradient-to-r from-slate-50 via-slate-300 to-sky-400 bg-clip-text text-transparent">
            CLOUD<span className="text-cyan-400 font-black">RIXA</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <CitySearch onSelectCity={handleSelectCity} />
          
          {/* Locate Me Button */}
          <button 
            className={`bg-white/5 border border-white/8 rounded-full w-11 h-11 flex items-center justify-center text-slate-100 cursor-pointer hover:bg-white/10 hover:border-white/30 hover:text-cyan-400 hover:scale-105 transition-all duration-300 ${locating ? 'spinning' : ''}`}
            onClick={handleLocateUser}
            disabled={loading}
            title="Use current location"
          >
            <Navigation size={18} className={locating ? 'animate-pulse text-cyan-400' : ''} />
          </button>

          {/* Refresh Button */}
          <button 
            className={`bg-white/5 border border-white/8 rounded-full w-11 h-11 flex items-center justify-center text-slate-100 cursor-pointer hover:bg-white/10 hover:border-white/30 hover:text-cyan-400 hover:scale-105 transition-all duration-300 ${loading && !locating ? 'spinning' : ''}`}
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh weather data"
          >
            <RefreshCw size={18} className={loading && !locating ? 'animate-spin' : ''} />
          </button>
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow z-10 relative">
        {/* Left Section: 3D Interactive Globe */}
        <section className="bg-slate-900/40 border border-white/8 backdrop-blur-md rounded-3xl shadow-2xl p-6 transition-all duration-300 hover:border-white/15 flex flex-col h-[calc(100vh-150px)] min-h-[550px] lg:h-auto">
          <div className="flex flex-col mb-2">
            <h2 className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent mb-1">3D World Navigator</h2>
            <p className="text-[0.85rem] text-slate-300">Select preset cities or search to locate coordinates globally</p>
          </div>
          <Globe3D selectedCity={selectedCity} onSelectCity={handleSelectCity} />
        </section>

        {/* Right Section: Weather Details & 3D Visualizer */}
        <section className="flex flex-col gap-6 lg:max-h-[calc(100vh-150px)] lg:overflow-y-auto pr-1">
          {error && (
            <div className="bg-red-950/20 border border-red-500/20 rounded-3xl p-10 flex flex-col items-center justify-center text-center gap-4 animate-[fadeIn_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards]">
              <AlertCircle className="text-red-400" size={36} />
              <h3 className="text-lg font-bold">Failed to Retrieve Weather</h3>
              <p className="text-sm text-slate-300">{error}</p>
              <button className="bg-red-500/15 border border-red-500/30 text-red-300 px-6 py-2.5 rounded-full font-semibold hover:bg-red-500/30 hover:text-white transition-all duration-300" onClick={handleRefresh}>Retry Connection</button>
            </div>
          )}

          {loading && !weatherData && (
            <div className="bg-slate-900/40 border border-white/8 backdrop-blur-md rounded-3xl shadow-2xl p-6 h-[380px] flex items-center justify-center text-center">
              <div className="flex flex-col items-center gap-4">
                <CloudSun size={64} className="text-cyan-400 drop-shadow-[0_0_10px_rgba(6,182,212,0.4)] animate-pulse" />
                <p className="text-sm text-slate-300">Loading weather telemetry...</p>
              </div>
            </div>
          )}

          {weatherData && (
            <div className="flex flex-col gap-6">
              {/* 3D Animated Weather Visualizer Card */}
              <div className="bg-slate-900/40 border border-white/8 backdrop-blur-md rounded-3xl shadow-2xl h-[250px] relative overflow-hidden p-0">
                <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10 pointer-events-none">
                  <span className="bg-red-500/20 border border-red-500/40 text-red-400 text-[0.7rem] font-bold px-2 py-0.5 rounded-full tracking-wider flex items-center gap-1.5 before:content-[''] before:w-1.5 before:h-1.5 before:bg-red-500 before:rounded-full before:inline-block before:animate-pulse">3D SIMULATION</span>
                  <span className="bg-slate-900/60 border border-white/8 px-2.5 py-0.5 rounded-full text-[0.75rem] text-slate-300">
                    Local Time: {new Date(weatherData.current.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <WeatherScene3D 
                  weatherCode={weatherData.current.weather_code} 
                  isDay={weatherData.current.is_day === 1} 
                />
              </div>

              {/* Stats & Forecast */}
              <WeatherInfo weather={weatherData} city={selectedCity} />
              
              <Forecast weather={weatherData} />
            </div>
          )}
        </section>
      </main>

      <footer className="mt-10 text-center py-4 text-[0.8rem] text-slate-500 border-t border-white/5 z-10 relative">
        <p>Cloudrixa Weather Simulation &bull; Powered by Open-Meteo & Three.js</p>
      </footer>
    </div>
  );
}
