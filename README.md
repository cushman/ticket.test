# Branson Smart Planner

**Your Concierge in Your Pocket** - A smart ticketing and itinerary planning app for visitors to Branson, Missouri.

![Mobile-First Design](https://img.shields.io/badge/Mobile-First-blue)
![Vanilla JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow)
![Vite](https://img.shields.io/badge/Build-Vite-purple)

## Overview

Branson Smart Planner helps tourists create the perfect vacation itinerary by:
- 📅 Taking their visit dates and interests
- 🌤️ Checking weather forecasts for their stay
- 🎭 Referencing attraction hours and availability
- 🗓️ Generating a smart, optimized daily itinerary

## Features

- ✅ **Smart Itinerary Generation** - Automatically plans your days based on interests, weather, and attraction hours
- 🌦️ **Weather Integration** - Factors in weather conditions to suggest indoor/outdoor activities
- 📱 **Mobile-First Design** - Optimized for mobile use, works great on all devices
- 💾 **Save & Export** - Save your itinerary locally and export as JSON
- 🎯 **Interest-Based** - Filter activities by your interests (shows, outdoor, family, dining, etc.)
- ⏱️ **Flexible Pacing** - Choose relaxed, moderate, or packed trip schedules

## Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+)
- **Build Tool**: Vite
- **Styling**: Custom CSS with CSS Variables
- **Weather API**: OpenWeatherMap API
- **Data Storage**: JSON files + LocalStorage

## Project Structure

```
branson-smart-planner/
├── index.html              # Main HTML file
├── package.json            # Dependencies and scripts
├── src/
│   ├── js/
│   │   └── main.js        # Core application logic
│   ├── css/
│   │   └── style.css      # All styles (mobile-first)
│   └── data/
│       └── attractions.json # Branson attractions database
└── public/
    └── images/            # Static images (optional)
```

## Getting Started

### Prerequisites

- **Node.js** (version 16 or higher)
- **npm** (comes with Node.js)
- (Optional) **OpenWeatherMap API key** for real weather data

### Installation

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **(Optional) Set up Weather API**
   - Go to [OpenWeatherMap](https://openweathermap.org/api) and sign up for a free account
   - Get your API key
   - Open `src/js/main.js` and replace `YOUR_API_KEY_HERE` with your actual key:
     ```javascript
     const WEATHER_API_KEY = 'your_actual_api_key_here';
     ```
   - **Note**: The app works with mock weather data if you skip this step

### Running the App

**Development Mode** (with hot reload):
```bash
npm run dev
```
Then open your browser to `http://localhost:5173`

**Build for Production**:
```bash
npm run build
```
This creates an optimized build in the `dist/` folder

**Preview Production Build**:
```bash
npm run preview
```

## How to Use

1. **Enter Trip Details**
   - Select your check-in and check-out dates
   - Choose party size
   - Select your interests (shows, outdoor activities, family attractions, etc.)
   - Pick your preferred trip pace (relaxed, moderate, or packed)

2. **Generate Itinerary**
   - Click "Generate My Itinerary"
   - The app fetches weather data and creates your custom schedule

3. **View & Save**
   - Review your day-by-day itinerary
   - Each day shows scheduled activities with times and details
   - Click "Save Itinerary" to download and store it

## Customization Guide

### Adding More Attractions

Edit `src/data/attractions.json` and add new attractions following this format:

```json
{
  "id": "unique-id",
  "name": "Attraction Name",
  "category": "shows|outdoor|family|dining|shopping|museums",
  "subcategory": "Type of attraction",
  "description": "Brief description",
  "duration": 120,  // Duration in minutes
  "hours": {
    "monday": { "open": "09:00", "close": "17:00" },
    // ... other days
  },
  "outdoorFriendly": true,
  "weatherDependent": false,
  "priceRange": "$$"
}
```

### Changing Colors

Edit CSS variables in `src/css/style.css`:

```css
:root {
  --primary-color: #e74c3c;      /* Main brand color */
  --secondary-color: #3498db;    /* Accent color */
  --background: #f5f7fa;         /* Page background */
  /* ... more variables */
}
```

### Adjusting Itinerary Algorithm

The algorithm is in `src/js/main.js`:
- `selectDayActivities()` - Controls which attractions are chosen
- `scheduleActivities()` - Controls timing and ordering
- Modify these functions to change how itineraries are generated

## Deployment

### Deploy to Netlify

1. Build the project: `npm run build`
2. Drag the `dist` folder to [Netlify Drop](https://app.netlify.com/drop)
3. Done! Your app is live

### Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts

### Deploy to GitHub Pages

1. Install gh-pages: `npm install -D gh-pages`
2. Add to `package.json`:
   ```json
   "scripts": {
     "deploy": "vite build && gh-pages -d dist"
   }
   ```
3. Run: `npm run deploy`

## Learning Resources

Since you're learning JavaScript, here are the key concepts used in this project:

- **ES6 Modules** - `import`/`export` for organizing code
- **Async/Await** - For API calls (`fetchWeatherData`)
- **Array Methods** - `.map()`, `.filter()`, `.find()`, `.sort()`
- **DOM Manipulation** - Creating and updating HTML with JavaScript
- **Event Listeners** - Handling form submissions and button clicks
- **LocalStorage** - Saving data in the browser
- **Fetch API** - Making HTTP requests

## Future Enhancements

Ideas for expanding the app:

- 🎟️ **Ticket Booking Integration** - Link to actual ticket purchasing
- 🗺️ **Map View** - Show attractions on an interactive map
- 🚗 **Driving Directions** - Calculate routes between activities
- 👥 **User Accounts** - Save multiple trips and share itineraries
- 📊 **Budget Tracking** - Estimate total costs for trip
- 🔔 **Reminders** - Send notifications for upcoming activities
- 🌐 **Multi-Language** - Support for international visitors
- 🍽️ **Restaurant Reservations** - Direct booking integration

## Contributing

This is a learning project! Feel free to:
- Add more Branson attractions to the database
- Improve the itinerary algorithm
- Enhance the mobile UI/UX
- Add new features

## License

MIT License - feel free to use this project for learning or as a starting point for your own apps!

## Support

Questions or issues? Open an issue on GitHub or reach out!

---

Built with ❤️ for Branson, Missouri visitors
