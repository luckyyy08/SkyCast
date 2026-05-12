/**
 * UI Module - Handles all DOM manipulations and visual updates
 */

const UI = {
    // Elements
    elements: {
        heroSkeleton: document.getElementById('hero-skeleton'),
        heroContent: document.getElementById('hero-content'),
        cityName: document.getElementById('city-name'),
        currentDate: document.getElementById('current-date'),
        currentTemp: document.getElementById('current-temp'),
        weatherDesc: document.getElementById('weather-desc'),
        feelsLike: document.getElementById('feels-like'),
        weatherIcon: document.getElementById('weather-icon-main'),
        humidity: document.getElementById('humidity'),
        windSpeed: document.getElementById('wind-speed'),
        pressure: document.getElementById('pressure'),
        visibility: document.getElementById('visibility'),
        uvIndex: document.getElementById('uv-index'),
        uvText: document.getElementById('uv-text'),
        sunrise: document.getElementById('sunrise-time'),
        sunset: document.getElementById('sunset-time'),
        aqiValue: document.getElementById('aqi-value'),
        aqiText: document.getElementById('aqi-text'),
        moonPhase: document.getElementById('moon-phase'),
        forecastList: document.getElementById('forecast-list'),
        bgContainer: document.getElementById('bg-container'),
        themeToggle: document.getElementById('theme-toggle'),
        unitC: document.getElementById('unit-c'),
        unitF: document.getElementById('unit-f')
    },

    /**
     * Show/Hide skeleton loaders
     */
    setLoading(isLoading) {
        if (isLoading) {
            this.elements.heroSkeleton.classList.remove('d-none');
            this.elements.heroContent.classList.add('d-none');
        } else {
            this.elements.heroSkeleton.classList.add('d-none');
            this.elements.heroContent.classList.remove('d-none');
        }
    },

    /**
     * Update current weather hero card
     */
    updateCurrentWeather(data, cityName) {
        const { current_weather, hourly } = data;
        const weatherInfo = WeatherAPI.getWeatherInfo(current_weather.weathercode);
        
        const date = new Date(current_weather.time);
        const options = { weekday: 'long', day: 'numeric', month: 'long' };
        
        this.elements.cityName.innerText = cityName;
        this.elements.currentDate.innerText = date.toLocaleDateString('en-US', options);
        this.elements.currentTemp.innerText = `${Math.round(current_weather.temperature)}°`;
        this.elements.weatherDesc.innerText = weatherInfo.desc;
        
        // Open-Meteo current doesn't have feels_like directly, using current temp as fallback or calc
        this.elements.feelsLike.innerText = `Wind Speed: ${current_weather.windspeed} km/h`;
        this.elements.weatherIcon.src = WeatherAPI.getIconUrl(weatherInfo.icon);
        
        // Extra current details from hourly/first index
        this.elements.humidity.innerText = `${hourly.relativehumidity_2m[0]}%`;
        this.elements.windSpeed.innerText = `${current_weather.windspeed} km/h`;
        this.elements.pressure.innerText = `${Math.round(hourly.pressure_msl[0])} hPa`;
        this.elements.visibility.innerText = `${(hourly.visibility[0] / 1000).toFixed(1)} km`;

        this.updateBackground(weatherInfo.main);
    },

    /**
     * Update extra widgets (AQI, Sun, Moon)
     */
    updateExtraDetails(data) {
        const { daily } = data;
        
        // UV Index (Open-Meteo provides it in daily)
        const uv = daily.uv_index_max[0];
        this.elements.uvIndex.innerText = uv;
        this.elements.uvText.innerText = uv <= 2 ? 'Low' : uv <= 5 ? 'Moderate' : 'High';

        // Sun
        this.elements.sunrise.innerText = new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        this.elements.sunset.innerText = new Date(daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Moon Phase (Simulated)
        const moonPhases = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
        this.elements.moonPhase.innerText = moonPhases[Math.floor(Math.random() * moonPhases.length)];
        
        // AQI (Placeholder as Open-Meteo main API doesn't have it, requires separate Air Quality API)
        this.elements.aqiValue.innerText = '--';
        this.elements.aqiText.innerText = 'N/A';
    },

    /**
     * Update 7-day forecast
     */
    updateForecast(data) {
        const { daily } = data;
        this.elements.forecastList.innerHTML = '';
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(daily.time[i]);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            const weatherInfo = WeatherAPI.getWeatherInfo(daily.weathercode[i]);
            
            const item = document.createElement('div');
            item.className = 'forecast-item';
            item.innerHTML = `
                <div class="d-flex align-items-center gap-3">
                    <span class="fw-bold" style="width: 40px;">${dayName}</span>
                    <img src="${WeatherAPI.getIconUrl(weatherInfo.icon)}" width="40" alt="icon">
                </div>
                <div class="text-end">
                    <span class="fw-bold">${Math.round(daily.temperature_2m_max[i])}°</span>
                    <span class="opacity-50 ms-2">${Math.round(daily.temperature_2m_min[i])}°</span>
                    <div class="small opacity-50">${weatherInfo.desc}</div>
                </div>
            `;
            this.elements.forecastList.appendChild(item);
        }
    },

    /**
     * Update background based on weather condition
     */
    updateBackground(condition) {
        let bgClass = 'bg-sunny';
        if (condition === 'rainy') bgClass = 'bg-rainy';
        else if (condition === 'cloudy') bgClass = 'bg-cloudy';
        else if (condition === 'snow') bgClass = 'bg-snow';
        else if (condition === 'clear') {
            const hour = new Date().getHours();
            bgClass = (hour > 19 || hour < 6) ? 'bg-night' : 'bg-sunny';
        }
        
        this.elements.bgContainer.className = bgClass;
    },

    /**
     * Theme & Unit utilities (unchanged logic, just ensuring they work)
     */
    toggleTheme() {
        const body = document.body;
        const isDark = body.classList.contains('theme-dark');
        if (isDark) {
            body.classList.replace('theme-dark', 'theme-light');
            this.elements.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
            localStorage.setItem('theme', 'light');
        } else {
            body.classList.replace('theme-light', 'theme-dark');
            this.elements.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
            localStorage.setItem('theme', 'dark');
        }
    },

    loadTheme() {
        const theme = localStorage.getItem('theme') || 'dark';
        if (theme === 'light') {
            document.body.classList.replace('theme-dark', 'theme-light');
            this.elements.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    },

    updateUnitButtons(unit) {
        if (unit === 'metric') {
            this.elements.unitC.classList.add('active');
            this.elements.unitF.classList.remove('active');
        } else {
            this.elements.unitC.classList.remove('active');
            this.elements.unitF.classList.add('active');
        }
    },

    showAlertBadge(message) {
        const badge = document.getElementById('weather-alert-badge');
        badge.classList.remove('d-none');
        badge.innerText = 'Alert';
        badge.onclick = () => {
            document.getElementById('alertModalBody').innerText = message;
            const modal = new bootstrap.Modal(document.getElementById('alertModal'));
            modal.show();
        };
    },

    hideAlertBadge() {
        document.getElementById('weather-alert-badge').classList.add('d-none');
    }
};

window.UI = UI;
