import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, MapPin, Phone, Mail, Github, Linkedin, CheckCircle, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';
import { sendContactEmail } from '../../lib/email';
import { notificationManager } from '../../lib/notifications';

// X (Twitter) Icon Component
const XIcon: React.FC<{ size?: number; className?: string }> = ({ size = 20, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const submitLock = React.useRef(false);

  React.useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .single();
      
      if (data) setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || submitLock.current) return; // Prevent double submit
    submitLock.current = true;
    setLoading(true);

    try {
      // Check for duplicate in last 5 minutes
      const { data: existing, error: checkError } = await supabase
        .from('contacts')
        .select('*')
        .eq('email', formData.email)
        .eq('subject', formData.subject)
        .eq('message', formData.message)
        .gte('created_at', new Date(Date.now() - 5 * 60 * 1000).toISOString());

      if (checkError) throw checkError;
      if (existing && existing.length > 0) {
        notificationManager.addNotification('You have already sent this message recently.', 'error');
        setLoading(false);
        submitLock.current = false;
        return;
      }

      // Save to database
      const { error: dbError } = await supabase
        .from('contacts')
        .insert(formData);

      if (dbError) throw dbError;

      // Send email notification
      await sendContactEmail(formData);

      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      notificationManager.addNotification('Message sent successfully! Thank you for reaching out.', 'success');
      setTimeout(() => setSuccess(false), 5000);
    } catch (error) {
      console.error('Error sending message:', error);
      notificationManager.addNotification('Failed to send message. Please try again.', 'error');
    } finally {
      setLoading(false);
      submitLock.current = false;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const openWhatsApp = () => {
    // Extract phone number from whatsapp_url or use phone field
    let phoneNumber = '';
    
    if (profile?.whatsapp_url) {
      // If whatsapp_url is just a phone number
      phoneNumber = profile.whatsapp_url.replace(/\D/g, '');
    } else if (profile?.phone) {
      // Fallback to phone field
      phoneNumber = profile.phone.replace(/\D/g, '');
    } else {
      // Default fallback
      phoneNumber = '923001234567';
    }
    
    const message = encodeURIComponent('Hello Saim! I would like to discuss a project with you.');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <section id="contact" className="py-6 bg-black relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 sm:top-40 left-10 sm:left-20 w-48 sm:w-96 h-48 sm:h-96 bg-primary-600 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
        <div className="absolute bottom-20 sm:bottom-40 right-10 sm:right-20 w-40 sm:w-80 h-40 sm:h-80 bg-primary-800 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Get In <span className="text-primary-600">Touch</span>
          </h2>
          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto">
            Ready to start your next project? Let's discuss how we can work together to bring your ideas to life.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-3"
          >
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6">Let's Connect</h3>
              <p className="text-gray-300 leading-relaxed mb-6 sm:mb-8 text-sm sm:text-base text-justify">
                I'm always interested in new opportunities and exciting projects. 
                Whether you have a question, want to discuss a project, or just want to say hello, 
                I'd love to hear from you.
              </p>
            </div>

            {/* Contact Methods - Unified Style */}
            <div className="space-y-4">
              {/* Email */}
              <a
                href={`mailto:${profile?.email || 'saimmirzapk@gmail.com'}`}
                className="flex items-center bg-[#151a23] rounded-xl p-4 cursor-pointer no-underline"
                style={{ textDecoration: 'none' }}
              >
                <div className="p-3 bg-primary-600 rounded-lg mr-4 flex items-center justify-center">
                  <Mail size={24} className="text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold text-base sm:text-lg">Email</h4>
                  <p className="text-gray-300 text-sm sm:text-base">{profile?.email || 'saimmirzapk@gmail.com'}</p>
                </div>
              </a>
              {/* Phone */}
              <a
                href={`tel:${profile?.phone || '+92 305 8706275'}`}
                className="flex items-center bg-[#151a23] rounded-xl p-4 cursor-pointer no-underline"
                style={{ textDecoration: 'none' }}
              >
                <div className="p-3 bg-primary-600 rounded-lg mr-4 flex items-center justify-center">
                  <Phone size={24} className="text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold text-base sm:text-lg">Phone</h4>
                  <p className="text-gray-300 text-sm sm:text-base">{profile?.phone || '+92 305 8706275'}</p>
                </div>
              </a>
              {/* Location */}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile?.location || 'Islamabad, Pakistan')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center bg-[#151a23] rounded-xl p-4 cursor-pointer no-underline"
                style={{ textDecoration: 'none' }}
              >
                <div className="p-3 bg-primary-600 rounded-lg mr-4 flex items-center justify-center">
                  <MapPin size={24} className="text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold text-base sm:text-lg">Location</h4>
                  <p className="text-gray-300 text-sm sm:text-base">{profile?.location || 'Islamabad, Pakistan'}</p>
                </div>
              </a>
              {/* WhatsApp */}
              {profile?.whatsapp_url && (
                <a
                  href={`https://wa.me/${profile.whatsapp_url.replace(/\D/g, '')}?text=${encodeURIComponent("Hello Saim! I would like to discuss a project with you.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center bg-[#151a23] rounded-xl p-4 cursor-pointer no-underline"
                  style={{ textDecoration: 'none' }}
                >
                  <div className="p-3 bg-primary-600 rounded-lg mr-4 flex items-center justify-center">
                    <FaWhatsapp size={24} className="text-white" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-base sm:text-lg">WhatsApp</h4>
                    <span className="text-primary-600 font-semibold text-base sm:text-lg">WhatsApp Chat</span>
                  </div>
                </a>
              )}
            </div>

            {/* Social Links */}
            <div className="pt-6 sm:pt-8">
              <h4 className="text-white font-semibold mb-4 text-sm sm:text-base">Follow Me</h4>
              <div className="flex flex-wrap gap-3 sm:gap-4">
                {profile?.github_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Github size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile?.linkedin_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Linkedin size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile?.x_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    href={profile.x_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <XIcon size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile?.facebook_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    href={profile.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Facebook size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile?.instagram_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    href={profile.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Instagram size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                <motion.a
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  href={`mailto:${profile?.email || 'saimmirzapk@gmail.com'}`}
                  className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                >
                  <Mail size={18} className="sm:w-5 sm:h-5" />
                </motion.a>
              </div>
              <p className="text-gray-400 text-xs sm:text-sm mt-4">
                Let's connect and create something amazing together!
              </p>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-gray-900 rounded-2xl p-6 sm:p-8"
          >
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">Send Message</h3>
            
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-green-600/20 border border-green-600 rounded-lg flex items-center space-x-2"
              >
                <CheckCircle size={18} className="sm:w-5 sm:h-5 text-green-600" />
                <span className="text-green-600 text-sm sm:text-base">Message sent successfully!</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-300 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 sm:py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none transition-colors text-sm sm:text-base"
                    placeholder="Your name"
                  />
                </div>
                
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 sm:py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none transition-colors text-sm sm:text-base"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-300 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 sm:py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none transition-colors text-sm sm:text-base"
                  placeholder="What's this about?"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-300 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 sm:py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none transition-colors resize-none text-sm sm:text-base"
                  placeholder="Tell me about your project..."
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 sm:py-3 px-4 sm:px-6 rounded-lg transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                {loading ? (
                  <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={18} className="sm:w-5 sm:h-5" />
                    <span>Send Message</span>
                  </>
                )}
              </motion.button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;