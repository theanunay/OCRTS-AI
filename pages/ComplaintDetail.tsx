
import React, { useEffect, useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
import { doc, getDoc, updateDoc, arrayUnion, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Complaint, ComplaintStatus, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, Cpu, Shield, AlertCircle, Copy, Check, Clock, Activity, CheckCircleIcon } from 'lucide-react';

export const ComplaintDetail: React.FC = () => {
  const { id } = ReactRouterDOM.useParams<{ id: string }>();
  const navigate = ReactRouterDOM.useNavigate();
  const { userProfile } = useAuth();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  
  // Status Update State
  const [newStatus, setNewStatus] = useState<ComplaintStatus | ''>('');
  const [policeNote, setPoliceNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchComplaint = async () => {
      if (!id) return;
      const docRef = doc(db, 'complaints', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data() as Complaint;
        // Sort history newest first
        if (data.history) {
          data.history.sort((a, b) => b.updatedAt?.seconds - a.updatedAt?.seconds);
        }
        setComplaint({ id: docSnap.id, ...data });
        setNewStatus(data.status);
      } else {
        navigate('/dashboard');
      }
      setLoading(false);
    };
    fetchComplaint();
  }, [id, navigate]);

  const handleCopyId = () => {
    if (complaint?.id) {
        navigator.clipboard.writeText(complaint.id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleAnalyze = async () => {
    if (!complaint) return;
    setAnalyzing(true);
    try {
      // FIX: Changed hardcoded localhost URL to a relative path
      const response = await fetch('/api/analyze-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: complaint.description })
      });
      
      const analysisData = await response.json();
      
      if (!response.ok) {
        const message = analysisData.error || `Request failed with status: ${response.status}`;
        throw new Error(message);
      }
      
      const docRef = doc(db, 'complaints', complaint.id);
      await updateDoc(docRef, {
        aiAnalysis: {
          ...analysisData,
          analyzedAt: new Date().toISOString()
        }
      });

      setComplaint(prev => prev ? ({
        ...prev,
        aiAnalysis: {
          ...analysisData,
          analyzedAt: new Date().toISOString()
        }
      }) : null);

    } catch (error) {
      console.error("AI Analysis failed", error);
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
      // FIX: Improved error message for better user feedback
      alert(`AI Analysis Failed: ${errorMessage}\n\nThis could be due to a network issue, an invalid API key, or a problem with the AI service. Please try again later.`);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleUpdate = async () => {
    if (!complaint || !id || !newStatus || !userProfile) return;

    if (newStatus === complaint.status && !policeNote.trim()) {
        alert("Please change the status or add a note to update.");
        return;
    }

    try {
        const docRef = doc(db, 'complaints', id);
        const historyEntry = {
            status: newStatus,
            notes: policeNote.trim() || 'Status updated.',
            // FIX: serverTimestamp() is not supported inside arrays (arrayUnion). Using new Date().
            updatedAt: new Date(),
            updatedBy: userProfile.displayName || userProfile.email,
        };

        await updateDoc(docRef, {
            status: newStatus,
            policeNotes: policeNote, // Keep latest note easily accessible
            updatedAt: serverTimestamp(),
            history: arrayUnion(historyEntry)
        });
        
        // Optimistically update local state to reflect changes instantly
        setComplaint(prev => prev ? ({
            ...prev,
            status: newStatus,
            policeNotes: policeNote,
            history: [historyEntry, ...(prev.history || [])] // Add to start of history
        }) : null);
        
        setPoliceNote('');
        alert("Complaint updated successfully");

    } catch (e) {
        console.error("Update failed", e);
        alert("Failed to update complaint. Check console for details.");
    }
  }

  if (loading) return <div className="text-center py-12">Loading...</div>;
  if (!complaint) return <div className="text-center py-12">Complaint not found</div>;

  const canManage = userProfile?.role === UserRole.POLICE || userProfile?.role === UserRole.ADMIN;

  const StatusIcon = ({ status }: { status: ComplaintStatus }) => {
    switch(status) {
      case ComplaintStatus.PROCESSING: return <Activity className="w-5 h-5 text-blue-500" />;
      case ComplaintStatus.RESOLVED: return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      case ComplaintStatus.DISMISSED: return <Shield className="w-5 h-5 text-gray-500" />;
      default: return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <button onClick={() => navigate(-1)} className="flex items-center text-indigo-600 hover:text-indigo-800">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </button>
        <div className="flex items-center space-x-2 text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            <span>ID: <span className="font-mono text-gray-700">{complaint.id.slice(0, 12)}...</span></span>
            <button onClick={handleCopyId} className="hover:text-indigo-600 focus:outline-none" title="Copy ID">
                {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details & Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-start bg-gray-50 border-b">
              <div>
                <h3 className="text-xl leading-6 font-bold text-gray-900">{complaint.title}</h3>
                <p className="mt-1 max-w-2xl text-sm text-gray-500">Reported by: {complaint.reporterEmail}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                complaint.status === ComplaintStatus.RESOLVED ? 'bg-green-100 text-green-800' : 
                complaint.status === ComplaintStatus.PROCESSING ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {complaint.status}
              </span>
            </div>
            <div className="px-4 py-5 sm:px-6">
              <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Severity</dt>
                  <dd className={`mt-1 text-sm font-semibold ${
                      complaint.severity === 'Critical' ? 'text-red-600' : 
                      complaint.severity === 'High' ? 'text-orange-600' : 'text-gray-900'
                  }`}>{complaint.severity}</dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Location</dt>
                  <dd className="mt-1 text-sm text-gray-900">{complaint.location}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-gray-500">Description</dt>
                  <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap bg-gray-50 p-3 rounded border border-gray-100">{complaint.description}</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* AI Analysis Section */}
          {canManage && (
            <div className="bg-white shadow rounded-lg">
              <div className="bg-indigo-50 border-b border-indigo-200 p-4 flex items-center justify-between">
                <h4 className="flex items-center text-indigo-900 font-semibold">
                  <Cpu className="w-5 h-5 mr-2" /> AI Analysis
                </h4>
                {!complaint.aiAnalysis && (
                  <button onClick={handleAnalyze} disabled={analyzing} className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700 disabled:opacity-50">
                    {analyzing ? 'Analyzing...' : 'Analyze with Gemini'}
                  </button>
                )}
              </div>
              <div className="p-4">
                {complaint.aiAnalysis ? (
                  <div className="space-y-3 text-sm">
                     <p><span className="font-bold">Category:</span> {complaint.aiAnalysis.category}</p>
                     <p><span className="font-bold">Summary:</span> {complaint.aiAnalysis.summary}</p>
                     <div>
                        <span className="font-bold">Key Entities:</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                            {complaint.aiAnalysis.entities.map((e, i) => (
                                <span key={i} className="bg-gray-200 text-gray-800 px-2 py-0.5 rounded text-xs">{e}</span>
                            ))}
                        </div>
                     </div>
                     <div>
                        <span className="font-bold">Recommended Steps:</span>
                        <ul className="list-disc list-inside mt-1 space-y-1 text-gray-600">
                            {complaint.aiAnalysis.nextSteps.map((step, i) => (
                                <li key={i}>{step}</li>
                            ))}
                        </ul>
                     </div>
                     <p className="text-xs text-gray-400 mt-2">Analyzed at: {new Date(complaint.aiAnalysis.analyzedAt).toLocaleString()}</p>
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">No analysis performed yet.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Status & History */}
        <div className="space-y-6">
          {/* Police Management Section */}
          {canManage && (
             <div className="bg-white shadow rounded-lg">
                <div className="p-4 bg-gray-50 border-b">
                    <h4 className="flex items-center text-gray-900 font-semibold">
                      <Shield className="w-5 h-5 mr-2" /> Investigation Updates
                    </h4>
                </div>
                <div className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Update Status</label>
                        <select 
                            value={newStatus} 
                            onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border"
                        >
                            <option value={ComplaintStatus.PENDING}>Pending</option>
                            <option value={ComplaintStatus.PROCESSING}>Processing</option>
                            <option value={ComplaintStatus.RESOLVED}>Resolved</option>
                            <option value={ComplaintStatus.DISMISSED}>Dismissed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Notes for this update</label>
                        <textarea 
                            rows={3}
                            value={policeNote}
                            onChange={(e) => setPoliceNote(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            placeholder="Add notes regarding the investigation..."
                        />
                    </div>
                    <button onClick={handleUpdate} className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        Update Record
                    </button>
                </div>
             </div>
          )}

          {/* Status History */}
          <div className="bg-white shadow rounded-lg">
            <div className="p-4 bg-gray-50 border-b">
              <h4 className="font-semibold text-gray-900">Status History</h4>
            </div>
            <div className="p-4">
              <ul className="space-y-4">
                {complaint.history && complaint.history.length > 0 ? (
                  complaint.history.map((item, index) => (
                    <li key={index} className="flex space-x-3">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                          <StatusIcon status={item.status} />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-gray-900">{item.status}</p>
                        <p className="text-sm text-gray-500 italic">"{item.notes}"</p>
                        <p className="text-xs text-gray-400 mt-1">
                          by {item.updatedBy} on {item.updatedAt ? new Date(item.updatedAt.toDate ? item.updatedAt.toDate() : item.updatedAt).toLocaleString() : 'Unknown Date'}
                        </p>
                      </div>
                    </li>
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No history found.</p>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
