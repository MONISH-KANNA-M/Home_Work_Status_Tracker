'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useRouter } from 'next/navigation';
import Navbar from '../components/Navbar';
import HomeworkCard from '../components/HomeworkCard';
import SubmitForm from '../components/SubmitForm';
import Modal from '../components/Modal';
import api from '../lib/api';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const { notifications, clearNotification } = useSocket();
  const router = useRouter();
  const [homework, setHomework] = useState([]);
  const [stats, setStats] = useState({ total: 0, Pending: 0, Shortlisted: 0, Rejected: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchHomework();
      fetchStats();
    }
  }, [user]);

  // Real-time updates for stats when notifications come in
  useEffect(() => {
    if (notifications.length > 0) {
      fetchStats();
      fetchHomework();
    }
  }, [notifications]);

  const fetchHomework = async () => {
    try {
      const response = await api.get('/homework');
      setHomework(response.data);
    } catch (error) {
      console.error('Error fetching homework:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/homework/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSubmitHomework = async (homeworkData) => {
    try {
      await api.post('/homework', homeworkData);
      fetchHomework();
      fetchStats();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error submitting homework:', error);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/homework/${id}`, { status });
      fetchHomework();
      fetchStats();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDeleteHomework = async (id) => {
    if (window.confirm('Are you sure you want to delete this homework?')) {
      try {
        await api.delete(`/homework/${id}`);
        fetchHomework();
        fetchStats();
      } catch (error) {
        console.error('Error deleting homework:', error);
      }
    }
  };

  if (loading || loadingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Real-time Notifications */}
      {notifications.length > 0 && (
        <div className="fixed top-20 right-4 z-50 space-y-2">
          {notifications.slice(-3).map((notification) => (
            <div
              key={notification.id}
              className="bg-green-500 text-white p-4 rounded-lg shadow-lg max-w-sm animate-slide-in"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-sm">{notification.message}</h4>
                  {notification.details && (
                    <div className="text-xs mt-1">
                      <p>🧑‍🎓 Student: {notification.details.student}</p>
                      <p>📚 Subject: {notification.details.subject}</p>
                      <p>✅ Status: {notification.details.status}</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => clearNotification(notification.id)}
                  className="text-white hover:text-gray-200"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Dashboard Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              {user.role === 'student' ? '🧑‍🎓 Student Dashboard' : '🧑‍🏫 Teacher Dashboard'}
            </h1>
            <p className="text-gray-600 mt-2">Welcome back, {user.name}!</p>
          </div>
          
          {user.role === 'student' && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              📝 Submit Homework
            </button>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-gray-600">Total Tasks</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-2xl font-bold text-yellow-600">{stats.Pending}</div>
            <div className="text-gray-600">Pending</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-2xl font-bold text-green-600">{stats.Shortlisted}</div>
            <div className="text-gray-600">Shortlisted</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-2xl font-bold text-red-600">{stats.Rejected}</div>
            <div className="text-gray-600">Rejected</div>
          </div>
        </div>

        {/* Real-time Feed for Teachers */}
        {user.role === 'teacher' && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <h3 className="text-lg font-semibold">🚨 Real-Time Update: Student Submissions</h3>
            </div>
            <p className="text-gray-600 mb-4">
              📥 Live feed activated. All student submissions are synced instantly across your dashboard.
            </p>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-blue-800">
                ✅ <strong>Note:</strong> This update is synced in real-time. No refresh required. 
                You can monitor submission times, check homework status, and mark progress instantly.
              </p>
            </div>
          </div>
        )}

        {/* Homework Grid */}
        {homework.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No homework tasks yet</h3>
            <p className="text-gray-500 mb-6">
              {user.role === 'student' 
                ? 'Submit your first homework assignment to get started!'
                : 'Students haven\'t submitted any homework yet.'
              }
            </p>
            {user.role === 'student' && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                📝 Submit First Homework
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {homework.map((hw) => (
              <HomeworkCard
                key={hw._id}
                homework={hw}
                userRole={user.role}
                onUpdateStatus={handleUpdateStatus}
                onDelete={handleDeleteHomework}
              />
            ))}
          </div>
        )}

        {/* Submit Homework Modal */}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <SubmitForm onSubmit={handleSubmitHomework} onCancel={() => setIsModalOpen(false)} />
        </Modal>
      </div>
    </div>
  );
}