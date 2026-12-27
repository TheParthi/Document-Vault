import React, { useState, useEffect } from "react";
import { formatBytes, getDashboardStats, getAnalytics, getUserActivity } from "../utils/dashboardApi";
import { useTranslation } from "../utils/translations";

function Analytics() {
 const { t } = useTranslation();
 const [stats, setStats] = useState({
  totalDocuments: 0,
  totalUsers: 1,
  storageUsed: 0,
  uploadsToday: 0,
  downloadsToday: 0
 });

 const [chartData, setChartData] = useState([]);
 const [categoryData, setCategoryData] = useState([]);
 const [documents, setDocuments] = useState([]);

 useEffect(() => {
  fetchAnalyticsData();
 }, []);

 const fetchAnalyticsData = async () => {
  try {
   const [dashboardData, analyticsData, activityData] = await Promise.all([
    getDashboardStats(),
    getAnalytics(),
    getUserActivity()
   ]);
   
   setStats({
    totalDocuments: dashboardData.totalDocuments || 0,
    totalUsers: dashboardData.totalUsers || 0,
    storageUsed: dashboardData.totalStorage || 0,
    uploadsToday: dashboardData.documentsToday || 0,
    downloadsToday: dashboardData.downloadsToday
   });
   
   // Use real analytics data
   if (analyticsData.documentsByType) {
    const categoryArray = Object.entries(analyticsData.documentsByType)
     .map(([name, count]) => ({
      name: name.toUpperCase(),
      count,
      percentage: dashboardData.totalDocuments > 0 ? Math.round((count / dashboardData.totalDocuments) * 100) : 0
     }))
     .sort((a, b) => b.count - a.count)
     .slice(0, 4);
    setCategoryData(categoryArray);
   }
   
   // Use real growth trends for chart
   if (analyticsData.growthTrends) {
    const weekData = analyticsData.growthTrends.slice(-7).map((data, index) => ({
     day: data.month || `Day ${index + 1}`,
     uploads: data.documents || 0
    }));
    setChartData(weekData);
   }
   
   // Set recent documents from activity
   if (activityData.recentActivities) {
    setDocuments(activityData.recentActivities.slice(0, 10));
   }
   
  } catch (error) {
   console.error('Failed to fetch analytics:', error);
   setStats({
    totalDocuments: 0,
    totalUsers: 0,
    storageUsed: 0,
    uploadsToday: 0,
    downloadsToday: 0
   });
  }
 };

 return (
  <div className="container-fluid">
   <div className="d-flex justify-content-between align-items-center mb-4">
    <h2 className="text-professional-accent fw-bold mb-0">{t("📊 ANALYTICS DASHBOARD")}</h2>
    <div className="text-professional-muted">{t("Real-time system insights")}</div>
   </div>

   {/* Key Metrics */}
   <div className="row mb-4">
    <div className="col-lg col-md-4 col-6 mb-3">
     <div className="professional-card p-3 text-center">
      <div className="text-professional-accent display-6 mb-2"><i className="fas fa-file-lines" aria-hidden="true"></i></div>
      <div className="text-professional-accent h4 fw-bold">{stats.totalDocuments}</div>
      <div className="text-professional-muted small">{t("Total Documents")}</div>
     </div>
    </div>
    <div className="col-lg col-md-4 col-6 mb-3">
     <div className="professional-card p-3 text-center">
      <div className="text-professional-accent display-6 mb-2"><i className="fas fa-users" aria-hidden="true"></i></div>
      <div className="text-professional-accent h4 fw-bold">{stats.totalUsers}</div>
      <div className="text-professional-muted small">{t("Users")}</div>
     </div>
    </div>
    <div className="col-lg col-md-4 col-6 mb-3">
     <div className="professional-card p-3 text-center">
      <div className="text-professional-accent display-6 mb-2"><i className="fas fa-database" aria-hidden="true"></i></div>
      <div className="text-professional-accent h4 fw-bold">{formatBytes(stats.storageUsed)}</div>
      <div className="text-professional-muted small">{t("Storage Used")}</div>
     </div>
    </div>
    <div className="col-lg col-md-4 col-6 mb-3">
     <div className="professional-card p-3 text-center">
      <div className="text-professional-accent display-6 mb-2"><i className="fas fa-upload" aria-hidden="true"></i></div>
      <div className="text-professional-accent h4 fw-bold">{stats.uploadsToday}</div>
      <div className="text-professional-muted small">{t("Uploads Today")}</div>
     </div>
    </div>
    {stats.downloadsToday !== undefined && (
    <div className="col-lg col-md-4 col-6 mb-3">
     <div className="professional-card p-3 text-center">
      <div className="text-professional-accent display-6 mb-2"><i className="fas fa-download" aria-hidden="true"></i></div>
      <div className="text-professional-accent h4 fw-bold">{stats.downloadsToday}</div>
      <div className="text-professional-muted small">{t("Downloads Today")}</div>
     </div>
    </div>
    )}
   </div>

   <div className="row">
    {/* Activity Chart */}
    <div className="col-lg-8 mb-4">
     <div className="professional-card p-4">
      <h3 className="text-professional-accent fw-bold mb-4">{t("📈 WEEKLY ACTIVITY")}</h3>
      <div className="row">
       {chartData.map((data, index) => (
        <div key={index} className="col text-center">
         <div className="mb-2">
          <div 
           className="rounded" 
           style={{ 
            height: `${Math.min(120, data.uploads * 12)}px`,
            minHeight: '4px',
            width: '20px',
            margin: '0 auto',
            backgroundColor: 'var(--accent-primary)'
           }}
          ></div>
         </div>
         <div className="small text-professional-muted">{data.day}</div>
         <div className="small text-professional-accent fw-bold">{data.uploads}</div>
        </div>
       ))}
      </div>
      <div className="text-center mt-3">
       <small className="text-professional-muted">{t("Daily Upload Activity")}</small>
      </div>
     </div>
    </div>

    {/* Top Categories */}
    <div className="col-lg-4 mb-4">
     <div className="professional-card p-4">
      <h3 className="text-professional-accent fw-bold mb-4">{t("📂 TOP CATEGORIES")}</h3>
      {categoryData.length > 0 ? (
       categoryData.map((category, index) => (
        <div key={index} className="mb-3">
         <div className="d-flex justify-content-between mb-1">
          <span className="text-professional-muted">{category.name}</span>
          <span className="text-professional-accent">{category.percentage}%</span>
         </div>
         <div className="progress" style={{ height: '8px' }}>
          <div className="progress-bar" style={{ width: `${category.percentage}%`, backgroundColor: 'var(--accent-primary)' }}></div>
         </div>
        </div>
       ))
      ) : (
       <div className="text-center text-professional-muted">
        <div className="mb-2"><i className="fas fa-file-lines" aria-hidden="true"></i></div>
        <small>{t("No categories yet")}</small>
       </div>
      )}
     </div>
    </div>
   </div>

   {/* Recent Activity */}
   <div className="professional-card p-4">
    <h3 className="text-professional-accent fw-bold mb-4">{t("🕒 RECENT ACTIVITY")}</h3>
    <div className="table-responsive">
     <table className="table">
      <thead>
       <tr>
        <th>{t("TIME")}</th>
        <th>{t("USER")}</th>
        <th>{t("ACTION")}</th>
        <th>{t("DOCUMENT")}</th>
        <th>{t("STATUS")}</th>
       </tr>
      </thead>
      <tbody>
       {documents.slice(0, 5).map((activity, index) => (
        <tr key={index}>
         <td>{new Date(activity.timestamp || Date.now()).toLocaleTimeString()}</td>
         <td>{activity.user || 'System User'}</td>
         <td>{activity.action || 'Document Access'}</td>
         <td>{activity.target || 'Document'}</td>
         <td><span className="text-professional-accent">{t("✓ Success")}</span></td>
        </tr>
       ))}
       {documents.length === 0 && (
        <tr>
         <td colSpan="5" className="text-center text-professional-muted">
          {t("No recent activity")}
         </td>
        </tr>
       )}
      </tbody>
     </table>
    </div>
   </div>
  </div>
 );
}

export default Analytics;