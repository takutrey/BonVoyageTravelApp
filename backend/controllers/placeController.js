const db = require("../models/index");
const { getPlaceScores } = require("../services/placeScoresService");
const { getDynamicTimeVisits } = require("../services/recommendationService");
const { calculateVisitScores } = require("../services/scoreCalculationService");
const { getBestTimeData } = require("../utils/bestTimeUtils");
const Place = db.places;
const { getPlaceId } = require("../utils/placeIdUtils");
const { getSunriseSunset } = require("../utils/sunUtils");
const { getWeather, getHourlyWeather } = require("../utils/weatherUtils");
const path = require("path");
const fs = require("fs");

const getAllPlaces = async (req, res) => {
  const transaction = await db.sequelize.transaction();
  try {
    const places = await Place.findAll();

    for (const place of places) {
      if (!place.placeId && place.location?.coordinates) {
        const [lng, lat] = place.location.coordinates;

        const placeId = await getPlaceId(lat, lng, place.name);

        console.log("Place Id Generated", placeId);

        if (placeId) {
          place.placeId = placeId;
          await place.save({ transaction });
        } else {
          console.warn("No place id found");
        }
      }
    }

    await transaction.commit();

    return res.status(200).json(places);
  } catch (error) {
    return res.status(500).json({ message: "Unable to fetch attractions" });
  }
};

const getPlace = async (req, res) => {
  const { id } = req.params;
  try {
    const place = await Place.findByPk(id);

    const date = new Date();

    const recommendedTimes = await getDynamicTimeVisits(place);
    const placeScore = await getPlaceScores(place);
    const busyData = await getBestTimeData(place.name);
    const weatherData = await getWeather(
      place.location.coordinates[1],
      place.location.coordinates[0]
    );
    const hourlyWeatherData = await getHourlyWeather(
      place.location.coordinates[1],
      place.location.coordinates[0]
    );
    const sunData = await getSunriseSunset(
      place.location.coordinates[1],
      place.location.coordinates[0]
    );
    const scores = await calculateVisitScores({
      date,
      sunData,
      weatherData,
      busyData,
    });

    // Convert to pretty JSON
    const dataString = JSON.stringify(
      {
        place,
        scores,
        weatherData,
        hourlyWeatherData,
        recommendedTimes,
        placeScore,
      },
      null,
      2
    );

    // Choose a file location (relative to project root)
    const filePath = path.resolve("./attraction_response.json");

    // Write to file
    fs.writeFileSync(filePath, dataString, "utf8");

    return res.status(200).json({
      place,
      scores,
      weatherData,
      hourlyWeatherData,
      recommendedTimes,
      placeScore,
    });
  } catch (error) {
    console.error("Unable to fetch all data", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { getAllPlaces, getPlace };
