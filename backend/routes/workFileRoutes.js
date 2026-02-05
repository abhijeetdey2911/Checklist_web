const express = require("express");
const WorkFile = require("../models/WorkFile");

const router = express.Router();

// SAVE checklist
router.post("/", async (req, res) => {
  const file = new WorkFile(req.body);
  await file.save();
  res.json(file);
});

// GET all checklists
router.get("/", async (req, res) => {
  const files = await WorkFile.find();
  res.json(files);
});

module.exports = router;
