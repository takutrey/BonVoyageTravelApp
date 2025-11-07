const axios = require("axios");

const getSunriseSunset = async (lat, lng) => {
  const response = await axios.get(
    `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&formatted=0`
  );

  const data = response.data.results;

  return {
    sunrise: new Date(data.sunrise),
    sunset: new Date(data.sunset),
  };
};

module.exports = { getSunriseSunset };
