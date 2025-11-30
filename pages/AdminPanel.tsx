

import React, { useEffect, useState } from 'react';
import { collection, getDocs, doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
// FIX: Switched to a namespace import for `firebase/app` to resolve module export errors.
import * as firebaseApp from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, firebaseConfig } from '../firebase';
import { UserProfile, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { Users, Trash2, ShieldCheck, UserPlus, Shield, Edit } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export const AdminPanel: React.FC = () => {
  const { userProfile } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [roleStats, setRoleStats] = useState<{name: string, value: number}[]>([]);
  const [loading, setLoading] = useState(true);

  // User Creation Form State
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>(UserRole.POLICE);
  const [creatingUser, setCreatingUser] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createSuccess, setCreateSuccess] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const userList = querySnapshot.docs.map(doc => doc.data() as UserProfile);
      setUsers(userList);
      
      const citizenCount = userList.filter(u => u.role === UserRole.CITIZEN).length;
      const policeCount = userList.filter(u => u.role === UserRole.POLICE).length;
      const adminCount = userList.filter(u => u.role === UserRole.ADMIN).length;
      
      setRoleStats([
          { name: 'Citizens', value: citizenCount },
          { name: 'Police', value: policeCount },
          { name: 'Admins', value: adminCount },
      ]);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (uid: string, newRole: UserRole) => {
    if(window.confirm(`Are you sure you want to change this user's role to ${newRole.toUpperCase()}?`)) {
        try {
          await updateDoc(doc(db, 'users', uid), { role: newRole });
          fetchUsers();
        } catch (error) {
          alert("Error updating user role.");
          console.error(error);
        }
    }
  };

  const handleDelete = async (uid: string) => {
     if(window.confirm("This will remove the user's profile and roles from the database.\n\nNOTE: This does NOT delete their login account. That must be done from the Firebase Authentication console.\n\nProceed?")) {
        try {
          await deleteDoc(doc(db, 'users', uid));
          fetchUsers();
        } catch (error) {
          alert("Error deleting user profile. Check console and security rules.");
          console.error(error);
        }
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    setCreateError('');
    setCreateSuccess('');

    const appName = `SecondaryApp-${Date.now()}`;
    // FIX: Replaced direct `initializeApp` call with a call on the namespace import.
    const secondaryApp = firebaseApp.initializeApp(firebaseConfig, appName);
    const secondaryAuth = getAuth(secondaryApp);

    try {
        const userCredential = await createUserWithEmailAndPassword(secondaryAuth, newUserEmail, newUserPassword);
        const newUser = userCredential.user;

        await setDoc(doc(db, 'users', newUser.uid), {
            uid: newUser.uid,
            email: newUserEmail,
            displayName: newUserName,
            role: newUserRole
        });

        await signOut(secondaryAuth);
        
        setCreateSuccess(`User ${newUserName} created successfully with role ${newUserRole.toUpperCase()}.`);
        setNewUserName('');
        setNewUserEmail('');
        setNewUserPassword('');
        fetchUsers();

    } catch (error: any) {
        setCreateError(`An unexpected error occurred: ${error.message}`);
    } finally {
        // FIX: Replaced direct `deleteApp` call with a call on the namespace import.
        try { await firebaseApp.deleteApp(secondaryApp); } catch(e) { console.log("Cleanup error", e); }
        setCreatingUser(false);
    }
  };

  const COLORS = ['#10B981', '#3B82F6', '#6366F1'];

  return (
    <div className="space-y-8 pb-10">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Admin Control Panel</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <div className="lg:col-span-1 space-y-8">
            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">System Demographics</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={roleStats}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                                label
                            >
                                {roleStats.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="flex justify-center space-x-4 text-sm">
                    <div className="flex items-center"><span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span> Citizen</div>
                    <div className="flex items-center"><span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span> Police</div>
                    <div className="flex items-center"><span className="w-3 h-3 bg-indigo-500 rounded-full mr-2"></span> Admin</div>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6 border-t-4 border-indigo-600">
                <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <UserPlus className="w-5 h-5 mr-2 text-indigo-600" />
                    Create New User
                </h3>
                {createError && <div className="mb-4 bg-red-50 text-red-600 text-sm p-3 rounded">{createError}</div>}
                {createSuccess && <div className="mb-4 bg-green-50 text-green-600 text-sm p-3 rounded">{createSuccess}</div>}
                
                <form onSubmit={handleCreateUser} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input 
                            type="text" required 
                            value={newUserName} onChange={e => setNewUserName(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Official Email</label>
                        <input 
                            type="email" required 
                            value={newUserEmail} onChange={e => setNewUserEmail(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Temporary Password</label>
                        <input 
                            type="password" required 
                            value={newUserPassword} onChange={e => setNewUserPassword(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Assign Role</label>
                        <select
                            value={newUserRole}
                            onChange={e => setNewUserRole(e.target.value as UserRole)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
                        >
                            <option value={UserRole.POLICE}>Police</option>
                            <option value={UserRole.ADMIN}>Admin</option>
                        </select>
                    </div>
                    <button 
                        type="submit" 
                        disabled={creatingUser}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                        {creatingUser ? 'Creating Record...' : 'Create User Account'}
                    </button>
                </form>
            </div>
        </div>

        <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                        <Users className="w-5 h-5 mr-2 text-gray-500" /> 
                        Personnel & User Management
                    </h3>
                    <span className="text-sm text-gray-500">{users.length} Total Users</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map((user) => (
                                <tr key={user.uid} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold">
                                                {user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{user.displayName || 'Unknown Name'}</div>
                                                <div className="text-sm text-gray-500">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <select
                                            value={user.role}
                                            onChange={(e) => handleRoleUpdate(user.uid, e.target.value as UserRole)}
                                            disabled={user.uid === userProfile?.uid}
                                            className={`w-full p-1 rounded text-xs font-semibold border-none focus:ring-2 focus:ring-indigo-500 ${
                                                user.role === UserRole.ADMIN ? 'bg-indigo-100 text-indigo-800' :
                                                user.role === UserRole.POLICE ? 'bg-blue-100 text-blue-800' : 
                                                'bg-green-100 text-green-800'
                                            }`}
                                        >
                                            <option value={UserRole.CITIZEN}>Citizen</option>
                                            <option value={UserRole.POLICE}>Police</option>
                                            <option value={UserRole.ADMIN}>Admin</option>
                                        </select>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button 
                                            onClick={() => handleDelete(user.uid)}
                                            className="text-red-600 hover:text-red-900 disabled:text-gray-400 disabled:cursor-not-allowed"
                                            title="Remove User Profile"
                                            disabled={user.uid === userProfile?.uid}
                                        >
                                            <Trash2 className="w-5 h-5 inline" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};