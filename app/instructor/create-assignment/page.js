'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CreateAssignment() {
  const router = useRouter();
  const [form, setForm] = useState({ title: '', description: '', deadline: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newAssignment = { ...form, type: 'assignment' };
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAssignment),
    });
    if (res.ok) router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4">Create Assignment</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            className="w-full border px-3 py-2 rounded"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            placeholder="Description"
            className="w-full border px-3 py-2 rounded"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <input
            type="datetime-local"
            className="w-full border px-3 py-2 rounded"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
          />
          <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg">
            Create Assignment
          </button>
        </form>
      </div>
    </div>
  );
}
