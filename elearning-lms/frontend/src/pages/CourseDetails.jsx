import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api";
import { useAuth } from "../context/AuthContext";

export default function CourseDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [chatText, setChatText] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [pageError, setPageError] = useState("");

  const loadData = async () => {
    try {
      setPageError("");

      const courseRes = await API.get(`/courses/${id}`);
      setCourse(courseRes.data);

      try {
        const feedbackRes = await API.get(`/feedback/${id}`);
        setFeedbacks(Array.isArray(feedbackRes.data) ? feedbackRes.data : []);
      } catch (error) {
        console.error("Feedback load failed:", error);
        setFeedbacks([]);
      }

      try {
        const chatRes = await API.get(`/chat/${id}`);
        setMessages(Array.isArray(chatRes.data) ? chatRes.data : []);
      } catch (error) {
        console.error("Chat load failed:", error);
        setMessages([]);
      }
    } catch (error) {
      console.error("Course load failed:", error);
      setPageError(error.response?.data?.message || "Failed to load course details");
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const requestAccess = async () => {
    try {
      const res = await API.post("/access/request", { course: id });
      if (res.data) {
        setRequestMessage("Course request submitted successfully.");
      }
    } catch (error) {
      setRequestMessage(error.response?.data?.message || "Request failed");
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();

    try {
      const payload = {
        course: id,
        rating: Number(rating),
        comment: comment.trim(),
      };

      console.log("Submitting feedback:", payload);

      await API.post("/feedback", payload);

      alert("Feedback submitted successfully");
      setRating(5);
      setComment("");
      loadData();
    } catch (error) {
      console.error("Feedback submit error:", error);
      alert(error.response?.data?.message || "Feedback submission failed");
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!chatText.trim()) return;

    try {
      await API.post("/chat", {
        course: id,
        message: chatText,
      });

      setChatText("");
      loadData();
    } catch (error) {
      alert(error.response?.data?.message || "Message send failed");
    }
  };

  if (pageError) {
    return (
      <div className="container">
        <h2>Course Details</h2>
        <p className="error">{pageError}</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="container">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h2>{course.title}</h2>
      <p>{course.description}</p>
      <p><strong>Category:</strong> {course.category}</p>
      <p><strong>Content Type:</strong> {course.contentType}</p>
      <p><strong>Instructor:</strong> {course.instructor?.name || "Not assigned"}</p>

      {user?.role === "learner" && (
        <>
          <button onClick={requestAccess}>Request Course Access</button>
          {requestMessage && <p>{requestMessage}</p>}
        </>
      )}

      <hr />

      <h3>Feedback</h3>

      {user?.role === "learner" && (
        <form onSubmit={submitFeedback} className="form">
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={4}>4</option>
            <option value={5}>5</option>
          </select>

          <textarea
            placeholder="Write feedback"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <button type="submit">Submit Feedback</button>
        </form>
      )}

      {feedbacks.length === 0 ? (
        <p>No feedback yet.</p>
      ) : (
        feedbacks.map((item) => (
          <div key={item._id} className="card">
            <p>
              <strong>{item.learner?.name}</strong> - {item.rating}/5
            </p>
            <p>{item.comment}</p>
          </div>
        ))
      )}

      <hr />

      <h3>Group Chat</h3>

      <form onSubmit={sendMessage} className="form">
        <input
          type="text"
          placeholder="Type message"
          value={chatText}
          onChange={(e) => setChatText(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>

      {messages.length === 0 ? (
        <p>No messages yet. Start the discussion.</p>
      ) : (
        messages.map((msg) => (
          <div key={msg._id} className="card">
            <p>
              <strong>{msg.sender?.name}</strong> ({msg.sender?.role})
            </p>
            <p>{msg.message}</p>
          </div>
        ))
      )}
    </div>
  );
}