import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [allUsers, setAllUsers] = useState([]);
  const [adminError, setAdminError] = useState("");

  useEffect(() => {
    if (isAdmin) {
      axiosClient
        .get("/users")
        .then((res) => setAllUsers(res.data))
        .catch(() => setAdminError("Could not load users list"));
    }
  }, [isAdmin]);

  const handleDelete = async (targetId) => {
    try {
      await axiosClient.delete(`/users/id/${targetId}`);
      setAllUsers((prev) => prev.filter((u) => u.id !== targetId));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete user");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div style={{ padding: "1.5rem" }}>
      <div className="card dashboard-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {user?.image && (
              <img
                src={user.image}
                alt="avatar"
                style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }}
              />
            )}
            <div>
              <h2>{user?.name || "User"}</h2>
              <p className="subtitle" style={{ marginBottom: 0 }}>
                {user?.email}
              </p>
            </div>
          </div>
          <button
            className="btn btn-danger"
            style={{ padding: "0.55rem 1rem", fontSize: "0.9rem" }}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <div style={{ marginTop: "1.2rem" }}>
          <span className="badge">Provider: {user?.provider}</span>
          {user?.roles?.map((r, idx) => {
            const roleName = typeof r === "string" ? r : r.name;
            return (
              <span key={idx} className="badge">
                {roleName}
              </span>
            );
          })}
        </div>

        {isAdmin && (
          <div style={{ marginTop: "2rem", borderTop: "1px solid #334155", paddingTop: "1.5rem" }}>
            <h3>Admin Panel — Registered Users</h3>
            {adminError && <div className="error-box">{adminError}</div>}
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Provider</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.provider}</td>
                    <td>
                      {u.email !== user?.email && (
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(u.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
