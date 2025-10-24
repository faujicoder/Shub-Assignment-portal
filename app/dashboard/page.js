'use client';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { useApi } from '../hooks/useApi';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
  const { data: session, status } = useSession();
  console.log('Session:', session);
  const { apiCall } = useApi();
  const [assignments, setAssignments] = useState([]);
  const [analytics, setAnalytics] = useState({ pending: 0, accepted: 0, rejected: 0 });
  const [studentStats, setStudentStats] = useState({ total: 0, submitted: 0, pending: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const res = await apiCall(`${process.env.NEXT_PUBLIC_API_URL}/assignments`);
        if (!res.ok) throw new Error('Failed to fetch assignments');
        const data = await res.json();
        setAssignments(data || []);
      } catch (err) {
        setError('Error fetching assignments');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const fetchAnalytics = async () => {
      if (session?.user?.role === 'instructor') {
        try {
          const res = await apiCall(`${process.env.NEXT_PUBLIC_API_URL}/assignments`);
          if (!res.ok) throw new Error('Failed to fetch analytics');
          const data = await res.json();
          const submissions = data.filter(item => item.type === 'submission');
          const pending = submissions.filter(s => s.status === 'pending').length;
          const accepted = submissions.filter(s => s.status === 'accepted').length;
          const rejected = submissions.filter(s => s.status === 'rejected').length;
          setAnalytics({ pending, accepted, rejected });
        } catch (err) {
          setError('Error fetching analytics');
          console.error(err);
        }
      }
    };

    const fetchStudentStats = async () => {
      if (session?.user?.role === 'student') {
        try {
          const res = await apiCall(`${process.env.NEXT_PUBLIC_API_URL}/assignments`);
          if (!res.ok) throw new Error('Failed to fetch student stats');
          const data = await res.json();
          const assignmentsData = data.filter(item => item.type === 'assignment');
          const submissions = data.filter(
            item => item.type === 'submission' && item.student === session.user.name
          );
          const total = assignmentsData.length;
          const submitted = submissions.length;
          const pending = submissions.filter(s => s.status === 'pending').length;
          setStudentStats({ total, submitted, pending });
        } catch (err) {
          console.error('Error fetching student stats:', err);
        }
      }
    };

    if (status === 'authenticated') {
      fetchAssignments();
      fetchAnalytics();
      fetchStudentStats();
    }
  }, [session, status, apiCall]);

  const pieData = {
    labels: ['Pending', 'Accepted', 'Rejected'],
    datasets: [
      {
        data: [analytics.pending, analytics.accepted, analytics.rejected],
        backgroundColor: ['#F59E0B', '#10B981', '#EF4444'],
        hoverBackgroundColor: ['#D97706', '#059669', '#DC2626'],
        borderWidth: 2,
        borderColor: '#ffffff',
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: { size: 12, weight: '500' },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#ffffff',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      },
    },
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Please Log In</h3>
          <p className="text-gray-600">You need to be logged in to access the dashboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-100 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {session.user.username || session.user.name || 'User'}!
            </h1>
            <p className="text-gray-600">
              {session.user.role === 'instructor'
                ? 'Manage your assignments and review student submissions'
                : 'Track your assignments and submissions'}
            </p>
          </div>
        </div>

        {/* Instructor Dashboard */}
        {session?.user?.role === 'instructor' && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Submission Analytics</h2>
            <div className="h-64">
              <Pie data={pieData} options={pieOptions} />
            </div>
          </div>
        )}

        {/* Student Dashboard */}
        {session?.user?.role === 'student' && (
          <div className="space-y-8">
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <p className="text-sm text-gray-600">Total Assignments</p>
                <p className="text-2xl font-bold text-gray-900">
                  {assignments.filter(a => a.type === 'assignment').length}
                </p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <p className="text-sm text-gray-600">Submitted</p>
                <p className="text-2xl font-bold text-green-600">{studentStats.submitted}</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{studentStats.pending}</p>
              </div>
            </div>
          </div>
        )}

        {/* Assignments Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Available Assignments</h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid gap-6">
              {assignments
                .filter(a => a.type === 'assignment')
                .map((assignment, index) => (
                  <div
                    key={assignment.id || `${assignment.title}-${index}`}
                    className="border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all duration-200"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                          {assignment.title}
                        </h3>
                        <p className="text-gray-600 mb-3">{assignment.description}</p>
                        <div className="text-sm text-gray-500">
                          Due: {new Date(assignment.deadline).toLocaleString()}
                        </div>
                      </div>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                        Active
                      </span>
                    </div>

                    {session?.user?.role === 'student' ? (
                      <div className="flex gap-3">
                        <Link
                          href={`/student/submit/${assignment.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
                        >
                          Submit Assignment
                        </Link>
                        <Link
                          href="/student/submissions"
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
                        >
                          View My Submissions
                        </Link>
                      </div>
                    ) : (
                      <Link
                        href={`/instructor/submissions/${assignment.id}`}
                        className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                      >
                        View Submissions
                      </Link>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
