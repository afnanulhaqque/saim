import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Calendar, Trash2, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Contact } from '../../types';

interface ContactsManagerProps {
  onUpdate: () => void;
}

const ContactsManager: React.FC<ContactsManagerProps> = ({ onUpdate }) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContacts(data || []);
      onUpdate(); // Update parent stats
    } catch (error) {
      console.error('Error fetching contacts:', error);
      notificationManager.addNotification('Failed to load contacts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchContacts();
    setRefreshing(false);
    notificationManager.addNotification('Contacts refreshed successfully!', 'success');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;

    try {
      const { error } = await supabase
        .from('contacts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setContacts(contacts.filter(c => c.id !== id));
      if (selectedContact?.id === id) {
        setSelectedContact(null);
      }
      
      notificationManager.addNotification('Contact deleted successfully!', 'success');
      onUpdate(); // Update parent stats
    } catch (error) {
      console.error('Error deleting contact:', error);
      notificationManager.addNotification('Failed to delete contact', 'error');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Contact Messages</h2>
          <div className="text-gray-400 text-sm sm:text-base mt-1">
            Total: {contacts.length} messages
          </div>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Messages List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-white mb-4">Messages ({contacts.length})</h3>
          
          <div className="max-h-[70vh] overflow-y-auto pr-2">
            {contacts && Array.isArray(contacts) && contacts.length > 0 && contacts.map((contact) => (
              <motion.div
                key={contact.id}
                whileHover={{ x: 5 }}
                onClick={() => setSelectedContact(contact)}
                className={`bg-gray-900 p-2 rounded-lg cursor-pointer transition-all duration-200 group border-2 ${
                  selectedContact?.id === contact.id 
                    ? 'ring-2 ring-primary-600 border-primary-600 bg-gray-800' 
                    : 'border-transparent hover:bg-gray-800 hover:border-gray-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-semibold truncate">{contact.name}</h4>
                    <p className="text-primary-600 text-sm truncate">{contact.email}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(contact.id!);
                    }}
                    className="p-1 text-gray-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 ml-2"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h5 className="text-gray-300 font-medium text-sm truncate">
                  {contact.subject || 'No Subject'}
                </h5>
                <p className="text-gray-400 text-sm line-clamp-2 text-justify">{contact.message}</p>
                <div className="flex items-center space-x-2 text-gray-500 text-xs mt-1">
                  <Calendar size={12} />
                  <span>{formatDate(contact.created_at!)}</span>
                </div>
              </motion.div>
            ))}
            
            {(!contacts || contacts.length === 0) && (
              <div className="text-center py-12">
                <Mail size={48} className="text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No contact messages yet.</p>
                <p className="text-gray-500 text-sm mt-2">Messages will appear here when visitors contact you.</p>
              </div>
            )}
          </div>
        </div>

        {/* Message Detail */}
        <div className="bg-gray-900 rounded-xl p-6 sticky top-6">
          {selectedContact ? (
            <div>
              <div className="flex items-start justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Message Details</h3>
                <button
                  onClick={() => handleDelete(selectedContact.id!)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title="Delete message"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">From</label>
                  <p className="text-white font-medium">{selectedContact.name}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                  <a
                    href={`mailto:${selectedContact.email}`}
                    className="text-primary-600 hover:text-primary-700 transition-colors break-all"
                  >
                    {selectedContact.email}
                  </a>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Subject</label>
                  <p className="text-white">{selectedContact.subject || 'No Subject'}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Message</label>
                  <div className="bg-gray-800 p-4 rounded-lg max-h-64 overflow-y-auto">
                    <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
                      {selectedContact.message}
                    </p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Received</label>
                  <p className="text-gray-300">{formatDate(selectedContact.created_at!)}</p>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-800 space-y-3">
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href={`mailto:${selectedContact.email}?subject=Re: ${selectedContact.subject || 'Your message'}&body=Hi ${selectedContact.name},%0D%0A%0D%0AThank you for your message. `}
                  className="flex items-center justify-center space-x-2 bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors w-full"
                >
                  <Mail size={16} />
                  <span>Reply via Email</span>
                </motion.a>
                
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    navigator.clipboard.writeText(selectedContact.email);
                    notificationManager.addNotification('Email copied to clipboard!', 'success');
                  }}
                  className="flex items-center justify-center space-x-2 bg-gray-700 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors w-full text-sm"
                >
                  <span>Copy Email</span>
                </motion.button>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Mail size={48} className="text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">Select a message to view details</p>
              <p className="text-gray-500 text-sm mt-2">
                Click on any message from the list to see full details and reply options.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactsManager;