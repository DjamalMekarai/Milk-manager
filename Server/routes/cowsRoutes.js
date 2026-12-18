const express = require("express");
const {
  getCowsInfos,
  addCow,
  updateCow,
  deleteCow,
} = require("../controllers/cowsControllers");

const { validateCow } = require("../middleware/validate");

const router = express.Router();

// get cows informations
router.get("/", getCowsInfos);

// add a cow
router.post("/", validateCow, addCow);

// update a cow
router.patch("/:id", validateCow, updateCow);

// delete a cow
router.delete("/:id", deleteCow);

module.exports = router;
