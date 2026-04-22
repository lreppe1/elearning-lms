import { useEffect, useState } from "react";
import API from "../api";

export default function LearnerRequests() {
  const [requests, setRequests] = useState([]);

  const loadRequests = async () => {
    try {
      const res = await API.get("/access");
      setRequests(res.data);
    } catch (error) {
      console.error("Error loading learner requests:", error);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  return (
    <div className="container">
      <h2>My Course Requests</h2>

      {requests.length === 0 ? (
        <p>You have not requested any courses yet.</p>
      ) : (
        requests.map((req) => (
          <div key={req._id} className="card">
            <h3>{req.course?.title}</h3>
            <p><strong>Status:</strong> {req.status}</p>

            {req.status === "pending" && <p>Your request is waiting for approval.</p>}
            {req.status === "approved" && <p>You are enrolled in this course.</p>}
            {req.status === "rejected" && <p>Your request was rejected.</p>}
          </div>
        ))
      )}
    </div>
  );
}