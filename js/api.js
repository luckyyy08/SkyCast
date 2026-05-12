/**
 * API Module - Handles all communication with Open-Meteo API
 */

const API_CONFIG = {
    WEATHER_URL: 'https://api.open-meteo.com/v1/forecast',
    GEO_URL: 'https://geocoding-api.open-meteo.com/v1/search',
    UNITS: 'celsius' // 'celsius' or 'fahrenheit'
};

const WeatherAPI = {
    /**
     * Set units for API calls
     */
    setUnits(unit) {
        API_CONFIG.UNITS = unit === 'metric' ? 'celsius' : 'fahrenheit';
    },

    /**
     * Get coordinates for a city name using Open-Meteo Geocoding
     */
    async getCoords(city) {
        try {
            const response = await fetch(`${API_CONFIG.GEO_URL}?name=${city}&count=5&language=en&format=json`);
            if (!response.ok) throw new Error('Geocoding failed');
            const data = await response.json();
            return data.results || [];
        } catch (error) {
            console.error('Error fetching coordinates:', error);
            throw error;
        }
    },

    /**
     * Get weather data using Open-Meteo Forecast API
     */
    async getWeatherData(lat, lon) {
        try {
            const url = `${API_CONFIG.WEATHER_URL}?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,weathercode,pressure_msl,visibility&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto&temperature_unit=${API_CONFIG.UNITS}`;
            
            const response = await fetch(url);
            if (!response.ok) throw new Error('Weather data fetch failed');
            
            const data = await response.json();
            
            // Format data to be somewhat compatible with previous UI logic or adapt UI
            return data;
        } catch (error) {
            console.error('Error fetching weather data:', error);
            throw error;
        }
    },

    /**
     * Helper to map WMO weather codes to readable descriptions and icons
     * Open-Meteo uses WMO codes (0-99)
     */
    getWeatherInfo(code) {
        const mapping = {
            0: { desc: 'Clear sky', icon: '01d', main: 'clear' },
            1: { desc: 'Mainly clear', icon: '02d', main: 'clear' },
            2: { desc: 'Partly cloudy', icon: '03d', main: 'cloudy' },
            3: { desc: 'Overcast', icon: '04d', main: 'cloudy' },
            45: { desc: 'Fog', icon: '50d', main: 'cloudy' },
            48: { desc: 'Depositing rime fog', icon: '50d', main: 'cloudy' },
            51: { desc: 'Light drizzle', icon: '09d', main: 'rainy' },
            53: { desc: 'Moderate drizzle', icon: '09d', main: 'rainy' },
            55: { desc: 'Dense drizzle', icon: '09d', main: 'rainy' },
            61: { desc: 'Slight rain', icon: '10d', main: 'rainy' },
            63: { desc: 'Moderate rain', icon: '10d', main: 'rainy' },
            65: { desc: 'Heavy rain', icon: '10d', main: 'rainy' },
            71: { desc: 'Slight snow', icon: '13d', main: 'snow' },
            73: { desc: 'Moderate snow', icon: '13d', main: 'snow' },
            75: { desc: 'Heavy snow', icon: '13d', main: 'snow' },
            95: { desc: 'Thunderstorm', icon: '11d', main: 'rainy' }
        };
        return mapping[code] || { desc: 'Unknown', icon: '01d', main: 'clear' };
    },

    getIconUrl(iconCode) {
        // Use OpenWeather icons for consistency or map to others
        return `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    }
};

window.WeatherAPI = WeatherAPI;
