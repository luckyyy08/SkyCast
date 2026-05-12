/**
 * Charts Module - Handles Chart.js visualization
 */

const Charts = {
    chart: null,

    /**
     * Initialize or update hourly chart
     */
    updateHourlyChart(data) {
        const ctx = document.getElementById('hourlyChart').getContext('2d');
        const hourly = data.hourly;
        
        // Prepare data (next 24 hours)
        const labels = hourly.time.slice(0, 24).map(t => {
            const date = new Date(t);
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        });
        const temps = hourly.temperature_2m.slice(0, 24).map(t => Math.round(t));

        if (this.chart) {
            this.chart.destroy();
        }

        const isDark = document.body.classList.contains('theme-dark');
        const textColor = isDark ? '#94a3b8' : '#64748b';
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Temperature',
                    data: temps,
                    borderColor: '#3a86ff',
                    backgroundColor: 'rgba(58, 134, 255, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3a86ff',
                    pointRadius: 2,
                    pointHoverRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleFont: { size: 14, family: 'Outfit' },
                        bodyFont: { size: 14, family: 'Outfit' },
                        padding: 12,
                        cornerRadius: 10,
                        displayColors: false
                    }
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: { 
                            color: textColor, 
                            font: { family: 'Outfit' },
                            maxRotation: 0,
                            autoSkip: true,
                            maxTicksLimit: 8
                        }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { 
                            color: textColor, 
                            font: { family: 'Outfit' },
                            callback: function(value) { return value + '°'; }
                        }
                    }
                }
            }
        });
    }
};

window.Charts = Charts;
