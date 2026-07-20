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
    <div className="premium-card p-6 md:p-8 flex flex-col gap-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-slate-100">Forecast Overview</h3>
        <div className="flex bg-white/5 border border-white/5 p-1 rounded-full backdrop-blur-sm">
          <button
            className={`bg-transparent border-none outline-none font-sans text-xs font-semibold px-5 py-2 rounded-full cursor-pointer transition-all duration-300 ${activeTab === 'hourly' ? 'bg-accent/15 text-accent shadow-sm' : 'text-text-secondary hover:text-slate-200'}`}
            onClick={() => setActiveTab('hourly')}
          >
            Hourly
          </button>
          <button
            className={`bg-transparent border-none outline-none font-sans text-xs font-semibold px-5 py-2 rounded-full cursor-pointer transition-all duration-300 ${activeTab === 'daily' ? 'bg-accent/15 text-accent shadow-sm' : 'text-text-secondary hover:text-slate-200'}`}
            onClick={() => setActiveTab('daily')}
          >
            7 Days
          </button>
        </div>
      </div>

      <div>
        {activeTab === 'hourly' ? (
          <div className="flex gap-4 overflow-x-auto pb-3.5 scrollbar-custom">
            {weather.hourly.time.map((timeStr, idx) => {
              const temp = weather.hourly.temperature_2m[idx];
              const code = weather.hourly.weather_code[idx];
              const hourDetail = getWeatherDetails(code, true);
              
              return (
                <div key={timeStr} className="flex flex-col items-center bg-white/[0.03] border border-white/[0.04] px-4.5 py-4.5 rounded-2xl min-w-[85px] gap-2.5 hover:bg-white/[0.06] hover:border-accent/25 hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                  <span className="text-[0.75rem] font-medium text-text-secondary">{formatHour(timeStr)}</span>
                  <div className="w-8 h-8 flex items-center justify-center">
                    {hourDetail.icon}
                  </div>
                  <span className="text-base font-bold text-slate-100">{Math.round(temp)}&deg;</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {weather.daily.time.map((timeStr, idx) => {
              const maxTemp = weather.daily.temperature_2m_max[idx];
              const minTemp = weather.daily.temperature_2m_min[idx];
              const code = weather.daily.weather_code[idx];
              const dayDetail = getWeatherDetails(code, true);

              return (
                <div key={timeStr} className="grid grid-cols-[80px_150px_1fr] items-center px-5 py-4 bg-white/[0.03] border border-white/[0.04] rounded-2xl hover:bg-white/[0.06] hover:border-accent/20 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
                  <span className="text-sm font-semibold text-slate-100">{formatDay(timeStr)}</span>
                  
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 flex items-center justify-center">
                      {dayDetail.icon}
                    </div>
                    <span className="text-xs font-medium text-text-secondary">{dayDetail.text}</span>
                  </div>

                  <div className="flex items-center justify-end gap-4 animate-[fadeIn_0.5s_ease-out_forwards]">
                    <span className="text-[0.85rem] font-medium w-8 text-right text-text-secondary">{Math.round(minTemp)}&deg;</span>
                    <div className="w-[70px] sm:w-[100px] h-[5px] bg-slate-950/40 rounded-full relative overflow-hidden">
                      <div className="absolute top-0 bottom-0 bg-gradient-to-r from-accent to-amber-400 rounded-full" style={{ left: '20%', right: '20%' }}></div>
                    </div>
                    <span className="text-[0.85rem] font-bold w-8 text-right text-slate-100">{Math.round(maxTemp)}&deg;</span>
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
