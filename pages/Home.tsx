
import React, { useEffect, useState } from 'react';
import { collection, query, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Activity, CheckCircle, Clock, FileText, Shield, AlertTriangle } from 'lucide-react';
import { ComplaintStatus } from '../types';
import * as ReactRouterDOM from 'react-router-dom';

export const Home: React.FC = () => {
  const navigate = ReactRouterDOM.useNavigate();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    resolved: 0,
    dismissed: 0
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const q = query(collection(db, 'complaints'));
        const querySnapshot = await getDocs(q);
        
        const newStats = {
          total: querySnapshot.size,
          pending: 0,
          processing: 0,
          resolved: 0,
          dismissed: 0
        };

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.status === ComplaintStatus.PENDING) newStats.pending++;
          else if (data.status === ComplaintStatus.PROCESSING) newStats.processing++;
          else if (data.status === ComplaintStatus.RESOLVED) newStats.resolved++;
          else if (data.status === ComplaintStatus.DISMISSED) newStats.dismissed++;
        });

        setStats(newStats);
      } catch (error) {
        console.error("Error fetching public stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const pieData = [
    { name: 'Pending Review', value: stats.pending, color: '#F59E0B' }, // Yellow
    { name: 'Investigation In Progress', value: stats.processing, color: '#3B82F6' }, // Blue
    { name: 'Cases Resolved', value: stats.resolved, color: '#10B981' }, // Green
    { name: 'Dismissed', value: stats.dismissed, color: '#9CA3AF' }, // Gray
  ].filter(d => d.value > 0);

  const activeCases = stats.pending + stats.processing;
  const resolutionRate = stats.total > 0 ? ((stats.resolved / stats.total) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-10">
        <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl sm:tracking-tight lg:text-6xl">
          Online Crime Reporting <span className="text-indigo-600">& Tracking</span>
        </h1>
        <p className="max-w-3xl mx-auto text-xl text-gray-500">
          A transparent, secure, and AI-powered platform bridging the gap between citizens and law enforcement. 
          Report incidents securely and trust our commitment to justice.
        </p>
        <div className="flex justify-center gap-4">
          <button onClick={() => navigate('/login')} className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 shadow-lg transition-all">
            File a Complaint
          </button>
          <button onClick={() => navigate('/register')} className="bg-white text-indigo-600 border border-indigo-200 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-all">
            Create Account
          </button>
        </div>
      </div>

      {/* Transparency Dashboard */}
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
        <div className="bg-gray-900 px-6 py-5 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <Shield className="w-6 h-6 mr-2 text-indigo-400" /> 
              Transparency Report
            </h2>
            <span className="text-gray-400 text-sm flex items-center">
              <Activity className="w-4 h-4 mr-1" /> Live System Data
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading transparency data...</div>
        ) : (
          <div className="p-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="bg-blue-50 rounded-xl p-6 border border-blue-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-blue-600 uppercase tracking-wide">Active Investigations</p>
                  <p className="text-3xl font-extrabold text-gray-900 mt-2">{activeCases}</p>
                  <p className="text-xs text-gray-500 mt-1">Pending & Processing</p>
                </div>
                <div className="bg-blue-200 p-3 rounded-full text-blue-700">
                  <Activity className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-green-50 rounded-xl p-6 border border-green-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-green-600 uppercase tracking-wide">Cases Resolved</p>
                  <p className="text-3xl font-extrabold text-gray-900 mt-2">{stats.resolved}</p>
                  <p className="text-xs text-gray-500 mt-1">Successfully Closed</p>
                </div>
                <div className="bg-green-200 p-3 rounded-full text-green-700">
                  <CheckCircle className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-indigo-50 rounded-xl p-6 border border-indigo-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-indigo-600 uppercase tracking-wide">Resolution Rate</p>
                  <p className="text-3xl font-extrabold text-gray-900 mt-2">{resolutionRate}%</p>
                  <p className="text-xs text-gray-500 mt-1">Of Total Reports Filed</p>
                </div>
                <div className="bg-indigo-200 p-3 rounded-full text-indigo-700">
                  <FileText className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Pie Chart */}
              <div className="h-80 w-full relative">
                <h3 className="text-lg font-bold text-gray-800 text-center mb-4">Current Case Distribution</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Text Overlay */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none mt-4">
                  <span className="text-3xl font-bold text-gray-900 block">{stats.total}</span>
                  <span className="text-xs text-gray-500 uppercase font-semibold">Total Reports</span>
                </div>
              </div>

              {/* Status Descriptions */}
              <div className="space-y-4">
                 <h3 className="text-lg font-bold text-gray-800 mb-4">Status Definitions</h3>
                 <div className="flex items-start">
                    <div className="flex-shrink-0">
                       <Clock className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div className="ml-4">
                       <p className="text-md font-medium text-gray-900">Pending Review ({stats.pending})</p>
                       <p className="text-sm text-gray-500">Complaint has been filed and is awaiting initial assessment by an officer.</p>
                    </div>
                 </div>
                 <div className="flex items-start">
                    <div className="flex-shrink-0">
                       <Activity className="w-6 h-6 text-blue-500" />
                    </div>
                    <div className="ml-4">
                       <p className="text-md font-medium text-gray-900">In Progress ({stats.processing})</p>
                       <p className="text-sm text-gray-500">Active investigation is underway. Officers are collecting evidence and verifying details.</p>
                    </div>
                 </div>
                 <div className="flex items-start">
                    <div className="flex-shrink-0">
                       <CheckCircle className="w-6 h-6 text-green-500" />
                    </div>
                    <div className="ml-4">
                       <p className="text-md font-medium text-gray-900">Resolved ({stats.resolved})</p>
                       <p className="text-sm text-gray-500">Investigation concluded. Final report has been filed and necessary actions taken.</p>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Trust Badge Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center pt-8">
        <div>
           <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-md bg-indigo-500 text-white mb-4">
             <Shield className="h-6 w-6" />
           </div>
           <h3 className="text-lg font-medium text-gray-900">Secure & Confidential</h3>
           <p className="mt-2 text-base text-gray-500">Your data is encrypted. We prioritize the safety and anonymity of our reporters.</p>
        </div>
        <div>
           <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-md bg-indigo-500 text-white mb-4">
             <Activity className="h-6 w-6" />
           </div>
           <h3 className="text-lg font-medium text-gray-900">AI-Powered Analysis</h3>
           <p className="mt-2 text-base text-gray-500">Google Gemini AI assists officers in categorizing and prioritizing critical cases faster.</p>
        </div>
        <div>
           <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-md bg-indigo-500 text-white mb-4">
             <FileText className="h-6 w-6" />
           </div>
           <h3 className="text-lg font-medium text-gray-900">Real-time Updates</h3>
           <p className="mt-2 text-base text-gray-500">Track the lifecycle of your complaint from submission to resolution instantly.</p>
        </div>
      </div>
    </div>
  );
};
