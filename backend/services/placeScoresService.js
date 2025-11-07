const { getSunriseSunset } = require("../utils/sunUtils");
const { calculateVisitScores } = require("./scoreCalculationService");
const { getWeather } = require("../utils/weatherUtils");
const { getBestTimeData } = require("../utils/bestTimeUtils");

const getPlaceScores = async (place) => {
  const sunData = await getSunriseSunset(
    place.location.coordinates[1],
    place.location.coordinates[0]
  );
  const weatherData = await getWeather(
    place.location.coordinates[1],
    place.location.coordinates[0]
  );
  const busyData = await getBestTimeData(place.name);

  return calculateVisitScores({
    date: new Date(),
    sunData,
    weatherData,
    busyData,
  });
};

module.exports = { getPlaceScores };
