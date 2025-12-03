
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole, Complaint, ComplaintStatus } from '../types';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import * as ReactRouterDOM from 'react-router-dom';
import { Plus, Search, FileText } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user, userProfile } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState('Low');

  // Search State for Police
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user || !userProfile) return;

    let q;
    // FIX: Removed 'orderBy' from the Firestore query to prevent "Requires Index" error.
    // We will sort the results in JavaScript instead.
    if (userProfile.role === UserRole.CITIZEN) {
      q = query(
        collection(db, 'complaints'), 
        where('userId', '==', user.uid)
      );
    } else {
      // Police/Admin see all
      q = query(
        collection(db, 'complaints')
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Complaint[];

      // Client-side sorting (Newest first)
      data.sort((a, b) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateB - dateA;
      });

      setComplaints(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching complaints:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, userProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      await addDoc(collection(db, 'complaints'), {
        userId: user.uid,
        reporterEmail: user.email,
        title,
        description,
        location,
        severity,
        status: ComplaintStatus.PENDING,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        history: [
          {
            status: ComplaintStatus.PENDING,
            notes: 'Complaint filed by citizen.',
            // FIX: serverTimestamp() is not supported inside arrays. Using new Date() instead.
            updatedAt: new Date(),
            updatedBy: user.displayName || user.email,
          }
        ]
      });
      setShowForm(false);
      setTitle('');
      setDescription('');
      setLocation('');
    } catch (error) {
      console.error("Error adding complaint:", error);
      alert("Failed to submit complaint. Please try again.");
    }
  };

  const filteredComplaints = complaints.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch(status) {
      case ComplaintStatus.RESOLVED: return 'bg-green-100 text-green-800';
      case ComplaintStatus.PROCESSING: return 'bg-blue-100 text-blue-800';
      case ComplaintStatus.DISMISSED: return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {userProfile?.displayName || 'User'}
          </h1>
          <p className="mt-1 text-md text-gray-500">
            {userProfile?.role === UserRole.CITIZEN ? 'Here are your submitted complaints.' : 'You are viewing the central crime database.'}
          </p>
        </div>
        {userProfile?.role === UserRole.CITIZEN && (
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            File Complaint
          </button>
        )}
      </div>

      {userProfile?.role !== UserRole.CITIZEN && (
        <div className="relative rounded-md shadow-sm">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md p-3 border"
            placeholder="Search by title or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      )}

      {showForm && (
        <div className="bg-white shadow sm:rounded-lg p-6 border border-gray-200 animate-fade-in">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">New Complaint</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <input required type="text" value={location} onChange={e => setLocation(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Severity</label>
                <select value={severity} onChange={e => setSeverity(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea required rows={4} value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
            <div className="flex justify-end space-x-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700">Submit</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">Loading complaints...</div>
      ) : filteredComplaints.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No complaints found</h3>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredComplaints.map((complaint) => (
              <li key={complaint.id}>
                <ReactRouterDOM.Link to={`/complaint/${complaint.id}`} className="block hover:bg-gray-50">
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-indigo-600 truncate">{complaint.title}</p>
                      <div className="ml-2 flex-shrink-0 flex">
                        <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(complaint.status)}`}>
                          {complaint.status}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          Severity: {complaint.severity}
                        </p>
                        <p className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0 sm:ml-6">
                           Location: {complaint.location}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>ID: {complaint.id.slice(0, 8)}...</p>
                      </div>
                    </div>
                  </div>
                </ReactRouterDOM.Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
