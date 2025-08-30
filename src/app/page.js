'use client';

import { useEffect, useState } from 'react';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState('all'); // all | single | multiple
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [status, setStatus] = useState('');

  // Fetch users from backend
  useEffect(() => {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendUrl) return;

    async function fetchUsers() {
      try {
        const res = await fetch(`${backendUrl}/api/user`);
        const data = await res.json();
        if (data.success) setUsers(data.users);
      } catch (err) {
        console.error('Fetch users error:', err);
      }
    }
    fetchUsers();
  }, []);

  const handleUserSelect = (e) => {
    const value = e.target.value;
    setSelectedUsers((prev) =>
      prev.includes(value) ? prev.filter((u) => u !== value) : [...prev, value]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    if (!backendUrl) return;

    const body = { type, message, url };
    if (type === 'single') body.userId = selectedUser;
    if (type === 'multiple') body.selectedIds = selectedUsers;

    try {
      const res = await fetch(`${backendUrl}/api/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setStatus(data.success ? `✅ Sent to ${data.tokensSent} users` : `❌ ${data.error}`);
    } catch (err) {
      console.error('Send error:', err);
      setStatus('❌ Request failed');
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6 text-center">🚀 Push Notification Admin</h1>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <textarea
          placeholder="Enter message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <input
          type="text"
          placeholder="Redirect URL (optional)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="all">All Users</option>
          <option value="single">Single User</option>
          <option value="multiple">Multiple Users</option>
        </select>

        {/* Single user selection */}
        {type === 'single' && users.length > 0 && (
          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            required
            className="p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">-- Select User --</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </select>
        )}

        {/* Multiple user selection */}
        {type === 'multiple' && (
          <div className="border p-4 rounded-md bg-gray-50">
            <p className="font-semibold mb-2">Select Users:</p>
            {users.length === 0 ? (
              <p className="text-gray-400">Loading users...</p>
            ) : (
              users.map((u) => (
                <label
                  key={u._id}
                  className="flex items-center gap-2 mb-2 cursor-pointer hover:bg-gray-100 p-1 rounded"
                >
                  <input
                    type="checkbox"
                    value={u._id}
                    checked={selectedUsers.includes(u._id)}
                    onChange={handleUserSelect}
                    className="w-4 h-4 accent-blue-500"
                  />
                  <span>{u.name}</span>
                </label>
              ))
            )}
          </div>
        )}

        <button
          type="submit"
          className="bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition"
        >
          Send Notification
        </button>
      </form>

      {status && <p className="mt-4 font-medium">{status}</p>}
    </div>
  );
}