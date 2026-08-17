export async function searchCities(query) {
  if (!query || query.trim().length < 2) return [];
  
  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        query.trim()
      )}&count=10&language=en&format=json`
    );
    
    if (!response.ok) {
      throw new Error('City search failed. Please check network connection.');
    }
    
    const data = await response.json();
    if (!data.results) return [];
    
    return data.results.map((item) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      country: item.country || '',
      country_code: item.country_code || '',
      admin1: item.admin1 || '',
    }));
  } catch (error) {
    console.error('Error in searchCities:', error);
    throw error;
  }
}

export async function fetchWeather(latitude, longitude) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,visibility&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch weather data. Please try again.');
    }
    
    const data = await response.json();
    
    return {
      latitude: data.latitude,
      longitude: data.longitude,
      timezone: data.timezone,
      elevation: data.elevation,
      current: {
        time: data.current.time,
        temperature_2m: data.current.temperature_2m,
        apparent_temperature: data.current.apparent_temperature,
        relative_humidity_2m: data.current.relative_humidity_2m,
        is_day: data.current.is_day,
        precipitation: data.current.precipitation,
        rain: data.current.rain,
        showers: data.current.showers,
        snowfall: data.current.snowfall,
        weather_code: data.current.weather_code,
        cloud_cover: data.current.cloud_cover,
        pressure_msl: data.current.pressure_msl,
        wind_speed_10m: data.current.wind_speed_10m,
        wind_direction_10m: data.current.wind_direction_10m,
        visibility: data.current.visibility,
      },
      hourly: {
        time: data.hourly.time.slice(0, 24),
        temperature_2m: data.hourly.temperature_2m.slice(0, 24),
        weather_code: data.hourly.weather_code.slice(0, 24),
      },
      daily: {
        time: data.daily.time,
        weather_code: data.daily.weather_code,
        temperature_2m_max: data.daily.temperature_2m_max,
        temperature_2m_min: data.daily.temperature_2m_min,
        sunrise: data.daily.sunrise,
        sunset: data.daily.sunset,
      },
    };
  } catch (error) {
    console.error('Error in fetchWeather:', error);
    throw error;
  }
}

export async function getCityFromCoords(latitude, longitude) {
  try {
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
    );
    if (!response.ok) throw new Error('Reverse geocode failed');
    const data = await response.json();
    
    const cityName = data.city || data.locality || data.principalSubdivision || 'Current Location';
    const admin1 = data.principalSubdivision || '';
    const country = data.countryName || '';
    
    return {
      id: Date.now(),
      name: cityName,
      admin1: admin1 !== cityName ? admin1 : '',
      country: country,
      latitude,
      longitude,
    };
  } catch (err) {
    console.error('Error reverse geocoding:', err);
    return {
      id: Date.now(),
      name: 'Current Location',
      admin1: '',
      country: '',
      latitude,
      longitude,
    };
  }
}
