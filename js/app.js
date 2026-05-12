/**
 * Main Application Module
 */

const App = {
    units: localStorage.getItem('units') || 'metric',
    recentSearches: JSON.parse(localStorage.getItem('recentSearches')) || [],

    async init() {
        UI.loadTheme();
        UI.updateUnitButtons(this.units);
        this.renderHistory();
        this.setupEventListeners();
        
        // Load default city or geolocation
        this.loadInitialWeather();
    },

    setupEventListeners() {
        // Search
        document.getElementById('search-btn').onclick = () => this.handleSearch();
        const cityInput = document.getElementById('city-input');
        cityInput.onkeypress = (e) => {
            if (e.key === 'Enter') this.handleSearch();
        };
        cityInput.oninput = (e) => this.handleAutocomplete(e.target.value);

        // Voice Search
        document.getElementById('voice-btn').onclick = () => this.handleVoiceSearch();

        // Geolocation
        document.getElementById('geo-btn').onclick = () => this.handleGeolocation();

        // Theme Toggle
        document.getElementById('theme-toggle').onclick = () => UI.toggleTheme();

        // Unit Switch
        document.getElementById('unit-c').onclick = () => this.switchUnits('metric');
        document.getElementById('unit-f').onclick = () => this.switchUnits('imperial');

        // Clear History
        document.getElementById('clear-history').onclick = () => this.clearHistory();
    },

    async loadInitialWeather() {
        const lastCity = this.recentSearches[0];
        if (lastCity) {
            this.handleSearch(lastCity);
        } else {
            this.handleGeolocation(true); // silent geolocation on load
        }
    },

    async handleSearch(forcedCity = null) {
        const input = document.getElementById('city-input');
        const city = forcedCity || input.value.trim();
        if (!city) return;

        try {
            UI.setLoading(true);
            const coords = await WeatherAPI.getCoords(city);
            if (coords.length === 0) throw new Error('City not found');
            
            const bestMatch = coords[0];
            await this.fetchWeather({ 
                lat: bestMatch.latitude, 
                lon: bestMatch.longitude, 
                name: `${bestMatch.name}, ${bestMatch.country || ''}` 
            });
            input.value = '';
        } catch (error) {
            UI.setLoading(false);
            alert('Could not find weather for this location.');
        }
    },

    async fetchWeather(location) {
        try {
            UI.setLoading(true);
            WeatherAPI.setUnits(this.units);
            
            const data = await WeatherAPI.getWeatherData(location.lat, location.lon);

            this.updateDashboard(data, location.name || 'Current Location');
            this.addToHistory(location.name || 'Unknown');
            UI.setLoading(false);
        } catch (error) {
            UI.setLoading(false);
            alert('Error fetching weather data.');
        }
    },

    updateDashboard(data, cityName) {
        UI.updateCurrentWeather(data, cityName);
        UI.updateForecast(data);
        UI.updateExtraDetails(data);
        Charts.updateHourlyChart(data);
        
        // Handle Alerts (Simulated for Open-Meteo as it requires another API)
        UI.hideAlertBadge();
    },

    handleVoiceSearch() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Voice search is not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        const voiceBtn = document.getElementById('voice-btn');
        
        recognition.onstart = () => voiceBtn.classList.add('text-danger');
        recognition.onresult = (event) => {
            document.getElementById('city-input').value = event.results[0][0].transcript;
            this.handleSearch();
        };
        recognition.onend = () => voiceBtn.classList.remove('text-danger');
        recognition.start();
    },

    async handleAutocomplete(query) {
        if (query.length < 3) {
            document.getElementById('autocomplete-results').classList.add('d-none');
            return;
        }

        try {
            const results = await WeatherAPI.getCoords(query);
            const container = document.getElementById('autocomplete-results');
            container.innerHTML = '';
            
            if (results && results.length > 0) {
                container.classList.remove('d-none');
                results.forEach(loc => {
                    const item = document.createElement('div');
                    item.className = 'autocomplete-item';
                    item.innerText = `${loc.name}, ${loc.country || ''}`;
                    item.onclick = () => {
                        this.fetchWeather({ lat: loc.latitude, lon: loc.longitude, name: `${loc.name}, ${loc.country || ''}` });
                        container.classList.add('d-none');
                        document.getElementById('city-input').value = '';
                    };
                    container.appendChild(item);
                });
            } else {
                container.classList.add('d-none');
            }
        } catch (error) {
            console.error('Autocomplete error:', error);
        }
    },

    handleGeolocation(silent = false) {
        if (!navigator.geolocation) return;

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                this.fetchWeather({ lat: latitude, lon: longitude, name: 'Your Location' });
            },
            (error) => {
                if (!silent) alert('Unable to retrieve your location.');
                if (silent && !this.recentSearches.length) this.handleSearch('London'); 
            }
        );
    },

    switchUnits(unit) {
        if (this.units === unit) return;
        this.units = unit;
        localStorage.setItem('units', unit);
        UI.updateUnitButtons(unit);
        
        const currentCity = document.getElementById('city-name').innerText;
        if (currentCity !== '---') {
            this.handleSearch(currentCity);
        }
    },

    addToHistory(city) {
        if (city === 'Your Location' || city === 'Unknown') return;
        if (!this.recentSearches.includes(city)) {
            this.recentSearches.unshift(city);
            this.recentSearches = this.recentSearches.slice(0, 5);
            localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
            this.renderHistory();
        }
    },

    renderHistory() {
        const container = document.getElementById('search-history');
        if (this.recentSearches.length === 0) {
            container.innerHTML = '<p class="opacity-50 small w-100 text-center py-3">No recent searches</p>';
            return;
        }

        container.innerHTML = '';
        this.recentSearches.forEach(city => {
            const badge = document.createElement('div');
            badge.className = 'history-badge';
            badge.innerText = city.split(',')[0];
            badge.onclick = () => this.handleSearch(city);
            container.appendChild(badge);
        });
    },

    clearHistory() {
        this.recentSearches = [];
        localStorage.removeItem('recentSearches');
        this.renderHistory();
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
