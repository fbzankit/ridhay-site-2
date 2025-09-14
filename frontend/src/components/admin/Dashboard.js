import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FileText, 
  DollarSign, 
  MessageSquare, 
  Users,
  TrendingUp,
  Eye,
  Clock,
  CheckCircle,
  Settings
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/analytics/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="admin-card animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="admin-card text-center py-12">
          <p className="text-gray-500">Unable to load analytics data</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Blogs',
      value: analytics.total_blogs,
      icon: FileText,
      color: 'from-blue-500 to-blue-600',
      change: '+12%'
    },
    {
      title: 'Active Affiliates',
      value: analytics.total_affiliates,
      icon: DollarSign,
      color: 'from-green-500 to-green-600',
      change: '+8%'
    },
    {
      title: 'Total Messages',
      value: analytics.total_contacts,
      icon: MessageSquare,
      color: 'from-purple-500 to-purple-600',
      change: '+23%'
    },
    {
      title: 'Unread Messages',
      value: analytics.unread_contacts,
      icon: Users,
      color: 'from-red-500 to-red-600',
      change: 'New'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with Ridhay's website.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Last updated</p>
          <p className="text-sm font-semibold text-gray-900">{new Date().toLocaleString()}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="admin-card relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon size={24} className="text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <TrendingUp size={16} className="text-green-500 mr-1" />
                <span className="text-sm text-green-600 font-medium">{stat.change}</span>
                <span className="text-sm text-gray-500 ml-1">vs last month</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Messages */}
        <div className="admin-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Recent Messages</h2>
            <MessageSquare size={20} className="text-gray-400" />
          </div>
          
          {analytics.recent_contacts && analytics.recent_contacts.length > 0 ? (
            <div className="space-y-4">
              {analytics.recent_contacts.slice(0, 5).map((contact) => (
                <div key={contact.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className={`w-3 h-3 rounded-full mt-2 ${contact.is_read ? 'bg-gray-300' : 'bg-pink-500'}`}></div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-gray-900 truncate">{contact.name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(contact.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{contact.email}</p>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{contact.message}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <MessageSquare size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No messages yet</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="admin-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
            <CheckCircle size={20} className="text-gray-400" />
          </div>
          
          <div className="space-y-3">
            <a
              href="/admin/blogs"
              className="flex items-center p-4 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 transition-all duration-200 text-decoration-none"
            >
              <FileText size={20} className="text-blue-600 mr-3" />
              <div>
                <p className="font-semibold text-blue-900">Create New Blog Post</p>
                <p className="text-sm text-blue-700">Share Ridhay's latest adventures</p>
              </div>
            </a>
            
            <a
              href="/admin/affiliates"
              className="flex items-center p-4 rounded-lg bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 transition-all duration-200 text-decoration-none"
            >
              <DollarSign size={20} className="text-green-600 mr-3" />
              <div>
                <p className="font-semibold text-green-900">Add New Affiliate</p>
                <p className="text-sm text-green-700">Partner with family brands</p>
              </div>
            </a>
            
            <a
              href="/admin/settings"
              className="flex items-center p-4 rounded-lg bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 transition-all duration-200 text-decoration-none"
            >
              <Settings size={20} className="text-purple-600 mr-3" />
              <div>
                <p className="font-semibold text-purple-900">Update Site Settings</p>
                <p className="text-sm text-purple-700">Customize hero & about sections</p>
              </div>
            </a>
            
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center p-4 rounded-lg bg-gradient-to-r from-pink-50 to-pink-100 hover:from-pink-100 hover:to-pink-200 transition-all duration-200 text-decoration-none"
            >
              <Eye size={20} className="text-pink-600 mr-3" />
              <div>
                <p className="font-semibold text-pink-900">View Live Website</p>
                <p className="text-sm text-pink-700">See how visitors experience the site</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Website Performance */}
      <div className="admin-card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Website Overview</h2>
          <TrendingUp size={20} className="text-gray-400" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-gradient-to-br from-pink-50 to-purple-50 rounded-xl">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Eye size={24} className="text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Active Content</h3>
            <p className="text-sm text-gray-600">
              {analytics.total_blogs} blog posts and {analytics.total_affiliates} affiliate partners are live
            </p>
          </div>
          
          <div className="text-center p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-xl">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={24} className="text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Engagement</h3>
            <p className="text-sm text-gray-600">
              {analytics.total_contacts} messages received from interested collaborators
            </p>
          </div>
          
          <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock size={24} className="text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Pending</h3>
            <p className="text-sm text-gray-600">
              {analytics.unread_contacts} unread messages waiting for your response
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;