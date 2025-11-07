require("dotenv").config();
const express = require("express");
const db = require("./models/index");
const cors = require("cors");
const path = require("path");
const passport = require("passport");
const placeRoutes = require("./routes/placeRoutes");

const app = express();

db.sequelize
  .sync()
  .then(() => console.log("Database connection successfull"))
  .catch((error) => console.error("Database connection failed", error));

const corsOptions = {
  origin: [process.env.CLIENT_URL],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/places", placeRoutes);

const startServer = async () => {
  try {
    app.listen(process.env.APP_PORT, () =>
      console.log(`Server is up and running`)
    );
  } catch (error) {
    console.log(error);
  }
};

startServer();
