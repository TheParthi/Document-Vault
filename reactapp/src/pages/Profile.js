import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: '',
    address: ''
  });

  const handleSave = () => {
    alert('Profile updated successfully!');
    setEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Profile</h1>
          <p className="text-white/70">Manage your personal information</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} className="btn-primary">
            ✏️ Edit Profile
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Picture */}
        <div className="lg:col-span-1">
          <div className="card text-center">
            <div className="relative inline-block mb-4">
              <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-4xl font-bold mx-auto">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
              {editing && (
                <button className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700">
                  📷
                </button>
              )}
            </div>
            
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {profileData.firstName} {profileData.lastName}
            </h3>
            <p className="text-gray-600 mb-4">{profileData.email}</p>
            <span className={`inline-block px-3 py-1 text-sm rounded-full ${
              user?.role === 'ADMIN' 
                ? 'bg-purple-100 text-purple-600'
                : 'bg-blue-100 text-blue-600'
            }`}>
              {user?.role}
            </span>

            {/* Stats */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-800">156</p>
                  <p className="text-sm text-gray-600">Documents</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">2.3GB</p>
                  <p className="text-sm text-gray-600">Storage</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Information */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-800">Personal Information</h3>
              {editing && (
                <div className="flex space-x-2">
                  <button onClick={handleSave} className="btn-primary text-sm">
                    ✅ Save
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-secondary text-sm">
                    ❌ Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                {editing ? (
                  <input
                    type="text"
                    value={profileData.firstName}
                    onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                    className="input-field"
                  />
                ) : (
                  <p className="text-gray-800">{profileData.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                {editing ? (
                  <input
                    type="text"
                    value={profileData.lastName}
                    onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                    className="input-field"
                  />
                ) : (
                  <p className="text-gray-800">{profileData.lastName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <p className="text-gray-800">{profileData.email}</p>
                <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                {editing ? (
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                    className="input-field"
                    placeholder="Enter phone number"
                  />
                ) : (
                  <p className="text-gray-800">{profileData.phone || 'Not provided'}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                {editing ? (
                  <textarea
                    value={profileData.address}
                    onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                    rows="3"
                    className="input-field"
                    placeholder="Enter your address"
                  />
                ) : (
                  <p className="text-gray-800">{profileData.address || 'Not provided'}</p>
                )}
              </div>
            </div>
          </div>

          {/* Account Activity */}
          <div className="card mt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Account Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <p className="font-medium text-gray-800">Account Created</p>
                  <p className="text-sm text-gray-600">January 15, 2024</p>
                </div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-200">
                <div>
                  <p className="font-medium text-gray-800">Last Login</p>
                  <p className="text-sm text-gray-600">Today at 2:30 PM</p>
                </div>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-gray-800">Password Last Changed</p>
                  <p className="text-sm text-gray-600">December 20, 2023</p>
                </div>
                <button className="text-blue-600 hover:text-blue-700 text-sm">
                  🔑 Change Password
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;