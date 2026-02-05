const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://127.0.0.1:27017/checklistDB");

app.use("/api/workfiles", require("./routes/workFileRoutes"));

app.listen(5000, () => {
  console.log("Server running");
});
