import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import { searchCities } from '../services/weatherApi';

export default function CitySearch({ onSelectCity }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Debouncing query search
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const searchResults = await searchCities(query);
        setResults(searchResults);
        setIsOpen(searchResults.length > 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  // Handle click outside dropdown to close
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (city) => {
    onSelectCity(city);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full md:w-[300px]" ref={dropdownRef}>
      <div className="flex items-center bg-white/5 border border-white/10 hover:border-white/20 focus-within:border-cyan-400 focus-within:bg-white/10 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.25)] rounded-full px-4 py-2 gap-2.5 transition-all duration-300">
        <Search className="text-slate-400" size={20} />
        <input
          type="text"
          className="bg-transparent border-none outline-none text-slate-100 font-sans text-sm w-full placeholder-white/35"
          placeholder="Search any city globally..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
        />
        {loading && <Loader2 className="text-cyan-400 animate-spin" size={18} />}
        {!loading && query && (
          <button className="bg-transparent border-none text-slate-400 hover:text-slate-100 cursor-pointer flex items-center" onClick={handleClear}>
            <X size={16} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-[calc(100%+10px)] left-0 right-0 bg-slate-950/95 border border-white/15 rounded-2xl shadow-[0_20px_45px_rgba(0,0,0,0.8)] max-h-[280px] overflow-y-auto z-50 backdrop-blur-2xl animate-[slideDown_0.25s_cubic-bezier(0.16,1,0.3,1)] scrollbar-custom">
          <ul className="list-none py-2">
            {results.map((city) => (
              <li
                key={city.id}
                className="flex items-center px-4.5 py-2.5 gap-3 cursor-pointer hover:bg-cyan-500/15 transition-all duration-300"
                onClick={() => handleSelect(city)}
              >
                <MapPin className="text-cyan-400" size={16} />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-100">{city.name}</span>
                  <span className="text-[0.75rem] text-slate-300">
                    {city.admin1 ? `${city.admin1}, ` : ''}
                    {city.country}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
