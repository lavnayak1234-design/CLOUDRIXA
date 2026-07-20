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
    <div className="relative w-full md:w-[320px]" ref={dropdownRef}>
      <div className="premium-search-bar px-4 py-2.5 gap-3">
        <Search className="text-slate-400 focus-within:text-accent transition-colors duration-300" size={18} />
        <input
          type="text"
          className="bg-transparent border-none outline-none text-slate-100 font-sans text-sm w-full placeholder-white/30"
          placeholder="Search any city globally..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
        />
        {loading && <Loader2 className="text-accent animate-spin" size={18} />}
        {!loading && query && (
          <button className="bg-transparent border-none text-slate-400 hover:text-slate-100 cursor-pointer flex items-center transition-colors duration-200" onClick={handleClear}>
            <X size={16} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-[calc(100%+12px)] left-0 right-0 premium-card bg-slate-950/85 backdrop-blur-2xl border-white/10 max-h-[300px] overflow-y-auto z-50 shadow-[0_20px_50px_rgba(0,0,0,0.6)] animate-[slideDown_0.3s_cubic-bezier(0.16,1,0.3,1)] scrollbar-custom">
          <ul className="list-none py-2 m-0 p-0">
            {results.map((city) => (
              <li
                key={city.id}
                className="flex items-center px-5 py-3 gap-3 cursor-pointer hover:bg-accent/10 border-b border-white/[0.03] last:border-b-0 transition-all duration-300 group"
                onClick={() => handleSelect(city)}
              >
                <MapPin className="text-slate-400 group-hover:text-accent transition-colors duration-300" size={16} />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-slate-100 group-hover:text-white transition-colors duration-300">{city.name}</span>
                  <span className="text-[0.75rem] text-text-secondary group-hover:text-slate-300 transition-colors duration-300">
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
