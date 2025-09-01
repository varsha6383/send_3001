"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState("all"); // all | single | multiple
  const [selectedUser, setSelectedUser] = useState(""); // for single
  const [selectedUsers, setSelectedUsers] = useState([]); // for multiple
  const [status, setStatus] = useState("");

  // 🔹 Fetch all users
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user`, { method: "GET" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setUsers(data.users);
      })
      .catch((err) => console.error("❌ Fetch error:", err.message));
  }, []);

  // 🔹 Send notification
  const handleSubmit = async (e) => {
    e.preventDefault();

    let bodyData = { type, title, body };

    if (type === "single") {
      bodyData.userId = selectedUser;
    } else if (type === "multiple") {
      bodyData.userIds = selectedUsers;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });

      const data = await res.json();
      console.log("🔹 Send API Response:", data);

      if (data.success) {
        setStatus("✅ Sent successfully!");
      } else {
        setStatus("❌ Error: " + (data.error || data.message));
      }
    } catch (err) {
      setStatus("❌ Request failed: " + err.message);
    }
  };

  // 🔹 Select multiple users
  const handleUserSelect = (e) => {
    const value = e.target.value;
    setSelectedUsers((prev) =>
      prev.includes(value) ? prev.filter((u) => u !== value) : [...prev, value]
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        <h1 className="text-2xl font-bold mb-6 text-center">🚀 Push Notification Admin</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Notification Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border p-2 rounded-md"
            required
          />

          <textarea
            placeholder="Notification Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="border p-2 rounded-md"
            rows={3}
            required
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border p-2 rounded-md"
          >
            <option value="all">All Users</option>
            <option value="single">Single User</option>
            <option value="multiple">Multiple Users</option>
          </select>

          {type === "single" && (
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="border p-2 rounded-md"
              required
            >
              <option value="">-- Select User --</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name}
                </option>
              ))}
            </select>
          )}

          {type === "multiple" && (
            <div className="border p-3 rounded-md">
              <p className="font-medium mb-2">Select Users:</p>
              {users.map((u) => (
                <label key={u._id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    value={u._id}
                    checked={selectedUsers.includes(u._id)}
                    onChange={handleUserSelect}
                  />
                  {u.name}
                </label>
              ))}
            </div>
          )}

          <button
            type="submit"
            className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition"
          >
            Send Notification
          </button>
        </form>

        {status && (
          <p className="mt-4 text-center font-medium">{status}</p>
        )}
      </div>
    </div>
  );
}
