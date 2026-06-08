"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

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
  const [error, setError] = useState("");
  const memberIds = new Set(members.map((m) => m.id));
  const available = allCars.filter((c) => !memberIds.has(c.id));

  const add = async () => {
    if (!carId) return;
    setError("");
    const res = await fetch(`/api/groups/${groupId}/cars`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId: parseInt(carId, 10) }),
    });
    if (res.ok) {
      router.refresh();
      setCarId("");
    } else {
      setError("Could not add car");
    }
  };

  const remove = async (id: number) => {
    setError("");
    const res = await fetch(`/api/groups/${groupId}/cars?carId=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.refresh();
    } else {
      setError("Could not remove car");
    }
  };

  return (
    <div className="space-y-4">
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex gap-2">
        <Select
          className="flex-1"
          value={carId}
          onChange={(e) => setCarId(e.target.value)}
        >
          <option value="">Add car…</option>
          {available.map((c) => (
            <option key={c.id} value={c.id}>
              {c.make} {c.model}
            </option>
          ))}
        </Select>
        <Button type="button" size="sm" onClick={add}>
          Add
        </Button>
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
