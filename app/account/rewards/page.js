"use client";
import { useEffect, useState } from "react";

export default function RewardsPage() {
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/rewards", { cache: "no-store" });
        const data = await res.json();
        if (res.ok) setRewards(data.rewards || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function redeem(id) {
    setMessage("");
    const res = await fetch("/api/rewards", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rewardId: id }) });
    const data = await res.json();
    if (res.ok) setMessage(`Redeemed: ${data.reward.name}`);
    else setMessage(data.error || "Failed to redeem");
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-amber-700 mb-4">Rewards</h1>
      {message && <p className="mb-3 text-sm text-amber-700">{message}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rewards.map((r) => (
            <div key={r.id} className="bg-white rounded-xl p-4 shadow">
              <p className="font-semibold">{r.name}</p>
              <p className="text-sm text-gray-600">Cost: {r.cost} points</p>
              <button onClick={() => redeem(r.id)} className="mt-2 bg-amber-500 text-white px-3 py-1 rounded hover:bg-amber-600">Redeem</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


