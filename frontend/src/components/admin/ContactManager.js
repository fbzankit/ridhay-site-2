import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Mail, Search, Calendar, User, Check, Eye, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ContactManager = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/contacts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setContacts(response.data);
    } catch (error) {
      console.error('Error fetching contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (contactId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/contacts/${contactId}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchContacts();
    } catch (error) {
      console.error('Error marking contact as read:', error);
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.message.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const unreadCount = contacts.filter(contact => !contact.is_read).length;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Contact Manager</h1>
        </div>
        <div className="grid gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="admin-card animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Contact Manager</h1>
          <p className="text-gray-600 mt-1">
            Manage messages from visitors and potential collaborators
          </p>
        </div>
        
        {unreadCount > 0 && (
          <div className="bg-red-100 text-red-800 px-4 py-2 rounded-full">
            <span className="font-semibold">{unreadCount}</span> unread message{unreadCount !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      <div className="admin-card">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search contacts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="text-sm text-gray-500">
            {filteredContacts.length} of {contacts.length} messages
          </div>
        </div>

        {filteredContacts.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No messages yet</h3>
            <p className="text-gray-600">Messages from your contact form will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredContacts.map((contact) => (
              <div 
                key={contact.id} 
                className={`border rounded-lg p-6 transition-all ${
                  contact.is_read 
                    ? 'border-gray-200 bg-white' 
                    : 'border-pink-200 bg-pink-50 shadow-md'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <User size={20} className="text-gray-500" />
                        <h3 className="text-lg font-bold text-gray-900">{contact.name}</h3>
                      </div>
                      {!contact.is_read && (
                        <span className="px-2 py-1 text-xs font-semibold bg-pink-500 text-white rounded-full">
                          New
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Mail size={16} />
                        {contact.email}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar size={16} />
                        {new Date(contact.created_at).toLocaleDateString()} at{' '}
                        {new Date(contact.created_at).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <p className="text-gray-800 leading-relaxed">{contact.message}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {!contact.is_read && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => markAsRead(contact.id)}
                          className="border-green-200 text-green-700 hover:bg-green-50"
                        >
                          <Check size={16} />
                          Mark as Read
                        </Button>
                      )}
                      
                      <a
                        href={`mailto:${contact.email}?subject=Re: Your message about Ridhay&body=Hi ${contact.name},%0D%0A%0D%0AThank you for reaching out about Ridhay!%0D%0A%0D%0A`}
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
                      >
                        <Mail size={16} />
                        Reply via Email
                      </a>
                    </div>
                  </div>

                  <div className="ml-6">
                    {contact.is_read ? (
                      <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                    ) : (
                      <div className="w-3 h-3 bg-pink-500 rounded-full animate-pulse"></div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats Section */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="admin-card text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Mail size={24} className="text-blue-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{contacts.length}</h3>
          <p className="text-gray-600">Total Messages</p>
        </div>
        
        <div className="admin-card text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Eye size={24} className="text-red-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{unreadCount}</h3>
          <p className="text-gray-600">Unread Messages</p>
        </div>
        
        <div className="admin-card text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Check size={24} className="text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{contacts.length - unreadCount}</h3>
          <p className="text-gray-600">Read Messages</p>
        </div>
      </div>
    </div>
  );
};

export default ContactManager;