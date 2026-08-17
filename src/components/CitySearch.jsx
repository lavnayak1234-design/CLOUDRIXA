import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, X, AlertCircle } from 'lucide-react';
import { searchCities } from '../services/weatherApi';

export default function CitySearch({ onSelectCity }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const dropdownRef = useRef(null);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim().length < 2) {
      setResults([]);
      setIsOpen(false);
      setHasSearched(false);
    }
  };

  // Debouncing query search
  useEffect(() => {
    if (query.trim().length < 2) return;

    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        const searchResults = await searchCities(query);
        setResults(searchResults);
        setHasSearched(true);
        setIsOpen(true);
      } catch (err) {
        console.error('Search error:', err);
        setResults([]);
        setHasSearched(true);
        setIsOpen(true);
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
    setHasSearched(false);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    setHasSearched(false);
  };

  return (
    <div className="relative w-full sm:w-[320px]" ref={dropdownRef}>
      <div className="premium-search-bar px-4 py-2 gap-3">
        <Search className="text-[#9CA3AF] shrink-0" size={18} />
        <input
          type="text"
          className="bg-transparent border-none outline-none text-[#F5F5F5] font-sans text-sm w-full placeholder-[#6B7280]"
          placeholder="Search city (e.g. Delhi)..."
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            if (hasSearched) setIsOpen(true);
          }}
        />
        {loading && <Loader2 className="text-[#F5A623] animate-spin shrink-0" size={18} />}
        {!loading && query && (
          <button 
            type="button"
            className="bg-transparent border-none text-[#9CA3AF] hover:text-[#F5F5F5] cursor-pointer flex items-center shrink-0 transition-colors duration-200" 
            onClick={handleClear}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-[calc(100%+6px)] left-0 right-0 bg-[#181B1F] border border-[#2A2F35] rounded-xl max-h-[300px] overflow-y-auto z-50 shadow-xl scrollbar-custom animate-fade-in">
          {results.length > 0 ? (
            <ul className="list-none py-1.5 m-0 p-0">
              {results.map((city) => (
                <li
                  key={city.id || `${city.latitude}-${city.longitude}`}
                  className="flex items-center px-4 py-2.5 gap-3 cursor-pointer hover:bg-[#1D2126] border-b border-[#2A2F35]/50 last:border-b-0 transition-colors duration-150 group"
                  onClick={() => handleSelect(city)}
                >
                  <MapPin className="text-[#9CA3AF] group-hover:text-[#F5A623] transition-colors duration-150 shrink-0" size={16} />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-[#F5F5F5] group-hover:text-white transition-colors duration-150">{city.name}</span>
                    <span className="text-xs text-[#9CA3AF]">
                      {city.admin1 ? `${city.admin1}, ` : ''}
                      {city.country}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : hasSearched && !loading ? (
            <div className="flex items-center gap-2.5 px-4 py-3.5 text-[#F5A623] text-sm font-medium">
              <AlertCircle size={17} className="shrink-0 text-[#F5A623]" />
              <span>City not found. Please try another city.</span>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
