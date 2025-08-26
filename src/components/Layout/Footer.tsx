import React, { useState, useEffect } from 'react';
import { Heart, Github, Linkedin, Mail, Phone, MapPin, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { Profile } from '../../types';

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

const Footer: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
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

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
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

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black text-white py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4"
          >
            <h3 className="text-xl font-bold text-primary-600 mb-4">Get In Touch</h3>
            <div className="flex flex-col space-y-3">
              <div className="flex items-center space-x-3">
                <Mail size={18} className="text-primary-600" />
                <a
                  href={`mailto:${profile?.email || 'saimmirzapk@gmail.com'}`}
                  className="text-gray-300 hover:text-primary-600 transition-colors"
                >
                  {profile?.email || 'saimmirzapk@gmail.com'}
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Phone size={18} className="text-primary-600" />
                <a
                  href={`tel:${profile?.phone || '+92 300 1234567'}`}
                  className="text-gray-300 hover:text-primary-600 transition-colors"
                >
                  {profile?.phone || '+92 300 1234567'}
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin size={18} className="text-primary-600" />
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile?.location || 'Karachi, Pakistan')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-primary-600 transition-colors"
                >
                  {profile?.location || 'Karachi, Pakistan'}
                </a>
              </div>
              {profile?.whatsapp_url && (
                <a
                  href={`https://wa.me/${profile.whatsapp_url.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-3 text-gray-300 hover:text-primary-600 transition-colors"
                >
                  <FaWhatsapp size={20} className="text-primary-600" />
                  <span>WhatsApp Chat</span>
                </a>
              )}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-4"
          >
            <h3 className="text-xl font-bold text-primary-600 mb-4">Quick Links</h3>
            <div className="grid grid-cols-2 gap-2">
              {['Home', 'About', 'Portfolio', 'Experience', 'Certificates', 'Contact'].map((item) => (
                <button
                  key={item}
                  onClick={() => scrollToSection(item.toLowerCase())}
                  className="text-gray-300 hover:text-primary-600 transition-colors text-left"
                >
                  {item}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-4"
          >
            <h3 className="text-xl font-bold text-primary-600 mb-4">Follow Me</h3>
            <div className="flex flex-wrap gap-3">
              {profile?.github_url && (
                <motion.a
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Github size={20} />
                </motion.a>
              )}
              {profile?.linkedin_url && (
                <motion.a
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Linkedin size={20} />
                </motion.a>
              )}
              {profile?.x_url && (
                <motion.a
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  href={profile.x_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <XIcon size={20} />
                </motion.a>
              )}
              {profile?.facebook_url && (
                <motion.a
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  href={profile.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Facebook size={20} />
                </motion.a>
              )}
              {profile?.instagram_url && (
                <motion.a
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  href={profile.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <Instagram size={20} />
                </motion.a>
              )}
              <motion.a
                whileHover={{ scale: profile?.whatsapp_url || profile?.phone ? 1.1 : 1, rotate: profile?.whatsapp_url || profile?.phone ? 5 : 0 }}
                whileTap={{ scale: profile?.whatsapp_url || profile?.phone ? 0.9 : 1 }}
                href={profile?.whatsapp_url || profile?.phone ? `https://wa.me/${(profile.whatsapp_url || profile.phone).replace(/\D/g, '')}?text=${encodeURIComponent("Hello Saim! I would like to discuss a project with you.")}` : '#'}
                target={profile?.whatsapp_url || profile?.phone ? '_blank' : undefined}
                rel={profile?.whatsapp_url || profile?.phone ? 'noopener noreferrer' : undefined}
                className={`p-3 bg-gray-800 rounded-lg ${profile?.whatsapp_url || profile?.phone ? 'hover:bg-primary-600 transition-colors cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}
                tabIndex={0}
                aria-disabled={!profile?.whatsapp_url && !profile?.phone}
              >
                <FaWhatsapp size={20} className="text-white" />
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                href={`mailto:${profile?.email || 'saimmirzapk@gmail.com'}`}
                className="p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors"
              >
                <Mail size={20} />
              </motion.a>
            </div>
            <p className="text-gray-400 text-sm mt-4">
              Let's connect and create something amazing together!
            </p>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="border-t border-gray-800 pt-4 text-center"
        >
          <p className="text-gray-400 flex items-center justify-center space-x-2">
            <span>© {currentYear} {profile?.name || 'Muhammad Saim Arshad'}. Made with</span>
            <Heart size={16} className="text-primary-600 fill-current" />
            <span>and lots of coffee.</span>
          </p>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;