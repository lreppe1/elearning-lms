const express = require("express");
const AccessRequest = require("../models/AccessRequest");
const Course = require("../models/Course");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// learner submits request
router.post("/request", protect, authorize("learner"), async (req, res) => {
  try {
    const { course } = req.body;

    if (!course) {
      return res.status(400).json({ message: "Course is required" });
    }

    const courseExists = await Course.findById(course);
    if (!courseExists) {
      return res.status(404).json({ message: "Course not found" });
    }

    const existing = await AccessRequest.findOne({
      learner: req.user._id,
      course,
    });

    if (existing) {
      return res.status(400).json({ message: "Request already submitted" });
    }

    const request = await AccessRequest.create({
      learner: req.user._id,
      course,
      status: "pending",
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// learner sees only own requests
// admin sees all
// faculty sees only requests for their own courses
router.get("/", protect, async (req, res) => {
  try {
    let requests = [];

    if (req.user.role === "learner") {
      requests = await AccessRequest.find({ learner: req.user._id })
        .populate("course", "title description category contentType")
        .sort({ createdAt: -1 });
    } else if (req.user.role === "admin") {
      requests = await AccessRequest.find()
        .populate("learner", "name email")
        .populate("course", "title")
        .sort({ createdAt: -1 });
    } else if (req.user.role === "faculty") {
      const myCourses = await Course.find({ instructor: req.user._id }).select("_id");
      const courseIds = myCourses.map((c) => c._id);

      requests = await AccessRequest.find({ course: { $in: courseIds } })
        .populate("learner", "name email")
        .populate("course", "title")
        .sort({ createdAt: -1 });
    }

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// admin/faculty approve or reject
router.put("/:id", protect, authorize("admin", "faculty"), async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const request = await AccessRequest.findById(req.params.id).populate("course");

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (
      req.user.role === "faculty" &&
      String(request.course.instructor) !== String(req.user._id)
    ) {
      return res.status(403).json({ message: "Not allowed to update this request" });
    }

    request.status = status;
    await request.save();

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;