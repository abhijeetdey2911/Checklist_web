const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  title: String,
  completed: {
    type: Boolean,
    default: false
  }
});

const WorkFileSchema = new mongoose.Schema({
  name: String,
  description: String,
  tasks: [TaskSchema]
});

module.exports = mongoose.model("WorkFile", WorkFileSchema);
