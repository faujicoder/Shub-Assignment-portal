'use client';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

export default function SubmitAssignment() {
  const { assignmentId } = useParams();
  const { data: session } = useSession();
  const router = useRouter();

  const [link, setLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!link) {
      setError('Please enter a submission link.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId,
          student: session?.user?.name || 'Unknown Student',
          link,
          status: 'pending',
          feedback: '',
          submittedAt: new Date().toISOString(),
          type: 'submission',
        }),
      });

      if (!res.ok) throw new Error('Submission failed');
      setSuccess('Assignment submitted successfully!');
      setTimeout(() => router.push('/student/submissions'), 1500);
    } catch (err) {
      console.error(err);
      setError('Error submitting assignment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Submit Assignment</h1>
        <form onSubmit={handleSubmit}>
          <label className="block mb-2 text-sm font-medium text-gray-700">
            Submission Link (GitHub / Google Drive / etc.)
          </label>
          <input
            type="url"
            placeholder="https://github.com/yourproject"
            className="w-full p-2 border rounded-md mb-4"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          {error && <p className="text-red-600 mb-3 text-sm">{error}</p>}
          {success && <p className="text-green-600 mb-3 text-sm">{success}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>
        </form>
      </div>
    </div>
  );
}
