import { useEffect, useState } from "react";
import API from "../api";

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    contentType: "mixed",
    instructor: "",
    materials: "",
  });

  const loadData = async () => {
    try {
      const courseRes = await API.get("/courses");
      const userRes = await API.get("/users/all");

      setCourses(courseRes.data);
      setFaculty(userRes.data.filter((user) => user.role === "faculty"));
    } catch (error) {
      console.error("Error loading admin course data:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("/courses", {
        title: form.title,
        description: form.description,
        category: form.category,
        contentType: form.contentType,
        instructor: form.instructor,
        materials: form.materials
          ? form.materials.split(",").map((item) => item.trim())
          : [],
      });

      setForm({
        title: "",
        description: "",
        category: "",
        contentType: "mixed",
        instructor: "",
        materials: "",
      });

      loadData();
    } catch (error) {
      console.error("Error creating course:", error);
      alert(error.response?.data?.message || "Failed to create course");
    }
  };

  return (
    <div className="container">
      <h2>Manage Courses</h2>

      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />

        <input
          type="text"
          placeholder="Category"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />

        <select
          value={form.contentType}
          onChange={(e) => setForm({ ...form, contentType: e.target.value })}
        >
          <option value="video">video</option>
          <option value="pdf">pdf</option>
          <option value="live">live</option>
          <option value="recording">recording</option>
          <option value="mixed">mixed</option>
        </select>

        <select
          value={form.instructor}
          onChange={(e) => setForm({ ...form, instructor: e.target.value })}
        >
          <option value="">Select Faculty</option>
          {faculty.map((teacher) => (
            <option key={teacher._id} value={teacher._id}>
              {teacher.name}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Materials (comma separated)"
          value={form.materials}
          onChange={(e) => setForm({ ...form, materials: e.target.value })}
        />

        <button type="submit">Add Course</button>
      </form>

      <h3>Existing Courses</h3>

      {courses.map((course) => (
        <div key={course._id} className="card">
          <h4>{course.title}</h4>
          <p>{course.description}</p>
          <p>
            <strong>Category:</strong> {course.category}
          </p>
          <p>
            <strong>Content Type:</strong> {course.contentType}
          </p>
          <p>
            <strong>Instructor:</strong> {course.instructor?.name || "Not assigned"}
          </p>
          <p>
            <strong>Materials:</strong>{" "}
            {Array.isArray(course.materials) && course.materials.length > 0
              ? course.materials.join(", ")
              : "None"}
          </p>
        </div>
      ))}
    </div>
  );
}