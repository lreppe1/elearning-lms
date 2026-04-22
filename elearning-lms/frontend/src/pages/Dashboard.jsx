import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="container">
      <h1>Dashboard</h1>
      <p>Welcome, {user?.name}</p>
      <p>Role: {user?.role}</p>
      <p>This LMS supports courses, access requests, feedback, and group discussion.</p>
    </div>
  );
}