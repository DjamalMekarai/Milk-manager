const express = require("express");
const {
  getProductionsInfos,
  addProduction,
  updateProduction,
  deleteProduction,
} = require("../controllers/productionsControllers");

const { validateProduction } = require("../middleware/validate");

const router = express.Router();

// get milk productions informations
router.get("/", getProductionsInfos);

// add a production
router.post("/", validateProduction, addProduction);

// update a production
router.patch("/:id", validateProduction, updateProduction);

// delete a production
router.delete("/:id", deleteProduction);

module.exports = router;
