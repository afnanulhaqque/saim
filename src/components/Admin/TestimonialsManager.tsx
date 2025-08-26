import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Clock, Star, Edit3, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Testimonial } from '../../types';

interface TestimonialsManagerProps {
  onUpdate: () => void;
}

const TestimonialsManager: React.FC<TestimonialsManagerProps> = ({ onUpdate }) => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const { data, error } = await supabase
        .from('testimonials')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTestimonials(data || []);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
      notificationManager.addNotification('Failed to load testimonials', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const { error } = await supabase
        .from('testimonials')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      
      setTestimonials(testimonials.map(t => 
        t.id === id ? { ...t, status } : t
      ));
      
      notificationManager.addNotification(
        `Testimonial ${status} successfully!`, 
        'success'
      );
      onUpdate();
    } catch (error) {
      console.error('Error updating testimonial status:', error);
      notificationManager.addNotification('Failed to update testimonial', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;

    try {
      const { error } = await supabase
        .from('testimonials')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTestimonials(testimonials.filter(t => t.id !== id));
      notificationManager.addNotification('Testimonial deleted successfully!', 'success');
      onUpdate();
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      notificationManager.addNotification('Failed to delete testimonial', 'error');
    }
  };

  const filteredTestimonials = filter === 'all' 
    ? testimonials 
    : testimonials.filter(t => t.status === filter);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'rejected':
        return <XCircle className="text-red-600" size={20} />;
      default:
        return <Clock className="text-yellow-600" size={20} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-600/20 border-green-600/30 text-green-400';
      case 'rejected':
        return 'bg-red-600/20 border-red-600/30 text-red-400';
      default:
        return 'bg-yellow-600/20 border-yellow-600/30 text-yellow-400';
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={`${
          i < rating ? 'text-yellow-400 fill-current' : 'text-gray-600'
        }`}
      />
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Testimonials Management</h2>
        
        {/* Filter Buttons */}
        <div className="flex space-x-2">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:text-white'
              }`}
            >
              {status}
              {status !== 'all' && (
                <span className="ml-2 bg-gray-700 px-2 py-1 rounded-full text-xs">
                  {testimonials.filter(t => t.status === status).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredTestimonials.map((testimonial) => (
          <TestimonialCard
            key={testimonial.id}
            testimonial={testimonial}
            onApprove={() => updateStatus(testimonial.id!, 'approved')}
            onReject={() => updateStatus(testimonial.id!, 'rejected')}
            onDelete={() => handleDelete(testimonial.id!)}
            getStatusIcon={getStatusIcon}
            getStatusColor={getStatusColor}
            renderStars={renderStars}
          />
        ))}
      </div>

      {filteredTestimonials.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No testimonials found for the selected filter.</p>
        </div>
      )}
    </div>
  );
};

interface TestimonialCardProps {
  testimonial: Testimonial;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
  getStatusIcon: (status: string) => JSX.Element;
  getStatusColor: (status: string) => string;
  renderStars: (rating: number) => JSX.Element[];
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  testimonial,
  onApprove,
  onReject,
  onDelete,
  getStatusIcon,
  getStatusColor,
  renderStars
}) => {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-gray-900 rounded-xl p-6 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-700">
            {testimonial.avatar_url ? (
              <img
                src={testimonial.avatar_url}
                alt={testimonial.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary-600 font-bold">
                {testimonial.name.split(' ').map(n => n[0]).join('')}
              </div>
            )}
          </div>
          <div>
            <h3 className="text-white font-semibold">{testimonial.name}</h3>
            <p className="text-primary-600 text-sm">{testimonial.title}</p>
            <p className="text-gray-400 text-sm">{testimonial.company}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className={`px-3 py-1 rounded-full border text-xs font-medium ${getStatusColor(testimonial.status)}`}>
            <div className="flex items-center space-x-1">
              {getStatusIcon(testimonial.status)}
              <span className="capitalize">{testimonial.status}</span>
            </div>
          </div>
          <button
            onClick={onDelete}
            className="p-1 text-gray-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex items-center space-x-1 mb-3">
        {renderStars(testimonial.rating)}
      </div>

      <blockquote className="text-gray-300 mb-4 italic">
        "{testimonial.content}"
      </blockquote>

      {testimonial.status === 'pending' && (
        <div className="flex space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onApprove}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <CheckCircle size={16} />
            <span>Approve</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onReject}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <XCircle size={16} />
            <span>Reject</span>
          </motion.button>
        </div>
      )}

      {testimonial.status === 'approved' && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onReject}
          className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <XCircle size={16} />
          <span>Reject</span>
        </motion.button>
      )}

      {testimonial.status === 'rejected' && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onApprove}
          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <CheckCircle size={16} />
          <span>Approve</span>
        </motion.button>
      )}
    </motion.div>
  );
};

export default TestimonialsManager;