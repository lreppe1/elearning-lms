const express = require("express");
const Feedback = require("../models/Feedback");
const Course = require("../models/Course");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Create feedback
router.post("/", protect, authorize("learner"), async (req, res) => {
  try {
    const { course, rating, comment } = req.body;

    if (!course) {
      return res.status(400).json({ message: "Course is required" });
    }

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const existingCourse = await Course.findById(course);
    if (!existingCourse) {
      return res.status(404).json({ message: "Course not found" });
    }

    const feedback = await Feedback.create({
      learner: req.user._id,
      course,
      rating: Number(rating),
      comment: comment || "",
    });

    res.status(201).json(feedback);
  } catch (error) {
    console.error("POST /api/feedback error:", error);
    res.status(500).json({ message: error.message });
  }
});

// Get feedback by course
router.get("/:courseId", protect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ course: req.params.courseId })
      .populate("learner", "name")
      .sort({ createdAt: -1 });

    res.json(feedbacks);
  } catch (error) {
    console.error("GET /api/feedback/:courseId error:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;