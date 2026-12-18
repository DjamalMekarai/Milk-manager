const express = require("express");
const {
  getTestsInfos,
  addTest,
  updateTest,
  deleteTest,
} = require("../controllers/testsControllers");

const { validateTest } = require("../middleware/validate");

const router = express.Router();

// get medical tests informations
router.get("/", getTestsInfos);

// add a medical test
router.post("/", validateTest, addTest);

// update a medical test
router.patch("/:id", validateTest, updateTest);

// delete a medical test
router.delete("/:id", deleteTest);

module.exports = router;
