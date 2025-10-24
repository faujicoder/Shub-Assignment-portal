'use client';
import { useEffect, useState } from 'react';
import { useApi } from '@/app/hooks/useApi';

export default function StudentDashboard() {
  const { apiCall } = useApi();
  const [assignments, setAssignments] = useState([]);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await apiCall(`${process.env.NEXT_PUBLIC_API_URL}/assignments`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const data = await res.json();
        console.log("Assignments:", data);
        setAssignments(data);
      } catch (error) {
        console.error("Failed to fetch assignments:", error);
      }
    };
    fetchAssignments();
  }, [apiCall]);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Student Dashboard</h1>
      {assignments.length === 0 ? (
        <p className="text-center text-gray-600">No assignments found</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assignments.map((a) => (
            <div
              key={a.id}
              className="bg-white p-6 rounded-xl shadow hover:shadow-md transition-shadow"
            >
              <h2 className="text-xl font-semibold mb-2">{a.title}</h2>
              <p className="text-gray-600 mb-2">{a.description}</p>
              <p className="text-sm text-gray-500">Due: {a.dueDate}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
