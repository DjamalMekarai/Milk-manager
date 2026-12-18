const express = require("express");
const {
  getBirthsInfos,
  addBirth,
  updateBirth,
  deleteBirth,
} = require("../controllers/birthsControllers");

const { validateBirth } = require("../middleware/validate");

const router = express.Router();

// get births informations
router.get("/", getBirthsInfos);

// add a birth
router.post("/", validateBirth, addBirth);

// update a birth
router.patch("/:id", validateBirth, updateBirth);

// delete a birth
router.delete("/:id", deleteBirth);

module.exports = router;
