import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const res = await API.get("/courses");
        setCourses(res.data);
      } catch (err) {
        console.error("Error loading courses:", err);
        setError("Failed to load courses");
      }
    };

    loadCourses();
  }, []);

  return (
    <div className="container">
      <h2>All Courses</h2>

      {error && <p className="error">{error}</p>}

      {courses.length === 0 ? (
        <p>No courses available yet.</p>
      ) : (
        courses.map((course) => (
          <div key={course._id} className="card">
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <p>
              <strong>Category:</strong> {course.category}
            </p>
            <p>
              <strong>Instructor:</strong> {course.instructor?.name || "Not assigned"}
            </p>

            <Link to={`/courses/${course._id}`}>View Details</Link>
          </div>
        ))
      )}
    </div>
  );
}