import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Calendar, ExternalLink, Edit3, Save, X, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Certificate } from '../../types';

interface CertificatesProps {
  isAdmin: boolean;
}

const Certificates: React.FC<CertificatesProps> = ({ isAdmin }) => {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Certificate>>({});

  useEffect(() => {
    fetchCertificates();
  }, []);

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
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (certificate: Certificate) => {
    setEditForm(certificate);
    setEditing(true);
  };

  const handleSave = async () => {
    try {
      if (editForm.id) {
        const { error } = await supabase
          .from('certificates')
          .update(editForm)
          .eq('id', editForm.id);

        if (error) throw error;
        setCertificates(certificates.map(cert => cert.id === editForm.id ? { ...cert, ...editForm } : cert));
      } else {
        const { data, error } = await supabase
          .from('certificates')
          .insert(editForm)
          .select()
          .single();

        if (error) throw error;
        setCertificates([data, ...certificates]);
      }

      setEditing(false);
      setEditForm({});
    } catch (error) {
      console.error('Error saving certificate:', error);
    }
  };

  const handleAddCertificate = () => {
    setEditForm({
      title: '',
      issuer: '',
      issue_date: '',
      credential_id: '',
      credential_url: '',
      image_url: ''
    });
    setEditing(true);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  if (loading) {
    return (
      <section id="certificates\" className="py-20 bg-black">
        <div className="container mx-auto px-4 animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-48 mx-auto mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-gray-800 rounded-lg h-64"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="certificates" className="py-20 bg-black relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-40 left-20 w-96 h-96 bg-primary-600 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
        <div className="absolute bottom-40 right-20 w-80 h-80 bg-primary-800 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            My <span className="text-primary-600">Certificates</span>
          </h2>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto">
            Professional certifications and achievements that validate my expertise and commitment to continuous learning.
          </p>
        </motion.div>

        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-12"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddCertificate}
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2 mx-auto"
            >
              <Plus size={16} />
              <span>Add Certificate</span>
            </motion.button>
          </motion.div>
        )}

        {/* Certificates Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {certificates.map((certificate, index) => (
            <motion.div
              key={certificate.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group bg-gray-900 rounded-xl overflow-hidden hover:shadow-2xl transition-all duration-300 hover:shadow-primary-600/20 cursor-pointer"
              onClick={() => setSelectedCertificate(certificate)}
            >
              <div className="relative overflow-hidden">
                <img
                  src={certificate.image_url || 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=1'}
                  alt={certificate.title}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                {isAdmin && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(certificate);
                    }}
                    className="absolute top-4 left-4 p-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <Edit3 size={14} />
                  </motion.button>
                )}
                
                <div className="absolute top-4 right-4 p-2 bg-primary-600 rounded-full">
                  <Award size={16} className="text-white" />
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-primary-600 transition-colors">
                  {certificate.title}
                </h3>
                <p className="text-primary-600 font-medium mb-2">{certificate.issuer}</p>
                
                <div className="flex items-center space-x-2 text-gray-400 text-sm mb-4">
                  <Calendar size={14} />
                  <span>{formatDate(certificate.issue_date)}</span>
                </div>
                
                {certificate.credential_id && (
                  <p className="text-gray-500 text-sm">
                    ID: {certificate.credential_id}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Certificate Modal */}
        <AnimatePresence>
          {selectedCertificate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedCertificate(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="relative">
                  <img
                    src={selectedCertificate.image_url || 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=800&h=400&dpr=1'}
                    alt={selectedCertificate.title}
                    className="w-full h-64 object-cover"
                  />
                  <button
                    onClick={() => setSelectedCertificate(null)}
                    className="absolute top-4 right-4 p-2 bg-black/50 text-white rounded-lg hover:bg-black/70 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="p-8">
                  <div className="flex items-center space-x-2 mb-4">
                    <Award className="text-primary-600" size={24} />
                    <h3 className="text-3xl font-bold text-white">{selectedCertificate.title}</h3>
                  </div>
                  
                  <p className="text-xl text-primary-600 font-semibold mb-4">{selectedCertificate.issuer}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <h4 className="text-lg font-semibold text-white mb-2">Issue Date</h4>
                      <p className="text-gray-300">{formatDate(selectedCertificate.issue_date)}</p>
                    </div>
                    
                    {selectedCertificate.credential_id && (
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-2">Credential ID</h4>
                        <p className="text-gray-300 font-mono">{selectedCertificate.credential_id}</p>
                      </div>
                    )}
                  </div>
                  
                  {selectedCertificate.credential_url && (
                    <div className="flex justify-center">
                      <a
                        href={selectedCertificate.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center space-x-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        <ExternalLink size={20} />
                        <span>Verify Certificate</span>
                      </a>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edit Modal */}
        <AnimatePresence>
          {editing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setEditing(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              >
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-white">
                      {editForm.id ? 'Edit Certificate' : 'Add Certificate'}
                    </h3>
                    <div className="flex space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleSave}
                        className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <Save size={16} />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setEditing(false)}
                        className="p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        <X size={16} />
                      </motion.button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                      <input
                        type="text"
                        value={editForm.title || ''}
                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Issuer</label>
                      <input
                        type="text"
                        value={editForm.issuer || ''}
                        onChange={(e) => setEditForm({ ...editForm, issuer: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Issue Date</label>
                      <input
                        type="date"
                        value={editForm.issue_date || ''}
                        onChange={(e) => setEditForm({ ...editForm, issue_date: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Credential ID</label>
                        <input
                          type="text"
                          value={editForm.credential_id || ''}
                          onChange={(e) => setEditForm({ ...editForm, credential_id: e.target.value })}
                          className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Credential URL</label>
                        <input
                          type="url"
                          value={editForm.credential_url || ''}
                          onChange={(e) => setEditForm({ ...editForm, credential_url: e.target.value })}
                          className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-1">Image URL</label>
                      <input
                        type="url"
                        value={editForm.image_url || ''}
                        onChange={(e) => setEditForm({ ...editForm, image_url: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default Certificates;