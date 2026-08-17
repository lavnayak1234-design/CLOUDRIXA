import { useState } from 'react';
import { getWeatherDetails } from '../utils/weatherUtils';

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

  const currentHourIndex = new Date().getHours();

  return (
    <div className="premium-card p-6 md:p-8 flex flex-col gap-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-[#F5F5F5]">Forecast Overview</h3>
        <div className="flex bg-[#1D2126] border border-[#2A2F35] p-1 rounded-lg">
          <button
            type="button"
            className={`bg-transparent border-none outline-none font-sans text-xs font-semibold px-4 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${
              activeTab === 'hourly' 
                ? 'bg-[#F5A623] text-[#101214] font-bold' 
                : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
            }`}
            onClick={() => setActiveTab('hourly')}
          >
            Hourly
          </button>
          <button
            type="button"
            className={`bg-transparent border-none outline-none font-sans text-xs font-semibold px-4 py-1.5 rounded-md cursor-pointer transition-all duration-200 ${
              activeTab === 'daily' 
                ? 'bg-[#F5A623] text-[#101214] font-bold' 
                : 'text-[#9CA3AF] hover:text-[#F5F5F5]'
            }`}
            onClick={() => setActiveTab('daily')}
          >
            7 Days
          </button>
        </div>
      </div>

      <div>
        {activeTab === 'hourly' ? (
          <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-custom">
            {weather.hourly.time.map((timeStr, idx) => {
              const temp = weather.hourly.temperature_2m[idx];
              const code = weather.hourly.weather_code[idx];
              const hourDetail = getWeatherDetails(code, true);
              const isCurrentHour = idx === currentHourIndex;
              
              return (
                <div 
                  key={timeStr} 
                  className={`secondary-card px-4 py-3.5 flex flex-col items-center min-w-[80px] gap-2 ${
                    isCurrentHour ? 'border-[#F5A623] bg-[#23282E]' : ''
                  }`}
                >
                  <span className={`text-xs font-medium ${isCurrentHour ? 'text-[#F5A623] font-semibold' : 'text-[#9CA3AF]'}`}>
                    {isCurrentHour ? 'Now' : formatHour(timeStr)}
                  </span>
                  <div className="w-7 h-7 flex items-center justify-center text-base">
                    {hourDetail.icon}
                  </div>
                  <span className="text-sm font-bold text-[#F5F5F5]">{Math.round(temp)}&deg;</span>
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
              const isToday = idx === 0;

              return (
                <div 
                  key={timeStr} 
                  className={`secondary-card flex items-center justify-between px-4 py-3 ${
                    isToday ? 'border-[#F5A623]/40' : ''
                  }`}
                >
                  <span className={`text-sm font-semibold w-16 ${isToday ? 'text-[#F5A623]' : 'text-[#F5F5F5]'}`}>
                    {formatDay(timeStr)}
                  </span>
                  
                  <div className="flex items-center gap-2 flex-1 mx-3">
                    <div className="w-6 h-6 flex items-center justify-center">
                      {dayDetail.icon}
                    </div>
                    <span className="text-xs font-medium text-[#9CA3AF] hidden sm:inline">{dayDetail.text}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-[#6B7280] w-7 text-right">{Math.round(minTemp)}&deg;</span>
                    <div className="w-16 sm:w-24 h-1.5 bg-[#101214] rounded-full relative overflow-hidden">
                      <div className="absolute top-0 bottom-0 bg-gradient-to-r from-[#4DA3FF] to-[#F5A623] rounded-full" style={{ left: '15%', right: '15%' }}></div>
                    </div>
                    <span className="text-xs font-bold text-[#F5F5F5] w-7 text-right">{Math.round(maxTemp)}&deg;</span>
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
