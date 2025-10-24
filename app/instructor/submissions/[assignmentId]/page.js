'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useApi } from '@/app/hooks/useApi';

export default function ReviewSubmissionsPage() {
  const { apiCall } = useApi();
  const { assignmentId } = useParams();
  const router = useRouter();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedbacks, setFeedbacks] = useState({});

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const res = await apiCall(`${process.env.NEXT_PUBLIC_API_URL}/assignments`);
        if (!res.ok) throw new Error('Failed to fetch submissions');
        const data = await res.json();
        const filtered = data.filter(
          (item) => item.type === 'submission' && item.assignmentId === assignmentId
        );
        setSubmissions(filtered);
      } catch (err) {
        console.error(err);
        setError('Error loading submissions');
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [assignmentId, apiCall]);

  const updateStatus = async (id, status) => {
    try {
      await apiCall(`${process.env.NEXT_PUBLIC_API_URL}/assignments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          feedback: feedbacks[id] || '',
        }),
      });
      alert(`Submission ${status}`);
      setSubmissions((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status, feedback: feedbacks[id] } : s))
      );
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  const handleFeedbackChange = (id, value) => {
    setFeedbacks((prev) => ({ ...prev, [id]: value }));
  };

  if (loading)
    return (
      <div className="min-h-screen flex justify-center items-center text-gray-600">
        Loading submissions...
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen flex justify-center items-center text-red-500">{error}</div>
    );

  if (submissions.length === 0)
    return (
      <div className="min-h-screen flex justify-center items-center text-gray-600">
        No submissions found.
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900">Review Submissions</h1>

        <div className="space-y-6">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {sub.student || 'Unknown Student'}
                  </h2>
                  <p className="text-gray-500 text-sm">
                    Submitted at: {new Date(sub.submittedAt).toLocaleString()}
                  </p>
                  <a
                    href={sub.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm"
                  >
                    View Submitted Work
                  </a>
                </div>
                <span
                  className={`px-3 py-1 text-xs rounded-full ${
                    sub.status === 'accepted'
                      ? 'bg-green-100 text-green-700'
                      : sub.status === 'rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {sub.status || 'pending'}
                </span>
              </div>

              <div className="mt-4">
                <textarea
                  placeholder="Write feedback..."
                  className="w-full border rounded-lg p-2 text-sm text-gray-700 focus:ring focus:ring-blue-300"
                  rows={3}
                  value={feedbacks[sub.id] || sub.feedback || ''}
                  onChange={(e) => handleFeedbackChange(sub.id, e.target.value)}
                ></textarea>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => updateStatus(sub.id, 'accepted')}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Accept
                </button>
                <button
                  onClick={() => updateStatus(sub.id, 'rejected')}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
