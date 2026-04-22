import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <div style={{ padding: "12px", borderBottom: "1px solid #ccc", marginBottom: "20px" }}>
      <Link to="/dashboard" style={{ marginRight: "10px" }}>Dashboard</Link>
      <Link to="/courses" style={{ marginRight: "10px" }}>Courses</Link>

      {user?.role === "admin" && <Link to="/admin/courses" style={{ marginRight: "10px" }}>Manage Courses</Link>}
      {user?.role === "admin" && <Link to="/admin/users" style={{ marginRight: "10px" }}>Users</Link>}
      {user?.role === "faculty" && <Link to="/faculty/courses" style={{ marginRight: "10px" }}>My Courses</Link>}
      {user?.role === "learner" && <Link to="/requests" style={{ marginRight: "10px" }}>My Requests</Link>}

      <button onClick={logout} style={{ float: "right" }}>Logout</button>
    </div>
  );
}