const axios = require("axios");
const { resolve } = require("path");
const { getJson } = require("serpapi");
require("dotenv").config();

const getPlaceId = async (lat, lng, placeName) => {
  try {
    return new Promise((resolve, reject) => {
      getJson(
        {
          engine: "google_local",
          q: placeName,
          ll: `@${lat},${lng}`,
          type: "search",
          api_key: process.env.SERP_API_KEY,
        },
        (json) => {
          try {
            if (!json.local_results || json.local_results.length === 0) {
              console.warn(`No local results found for ${placeName}`);
              return resolve(null);
            }

            // Find the result closest to the given coordinates
            const closestResult = json.local_results.reduce((prev, curr) => {
              if (!curr.gps_coordinates) return prev;

              const prevDist = prev?.gps_coordinates
                ? distance(
                    prev.gps_coordinates.latitude,
                    prev.gps_coordinates.longitude,
                    lat,
                    lng
                  )
                : Infinity;

              const currDist = distance(
                curr.gps_coordinates.latitude,
                curr.gps_coordinates.longitude,
                lat,
                lng
              );

              return currDist < prevDist ? curr : prev;
            });

            resolve(closestResult.place_id);
          } catch (error) {
            reject(error);
          }
        }
      );
    });
  } catch (error) {
    console.error("Unable to get place id", error);
    return null;
  }
};

module.exports = { getPlaceId };
