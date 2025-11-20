"use client";
import { useState } from "react";

export default function SecurityPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) });
      const data = await res.json();
      if (res.ok) setMessage("Password updated."); else setMessage(data.error || "Failed to update");
    } catch {
      setMessage("Failed to update");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow">
      <h1 className="text-2xl font-bold text-amber-700 mb-4">Change Password</h1>
      {message && <p className="text-sm mb-3 text-amber-700">{message}</p>}
      <form onSubmit={onSubmit} className="space-y-4">
        <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" className="w-full border rounded-lg px-3 py-2" />
        <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password" className="w-full border rounded-lg px-3 py-2" />
        <button disabled={loading} className="w-full bg-amber-500 text-white py-2 rounded-lg hover:bg-amber-600">{loading ? "Saving..." : "Save"}</button>
      </form>
    </div>
  );
}


