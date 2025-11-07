const axios = require("axios");

const getWeather = async (lat, lng) => {
  const API_KEY = process.env.OPEN_WEATHER_API_KEY;
  const response = await axios.get(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`
  );
  return response.data;
};

const getHourlyWeather = async (lat, lng) => {
  const API_KEY = process.env.OPEN_WEATHER_API_KEY;
  const response = await axios.get(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lng}&appid=${API_KEY}&units=metric`
  );
  return response.data.hourly;
};

module.exports = { getWeather, getHourlyWeather };
