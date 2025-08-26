import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, Save, X, Briefcase, GraduationCap } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Experience } from '../../types';

interface ExperienceManagerProps {
  onUpdate: () => void;
}

const ExperienceManager: React.FC<ExperienceManagerProps> = ({ onUpdate }) => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Experience>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchExperiences();
  }, []);

  const fetchExperiences = async () => {
    try {
      const { data, error } = await supabase
        .from('experiences')
        .select('*')
        .order('start_date', { ascending: false });

      if (error) throw error;
      setExperiences(data || []);
    } catch (error) {
      console.error('Error fetching experiences:', error);
      notificationManager.addNotification('Failed to load experiences', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditForm({
      type: 'work',
      title: '',
      company: '',
      location: '',
      start_date: '',
      current: false,
      description: ''
    });
    setShowAddForm(true);
  };

  const handleEdit = (experience: Experience) => {
    setEditForm(experience);
    setEditing(experience.id!);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        const { error } = await supabase
          .from('experiences')
          .update(editForm)
          .eq('id', editing);

        if (error) throw error;
        setExperiences(experiences.map(e => e.id === editing ? { ...e, ...editForm } : e));
        notificationManager.addNotification('Experience updated successfully!', 'success');
      } else {
        const { data, error } = await supabase
          .from('experiences')
          .insert(editForm)
          .select()
          .single();

        if (error) throw error;
        setExperiences([data, ...experiences]);
        notificationManager.addNotification('Experience added successfully!', 'success');
      }

      setEditing(null);
      setShowAddForm(false);
      setEditForm({});
      onUpdate();
    } catch (error) {
      console.error('Error saving experience:', error);
      notificationManager.addNotification('Failed to save experience', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experience?')) return;

    try {
      const { error } = await supabase
        .from('experiences')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setExperiences(experiences.filter(e => e.id !== id));
      notificationManager.addNotification('Experience deleted successfully!', 'success');
      onUpdate();
    } catch (error) {
      console.error('Error deleting experience:', error);
      notificationManager.addNotification('Failed to delete experience', 'error');
    }
  };

  const formatDateForInput = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  };

  const workExperiences = experiences.filter(e => e.type === 'work');
  const educationExperiences = experiences.filter(e => e.type === 'education');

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
        <h2 className="text-3xl font-bold text-white">Experience Management</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleAdd}
          className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={16} />
          <span>Add Experience</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Work Experience */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
            <Briefcase className="text-primary-600" />
            <span>Work Experience</span>
          </h3>
          <div className="space-y-4">
            {workExperiences.map((experience) => (
              <ExperienceItem
                key={experience.id}
                experience={experience}
                editing={editing === experience.id}
                editForm={editForm}
                setEditForm={setEditForm}
                onEdit={handleEdit}
                onSave={handleSave}
                onCancel={() => setEditing(null)}
                onDelete={handleDelete}
                formatDateForInput={formatDateForInput}
              />
            ))}
          </div>
        </div>

        {/* Education */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
            <GraduationCap className="text-primary-600" />
            <span>Education</span>
          </h3>
          <div className="space-y-4">
            {educationExperiences.map((experience) => (
              <ExperienceItem
                key={experience.id}
                experience={experience}
                editing={editing === experience.id}
                editForm={editForm}
                setEditForm={setEditForm}
                onEdit={handleEdit}
                onSave={handleSave}
                onCancel={() => setEditing(null)}
                onDelete={handleDelete}
                formatDateForInput={formatDateForInput}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Add Form Modal */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <h3 className="text-2xl font-bold text-white mb-6">Add New Experience</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Type</label>
                    <select
                      value={editForm.type || 'work'}
                      onChange={(e) => setEditForm({ ...editForm, type: e.target.value as 'work' | 'education' })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                    >
                      <option value="work">Work Experience</option>
                      <option value="education">Education</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                    <input
                      type="text"
                      value={editForm.title || ''}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="Job title or degree"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      {editForm.type === 'work' ? 'Company' : 'Institution'}
                    </label>
                    <input
                      type="text"
                      value={editForm.company || ''}
                      onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder={editForm.type === 'work' ? 'Company name' : 'School/University name'}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
                    <input
                      type="text"
                      value={editForm.location || ''}
                      onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="City, Country"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Start Date (Month/Year)</label>
                      <input
                        type="month"
                        value={editForm.start_date ? formatDateForInput(editForm.start_date) : ''}
                        onChange={(e) => setEditForm({ ...editForm, start_date: e.target.value + '-01' })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">End Date (Month/Year)</label>
                      <input
                        type="month"
                        value={editForm.end_date ? formatDateForInput(editForm.end_date) : ''}
                        onChange={(e) => setEditForm({ ...editForm, end_date: e.target.value + '-01' })}
                        disabled={editForm.current}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="current"
                      checked={editForm.current || false}
                      onChange={(e) => setEditForm({ 
                        ...editForm, 
                        current: e.target.checked,
                        end_date: e.target.checked ? undefined : editForm.end_date
                      })}
                      className="w-4 h-4 text-primary-600 bg-gray-800 border-gray-600 rounded focus:ring-primary-600"
                    />
                    <label htmlFor="current" className="text-sm font-medium text-gray-300">
                      Current Position
                    </label>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={editForm.description || ''}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      rows={4}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="Describe your role and achievements"
                    />
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Add Experience
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowAddForm(false)}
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

interface ExperienceItemProps {
  experience: Experience;
  editing: boolean;
  editForm: Partial<Experience>;
  setEditForm: (form: Partial<Experience>) => void;
  onEdit: (experience: Experience) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
  formatDateForInput: (dateString: string) => string;
}

const ExperienceItem: React.FC<ExperienceItemProps> = ({
  experience,
  editing,
  editForm,
  setEditForm,
  onEdit,
  onSave,
  onCancel,
  onDelete,
  formatDateForInput
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  if (editing) {
    return (
      <div className="bg-gray-800 p-4 rounded-lg">
        <div className="space-y-3">
          <input
            type="text"
            value={editForm.title || ''}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
            placeholder="Title"
          />
          <input
            type="text"
            value={editForm.company || ''}
            onChange={(e) => setEditForm({ ...editForm, company: e.target.value })}
            className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
            placeholder="Company/Institution"
          />
          <input
            type="text"
            value={editForm.location || ''}
            onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
            className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
            placeholder="Location"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="month"
              value={editForm.start_date ? formatDateForInput(editForm.start_date) : ''}
              onChange={(e) => setEditForm({ ...editForm, start_date: e.target.value + '-01' })}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
            />
            <input
              type="month"
              value={editForm.end_date ? formatDateForInput(editForm.end_date) : ''}
              onChange={(e) => setEditForm({ ...editForm, end_date: e.target.value + '-01' })}
              disabled={editForm.current}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none disabled:opacity-50"
            />
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={`current-${experience.id}`}
              checked={editForm.current || false}
              onChange={(e) => setEditForm({ 
                ...editForm, 
                current: e.target.checked,
                end_date: e.target.checked ? undefined : editForm.end_date
              })}
              className="w-4 h-4 text-primary-600 bg-gray-700 border-gray-600 rounded focus:ring-primary-600"
            />
            <label htmlFor={`current-${experience.id}`} className="text-sm text-gray-300">
              Current Position
            </label>
          </div>
          <textarea
            value={editForm.description || ''}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            rows={3}
            className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
            placeholder="Description"
          />
          <div className="flex space-x-2">
            <button
              onClick={onSave}
              className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              <Save size={14} />
              <span>Save</span>
            </button>
            <button
              onClick={onCancel}
              className="flex items-center space-x-1 px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
            >
              <X size={14} />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-4 rounded-lg group hover:bg-gray-750 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="text-white font-semibold">{experience.title}</h4>
          <p className="text-primary-600 font-medium">{experience.company}</p>
          <p className="text-gray-400 text-sm">{experience.location}</p>
        </div>
        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(experience)}
            className="p-1 text-gray-400 hover:text-primary-600 transition-colors"
          >
            <Edit3 size={14} />
          </button>
          <button
            onClick={() => onDelete(experience.id!)}
            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      
      <p className="text-gray-400 text-sm mb-2">
        {formatDate(experience.start_date)} - {
          experience.current ? 'Present' : 
          experience.end_date ? formatDate(experience.end_date) : 'Present'
        }
      </p>
      
      <p className="text-gray-300 text-sm text-justify">{experience.description}</p>
    </div>
  );
};

export default ExperienceManager;