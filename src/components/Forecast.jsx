import { useState } from 'react';
import { getWeatherDetails } from './WeatherInfo';

export default function Forecast({ weather }) {
  const [activeTab, setActiveTab] = useState('hourly');

  // Format iso time string to local hour format
  const formatHour = (isoString) => {
    const date = new Date(isoString);
    let hours = date.getHours();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours} ${ampm}`;
  };

  // Format ISO time to day name
  const formatDay = (isoString) => {
    const date = new Date(isoString);
    const today = new Date();
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  return (
    <div className="bg-slate-900/40 border border-white/8 backdrop-blur-md rounded-3xl shadow-2xl p-6 transition-all duration-300 hover:border-white/15 flex flex-col gap-6 animate-[fadeIn_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards] delay-150">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-100">Forecast Overview</h3>
        <div className="flex bg-white/5 border border-white/10 p-0.5 rounded-full">
          <button
            className={`bg-transparent border-none outline-none font-sans text-xs font-semibold px-4 py-1.5 rounded-full cursor-pointer transition-all duration-300 ${activeTab === 'hourly' ? 'bg-white/10 text-cyan-400 shadow-[0_4px_10px_rgba(0,0,0,0.3)]' : 'text-slate-300'}`}
            onClick={() => setActiveTab('hourly')}
          >
            Hourly
          </button>
          <button
            className={`bg-transparent border-none outline-none font-sans text-xs font-semibold px-4 py-1.5 rounded-full cursor-pointer transition-all duration-300 ${activeTab === 'daily' ? 'bg-white/10 text-cyan-400 shadow-[0_4px_10px_rgba(0,0,0,0.3)]' : 'text-slate-300'}`}
            onClick={() => setActiveTab('daily')}
          >
            7 Days
          </button>
        </div>
      </div>

      <div>
        {activeTab === 'hourly' ? (
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-custom">
            {weather.hourly.time.map((timeStr, idx) => {
              const temp = weather.hourly.temperature_2m[idx];
              const code = weather.hourly.weather_code[idx];
              const hourDetail = getWeatherDetails(code, true);
              
              return (
                <div key={timeStr} className="flex flex-col items-center bg-white/[0.02] border border-white/[0.03] px-4 py-3 rounded-2xl min-w-[76px] gap-2 hover:bg-white/5 hover:border-white/8 hover:-translate-y-0.5 transition-all duration-300">
                  <span className="text-[0.75rem] text-slate-300">{formatHour(timeStr)}</span>
                  <div className="w-7 h-7 flex items-center justify-center">
                    {hourDetail.icon}
                  </div>
                  <span className="text-base font-bold">{Math.round(temp)}&deg;</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {weather.daily.time.map((timeStr, idx) => {
              const maxTemp = weather.daily.temperature_2m_max[idx];
              const minTemp = weather.daily.temperature_2m_min[idx];
              const code = weather.daily.weather_code[idx];
              const dayDetail = getWeatherDetails(code, true);

              return (
                <div key={timeStr} className="grid grid-cols-[80px_150px_1fr] items-center px-4.5 py-3 bg-white/[0.02] border border-white/[0.03] rounded-2xl hover:bg-white/5 hover:border-white/8 transition-all duration-300">
                  <span className="text-sm font-semibold text-slate-100">{formatDay(timeStr)}</span>
                  
                  <div className="flex items-center gap-2.5">
                    <div className="w-5 h-5 flex items-center justify-center">
                      {dayDetail.icon}
                    </div>
                    <span className="text-xs text-slate-300">{dayDetail.text}</span>
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <span className="text-[0.85rem] font-semibold w-6 text-right text-slate-400">{Math.round(minTemp)}&deg;</span>
                    <div className="w-[60px] h-[4px] bg-white/10 rounded-full relative">
                      <div className="absolute top-0 bottom-0 bg-gradient-to-r from-cyan-400 to-amber-500 rounded-full" style={{ left: '20%', right: '20%' }}></div>
                    </div>
                    <span className="text-[0.85rem] font-semibold w-6 text-right text-slate-100">{Math.round(maxTemp)}&deg;</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
