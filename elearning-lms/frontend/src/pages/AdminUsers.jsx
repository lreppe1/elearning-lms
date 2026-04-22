import { useEffect, useState } from "react";
import API from "../api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    API.get("/users/all").then((res) => setUsers(res.data));
  }, []);

  return (
    <div className="container">
      <h2>All Users</h2>
      {users.map((user) => (
        <div key={user._id} className="card">
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
          <p><strong>Role:</strong> {user.role}</p>
        </div>
      ))}
    </div>
  );
}