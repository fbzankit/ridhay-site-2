import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Instagram, Youtube, Mail, Phone, MapPin, Heart, Star, ArrowRight, Send } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PublicLayout = () => {
  const [siteSettings, setSiteSettings] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [affiliates, setAffiliates] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    fetchSiteData();
  }, []);

  const fetchSiteData = async () => {
    try {
      const [settingsRes, blogsRes, affiliatesRes, socialRes] = await Promise.all([
        axios.get(`${API}/site-settings`),
        axios.get(`${API}/blogs`),
        axios.get(`${API}/affiliates`),
        axios.get(`${API}/social-links`)
      ]);

      setSiteSettings(settingsRes.data);
      setBlogs(blogsRes.data);
      setAffiliates(affiliatesRes.data);
      setSocialLinks(socialRes.data);
    } catch (error) {
      console.error('Error fetching site data:', error);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      await axios.post(`${API}/contacts`, contactForm);
      setSubmitMessage('Thank you! Your message has been sent successfully.');
      setContactForm({ name: '', email: '', message: '' });
    } catch (error) {
      setSubmitMessage('Sorry, there was an error sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const trackAffiliateClick = async (affiliateId) => {
    try {
      await axios.post(`${API}/affiliates/${affiliateId}/click`);
    } catch (error) {
      console.error('Error tracking affiliate click:', error);
    }
  };

  if (!siteSettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden hero-pattern">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${siteSettings.cover_image_url})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/20 to-purple-600/20"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <div className="glass-strong p-8 md:p-12 rounded-3xl animate-fade-in-up">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 gradient-text hero-title">
              {siteSettings.hero_headline}
            </h1>
            <p className="text-lg md:text-xl text-gray-700 mb-8 leading-relaxed">
              Spreading joy, laughter, and cuteness across the internet! 
              <br />Join our family's amazing journey. ✨
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-lg px-8 py-4"
                >
                  {link.platform === 'instagram' && <Instagram size={24} />}
                  {link.platform === 'youtube' && <Youtube size={24} />}
                  {link.platform.charAt(0).toUpperCase() + link.platform.slice(1)}
                </a>
              ))}
              <a href="#contact" className="btn-secondary text-lg px-8 py-4">
                Work With Us
                <ArrowRight size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce-gentle">
          <div className="w-6 h-10 border-2 border-pink-400 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-pink-400 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="section-padding bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-8 gradient-text section-title">
              About Ridhay
            </h2>
            <div className="glass-strong p-8 md:p-12 rounded-3xl">
              <p className="text-lg md:text-xl text-gray-700 leading-relaxed mb-8">
                {siteSettings.about_bio}
              </p>
              <div className="flex justify-center items-center gap-2 text-pink-500">
                <Heart size={24} className="animate-pulse" />
                <span className="text-lg font-semibold">Managed with love by Ankit & Sakshi Sukhija</span>
                <Heart size={24} className="animate-pulse" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media Preview Section */}
      <section className="section-padding bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-bold text-center mb-16 gradient-text">
            Follow Our Journey
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <div className="glass p-8 rounded-3xl card-hover">
              <div className="flex items-center gap-4 mb-6">
                <Instagram size={32} className="text-pink-500" />
                <h3 className="text-2xl font-bold text-gray-800">Instagram</h3>
              </div>
              <p className="text-gray-600 mb-6">
                Daily doses of cuteness, behind-the-scenes moments, and family fun!
              </p>
              <a 
                href="https://www.instagram.com/ridhaysukhija" 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Follow on Instagram
                <Instagram size={20} />
              </a>
            </div>

            <div className="glass p-8 rounded-3xl card-hover">
              <div className="flex items-center gap-4 mb-6">
                <Youtube size={32} className="text-red-500" />
                <h3 className="text-2xl font-bold text-gray-800">YouTube</h3>
              </div>
              <p className="text-gray-600 mb-6">
                Subscribe for adorable videos, milestones, and special moments!
              </p>
              <a 
                href="https://youtube.com/@ridhaysukhija" 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Subscribe Now
                <Youtube size={20} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Collaboration Section */}
      <section className="section-padding bg-gradient-to-br from-purple-50 to-pink-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 gradient-text">
              Let's Collaborate!
            </h2>
            <p className="text-lg md:text-xl text-gray-700 max-w-3xl mx-auto">
              We love partnering with family-friendly brands that share our values of joy, creativity, and positivity.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
            {['Kids Fashion', 'Toys & Games', 'Family Lifestyle', 'Food & Nutrition', 'Educational', 'Health & Wellness'].map((category, index) => (
              <div key={index} className="glass-strong p-6 rounded-2xl card-hover text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star size={24} className="text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">{category}</h3>
                <p className="text-gray-600 text-sm">Perfect fit for Ridhay's content</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <a href="#contact" className="btn-primary text-lg px-8 py-4">
              Start Collaboration
              <ArrowRight size={20} />
            </a>
          </div>
        </div>
      </section>

      {/* Special Deals & Offers */}
      {affiliates.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16 gradient-text">
              Special Deals & Offers
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {affiliates.map((affiliate) => (
                <div key={affiliate.id} className="glass-strong p-6 rounded-2xl card-hover">
                  <div className="aspect-square bg-gray-100 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                    <img 
                      src={affiliate.logo_url} 
                      alt={affiliate.brand_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{affiliate.brand_name}</h3>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                    {affiliate.description}
                  </p>
                  <a
                    href={affiliate.affiliate_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackAffiliateClick(affiliate.id)}
                    className="btn-primary w-full justify-center"
                  >
                    Shop Now
                    <ArrowRight size={18} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog Section */}
      {blogs.length > 0 && (
        <section className="section-padding bg-gradient-to-br from-pink-50 to-purple-50">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16 gradient-text">
              Latest Stories
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {blogs.slice(0, 6).map((blog) => (
                <article key={blog.id} className="glass-strong rounded-2xl overflow-hidden card-hover">
                  {blog.image_url && (
                    <div className="aspect-video bg-gray-100">
                      <img 
                        src={blog.image_url} 
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-3 line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">
                      {blog.excerpt}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{new Date(blog.created_at).toLocaleDateString()}</span>
                      <button className="text-pink-500 hover:text-pink-600 font-semibold">
                        Read More →
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      <section id="contact" className="section-padding bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-6 gradient-text">
                Let's Connect!
              </h2>
              <p className="text-lg md:text-xl text-gray-700">
                Have a collaboration idea? Want to say hello? We'd love to hear from you!
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-start">
              <div className="space-y-8">
                <div className="glass-strong p-8 rounded-2xl">
                  <h3 className="text-2xl font-bold text-gray-800 mb-6">Get in Touch</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                        <Mail size={20} className="text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">Email</p>
                        <p className="text-gray-600">ankit@example.com</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                        <Instagram size={20} className="text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">Instagram</p>
                        <p className="text-gray-600">@ridhaysukhija</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-strong p-8 rounded-2xl">
                <form onSubmit={handleContactSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                      Your Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      required
                      className="form-input"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      placeholder="Enter your name"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="email"
                      required
                      className="form-input"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="Enter your email"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                      Message
                    </label>
                    <textarea
                      id="message"
                      required
                      className="form-textarea"
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Tell us about your collaboration idea or just say hello!"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full justify-center text-lg py-4"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send size={20} />
                      </>
                    )}
                  </button>

                  {submitMessage && (
                    <p className={`text-center text-sm font-semibold ${
                      submitMessage.includes('Thank you') ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {submitMessage}
                    </p>
                  )}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4 gradient-text">Ridhay Sukhija</h3>
            <p className="text-gray-400 mb-6">Spreading Smiles & Joy Since Day One!</p>
            
            <div className="flex justify-center gap-6 mb-8">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-12 h-12 bg-gradient-to-br from-pink-500 to-purple-600 rounded-full flex items-center justify-center hover:scale-110 transition-transform duration-300"
                >
                  {link.platform === 'instagram' && <Instagram size={20} />}
                  {link.platform === 'youtube' && <Youtube size={20} />}
                </a>
              ))}
            </div>

            <div className="border-t border-gray-700 pt-8">
              <p className="text-gray-400 text-sm">
                © 2025 Ridhay Sukhija. Managed with ❤️ by Ankit & Sakshi Sukhija.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;