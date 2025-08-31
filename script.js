// Custom message box function to avoid alert()
function showMessage(message, isError = false) {
    const msgBox = document.getElementById('message-box');
    msgBox.textContent = message;
    msgBox.style.display = 'block';
    if (isError) {
        msgBox.classList.add('bg-danger-subtle', 'text-danger');
        msgBox.classList.remove('bg-success-subtle', 'text-success');
    } else {
        msgBox.classList.add('bg-success-subtle', 'text-success');
        msgBox.classList.remove('bg-danger-subtle', 'text-danger');
    }
    setTimeout(() => {
        msgBox.style.display = 'none';
    }, 3000);
}

const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const getLocationButton = document.getElementById('get-location-button');
const weatherDisplay = document.getElementById('weather-display');
const loadingDiv = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const weatherInfoDiv = document.getElementById('weather-info');

// Weather data elements
const cityNameEl = document.getElementById('city-name');
const temperatureEl = document.getElementById('temperature');
const descriptionEl = document.getElementById('description');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const weatherIconEl = document.getElementById('weather-icon');

// Map WMO Weather Codes to emojis and descriptions
const weatherCodeMap = {
    0: { desc: 'Clear sky', icon: '☀️' },
    1: { desc: 'Mainly clear', icon: '🌤️' },
    2: { desc: 'Partly cloudy', icon: '⛅' },
    3: { desc: 'Overcast', icon: '☁️' },
    45: { desc: 'Fog', icon: '🌫️' },
    48: { desc: 'Depositing rime fog', icon: '🌫️' },
    51: { desc: 'Light drizzle', icon: '🌧️' },
    53: { desc: 'Moderate drizzle', icon: '🌧️' },
    55: { desc: 'Dense drizzle', icon: '🌧️' },
    56: { desc: 'Light freezing drizzle', icon: '🌧️' },
    57: { desc: 'Dense freezing drizzle', icon: '🌧️' },
    61: { desc: 'Slight rain', icon: '🌦️' },
    63: { desc: 'Moderate rain', icon: '🌧️' },
    65: { desc: 'Heavy rain', icon: '⛈️' },
    66: { desc: 'Light freezing rain', icon: '🌨️' },
    67: { desc: 'Heavy freezing rain', icon: '🌨️' },
    71: { desc: 'Slight snow fall', icon: '❄️' },
    73: { desc: 'Moderate snow fall', icon: '❄️' },
    75: { desc: 'Heavy snow fall', icon: '❄️' },
    77: { desc: 'Snow grains', icon: '❄️' },
    80: { desc: 'Slight rain showers', icon: '🌧️' },
    81: { desc: 'Moderate rain showers', icon: '🌧️' },
    82: { desc: 'Violent rain showers', icon: '⛈️' },
    85: { desc: 'Slight snow showers', icon: '❄️' },
    86: { desc: 'Heavy snow showers', icon: '❄️' },
    95: { desc: 'Thunderstorm', icon: '⚡' },
    96: { desc: 'Thunderstorm with slight hail', icon: '⛈️' },
    99: { desc: 'Thunderstorm with heavy hail', icon: '⛈️' }
};

// Function to display weather data
function displayWeather(data, locationName) {
    const weatherCode = data.current.weather_code;
    const weatherInfo = weatherCodeMap[weatherCode] || { desc: 'Unknown', icon: '❓' };
    
    cityNameEl.textContent = locationName;
    temperatureEl.textContent = Math.round(data.current.temperature_2m);
    descriptionEl.textContent = weatherInfo.desc;
    humidityEl.textContent = `${data.current.relative_humidity_2m}%`;
    windSpeedEl.textContent = `${data.current.wind_speed_10m} km/h`;
    weatherIconEl.textContent = weatherInfo.icon;
    
    weatherDisplay.classList.remove('d-none');
    weatherInfoDiv.classList.remove('d-none');
    loadingDiv.classList.add('d-none');
    errorDiv.classList.add('d-none');
}

// Function to get location from coordinates
async function getLocationName(lat, lon) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        return data.address.city || data.address.town || data.address.village || 'Unknown Location';
    } catch (error) {
        console.error('Error fetching location name:', error);
        return 'Unknown Location';
    }
}

// Function to get weather data from API
async function getWeatherData(lat, lon, locationName = '') {
    weatherDisplay.classList.remove('d-none');
    weatherInfoDiv.classList.add('d-none');
    errorDiv.classList.add('d-none');
    loadingDiv.classList.remove('d-none');

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Could not fetch weather data.');
        }
        const data = await response.json();
        
        if (!locationName) {
            locationName = await getLocationName(lat, lon);
        }

        displayWeather(data, locationName);

    } catch (error) {
        loadingDiv.classList.add('d-none');
        errorDiv.classList.remove('d-none');
        errorDiv.textContent = 'Failed to get weather data. Please try again.';
        showMessage('Failed to get weather data.', true);
        console.error('Error fetching weather:', error);
    }
}

// Handle Geolocation API
function handleGeolocation() {
    if (navigator.geolocation) {
        weatherDisplay.classList.remove('d-none');
        weatherInfoDiv.classList.add('d-none');
        errorDiv.classList.add('d-none');
        loadingDiv.classList.remove('d-none');
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                getWeatherData(latitude, longitude);
            },
            (error) => {
                loadingDiv.classList.add('d-none');
                errorDiv.classList.remove('d-none');
                errorDiv.textContent = 'Geolocation denied. Please enter a city manually.';
                showMessage('Geolocation access denied.', true);
                console.error('Geolocation error:', error);
            }
        );
    } else {
        showMessage('Geolocation is not supported by your browser.', true);
    }
}
        
// Initial load behavior
window.addEventListener('load', handleGeolocation);

// Event listener for the city search button
searchButton.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}`;
        fetch(geoUrl)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Could not find city data.');
                }
                return response.json();
            })
            .then(data => {
                if (data.results && data.results.length > 0) {
                    const location = data.results[0];
                    getWeatherData(location.latitude, location.longitude, location.name);
                } else {
                    loadingDiv.classList.add('d-none');
                    errorDiv.classList.remove('d-none');
                    errorDiv.textContent = `City "${city}" not found.`;
                    showMessage(`City "${city}" not found.`, true);
                }
            })
            .catch(error => {
                loadingDiv.classList.add('d-none');
                errorDiv.classList.remove('d-none');
                errorDiv.textContent = 'Failed to search for city.';
                showMessage('Failed to search for city.', true);
                console.error('Error fetching geocoding data:', error);
            });
    } else {
        showMessage('Please enter a city name or use your location.', true);
    }
});

// Event listener for 'Enter' key press on the input field
cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        searchButton.click();
    }
});

// Event listener for "Use My Location" button
getLocationButton.addEventListener('click', handleGeolocation);