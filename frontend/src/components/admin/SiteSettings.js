import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, Upload, Image, Type, FileText, Instagram, Youtube, Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const SiteSettings = () => {
  const [settings, setSettings] = useState({
    cover_image_url: '',
    hero_headline: '',
    about_bio: ''
  });
  const [socialLinks, setSocialLinks] = useState([]);
  const [newSocialLink, setNewSocialLink] = useState({ platform: '', url: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
    fetchSocialLinks();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API}/site-settings`);
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSocialLinks = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/social-links`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSocialLinks(response.data);
    } catch (error) {
      console.error('Error fetching social links:', error);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/site-settings`, settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Settings saved successfully!');
    } catch (error) {
      setMessage('Error saving settings. Please try again.');
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSocialLink = async (e) => {
    e.preventDefault();
    if (!newSocialLink.platform || !newSocialLink.url) return;

    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/social-links`, newSocialLink, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewSocialLink({ platform: '', url: '' });
      fetchSocialLinks();
    } catch (error) {
      console.error('Error adding social link:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Site Settings</h1>
        </div>
        <div className="admin-card animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Site Settings</h1>
        <p className="text-gray-600 mt-1">Customize your website's content and appearance</p>
      </div>

      {/* Main Settings */}
      <div className="admin-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Type size={20} className="text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Website Content</h2>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Cover Image URL
            </label>
            <div className="flex gap-3">
              <Input
                value={settings.cover_image_url}
                onChange={(e) => setSettings({ ...settings, cover_image_url: e.target.value })}
                placeholder="https://example.com/cover-image.jpg"
                required
              />
              <Button type="button" variant="outline" className="shrink-0">
                <Upload size={16} />
                Upload
              </Button>
            </div>
            {settings.cover_image_url && (
              <div className="mt-3">
                <img 
                  src={settings.cover_image_url} 
                  alt="Cover preview"
                  className="w-full h-32 object-cover rounded-lg"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Hero Headline
            </label>
            <Input
              value={settings.hero_headline}
              onChange={(e) => setSettings({ ...settings, hero_headline: e.target.value })}
              placeholder="Meet Ridhay Sukhija – Spreading Smiles & Joy!"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              About Bio
            </label>
            <Textarea
              value={settings.about_bio}
              onChange={(e) => setSettings({ ...settings, about_bio: e.target.value })}
              placeholder="Tell visitors about Ridhay and your family's journey..."
              rows={5}
              required
            />
          </div>

          <div className="flex items-center gap-3 pt-4">
            <Button 
              type="submit" 
              className="btn-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Settings
                </>
              )}
            </Button>
            
            {message && (
              <span className={`text-sm font-medium ${
                message.includes('success') ? 'text-green-600' : 'text-red-600'
              }`}>
                {message}
              </span>
            )}
          </div>
        </form>
      </div>

      {/* Social Links */}
      <div className="admin-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
            <Instagram size={20} className="text-pink-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Social Media Links</h2>
        </div>

        <div className="space-y-4 mb-6">
          {socialLinks.map((link) => (
            <div key={link.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
                {link.platform === 'instagram' && <Instagram size={16} className="text-white" />}
                {link.platform === 'youtube' && <Youtube size={16} className="text-white" />}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 capitalize">{link.platform}</p>
                <p className="text-sm text-gray-600 truncate">{link.url}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
              >
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddSocialLink} className="flex gap-3">
          <select
            value={newSocialLink.platform}
            onChange={(e) => setNewSocialLink({ ...newSocialLink, platform: e.target.value })}
            className="form-input min-w-[140px]"
            required
          >
            <option value="">Select Platform</option>
            <option value="instagram">Instagram</option>
            <option value="youtube">YouTube</option>
            <option value="tiktok">TikTok</option>
            <option value="facebook">Facebook</option>
          </select>
          <Input
            value={newSocialLink.url}
            onChange={(e) => setNewSocialLink({ ...newSocialLink, url: e.target.value })}
            placeholder="https://instagram.com/ridhaysukhija"
            required
          />
          <Button type="submit" className="btn-primary shrink-0">
            <Plus size={16} />
            Add Link
          </Button>
        </form>
      </div>

      {/* Preview Section */}
      <div className="admin-card">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Image size={20} className="text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Live Preview</h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg">
            <h3 className="text-lg font-bold gradient-text mb-2">Hero Section Preview</h3>
            <h4 className="text-2xl font-bold text-gray-900 mb-2">{settings.hero_headline}</h4>
            <p className="text-gray-600 mb-4">{settings.about_bio}</p>
            <div className="flex gap-2">
              {socialLinks.map((link) => (
                <div key={link.id} className="px-3 py-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm rounded-full">
                  {link.platform.charAt(0).toUpperCase() + link.platform.slice(1)}
                </div>
              ))}
            </div>
          </div>

          <div className="text-center">
            <a 
              href="/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              View Live Website
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SiteSettings;