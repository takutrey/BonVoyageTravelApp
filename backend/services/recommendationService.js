const { getSunriseSunset } = require("../utils/sunUtils");
const { getWeather } = require("../utils/weatherUtils");

const getDynamicTimeVisits = async (place) => {
  const weather = await getWeather(
    place.location.coordinates[0],
    place.location.coordinates[1]
  );
  const { sunrise, sunset } = await getSunriseSunset(
    place.location.coordinates[1],
    place.location.coordinates[0]
  );

  const goldenHourStart = new Date(sunset.getTime() - 60 * 60 * 1000);
  const goldenHourEnd = sunset;

  let recommendedStart = place.bestStartTime;
  let recommendedEnd = place.bestEndTime;

  const firstForecast = weather.list[0];
  const clouds = firstForecast.clouds.all;
  const rain = firstForecast.rain?.["3h"] || 0;

  let reason;

  if (rain > 0) {
    reason = "Rain expected, recommended later in the day.";
    recommendedStart = "14:00:00";
    recommendedEnd = "17:00:00";
  } else if (clouds < 30) {
    reason = "Clear skies — perfect for golden hour photography.";
    recommendedStart = goldenHourStart.toISOString().split("T")[1].slice(0, 5);
    recommendedEnd = goldenHourEnd.toISOString().split("T")[1].slice(0, 5);
  }

  return { recommendedStart, recommendedEnd, reason, weather: firstForecast };
};

module.exports = { getDynamicTimeVisits };
