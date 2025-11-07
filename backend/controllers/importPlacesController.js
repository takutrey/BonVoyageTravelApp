const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const db = require("../models/index");
const Place = db.places;

const csvFilePath = path.join(__dirname, "../files/places.csv");

async function importCSV() {
  const results = [];

  fs.createReadStream(csvFilePath)
    .pipe(
      csv({
        mapHeaders: ({ header }) => header.trim(),
      })
    )
    .on("data", (row) => {
      const name = row.name?.trim();
      const lat = parseFloat(row.lat);
      const lng = parseFloat(row.lng);

      console.log("name", name);

      if (!name) {
        console.warn("Skipping invalid name:", row);
        return;
      }

      if (isNaN(lng)) {
        console.warn("Skipping invalid longitude:", row);
        return;
      }

      if (isNaN(lat)) {
        console.warn("Skipping invalid latitude", row);
        return;
      }

      results.push({
        name: name,
        city: row.city || null,
        province: row.state || null,
        country: row.country || null,
        image: row.image || null,
        location: {
          type: "Point",
          coordinates: [parseFloat(row.lng), parseFloat(row.lat)],
        },
      });
    })
    .on("end", async () => {
      console.log(`Loaded ${results.length} valid rows`);

      const transaction = await db.sequelize.transaction();
      try {
        await Place.bulkCreate(results, { transaction });
        await transaction.commit();
        console.log("CSV import completed successfully!");
      } catch (error) {
        await transaction.rollback();
        console.error("Error importing CSV:", error.message);
      } finally {
        process.exit(0);
      }
    });
}

importCSV();
