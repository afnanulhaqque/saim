import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, Save, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Skill } from '../../types';

interface SkillsManagerProps {
  onUpdate: () => void;
}

const SkillsManager: React.FC<SkillsManagerProps> = ({ onUpdate }) => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Skill>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('category', { ascending: true })
        .order('name', { ascending: true });

      if (error) throw error;
      setSkills(data || []);
    } catch (error) {
      console.error('Error fetching skills:', error);
      notificationManager.addNotification('Failed to load skills', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditForm({
      name: '',
      level: 50,
      category: 'technical'
    });
    setShowAddForm(true);
  };

  const handleEdit = (skill: Skill) => {
    setEditForm(skill);
    setEditing(skill.id!);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        const { error } = await supabase
          .from('skills')
          .update(editForm)
          .eq('id', editing);

        if (error) throw error;
        setSkills(skills.map(s => s.id === editing ? { ...s, ...editForm } : s));
        notificationManager.addNotification('Skill updated successfully!', 'success');
      } else {
        const { data, error } = await supabase
          .from('skills')
          .insert(editForm)
          .select()
          .single();

        if (error) throw error;
        setSkills([...skills, data]);
        notificationManager.addNotification('Skill added successfully!', 'success');
      }

      setEditing(null);
      setShowAddForm(false);
      setEditForm({});
      onUpdate();
    } catch (error) {
      console.error('Error saving skill:', error);
      notificationManager.addNotification('Failed to save skill', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this skill?')) return;

    try {
      const { error } = await supabase
        .from('skills')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setSkills(skills.filter(s => s.id !== id));
      notificationManager.addNotification('Skill deleted successfully!', 'success');
      onUpdate();
    } catch (error) {
      console.error('Error deleting skill:', error);
      notificationManager.addNotification('Failed to delete skill', 'error');
    }
  };

  const technicalSkills = skills.filter(s => s.category === 'technical');
  const softSkills = skills.filter(s => s.category === 'soft');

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
        <h2 className="text-3xl font-bold text-white">Skills Management</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleAdd}
          className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={16} />
          <span>Add Skill</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Technical Skills */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Technical Skills</h3>
          <div className="flex flex-wrap gap-3">
            {technicalSkills.map((skill) => (
              <SkillBubble
                key={skill.id}
                skill={skill}
                editing={editing === skill.id}
                editForm={editForm}
                setEditForm={setEditForm}
                onEdit={handleEdit}
                onSave={handleSave}
                onCancel={() => setEditing(null)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </div>

        {/* Soft Skills */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Soft Skills</h3>
          <div className="flex flex-wrap gap-3">
            {softSkills.map((skill) => (
              <SkillBubble
                key={skill.id}
                skill={skill}
                editing={editing === skill.id}
                editForm={editForm}
                setEditForm={setEditForm}
                onEdit={handleEdit}
                onSave={handleSave}
                onCancel={() => setEditing(null)}
                onDelete={handleDelete}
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
              className="bg-gray-900 rounded-xl max-w-md w-full p-6"
            >
              <h3 className="text-xl font-bold text-white mb-4">Add New Skill</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Skill Name</label>
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                    placeholder="e.g., React.js"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
                  <select
                    value={editForm.category || 'technical'}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value as 'technical' | 'soft' })}
                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                  >
                    <option value="technical">Technical</option>
                    <option value="soft">Soft Skills</option>
                  </select>
                </div>
              </div>
              
              <div className="flex space-x-3 mt-6">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSave}
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Add Skill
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface SkillBubbleProps {
  skill: Skill;
  editing: boolean;
  editForm: Partial<Skill>;
  setEditForm: (form: Partial<Skill>) => void;
  onEdit: (skill: Skill) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: (id: string) => void;
}

const SkillBubble: React.FC<SkillBubbleProps> = ({
  skill,
  editing,
  editForm,
  setEditForm,
  onEdit,
  onSave,
  onCancel,
  onDelete
}) => {
  if (editing) {
    return (
      <div className="bg-gray-800 p-4 rounded-full min-w-[200px]">
        <div className="space-y-3">
          <input
            type="text"
            value={editForm.name || ''}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none text-sm"
          />
          <div className="flex space-x-2">
            <button
              onClick={onSave}
              className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
            >
              <Save size={12} />
              <span>Save</span>
            </button>
            <button
              onClick={onCancel}
              className="flex items-center space-x-1 px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors text-sm"
            >
              <X size={12} />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="bg-gray-800 px-4 py-3 rounded-full border border-gray-700 hover:border-primary-600 transition-all duration-300 hover:shadow-lg hover:shadow-primary-600/20 group relative"
    >
      <span className="text-white font-medium text-sm">{skill.name}</span>
      <div className="absolute top-1 right-1 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(skill)}
          className="p-1 text-gray-400 hover:text-primary-600 transition-colors"
        >
          <Edit3 size={10} />
        </button>
        <button
          onClick={() => onDelete(skill.id!)}
          className="p-1 text-gray-400 hover:text-red-600 transition-colors"
        >
          <Trash2 size={10} />
        </button>
      </div>
    </motion.div>
  );
};

export default SkillsManager;