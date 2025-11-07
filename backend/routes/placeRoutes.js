const express = require("express");
const router = express.Router();
const { getAllPlaces, getPlace } = require("../controllers/placeController");

router.get("/attractions", getAllPlaces);
router.get("/attraction/:id", getPlace);

module.exports = router;
