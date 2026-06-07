import { useState, useEffect } from 'react'
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge, MapPin, Search, AlertCircle, Loader } from 'lucide-react'

const WEATHER_API_KEY = 'b6fd43b51585938f012183a307167ee4' // OpenWeatherMap free API

const getWeatherIcon = (description) => {
  const desc = description.toLowerCase()
  if (desc.includes('clear') || desc.includes('sunny')) return <Sun size={48} className="text-yellow-400" />
  if (desc.includes('cloud')) return <Cloud size={48} className="text-gray-400" />
  if (desc.includes('rain') || desc.includes('drizzle')) return <CloudRain size={48} className="text-blue-400" />
  if (desc.includes('snow')) return <Cloud size={48} className="text-blue-200" />
  if (desc.includes('thunder')) return <CloudRain size={48} className="text-purple-400" />
  return <Cloud size={48} className="text-gray-400" />
}

const getWeatherBackground = (description) => {
  const desc = description.toLowerCase()
  if (desc.includes('clear') || desc.includes('sunny')) return 'from-blue-400 to-blue-600'
  if (desc.includes('rain') || desc.includes('drizzle')) return 'from-slate-400 to-slate-600'
  if (desc.includes('cloud')) return 'from-gray-400 to-gray-600'
  if (desc.includes('snow')) return 'from-blue-200 to-blue-400'
  return 'from-blue-500 to-purple-600'
}

export default function WeatherDashboard() {
  const [city, setCity] = useState('Lima')
  const [inputCity, setInputCity] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState('metric') // metric for Celsius, imperial for Fahrenheit

  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) {
      setError('Please enter a city name')
      return
    }

    setLoading(true)
    setError('')
    try {
      // Fetch current weather
      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${WEATHER_API_KEY}&units=${unit}`
      )
      
      if (!weatherResponse.ok) {
        throw new Error('City not found')
      }

      const weatherData = await weatherResponse.json()
      setWeather(weatherData)
      setCity(cityName)

      // Fetch 5-day forecast
      const forecastResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${WEATHER_API_KEY}&units=${unit}`
      )
      const forecastData = await forecastResponse.json()
      
      // Process forecast data (get one entry per day at noon)
      const dailyForecasts = {}
      forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000).toLocaleDateString()
        if (!dailyForecasts[date]) {
          dailyForecasts[date] = item
        }
      })
      setForecast(Object.values(dailyForecasts).slice(0, 5))
    } catch (err) {
      setError(err.message || 'Failed to fetch weather data')
      setWeather(null)
      setForecast([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWeather(city)
  }, [unit])

  const handleSearch = (e) => {
    e.preventDefault()
    if (inputCity.trim()) {
      fetchWeather(inputCity)
      setInputCity('')
    }
  }

  const tempSymbol = unit === 'metric' ? '°C' : '°F'
  const speedUnit = unit === 'metric' ? 'm/s' : 'mph'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">⛅ Weather Dashboard</h1>
          <p className="text-gray-400">Real-time weather data from OpenWeatherMap</p>
        </div>

        {/* Search and Controls */}
        <div className="bg-slate-700 rounded-xl p-6 mb-8 shadow-xl border border-slate-600">
          <form onSubmit={handleSearch} className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputCity}
                onChange={(e) => setInputCity(e.target.value)}
                placeholder="Enter city name..."
                className="w-full px-4 py-3 rounded-lg bg-slate-800 text-white placeholder-gray-500 border border-slate-600 focus:border-blue-500 focus:outline-none"
              />
              <MapPin className="absolute right-3 top-3 text-gray-400" size={20} />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader size={20} className="animate-spin" /> : <Search size={20} />}
              Search
            </button>
          </form>

          {/* Unit Toggle */}
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setUnit('metric')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                unit === 'metric'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-600 text-gray-300 hover:bg-slate-500'
              }`}
            >
              Celsius (°C)
            </button>
            <button
              onClick={() => setUnit('imperial')}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                unit === 'imperial'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-600 text-gray-300 hover:bg-slate-500'
              }`}
            >
              Fahrenheit (°F)
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900 border border-red-700 rounded-xl p-4 mb-8 flex items-center gap-3">
            <AlertCircle size={24} className="text-red-400" />
            <p className="text-red-200">{error}</p>
          </div>
        )}

        {/* Current Weather */}
        {weather && (
          <>
            <div className={`bg-gradient-to-br ${getWeatherBackground(weather.weather[0].main)} rounded-2xl p-8 mb-8 shadow-2xl text-white`}>
              <div className="flex flex-col md:flex-row items-center justify-between">
                <div className="text-center md:text-left mb-6 md:mb-0">
                  <h2 className="text-4xl font-bold mb-2">{weather.name}, {weather.sys.country}</h2>
                  <p className="text-xl opacity-90 capitalize mb-4">{weather.weather[0].description}</p>
                  <div className="text-6xl font-bold">{Math.round(weather.main.temp)}{tempSymbol}</div>
                  <p className="text-lg mt-2 opacity-80">
                    Feels like {Math.round(weather.main.feels_like)}{tempSymbol}
                  </p>
                </div>
                <div className="text-center">
                  {getWeatherIcon(weather.weather[0].main)}
                  <p className="mt-4 text-lg font-semibold">{weather.weather[0].main}</p>
                </div>
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {/* Humidity */}
              <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                <div className="flex items-center gap-3 mb-3">
                  <Droplets size={24} className="text-blue-400" />
                  <p className="text-gray-400 font-semibold">Humidity</p>
                </div>
                <p className="text-3xl font-bold text-white">{weather.main.humidity}%</p>
              </div>

              {/* Wind Speed */}
              <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                <div className="flex items-center gap-3 mb-3">
                  <Wind size={24} className="text-cyan-400" />
                  <p className="text-gray-400 font-semibold">Wind Speed</p>
                </div>
                <p className="text-3xl font-bold text-white">{weather.wind.speed.toFixed(1)} {speedUnit}</p>
              </div>

              {/* Pressure */}
              <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                <div className="flex items-center gap-3 mb-3">
                  <Gauge size={24} className="text-orange-400" />
                  <p className="text-gray-400 font-semibold">Pressure</p>
                </div>
                <p className="text-3xl font-bold text-white">{weather.main.pressure} hPa</p>
              </div>

              {/* Visibility */}
              <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                <div className="flex items-center gap-3 mb-3">
                  <Eye size={24} className="text-purple-400" />
                  <p className="text-gray-400 font-semibold">Visibility</p>
                </div>
                <p className="text-3xl font-bold text-white">{(weather.visibility / 1000).toFixed(1)} km</p>
              </div>
            </div>

            {/* Additional Info */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
                <p className="text-gray-400 text-sm font-semibold mb-2">Min Temperature</p>
                <p className="text-2xl font-bold text-white">{Math.round(weather.main.temp_min)}{tempSymbol}</p>
              </div>
              <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
                <p className="text-gray-400 text-sm font-semibold mb-2">Max Temperature</p>
                <p className="text-2xl font-bold text-white">{Math.round(weather.main.temp_max)}{tempSymbol}</p>
              </div>
              <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
                <p className="text-gray-400 text-sm font-semibold mb-2">Cloudiness</p>
                <p className="text-2xl font-bold text-white">{weather.clouds.all}%</p>
              </div>
            </div>

            {/* 5-Day Forecast */}
            {forecast.length > 0 && (
              <div>
                <h3 className="text-2xl font-bold text-white mb-4">5-Day Forecast</h3>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {forecast.map((day, index) => (
                    <div key={index} className="bg-slate-700 rounded-xl p-4 border border-slate-600 text-center hover:border-blue-500 transition">
                      <p className="text-gray-400 font-semibold mb-3">
                        {new Date(day.dt * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </p>
                      <div className="flex justify-center mb-3">
                        {getWeatherIcon(day.weather[0].main)}
                      </div>
                      <p className="text-sm text-gray-300 capitalize mb-3">{day.weather[0].main}</p>
                      <div className="space-y-1">
                        <p className="text-white font-bold">{Math.round(day.main.temp)}{tempSymbol}</p>
                        <p className="text-gray-400 text-sm">H: {Math.round(day.main.temp_max)}{tempSymbol}</p>
                        <p className="text-gray-400 text-sm">L: {Math.round(day.main.temp_min)}{tempSymbol}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader size={48} className="text-blue-400 animate-spin" />
          </div>
        )}

        {/* Initial State */}
        {!weather && !loading && !error && (
          <div className="text-center py-20">
            <Cloud size={64} className="text-gray-400 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">Search for a city to see the weather forecast</p>
          </div>
        )}
      </div>
    </div>
  )
}
