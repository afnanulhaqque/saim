import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Briefcase, 
  Award, 
  MessageSquare, 
  Mail, 
  Settings,
  LogOut,
  Home,
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Menu,
  X
} from 'lucide-react';
import { signOut, getCurrentUser } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import ProfileManager from './ProfileManager';
import SkillsManager from './SkillsManager';
import ProjectsManager from './ProjectsManager';
import ExperienceManager from './ExperienceManager';
import CertificatesManager from './CertificatesManager';
import TestimonialsManager from './TestimonialsManager';
import ContactsManager from './ContactsManager';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState<any>(null);
  const [displayName, setDisplayName] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    projects: 0,
    skills: 0,
    certificates: 0,
    testimonials: { pending: 0, approved: 0, rejected: 0 },
    contacts: 0
  });

  useEffect(() => {
    loadUser();
    loadStats();
  }, []);

  const loadUser = async () => {
    const currentUser = await getCurrentUser();
    setUser(currentUser);
    
    if (currentUser) {
      // Try to get display name from user metadata first
      let name = currentUser.user_metadata?.display_name || 
                 currentUser.user_metadata?.full_name || 
                 currentUser.user_metadata?.name;
      
      // If no name in metadata, try to get from profiles table
      if (!name) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('name')
            .single();
          
          if (profile?.name) {
            name = profile.name;
          }
        } catch (error) {
          console.log('No profile found, using email');
        }
      }
      
      // Fallback to email if no display name found
      setDisplayName(name || currentUser.email || 'Admin User');
    }
  };

  const loadStats = async () => {
    try {
      const [projectsRes, skillsRes, certificatesRes, testimonialsRes, contactsRes] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact' }),
        supabase.from('skills').select('id', { count: 'exact' }),
        supabase.from('certificates').select('id', { count: 'exact' }),
        supabase.from('testimonials').select('status'),
        supabase.from('contacts').select('id', { count: 'exact' })
      ]);

      const testimonialStats = testimonialsRes.data?.reduce((acc, t) => {
        acc[t.status] = (acc[t.status] || 0) + 1;
        return acc;
      }, { pending: 0, approved: 0, rejected: 0 }) || { pending: 0, approved: 0, rejected: 0 };

      setStats({
        projects: projectsRes.count || 0,
        skills: skillsRes.count || 0,
        certificates: certificatesRes.count || 0,
        testimonials: testimonialStats,
        contacts: contactsRes.count || 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    notificationManager.addNotification('Successfully logged out!', 'success');
    onLogout();
  };

  const goToHome = () => {
    window.location.href = '/';
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'skills', label: 'Skills', icon: Star },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'certificates', label: 'Certificates', icon: Award },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
    { id: 'contacts', label: 'Contacts', icon: Mail },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileManager onUpdate={loadStats} />;
      case 'skills':
        return <SkillsManager onUpdate={loadStats} />;
      case 'projects':
        return <ProjectsManager onUpdate={loadStats} />;
      case 'experience':
        return <ExperienceManager onUpdate={loadStats} />;
      case 'certificates':
        return <CertificatesManager onUpdate={loadStats} />;
      case 'testimonials':
        return <TestimonialsManager onUpdate={loadStats} />;
      case 'contacts':
        return <ContactsManager onUpdate={loadStats} />;
      default:
        return <ProfileManager onUpdate={loadStats} />;
    }
  };

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Mobile menu button */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden p-2 text-gray-400 hover:text-white transition-colors"
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-white">Admin Dashboard</h1>
                {displayName && (
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-gray-400 text-sm">Welcome,</span>
                    <span className="text-primary-600 font-semibold text-sm">{displayName}</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToHome}
                className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
              >
                <Home size={16} />
                <span className="hidden sm:inline">View Site</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-3 sm:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
              >
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex relative">
        {/* Sidebar */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-30 w-64 bg-gray-900 transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:min-h-screen pt-16 lg:pt-0
        `}>
          {/* Mobile overlay */}
          {sidebarOpen && (
            <div 
              className="lg:hidden fixed inset-0 bg-black/50 z-20"
              onClick={() => setSidebarOpen(false)}
            />
          )}
          
          <div className="p-4 sm:p-6 relative z-30 bg-gray-900 h-full">
            {/* Stats */}
            <div className="mb-6 sm:mb-8">
              <h3 className="text-base sm:text-lg font-semibold text-white mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="bg-gray-800 p-3 rounded-lg">
                  <div className="text-xl sm:text-2xl font-bold text-primary-600">{stats.projects}</div>
                  <div className="text-xs sm:text-sm text-gray-400">Projects</div>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg">
                  <div className="text-xl sm:text-2xl font-bold text-blue-600">{stats.skills}</div>
                  <div className="text-xs sm:text-sm text-gray-400">Skills</div>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg">
                  <div className="text-xl sm:text-2xl font-bold text-green-600">{stats.certificates}</div>
                  <div className="text-xs sm:text-sm text-gray-400">Certificates</div>
                </div>
                <div className="bg-gray-800 p-3 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-base sm:text-lg font-bold text-yellow-600">{stats.testimonials.pending}</div>
                      <div className="text-xs text-gray-400">Pending</div>
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-bold text-green-600">{stats.testimonials.approved}</div>
                      <div className="text-xs text-gray-400">Approved</div>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm text-gray-400 mt-1">Testimonials</div>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <motion.button
                    key={tab.id}
                    whileHover={{ x: 5 }}
                    onClick={() => handleTabClick(tab.id)}
                    className={`w-full flex items-center space-x-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg transition-colors text-sm sm:text-base ${
                      activeTab === tab.id
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                    }`}
                  >
                    <Icon size={18} className="sm:w-5 sm:h-5" />
                    <span>{tab.label}</span>
                    {tab.id === 'testimonials' && stats.testimonials.pending > 0 && (
                      <span className="ml-auto bg-yellow-600 text-white text-xs px-2 py-1 rounded-full">
                        {stats.testimonials.pending}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:ml-0">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;