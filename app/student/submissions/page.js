'use client';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';

export default function StudentSubmissions() {
  const { data: session } = useSession();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/assignments`);
        const data = await res.json();
        const filtered = data.filter(
          (s) => s.type === 'submission' && s.student === session?.user?.name
        );
        setSubmissions(filtered);
      } catch (err) {
        console.error('Error fetching submissions', err);
      } finally {
        setLoading(false);
      }
    };
    if (session) fetchSubmissions();
  }, [session]);

  if (loading)
    return (
      <div className="min-h-screen flex justify-center items-center">
        <p>Loading submissions...</p>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Submissions</h1>
        {submissions.length === 0 ? (
          <p className="text-gray-600">No submissions yet.</p>
        ) : (
          <div className="space-y-4">
            {submissions.map((s) => (
              <div
                key={s.id}
                className="border rounded-lg p-4 flex flex-col sm:flex-row justify-between sm:items-center"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    Assignment ID: {s.assignmentId}
                  </p>
                  <p className="text-sm text-gray-600">
                    Submitted: {new Date(s.submittedAt).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    Link: <a href={s.link} className="text-blue-600 underline" target="_blank">{s.link}</a>
                  </p>
                  <p className="text-sm mt-1">
                    Status: <span className={`font-semibold ${s.status === 'accepted' ? 'text-green-600' : s.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'}`}>{s.status}</span>
                  </p>
                  {s.feedback && (
                    <p className="text-sm text-gray-700 mt-1">
                      Feedback: {s.feedback}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
