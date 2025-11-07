const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

const csvFilePath = path.join(__dirname, "../files/facilities.csv");

async function importFacilitiesCSV(){
    const results = [];

    fs.createReadStream(csvFilePath)
        .pipe(
            csv({
                mapHeaders: ({headers}) => headers.trim()
            })
        )
        .on("data", (row) => {
            if(!row.NAME)
        })
}
