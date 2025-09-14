import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Eye, EyeOff, Search, ExternalLink, BarChart3 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AffiliateManager = () => {
  const [affiliates, setAffiliates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingAffiliate, setEditingAffiliate] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    brand_name: '',
    description: '',
    logo_url: '',
    affiliate_link: ''
  });

  useEffect(() => {
    fetchAffiliates();
  }, []);

  const fetchAffiliates = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/affiliates?active_only=false`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAffiliates(response.data);
    } catch (error) {
      console.error('Error fetching affiliates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      if (editingAffiliate) {
        await axios.put(`${API}/affiliates/${editingAffiliate.id}`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${API}/affiliates`, formData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      
      fetchAffiliates();
      resetForm();
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Error saving affiliate:', error);
    }
  };

  const handleDelete = async (affiliateId) => {
    if (window.confirm('Are you sure you want to delete this affiliate?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API}/affiliates/${affiliateId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchAffiliates();
      } catch (error) {
        console.error('Error deleting affiliate:', error);
      }
    }
  };

  const handleEdit = (affiliate) => {
    setEditingAffiliate(affiliate);
    setFormData({
      brand_name: affiliate.brand_name,
      description: affiliate.description,
      logo_url: affiliate.logo_url,
      affiliate_link: affiliate.affiliate_link
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingAffiliate(null);
    setFormData({
      brand_name: '',
      description: '',
      logo_url: '',
      affiliate_link: ''
    });
  };

  const filteredAffiliates = affiliates.filter(affiliate =>
    affiliate.brand_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    affiliate.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Affiliate Manager</h1>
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
          <h1 className="text-3xl font-bold text-gray-900">Affiliate Manager</h1>
          <p className="text-gray-600 mt-1">Manage affiliate partnerships and track performance</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="btn-primary"
              onClick={resetForm}
            >
              <Plus size={20} />
              New Affiliate
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingAffiliate ? 'Edit Affiliate' : 'Add New Affiliate'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Brand Name
                </label>
                <Input
                  value={formData.brand_name}
                  onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                  placeholder="Enter brand name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of the brand/offer"
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Logo URL
                </label>
                <Input
                  value={formData.logo_url}
                  onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                  placeholder="https://example.com/logo.jpg"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Affiliate Link
                </label>
                <Input
                  value={formData.affiliate_link}
                  onChange={(e) => setFormData({ ...formData, affiliate_link: e.target.value })}
                  placeholder="https://affiliate-link.com"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="btn-primary">
                  {editingAffiliate ? 'Update Affiliate' : 'Add Affiliate'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="admin-card">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search affiliates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="text-sm text-gray-500">
            {filteredAffiliates.length} of {affiliates.length} affiliates
          </div>
        </div>

        {filteredAffiliates.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No affiliates yet</h3>
            <p className="text-gray-600 mb-4">Add your first affiliate partner to get started</p>
            <Button 
              className="btn-primary"
              onClick={() => {
                resetForm();
                setIsDialogOpen(true);
              }}
            >
              <Plus size={20} />
              Add First Affiliate
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAffiliates.map((affiliate) => (
              <div key={affiliate.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img 
                      src={affiliate.logo_url} 
                      alt={affiliate.brand_name}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{affiliate.brand_name}</h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        affiliate.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {affiliate.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">{affiliate.description}</p>
                
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-1">
                    <BarChart3 size={16} />
                    {affiliate.clicks} clicks
                  </div>
                  <a 
                    href={affiliate.affiliate_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                  >
                    <ExternalLink size={16} />
                    View Link
                  </a>
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(affiliate)}
                  >
                    <Edit size={16} />
                    Edit
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(affiliate.id)}
                    className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                  >
                    <Trash2 size={16} />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AffiliateManager;