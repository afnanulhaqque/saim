import React, { useEffect, useState } from 'react';
import { Download, Github, Linkedin, Mail, ChevronDown, Facebook, Instagram, MessageCircle } from 'lucide-react';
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

const Home: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToNext = () => {
    const aboutSection = document.getElementById('about');
    aboutSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToContact = () => {
    const contactSection = document.getElementById('contact');
    contactSection?.scrollIntoView({ behavior: 'smooth' });
  };

  const downloadCV = () => {
    if (profile?.cv_url) {
      const link = document.createElement('a');
      link.href = profile.cv_url;
      link.download = 'CV-Saim.pdf';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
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

  if (loading || !profile) {
    return (
      <section id="home" className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-pulse space-y-4 text-center">
          <div className="h-6 sm:h-8 bg-gray-800 rounded w-48 sm:w-64 mx-auto"></div>
          <div className="h-4 sm:h-6 bg-gray-800 rounded w-32 sm:w-48 mx-auto"></div>
          <div className="h-3 sm:h-4 bg-gray-800 rounded w-24 sm:w-32 mx-auto"></div>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black relative overflow-hidden pt-14 sm:pt-16">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-10 sm:top-20 left-5 sm:left-10 w-48 sm:w-72 h-48 sm:h-72 bg-primary-600 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute top-20 sm:top-40 right-5 sm:right-10 w-64 sm:w-96 h-64 sm:h-96 bg-primary-800 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse-slow"></div>
        <div className="absolute bottom-10 sm:bottom-20 left-1/2 w-48 sm:w-80 h-48 sm:h-80 bg-primary-700 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="min-h-screen flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-center w-full">
            {/* Text Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-2 sm:space-y-3 text-center lg:text-left order-2 lg:order-1"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="space-y-1"
              >
                <p className="text-primary-600 font-medium text-base sm:text-lg">Hello, I'm</p>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
                  {profile.name}
                </h1>
                <h2 className="text-lg sm:text-xl md:text-2xl text-gray-300 font-light">
                  {profile.title}
                </h2>
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={downloadCV}
                  disabled={!profile.cv_url}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto"
                >
                  <Download size={20} />
                  <span>Download CV</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={scrollToContact}
                  className="border border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white px-6 py-3 rounded-lg font-medium transition-colors w-full sm:w-auto"
                >
                  Let's Talk
                </motion.button>
              </motion.div>

              {/* Social Links */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="flex justify-center lg:justify-start space-x-3 sm:space-x-4 pt-4"
              >
                {profile.github_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Github size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile.linkedin_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Linkedin size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile.x_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    href={profile.x_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <XIcon size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile.facebook_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    href={profile.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Facebook size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {profile.instagram_url && (
                  <motion.a
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    href={profile.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    <Instagram size={18} className="sm:w-5 sm:h-5" />
                  </motion.a>
                )}
                {/* WhatsApp Button - Styled to match theme */}
                {(profile.whatsapp_url || profile.phone) && (
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={openWhatsApp}
                    className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                  >
                    {profile?.whatsapp_url && (
                      <a
                        href={`https://wa.me/${profile.whatsapp_url.replace(/\D/g, '')}?text=${encodeURIComponent("Hello Saim! I would like to discuss a project with you.")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block"
                      >
                        <FaWhatsapp size={20} className="text-white" />
                      </a>
                    )}
                  </motion.button>
                )}
                <motion.a
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  href={`mailto:${profile.email}`}
                  className="p-2 sm:p-3 bg-gray-800 rounded-lg hover:bg-primary-600 transition-colors text-white"
                >
                  <Mail size={18} className="sm:w-5 sm:h-5" />
                </motion.a>
              </motion.div>
            </motion.div>

            {/* Profile Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex justify-center order-1 lg:order-2"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 sm:border-4 border-dashed border-primary-600 opacity-20"
                  style={{ width: '110%', height: '110%', top: '-5%', left: '-5%' }}
                ></motion.div>
                
                <div className="w-64 h-80 sm:w-72 sm:h-96 lg:w-80 lg:h-[28rem] rounded-3xl bg-gradient-to-b from-primary-600 via-primary-700 to-transparent p-1 relative overflow-hidden">
                  <div className="w-full h-full rounded-3xl bg-gray-800 flex items-center justify-center overflow-hidden relative">
                    {profile.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-primary-600">
                        {profile.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    )}
                    {/* Fade effect at bottom */}
                    <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-gray-900 to-transparent"></div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.2 }}
          className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <motion.button
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            onClick={scrollToNext}
            className="text-primary-600 hover:text-primary-700 transition-colors"
          >
            <ChevronDown size={28} className="sm:w-8 sm:h-8" />
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

export default Home;