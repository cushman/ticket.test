// ============================================
// Imports and Constants
// ============================================
import attractionsData from '../data/attractions.json';

// Branson, Missouri coordinates
const BRANSON_LAT = 36.6437;
const BRANSON_LON = -93.2185;

// OpenWeatherMap API - You'll need to get a free API key from https://openweathermap.org/api
const WEATHER_API_KEY = 'YOUR_API_KEY_HERE'; // Replace with your actual API key

// ============================================
// State Management
// ============================================
const appState = {
  tripData: null,
  weatherData: null,
  itinerary: null,
  attractions: attractionsData.attractions
};

// ============================================
// DOM Elements
// ============================================
const sections = {
  tripDetails: document.getElementById('trip-details-section'),
  loading: document.getElementById('loading-section'),
  itinerary: document.getElementById('itinerary-section')
};

const form = document.getElementById('trip-form');
const itineraryContent = document.getElementById('itinerary-content');
const weatherSummary = document.getElementById('weather-summary');
const editTripBtn = document.getElementById('edit-trip-btn');
const saveItineraryBtn = document.getElementById('save-itinerary-btn');

// ============================================
// Utility Functions
// ============================================

// Set minimum date to today
function initializeDateInputs() {
  const checkInInput = document.getElementById('check-in');
  const checkOutInput = document.getElementById('check-out');

  const today = new Date().toISOString().split('T')[0];
  checkInInput.min = today;
  checkOutInput.min = today;

  // Set default dates (check-in: tomorrow, check-out: 3 days later)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  checkInInput.value = tomorrow.toISOString().split('T')[0];

  const checkout = new Date(tomorrow);
  checkout.setDate(checkout.getDate() + 2);
  checkOutInput.value = checkout.toISOString().split('T')[0];

  // Update checkout min when checkin changes
  checkInInput.addEventListener('change', () => {
    const checkInDate = new Date(checkInInput.value);
    const nextDay = new Date(checkInDate);
    nextDay.setDate(nextDay.getDate() + 1);
    checkOutInput.min = nextDay.toISOString().split('T')[0];

    if (checkOutInput.value <= checkInInput.value) {
      checkOutInput.value = nextDay.toISOString().split('T')[0];
    }
  });
}

// Format date to readable string
function formatDate(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

// Get day of week from date string
function getDayOfWeek(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'lowercase' });
}

// Parse time string to minutes since midnight
function timeToMinutes(timeString) {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

// Convert minutes to time string
function minutesToTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${displayHours}:${mins.toString().padStart(2, '0')} ${period}`;
}

// Get trip duration in days
function getTripDuration(checkIn, checkOut) {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

// Generate array of dates between check-in and check-out
function getDateRange(checkIn, checkOut) {
  const dates = [];
  const currentDate = new Date(checkIn + 'T00:00:00');
  const endDate = new Date(checkOut + 'T00:00:00');

  while (currentDate < endDate) {
    dates.push(currentDate.toISOString().split('T')[0]);
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return dates;
}

// ============================================
// Section Navigation
// ============================================
function showSection(sectionName) {
  Object.values(sections).forEach(section => {
    section.classList.remove('active');
  });
  sections[sectionName].classList.add('active');
  window.scrollTo(0, 0);
}

// ============================================
// Weather API Integration
// ============================================
async function fetchWeatherData(checkIn, checkOut) {
  // Check if API key is set
  if (WEATHER_API_KEY === 'YOUR_API_KEY_HERE') {
    // Return mock weather data for demo purposes
    return generateMockWeather(checkIn, checkOut);
  }

  try {
    const dates = getDateRange(checkIn, checkOut);
    const weatherPromises = dates.map(async (date) => {
      const timestamp = Math.floor(new Date(date + 'T12:00:00').getTime() / 1000);
      const url = `https://api.openweathermap.org/data/3.0/onecall/timemachine?lat=${BRANSON_LAT}&lon=${BRANSON_LON}&dt=${timestamp}&units=imperial&appid=${WEATHER_API_KEY}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Weather API error');

      const data = await response.json();
      return {
        date,
        temp: Math.round(data.data[0].temp),
        condition: data.data[0].weather[0].main,
        description: data.data[0].weather[0].description,
        precipitation: data.data[0].rain ? data.data[0].rain['1h'] || 0 : 0
      };
    });

    return await Promise.all(weatherPromises);
  } catch (error) {
    console.error('Weather fetch error:', error);
    return generateMockWeather(checkIn, checkOut);
  }
}

// Generate mock weather data for demo
function generateMockWeather(checkIn, checkOut) {
  const dates = getDateRange(checkIn, checkOut);
  const conditions = ['Clear', 'Partly Cloudy', 'Cloudy', 'Rain'];
  const descriptions = ['clear sky', 'partly cloudy', 'overcast clouds', 'light rain'];

  return dates.map((date, index) => {
    const conditionIndex = Math.floor(Math.random() * conditions.length);
    return {
      date,
      temp: Math.round(65 + Math.random() * 25), // 65-90°F
      condition: conditions[conditionIndex],
      description: descriptions[conditionIndex],
      precipitation: conditionIndex === 3 ? Math.random() * 0.5 : 0
    };
  });
}

// ============================================
// Itinerary Generation Algorithm
// ============================================
function generateItinerary(tripData, weatherData) {
  const { checkIn, checkOut, interests, pace } = tripData;
  const dates = getDateRange(checkIn, checkOut);

  // Determine activities per day based on pace
  const activitiesPerDay = {
    'relaxed': 3,
    'moderate': 4,
    'packed': 5
  }[pace];

  // Filter attractions based on interests
  let availableAttractions = appState.attractions.filter(attraction => {
    return interests.length === 0 || interests.includes(attraction.category);
  });

  // Generate itinerary for each day
  const itinerary = dates.map((date, dayIndex) => {
    const dayOfWeek = getDayOfWeek(date);
    const weather = weatherData.find(w => w.date === date);

    // Filter attractions based on weather
    let dayAttractions = availableAttractions.filter(attraction => {
      const hours = attraction.hours[dayOfWeek];
      if (!hours) return false;

      // Check if attraction is suitable for weather
      if (weather.condition === 'Rain' && attraction.weatherDependent) {
        return false;
      }

      return true;
    });

    // Select activities for the day
    const selectedActivities = selectDayActivities(
      dayAttractions,
      activitiesPerDay,
      dayOfWeek,
      weather
    );

    // Schedule activities throughout the day
    const scheduledActivities = scheduleActivities(selectedActivities, dayOfWeek);

    return {
      date,
      dayNumber: dayIndex + 1,
      weather,
      activities: scheduledActivities
    };
  });

  return itinerary;
}

function selectDayActivities(attractions, count, dayOfWeek, weather) {
  // Shuffle attractions for variety
  const shuffled = [...attractions].sort(() => Math.random() - 0.5);

  // Prioritize variety of categories
  const selected = [];
  const usedCategories = new Set();

  // First pass: select one from each category
  for (const attraction of shuffled) {
    if (selected.length >= count) break;
    if (!usedCategories.has(attraction.category)) {
      selected.push({ ...attraction });
      usedCategories.add(attraction.category);
    }
  }

  // Second pass: fill remaining slots
  for (const attraction of shuffled) {
    if (selected.length >= count) break;
    if (!selected.find(a => a.id === attraction.id)) {
      selected.push({ ...attraction });
    }
  }

  return selected;
}

function scheduleActivities(activities, dayOfWeek) {
  const scheduled = [];
  let currentTime = 9 * 60; // Start at 9:00 AM

  // Sort activities: outdoor morning activities first, shows in evening
  activities.sort((a, b) => {
    if (a.category === 'outdoor' && b.category !== 'outdoor') return -1;
    if (a.category === 'shows' && b.category !== 'shows') return 1;
    return 0;
  });

  for (const activity of activities) {
    const hours = activity.hours[dayOfWeek];
    if (!hours) continue;

    const openTime = timeToMinutes(hours.open);
    const closeTime = timeToMinutes(hours.close);

    // Adjust start time if current time is before opening
    if (currentTime < openTime) {
      currentTime = openTime;
    }

    // Check if there's enough time before closing
    if (currentTime + activity.duration > closeTime) {
      // Try to fit it in later or skip
      if (openTime + activity.duration <= closeTime) {
        currentTime = openTime;
      } else {
        continue;
      }
    }

    scheduled.push({
      ...activity,
      startTime: currentTime,
      endTime: currentTime + activity.duration
    });

    // Add buffer time between activities (30 minutes)
    currentTime += activity.duration + 30;
  }

  return scheduled;
}

// ============================================
// UI Rendering
// ============================================
function renderWeatherSummary(weatherData) {
  const html = `
    <h3>Weather Forecast</h3>
    <div class="weather-days">
      ${weatherData.map(day => `
        <div class="weather-day">
          <div class="weather-day-header">
            <strong>${formatDate(day.date).split(',')[0]}</strong>
            <span class="weather-temp">${day.temp}°F</span>
          </div>
          <div class="weather-condition">${day.condition}</div>
        </div>
      `).join('')}
    </div>
  `;

  weatherSummary.innerHTML = html;
}

function renderItinerary(itinerary) {
  const html = itinerary.map(day => `
    <div class="day-card">
      <div class="day-header">
        <div>
          <h3 class="day-title">Day ${day.dayNumber}</h3>
          <p class="day-date">${formatDate(day.date)}</p>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 1.5rem; font-weight: bold; color: var(--secondary-color);">
            ${day.weather.temp}°F
          </div>
          <div style="font-size: 0.85rem; color: var(--text-secondary);">
            ${day.weather.condition}
          </div>
        </div>
      </div>

      <div class="activities">
        ${day.activities.length > 0 ? day.activities.map(activity => `
          <div class="activity-card">
            <div class="activity-header">
              <div class="activity-info">
                <h4>${activity.name}</h4>
                <p class="activity-category">${activity.subcategory}</p>
              </div>
              <div class="activity-time">${minutesToTime(activity.startTime)}</div>
            </div>
            <p class="activity-description">${activity.description}</p>
            <div class="activity-details">
              <span class="activity-detail">⏱️ ${Math.round(activity.duration / 60)} hours</span>
              <span class="activity-detail">💵 ${activity.priceRange}</span>
              ${activity.weatherDependent ? '<span class="activity-detail">☀️ Weather dependent</span>' : ''}
            </div>
          </div>
        `).join('') : '<p>No activities scheduled for this day.</p>'}
      </div>
    </div>
  `).join('');

  itineraryContent.innerHTML = html;
}

// ============================================
// Event Handlers
// ============================================
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Get form data
  const formData = new FormData(form);
  const checkIn = formData.get('checkIn');
  const checkOut = formData.get('checkOut');
  const partySize = formData.get('partySize');
  const pace = formData.get('pace');

  // Get selected interests
  const interests = Array.from(
    form.querySelectorAll('input[name="interests"]:checked')
  ).map(input => input.value);

  // Validate dates
  if (new Date(checkOut) <= new Date(checkIn)) {
    alert('Check-out date must be after check-in date');
    return;
  }

  // Store trip data
  appState.tripData = {
    checkIn,
    checkOut,
    partySize,
    pace,
    interests
  };

  // Show loading section
  showSection('loading');

  try {
    // Fetch weather data
    appState.weatherData = await fetchWeatherData(checkIn, checkOut);

    // Generate itinerary
    appState.itinerary = generateItinerary(appState.tripData, appState.weatherData);

    // Small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Render itinerary
    renderWeatherSummary(appState.weatherData);
    renderItinerary(appState.itinerary);

    // Show itinerary section
    showSection('itinerary');
  } catch (error) {
    console.error('Error generating itinerary:', error);
    alert('Sorry, there was an error generating your itinerary. Please try again.');
    showSection('tripDetails');
  }
});

editTripBtn.addEventListener('click', () => {
  showSection('tripDetails');
});

saveItineraryBtn.addEventListener('click', () => {
  // Save to localStorage
  const savedData = {
    tripData: appState.tripData,
    weatherData: appState.weatherData,
    itinerary: appState.itinerary,
    savedAt: new Date().toISOString()
  };

  localStorage.setItem('branson-itinerary', JSON.stringify(savedData));

  // Also offer to download as JSON
  const dataStr = JSON.stringify(savedData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `branson-itinerary-${appState.tripData.checkIn}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  alert('Itinerary saved! It has been downloaded and saved to your browser.');
});

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initializeDateInputs();

  // Check for saved itinerary
  const saved = localStorage.getItem('branson-itinerary');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      console.log('Found saved itinerary from:', data.savedAt);
      // Could offer to restore saved itinerary here
    } catch (error) {
      console.error('Error loading saved itinerary:', error);
    }
  }
});
