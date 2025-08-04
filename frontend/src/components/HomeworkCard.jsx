'use client';

import { useState } from 'react';

export default function HomeworkCard({ homework, userRole, onUpdateStatus, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(homework.status);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Shortlisted':
        return 'bg-green-100 text-green-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStatusUpdate = async () => {
    await onUpdateStatus(homework._id, selectedStatus);
    setIsEditing(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">{homework.title}</h3>
          <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
            📚 {homework.subject}
          </span>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(homework.status)}`}>
          {homework.status}
        </span>
      </div>
      
      <p className="text-gray-600 mb-4 line-clamp-3">{homework.description}</p>
      
      <div className="space-y-2 text-sm text-gray-500 mb-4">
        <div className="flex items-center">
          <span className="font-medium">📅 Due:</span>
          <span className="ml-2">{formatDate(homework.dueDate)}</span>
        </div>
        
        {homework.student && userRole === 'teacher' && (
          <div className="flex items-center">
            <span className="font-medium">🧑‍🎓 Student:</span>
            <span className="ml-2">{homework.student.name}</span>
          </div>
        )}
        
        <div className="flex items-center">
          <span className="font-medium">📤 Submitted:</span>
          <span className="ml-2">{formatDate(homework.submittedAt)}</span>
        </div>
        
        {homework.updatedBy && (
          <div className="flex items-center">
            <span className="font-medium">✏️ Updated by:</span>
            <span className="ml-2">{homework.updatedBy.name}</span>
          </div>
        )}
      </div>
      
      <div className="flex justify-between items-center pt-4 border-t">
        {userRole === 'teacher' && (
          <div className="flex items-center space-x-2">
            {isEditing ? (
              <>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="text-sm border border-gray-300 rounded px-2 py-1"
                >
                  <option value="Pending">Pending</option>
                  <option value="Shortlisted">Shortlisted</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <button
                  onClick={handleStatusUpdate}
                  className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded text-sm transition-colors"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition-colors"
              >
                Update Status
              </button>
            )}
          </div>
        )}
        
        <button
          onClick={() => onDelete(homework._id)}
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition-colors ml-auto"
        >
          Delete
        </button>
      </div>
    </div>
  );
}