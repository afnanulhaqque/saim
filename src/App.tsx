import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { onAuthStateChange } from './lib/auth';
import { initializeData } from './lib/supabase';
import NotificationBar from './components/Layout/NotificationBar';
import AdminLogin from './components/Admin/AdminLogin';
import AdminDashboard from './components/Admin/AdminDashboard';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import Home from './components/Sections/Home';
import About from './components/Sections/About';
import Portfolio from './components/Sections/Portfolio';
import Experience from './components/Sections/Experience';
import Certificates from './components/Sections/Certificates';
import Testimonials from './components/Sections/Testimonials';
import Contact from './components/Sections/Contact';

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initApp = async () => {
      try {
        await initializeData();
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setLoading(false);
      }
    };

    initApp();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-black">
        <NotificationBar />
        
        <Routes>
          <Route path="/admin" element={<AdminRoute />} />
          <Route path="/" element={<MainSite />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

const AdminRoute: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = onAuthStateChange((user) => {
      setUser(user);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = () => {
    // The auth state change will automatically update the user
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return <AdminDashboard onLogout={handleLogout} />;
};

const MainSite: React.FC = () => {
  return (
    <>
      <Header />
      
      <main>
        <Home />
        <About />
        <Portfolio />
        <Experience />
        <Certificates />
        <Testimonials />
        <Contact />
      </main>
      
      <Footer />
    </>
  );
};

export default App;