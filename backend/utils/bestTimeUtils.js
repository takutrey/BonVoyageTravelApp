const axios = require("axios");
require("dotenv").config();

const getBestTimeData = async (name) => {
  try {
    const params = new URLSearchParams({
      api_key_private: `${process.env.BEST_TIME_PRIVATE_API}`,
      venue_name: name,
      venue_address: name,
    });

    const response = await fetch(
      `https://besttime.app/api/v1/forecasts?${params}`,
      {
        method: "POST",
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `HTTP error! status: ${response.status}, message: ${errorText}`
      );
    }

    const data = await response.json();

    // Process the data to extract crowd information for today
    return processBestTimeData(data);
  } catch (error) {
    console.error("Error fetching BestTime data:", error.message);
    return null;
  }
};

const processBestTimeData = (data) => {
  try {
    if (!data.analysis || !Array.isArray(data.analysis)) {
      console.warn("Invalid BestTime data structure");
      return null;
    }

    // Get today's day of week (0 = Sunday, 1 = Monday, etc.)
    const today = new Date().getDay();

    // Find today's data in the analysis array
    const todayData = data.analysis.find(
      (day) => day.day_info.day_int === today
    );

    if (!todayData) {
      console.warn(`No data found for today (day ${today})`);
      return null;
    }

    // Convert intensity data to crowd percentages
    const crowdData = {};

    todayData.hour_analysis.forEach((hourData) => {
      const hour = hourData.hour;
      const intensity = hourData.intensity_nr;

      // Convert intensity (-2 to 2) to crowd percentage (0 to 100)
      // -2 = Low = 20%, -1 = Below average = 40%, 0 = Average = 50%
      // 1 = Above average = 70%, 2 = High = 90%
      let crowdPercentage;
      switch (intensity) {
        case -2:
          crowdPercentage = 20;
          break; // Low
        case -1:
          crowdPercentage = 40;
          break; // Below average
        case 0:
          crowdPercentage = 50;
          break; // Average
        case 1:
          crowdPercentage = 70;
          break; // Above average
        case 2:
          crowdPercentage = 90;
          break; // High
        default:
          crowdPercentage = 50;
          break; // Default to average
      }

      crowdData[hour] = crowdPercentage;
    });

    // Add metadata for debugging
    const processedData = {
      crowdData,
      metadata: {
        dayOfWeek: todayData.day_info.day_text,
        dayInt: todayData.day_info.day_int,
        busyHours: todayData.busy_hours,
        quietHours: todayData.quiet_hours,
        peakHours: todayData.peak_hours,
        venueInfo: data.venue_info,
      },
    };

    return processedData;
  } catch (error) {
    console.error("Error processing BestTime data:", error);
    return null;
  }
};

module.exports = { getBestTimeData, processBestTimeData };
