import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Testimonial } from '../../types';

const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    company: '',
    content: '',
    rating: 5,
    avatar_url: ''
  });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (showAddForm) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showAddForm]);

  useEffect(() => {
    if (testimonials.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [testimonials.length]);

  const fetchTestimonials = async () => {
    try {
      setError(null);
      
      // Check if Supabase is properly configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey || 
          supabaseUrl.includes('YOUR_SUPABASE_URL') || 
          supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')) {
        throw new Error('Supabase configuration is missing or contains placeholder values. Please update your .env file with valid Supabase credentials.');
      }

      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .eq('status', 'approved')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTestimonials(data || []);
    } catch (error: any) {
      console.error('Error fetching testimonials:', error);
      setError(error.message || 'Failed to fetch testimonials. Please check your Supabase configuration.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from('testimonials')
        .insert({
          ...formData,
          status: 'pending'
        });

      if (error) throw error;

      notificationManager.addNotification('Thank you! Your testimonial has been submitted for review.', 'success');
      setShowAddForm(false);
      setFormData({
        name: '',
        title: '',
        company: '',
        content: '',
        rating: 5,
        avatar_url: ''
      });
    } catch (error) {
      console.error('Error submitting testimonial:', error);
      notificationManager.addNotification('Failed to submit testimonial. Please try again.', 'error');
    }
  };

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={20}
        className={`${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-600'
        }`}
      />
    ));
  };

  const closeModal = () => {
    setShowAddForm(false);
    setFormData({
      name: '',
      title: '',
      company: '',
      content: '',
      rating: 5,
      avatar_url: ''
    });
  };

  if (loading) {
    return (
      <section id="testimonials" className="py-12 sm:py-16 lg:py-20 bg-gray-900">
        <div className="container mx-auto px-4 animate-pulse">
          <div className="h-6 sm:h-8 bg-gray-800 rounded w-32 sm:w-48 mx-auto mb-6 sm:mb-8"></div>
          <div className="max-w-4xl mx-auto">
            <div className="bg-gray-800 rounded-lg h-48 sm:h-64"></div>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="testimonials" className="py-12 sm:py-16 lg:py-20 bg-gray-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
              What People <span className="text-primary-600">Say</span>
            </h2>
            <div className="max-w-2xl mx-auto bg-red-900/20 border border-red-500/30 rounded-lg p-6">
              <p className="text-red-400 mb-4">{error}</p>
              <p className="text-gray-400 text-sm">
                Please ensure your Supabase project is set up correctly and your .env file contains valid credentials.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchTestimonials}
                className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Retry
              </motion.button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="testimonials" className="py-6 bg-gray-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-10 sm:top-20 right-5 sm:right-10 w-32 sm:w-64 h-32 sm:h-64 bg-primary-600 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
        <div className="absolute bottom-10 sm:bottom-20 left-5 sm:left-10 w-40 sm:w-80 h-40 sm:h-80 bg-primary-800 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            What People <span className="text-primary-600">Say</span>
          </h2>
          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto">
            Hear from clients and colleagues about their experience working with me.
          </p>
        </motion.div>

        {/* Add Testimonial Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-center mb-8 sm:mb-12"
        >
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddForm(true)}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors flex items-center space-x-2 mx-auto text-sm sm:text-base"
          >
            <Plus size={16} />
            <span>Share Your Experience</span>
          </motion.button>
        </motion.div>

        {testimonials.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.5 }}
                  className="bg-gray-800 rounded-2xl p-6 sm:p-8 md:p-12 relative group"
                >
                  {/* Quote Icon */}
                  <div className="absolute top-4 sm:top-6 left-4 sm:left-6 text-primary-600 opacity-20">
                    <Quote size={32} className="sm:w-12 sm:h-12" />
                  </div>

                  <div className="relative z-10">
                    {/* Stars */}
                    <div className="flex justify-center mb-4 sm:mb-6">
                      <div className="flex space-x-1">
                        {renderStars(testimonials[currentIndex].rating)}
                      </div>
                    </div>

                    {/* Content */}
                    <p className="text-gray-300 text-base sm:text-lg mb-0" style={{ textAlign: 'justify', hyphens: 'auto' }}>{testimonials[currentIndex].content}</p>

                    {/* Author */}
                    <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden bg-gray-700">
                        {testimonials[currentIndex].avatar_url ? (
                          <img
                            src={testimonials[currentIndex].avatar_url}
                            alt={testimonials[currentIndex].name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-primary-600 font-bold text-lg sm:text-xl">
                            {testimonials[currentIndex].name.split(' ').map(n => n[0]).join('')}
                          </div>
                        )}
                      </div>
                      <div className="text-center sm:text-left">
                        <h4 className="text-white font-semibold text-base sm:text-lg">
                          {testimonials[currentIndex].name}
                        </h4>
                        <p className="text-primary-600 font-medium text-sm sm:text-base">
                          {testimonials[currentIndex].title}
                        </p>
                        <p className="text-gray-400 text-xs sm:text-sm">
                          {testimonials[currentIndex].company}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Navigation Buttons */}
              {testimonials.length > 1 && (
                <>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={prevTestimonial}
                    className="absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 p-2 sm:p-3 bg-gray-800 text-white rounded-full hover:bg-primary-600 transition-colors"
                  >
                    <ChevronLeft size={20} className="sm:w-6 sm:h-6" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={nextTestimonial}
                    className="absolute right-2 sm:right-4 top-1/2 transform -translate-y-1/2 p-2 sm:p-3 bg-gray-800 text-white rounded-full hover:bg-primary-600 transition-colors"
                  >
                    <ChevronRight size={20} className="sm:w-6 sm:h-6" />
                  </motion.button>
                </>
              )}
            </div>

            {/* Dots Indicator */}
            {testimonials.length > 1 && (
              <div className="flex justify-center mt-6 sm:mt-8 space-x-2">
                {testimonials.map((_, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.2 }}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full transition-colors ${
                      index === currentIndex ? 'bg-primary-600' : 'bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {testimonials.length === 0 && !error && (
          <div className="text-center">
            <p className="text-gray-400 text-base sm:text-lg">No testimonials available yet.</p>
            <p className="text-gray-500 text-sm mt-2">Be the first to share your experience!</p>
          </div>
        )}

        {/* Add Testimonial Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
              onClick={closeModal}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                style={{ maxHeight: '90vh', overflowY: 'auto' }}
              >
                <div className="p-6 sm:p-8">
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">Share Your Experience</h3>
                  
                  <form onSubmit={handleSubmitTestimonial} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none text-sm sm:text-base"
                          placeholder="Your name"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          required
                          className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none text-sm sm:text-base"
                          placeholder="Your job title"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Company</label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        required
                        className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none text-sm sm:text-base"
                        placeholder="Company name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Your Experience</label>
                      <textarea
                        value={formData.content}
                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                        required
                        rows={4}
                        className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none text-sm sm:text-base"
                        placeholder="Share your experience working with me..."
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Rating</label>
                        <select
                          value={formData.rating}
                          onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                          className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none text-sm sm:text-base"
                        >
                          {[5, 4, 3, 2, 1].map(rating => (
                            <option key={rating} value={rating}>{rating} Star{rating > 1 ? 's' : ''}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">Avatar URL (Optional)</label>
                        <input
                          type="url"
                          value={formData.avatar_url}
                          onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                          className="w-full bg-gray-800 text-white rounded-lg px-3 sm:px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none text-sm sm:text-base"
                          placeholder="https://example.com/avatar.jpg"
                        />
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3 mt-6">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="submit"
                        className="flex-1 bg-green-600 text-white py-2 sm:py-3 rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base"
                      >
                        Submit Testimonial
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={closeModal}
                        className="flex-1 bg-gray-600 text-white py-2 sm:py-3 rounded-lg hover:bg-gray-700 transition-colors text-sm sm:text-base"
                      >
                        Cancel
                      </motion.button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Testimonials;