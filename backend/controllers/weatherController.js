const axios = require("axios");
require("dotenv").config();

const getWeather = async (req, res) => {
  const weatherAPI = process.env.OPEN_WEATHER_API_KEY;

  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: "Coordinates are required!" });
    }
    const currentWeatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const currentWeather = await axios.get(currentWeatherURL);

    // 5-day forecast
    const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const forecast = await axios.get(forecastURL);
    return res
      .status(200)
      .json({ current: currentWeather.data, forecast: forecast.data });
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch weather data!" });
  }
};

module.exports = { getWeather };
