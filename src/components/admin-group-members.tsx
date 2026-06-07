"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminGroupMembers({
  groupId,
  members,
  allCars,
}: {
  groupId: number;
  members: { id: number; make: string; model: string }[];
  allCars: { id: number; make: string; model: string }[];
}) {
  const router = useRouter();
  const [carId, setCarId] = useState("");
  const memberIds = new Set(members.map((m) => m.id));
  const available = allCars.filter((c) => !memberIds.has(c.id));

  const add = async () => {
    if (!carId) return;
    const res = await fetch(`/api/groups/${groupId}/cars`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId: parseInt(carId, 10) }),
    });
    if (res.ok) {
      router.refresh();
      setCarId("");
    }
  };

  const remove = async (id: number) => {
    const res = await fetch(`/api/groups/${groupId}/cars?carId=${id}`, {
      method: "DELETE",
    });
    if (res.ok) router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <select
          className="flex-1 rounded border border-border bg-input px-2 py-1.5 text-sm"
          value={carId}
          onChange={(e) => setCarId(e.target.value)}
        >
          <option value="">Add car…</option>
          {available.map((c) => (
            <option key={c.id} value={c.id}>
              {c.make} {c.model}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={add}
          className="rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground"
        >
          Add
        </button>
      </div>
      <ul className="space-y-2">
        {members.map((m) => (
          <li
            key={m.id}
            className="flex items-center justify-between rounded border border-border px-3 py-2 text-sm"
          >
            <span>
              {m.make} {m.model}
            </span>
            <button
              type="button"
              onClick={() => remove(m.id)}
              className="text-red-500 hover:underline"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
