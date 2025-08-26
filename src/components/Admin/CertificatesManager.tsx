import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, Award, ExternalLink, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Certificate } from '../../types';

interface CertificatesManagerProps {
  onUpdate: () => void;
}

const CertificatesManager: React.FC<CertificatesManagerProps> = ({ onUpdate }) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Certificate>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchCertificates();
  }, []);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (editing || showAddForm) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [editing, showAddForm]);

  const fetchCertificates = async () => {
    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('issue_date', { ascending: false });

      if (error) throw error;
      setCertificates(data || []);
    } catch (error) {
      console.error('Error fetching certificates:', error);
      notificationManager.addNotification('Failed to load certificates', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      notificationManager.addNotification('Please select an image file (PNG, JPEG)', 'error');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      notificationManager.addNotification('Image size should be less than 5MB', 'error');
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `certificate_${Date.now()}.${fileExt}`;
      const filePath = `certificates/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('uploads')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(filePath);

      setEditForm(prev => ({
        ...prev,
        image_url: publicUrl
      }));

      notificationManager.addNotification('Image uploaded successfully!', 'success');
    } catch (error) {
      console.error('Error uploading image:', error);
      notificationManager.addNotification('Upload failed. Please try again.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = () => {
    setEditForm({
      title: '',
      issuer: '',
      issue_date: '',
      credential_id: '',
      credential_url: '',
      image_url: ''
    });
    setShowAddForm(true);
  };

  const handleEdit = (certificate: Certificate) => {
    setEditForm(certificate);
    setEditing(certificate.id!);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        const { error } = await supabase
          .from('certificates')
          .update(editForm)
          .eq('id', editing);

        if (error) throw error;
        setCertificates(certificates.map(c => c.id === editing ? { ...c, ...editForm } : c));
        notificationManager.addNotification('Certificate updated successfully!', 'success');
      } else {
        const { data, error } = await supabase
          .from('certificates')
          .insert(editForm)
          .select()
          .single();

        if (error) throw error;
        setCertificates([data, ...certificates]);
        notificationManager.addNotification('Certificate added successfully!', 'success');
      }

      setEditing(null);
      setShowAddForm(false);
      setEditForm({});
      onUpdate();
    } catch (error) {
      console.error('Error saving certificate:', error);
      notificationManager.addNotification('Failed to save certificate', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate?')) return;

    try {
      const { error } = await supabase
        .from('certificates')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setCertificates(certificates.filter(c => c.id !== id));
      notificationManager.addNotification('Certificate deleted successfully!', 'success');
      onUpdate();
    } catch (error) {
      console.error('Error deleting certificate:', error);
      notificationManager.addNotification('Failed to delete certificate', 'error');
    }
  };

  const closeModal = () => {
    setEditing(null);
    setShowAddForm(false);
    setEditForm({});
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
        <h2 className="text-3xl font-bold text-white">Certificates Management</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleAdd}
          className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={16} />
          <span>Add Certificate</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certificates.map((certificate) => (
          <CertificateCard
            key={certificate.id}
            certificate={certificate}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Edit/Add Modal */}
      <AnimatePresence>
        {(editing || showAddForm) && (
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
              <div className="p-6">
                <h3 className="text-2xl font-bold text-white mb-6">
                  {editing ? 'Edit Certificate' : 'Add New Certificate'}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                    <input
                      type="text"
                      value={editForm.title || ''}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="Certificate title"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Issuer</label>
                    <input
                      type="text"
                      value={editForm.issuer || ''}
                      onChange={(e) => setEditForm({ ...editForm, issuer: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="Issuing organization"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Issue Date</label>
                    <input
                      type="date"
                      value={editForm.issue_date || ''}
                      onChange={(e) => setEditForm({ ...editForm, issue_date: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Credential ID</label>
                      <input
                        type="text"
                        value={editForm.credential_id || ''}
                        onChange={(e) => setEditForm({ ...editForm, credential_id: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        placeholder="Certificate ID"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Credential URL</label>
                      <input
                        type="url"
                        value={editForm.credential_url || ''}
                        onChange={(e) => setEditForm({ ...editForm, credential_url: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        placeholder="Verification URL"
                      />
                    </div>
                  </div>
                  
                  {/* Image Upload Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Certificate Image</label>
                    
                    {/* Current Image Preview */}
                    {editForm.image_url && (
                      <div className="mb-4">
                        <img
                          src={editForm.image_url}
                          alt="Certificate preview"
                          className="w-full h-32 object-cover rounded-lg border border-gray-700"
                        />
                      </div>
                    )}
                    
                    {/* Upload Button */}
                    <div className="flex items-center space-x-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="certificate-image-upload"
                      />
                      <label
                        htmlFor="certificate-image-upload"
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors cursor-pointer"
                      >
                        <Upload size={16} />
                        <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                      </label>
                      
                      {/* Manual URL Input (Alternative) */}
                      <span className="text-gray-400 text-sm">or</span>
                      <input
                        type="url"
                        value={editForm.image_url || ''}
                        onChange={(e) => setEditForm({ ...editForm, image_url: e.target.value })}
                        className="flex-1 bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        placeholder="Enter image URL"
                      />
                    </div>
                    
                    <p className="text-gray-500 text-xs mt-2">
                      Upload an image file (PNG, JPEG) or enter an image URL. Max file size: 5MB.
                    </p>
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    disabled={uploading}
                    className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {editing ? 'Update Certificate' : 'Add Certificate'}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={closeModal}
                    className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface CertificateCardProps {
  certificate: Certificate;
  onEdit: (certificate: Certificate) => void;
  onDelete: (id: string) => void;
}

const CertificateCard: React.FC<CertificateCardProps> = ({ certificate, onEdit, onDelete }) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-gray-900 rounded-xl overflow-hidden group"
    >
      <div className="relative">
        <img
          src={certificate.image_url || 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=1'}
          alt={certificate.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-3 right-3 bg-primary-600 text-white p-2 rounded-full">
          <Award size={16} />
        </div>
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(certificate)}
            className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors"
          >
            <Edit3 size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(certificate.id!)}
            className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
          >
            <Trash2 size={16} />
          </motion.button>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-bold text-white mb-2">{certificate.title}</h3>
        <p className="text-primary-600 font-medium mb-2">{certificate.issuer}</p>
        <p className="text-gray-400 text-sm mb-3">{formatDate(certificate.issue_date)}</p>
        
        {certificate.credential_id && (
          <p className="text-gray-500 text-xs mb-2">ID: {certificate.credential_id}</p>
        )}
        
        {certificate.credential_url && (
          <a
            href={certificate.credential_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 text-sm"
          >
            <ExternalLink size={14} />
            <span>Verify</span>
          </a>
        )}
      </div>
    </motion.div>
  );
};

export default CertificatesManager;