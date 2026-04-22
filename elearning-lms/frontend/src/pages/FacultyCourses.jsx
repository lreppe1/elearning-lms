import { useEffect, useState } from "react";
import API from "../api";
import { useAuth } from "../context/AuthContext";

export default function FacultyCourses() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [requests, setRequests] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    category: "",
  });

  const loadData = async () => {
    try {
      const courseRes = await API.get("/courses");
      const requestRes = await API.get("/access");

      const myCourses = courseRes.data.filter(
        (course) => course.instructor?._id === user?._id
      );

      setCourses(myCourses);
      setRequests(requestRes.data);
    } catch (error) {
      console.error("Error loading faculty data:", error);
    }
  };

  useEffect(() => {
    if (user?._id) {
      loadData();
    }
  }, [user]);

  const startEdit = (course) => {
    setEditingId(course._id);
    setEditForm({
      title: course.title || "",
      description: course.description || "",
      category: course.category || "",
    });
  };

  const saveEdit = async (courseId) => {
    try {
      await API.put(`/courses/${courseId}`, {
        title: editForm.title,
        description: editForm.description,
        category: editForm.category,
      });

      setEditingId(null);
      loadData();
    } catch (error) {
      console.error("Error updating course:", error);
      alert(error.response?.data?.message || "Failed to update course");
    }
  };

  const updateRequestStatus = async (requestId, status) => {
    try {
      await API.put(`/access/${requestId}`, { status });
      loadData();
    } catch (error) {
      console.error("Error updating request:", error);
      alert(error.response?.data?.message || "Failed to update request");
    }
  };

  return (
    <div className="container">
      <h2>My Courses</h2>

      {courses.length === 0 ? (
        <p>No courses assigned yet.</p>
      ) : (
        courses.map((course) => (
          <div key={course._id} className="card">
            {editingId === course._id ? (
              <>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                />

                <textarea
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                />

                <input
                  type="text"
                  value={editForm.category}
                  onChange={(e) =>
                    setEditForm({ ...editForm, category: e.target.value })
                  }
                />

                <button onClick={() => saveEdit(course._id)}>Save</button>
              </>
            ) : (
              <>
                <h3>{course.title}</h3>
                <p>{course.description}</p>
                <p>
                  <strong>Category:</strong> {course.category}
                </p>
                <button onClick={() => startEdit(course)}>Edit Course</button>
              </>
            )}
          </div>
        ))
      )}

      <h2>Course Access Requests</h2>

      {requests.length === 0 ? (
        <p>No access requests yet.</p>
      ) : (
        requests.map((request) => (
          <div key={request._id} className="card">
            <p>
              <strong>Learner:</strong> {request.learner?.name || "Unknown"}
            </p>
            <p>
              <strong>Course:</strong> {request.course?.title || "Unknown"}
            </p>
            <p>
              <strong>Status:</strong> {request.status}
            </p>

            {request.status === "pending" && (
              <>
                <button
                  onClick={() => updateRequestStatus(request._id, "approved")}
                >
                  Approve
                </button>
                <button
                  onClick={() => updateRequestStatus(request._id, "rejected")}
                >
                  Reject
                </button>
              </>
            )}
          </div>
        ))
      )}
    </div>
  );
}