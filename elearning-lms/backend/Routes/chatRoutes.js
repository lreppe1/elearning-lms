const express = require("express");
const ChatMessage = require("../models/ChatMessage");
const Course = require("../models/Course");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/:courseId", protect, async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const messages = await ChatMessage.find({ course: req.params.courseId })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { course, message } = req.body;

    if (!course || !message?.trim()) {
      return res.status(400).json({ message: "Course and message are required" });
    }

    const courseExists = await Course.findById(course);
    if (!courseExists) {
      return res.status(404).json({ message: "Course not found" });
    }

    const newMessage = await ChatMessage.create({
      course,
      sender: req.user._id,
      message: message.trim(),
    });

    const populated = await ChatMessage.findById(newMessage._id).populate(
      "sender",
      "name role"
    );

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;