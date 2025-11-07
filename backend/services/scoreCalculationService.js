const axios = require("axios");
const SunCalc = require("suncalc");
const { getHourlyWeather } = require("../utils/weatherUtils");

const createDefaultBusyData = () => {
  const defaultData = {};
  for (let hour = 6; hour <= 21; hour++) {
    defaultData[hour] = 50;
  }
  return defaultData;
};

const calculateVisitScores = async ({
  date,
  sunData,
  weatherData,
  busyData,
}) => {
  const hourlyScores = [];
  const recommendations = [];

  // Validate inputs
  if (!sunData || !weatherData) {
    throw new Error("Missing required data: sunData or weatherData");
  }

  const sunrise = sunData.sunrise;
  const sunset = sunData.sunset;

  // Handle BestTime data structure - extract crowdData if it's the processed format
  let safeBusyData;
  if (busyData && busyData.crowdData) {
    // New processed format from BestTime API
    safeBusyData = busyData.crowdData;
  } else if (busyData && typeof busyData === "object") {
    // Legacy format - direct hour->percentage mapping
    safeBusyData = busyData;
  } else {
    // Fallback to default
    safeBusyData = createDefaultBusyData();
  }

  // Validate weatherData structure
  if (!weatherData.list || !Array.isArray(weatherData.list)) {
    console.warn("Invalid weather data structure, using empty array");
    weatherData.list = [];
  }

  let totalScore = 0;
  let count = 0;

  for (let hour = 6; hour <= 21; hour++) {
    // Find weather data for this hour with error handling
    const weather = weatherData.list.find((h) => {
      try {
        const hDate = new Date(h.dt * 1000);
        return hDate.getHours() === hour;
      } catch (error) {
        console.error(
          `Error parsing weather timestamp for hour ${hour}:`,
          error
        );
        return false;
      }
    });

    // Safe access to crowd data
    const crowd = safeBusyData[hour] ?? 50;
    let score = 100;

    // Weather scoring with correct OpenWeather API structure
    if (weather) {
      try {
        // Check weather conditions - OpenWeather uses weather[0].main and weather[0].description
        const mainCondition = weather.weather[0].main.toLowerCase();
        const description = weather.weather[0].description.toLowerCase();

        if (mainCondition.includes("rain") || description.includes("rain")) {
          score -= 30;
        } else if (
          mainCondition.includes("cloud") ||
          description.includes("cloud")
        ) {
          score -= 10;
        }

        // Temperature check - OpenWeather uses main.temp
        const temp = weather.main.temp;
        if (temp < 15 || temp > 28) {
          score -= 15;
        }
      } catch (error) {
        console.error(`Error processing weather data for hour ${hour}:`, error);
        // Continue without weather penalty if data is malformed
      }
    } else {
      // No weather data available for this hour, apply minor penalty
      score -= 5;
    }

    // Enhanced crowd scoring based on BestTime intensity levels
    if (crowd >= 90) {
      score -= 30; // Very high crowd (BestTime intensity: High)
    } else if (crowd >= 70) {
      score -= 20; // High crowd (BestTime intensity: Above average)
    } else if (crowd >= 60) {
      score -= 10; // Moderate crowd
    } else if (crowd <= 30) {
      score += 10; // Low crowd bonus (BestTime intensity: Low/Below average)
    }

    // Golden hour bonus
    const hourDate = new Date(date);
    hourDate.setHours(hour, 0, 0, 0);

    try {
      if (
        Math.abs(hourDate - sunrise) < 60 * 60 * 1000 || // 1hr window around sunrise
        Math.abs(hourDate - sunset) < 60 * 60 * 1000 // 1hr window around sunset
      ) {
        score += 15;
        recommendations.push({
          time: hour,
          tip: "Golden hour — great for photography",
        });
      }
    } catch (error) {
      console.error(`Error calculating golden hour for hour ${hour}:`, error);
    }

    // Clamp score between 0—100
    score = Math.max(0, Math.min(score, 100));

    hourlyScores.push({
      hour,
      score,
      // Add debug info (optional)
      weather: weather
        ? {
            condition: weather.weather[0].main,
            temp: weather.main.temp,
            description: weather.weather[0].description,
          }
        : null,
      crowd,
      // Add crowd intensity description if available
      crowdDescription: getCrowdDescription(crowd),
    });

    totalScore += score;
    count++;
  }

  // Calculate overall score with validation
  const overallScore = count > 0 ? (totalScore / count / 10).toFixed(1) : "0.0";

  // Add general recommendations
  const numericScore = parseFloat(overallScore);
  if (numericScore < 5) {
    recommendations.push({ tip: "Might not be the best day to visit." });
  } else if (numericScore > 8) {
    recommendations.push({ tip: "Perfect day — highly recommended!" });
  } else {
    recommendations.push({
      tip: "Good day for a visit with some considerations.",
    });
  }

  // Add crowd-specific recommendations
  if (busyData && busyData.metadata) {
    const metadata = busyData.metadata;

    // Recommend quiet hours
    if (metadata.quietHours && metadata.quietHours.length > 0) {
      const quietHoursInRange = metadata.quietHours.filter(
        (h) => h >= 6 && h <= 21
      );
      if (quietHoursInRange.length > 0) {
        recommendations.push({
          tip: `Quietest times today: ${quietHoursInRange.join(", ")}:00`,
        });
      }
    }

    // Warn about busy hours
    if (metadata.busyHours && metadata.busyHours.length > 0) {
      const busyHoursInRange = metadata.busyHours.filter(
        (h) => h >= 6 && h <= 21
      );
      if (busyHoursInRange.length > 0) {
        recommendations.push({
          tip: `Avoid peak crowds at: ${busyHoursInRange.join(", ")}:00`,
        });
      }
    }
  }

  // Add weather-specific recommendations
  const currentWeather = weatherData.list[0];
  if (currentWeather) {
    try {
      const mainCondition = currentWeather.weather[0].main.toLowerCase();
      const temp = currentWeather.main.temp;

      if (mainCondition.includes("rain")) {
        recommendations.push({
          tip: "Consider indoor activities or bring rain gear.",
        });
      }

      if (temp < 10) {
        recommendations.push({ tip: "Dress warmly - it's quite cold." });
      } else if (temp > 30) {
        recommendations.push({ tip: "Stay hydrated - it's quite hot." });
      }
    } catch (error) {
      console.error("Error processing weather recommendations:", error);
    }
  }

  return {
    overallScore,
    hourlyScores,
    recommendations,
    // Add metadata for debugging
    metadata: {
      totalHoursAnalyzed: count,
      weatherDataPoints: weatherData.list.length,
      busyDataAvailable: busyData !== null,
      busyDataSource:
        busyData && busyData.metadata ? "BestTime API" : "Default/Legacy",
      venueInfo:
        busyData && busyData.metadata ? busyData.metadata.venueInfo : null,
    },
  };
};

// Helper function to describe crowd levels
const getCrowdDescription = (crowdPercentage) => {
  if (crowdPercentage >= 90) return "Very High";
  if (crowdPercentage >= 70) return "High";
  if (crowdPercentage >= 50) return "Moderate";
  if (crowdPercentage >= 30) return "Low";
  return "Very Low";
};

module.exports = { calculateVisitScores, createDefaultBusyData };
