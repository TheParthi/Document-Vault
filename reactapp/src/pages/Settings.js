import React, { useState } from "react";
import { useTheme } from "../context/ThemeContext";

function Settings() {
 const { theme, setTheme } = useTheme();
 const [settings, setSettings] = useState({
  notifications: true,
  autoBackup: true,
  twoFactor: false,
  language: 'en',
  timezone: 'UTC'
 });

 const handleSettingChange = (key, value) => {
  setSettings(prev => ({ ...prev, [key]: value }));
 };

 const handleThemeChange = (newTheme) => {
  setTheme(newTheme);
 };

 return (
  <div className="container-fluid">
   <div className="d-flex justify-content-between align-items-center mb-4">
    <h2 className="sigma-text-gold fw-bold mb-0">⚙️ SYSTEM SETTINGS</h2>
    <div className="sigma-text-muted">Configure your vault preferences</div>
   </div>

   <div className="row">
    <div className="col-lg-8">
     {/* Appearance Settings */}
     <div className="sigma-card p-4 mb-4">
      <h3 className="sigma-text-gold fw-bold mb-4">🎨 APPEARANCE</h3>
      <div className="row">
       <div className="col-md-6">
        <label className="form-label sigma-text-muted">Theme</label>
        <select 
         className="form-select sigma-input"
         value={theme}
         onChange={(e) => handleThemeChange(e.target.value)}
        >
         <option value="dark">Dark Mode</option>
         <option value="light">Light Mode</option>
         <option value="auto">Auto</option>
        </select>
       </div>
       <div className="col-md-6">
        <label className="form-label sigma-text-muted">Language</label>
        <select 
         className="form-select sigma-input"
         value={settings.language}
         onChange={(e) => handleSettingChange('language', e.target.value)}
        >
         <option value="en">English</option>
         <option value="es">Spanish</option>
         <option value="fr">French</option>
        </select>
       </div>
      </div>
     </div>

     {/* Security Settings */}
     <div className="sigma-card p-4 mb-4">
      <h3 className="sigma-text-gold fw-bold mb-4">🔒 SECURITY</h3>
      <div className="form-check form-switch mb-3">
       <input 
        className="form-check-input" 
        type="checkbox" 
        checked={settings.twoFactor}
        onChange={(e) => handleSettingChange('twoFactor', e.target.checked)}
       />
       <label className="form-check-label sigma-text-muted">
        Two-Factor Authentication
       </label>
      </div>
      <div className="form-check form-switch mb-3">
       <input 
        className="form-check-input" 
        type="checkbox" 
        checked={settings.autoBackup}
        onChange={(e) => handleSettingChange('autoBackup', e.target.checked)}
       />
       <label className="form-check-label sigma-text-muted">
        Automatic Backup
       </label>
      </div>
     </div>

     {/* Notification Settings */}
     <div className="sigma-card p-4">
      <h3 className="sigma-text-gold fw-bold mb-4">🔔 NOTIFICATIONS</h3>
      <div className="form-check form-switch mb-3">
       <input 
        className="form-check-input" 
        type="checkbox" 
        checked={settings.notifications}
        onChange={(e) => handleSettingChange('notifications', e.target.checked)}
       />
       <label className="form-check-label sigma-text-muted">
        Email Notifications
       </label>
      </div>
     </div>
    </div>

    <div className="col-lg-4">
     {/* Quick Actions */}
     <div className="sigma-card p-4 mb-4">
      <h4 className="sigma-text-gold fw-bold mb-3">⚡ QUICK ACTIONS</h4>
      <button className="btn sigma-btn-secondary w-100 mb-2">Export Data</button>
      <button className="btn sigma-btn-secondary w-100 mb-2">Clear Cache</button>
      <button className="btn btn-outline-danger w-100">Reset Settings</button>
     </div>

     {/* System Info */}
     <div className="sigma-card p-4">
      <h4 className="sigma-text-gold fw-bold mb-3">📊 SYSTEM INFO</h4>
      <div className="small sigma-text-muted">
       <div className="d-flex justify-content-between mb-2">
        <span>Version:</span>
        <span>v2.1.0</span>
       </div>
       <div className="d-flex justify-content-between mb-2">
        <span>Storage Used:</span>
        <span>2.4 GB</span>
       </div>
       <div className="d-flex justify-content-between">
        <span>Last Backup:</span>
        <span>2 hours ago</span>
       </div>
      </div>
     </div>
    </div>
   </div>
  </div>
 );
}

export default Settings;