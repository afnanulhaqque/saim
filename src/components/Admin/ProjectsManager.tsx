import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, Save, X, Smartphone, Github, Star, Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Project } from '../../types';
import ImageInput from '../common/ImageInput';

interface ProjectsManagerProps {
  onUpdate: () => void;
}

const ProjectsManager: React.FC<ProjectsManagerProps> = ({ onUpdate }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Project>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProjects();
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

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProjects(data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      notificationManager.addNotification('Failed to load projects', 'error');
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
      const fileName = `project_${Date.now()}.${fileExt}`;
      const filePath = `projects/${fileName}`;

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
      description: '',
      technologies: [],
      image_url: '',
      app_store_url: '',
      play_store_url: '',
      github_url: '',
      featured: false
    });
    setShowAddForm(true);
  };

  const handleEdit = (project: Project) => {
    setEditForm(project);
    setEditing(project.id!);
  };

  const handleSave = async () => {
    try {
      if (editing) {
        const { error } = await supabase
          .from('projects')
          .update(editForm)
          .eq('id', editing);

        if (error) throw error;
        setProjects(projects.map(p => p.id === editing ? { ...p, ...editForm } : p));
        notificationManager.addNotification('Project updated successfully!', 'success');
      } else {
        const { data, error } = await supabase
          .from('projects')
          .insert(editForm)
          .select()
          .single();

        if (error) throw error;
        setProjects([data, ...projects]);
        notificationManager.addNotification('Project added successfully!', 'success');
      }

      setEditing(null);
      setShowAddForm(false);
      setEditForm({});
      onUpdate();
    } catch (error) {
      console.error('Error saving project:', error);
      notificationManager.addNotification('Failed to save project', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setProjects(projects.filter(p => p.id !== id));
      notificationManager.addNotification('Project deleted successfully!', 'success');
      onUpdate();
    } catch (error) {
      console.error('Error deleting project:', error);
      notificationManager.addNotification('Failed to delete project', 'error');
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
        <h2 className="text-3xl font-bold text-white">Projects Management</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleAdd}
          className="flex items-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={16} />
          <span>Add Project</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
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
                  {editing ? 'Edit Project' : 'Add New Project'}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Title</label>
                    <input
                      type="text"
                      value={editForm.title || ''}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="Project title"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                    <textarea
                      value={editForm.description || ''}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      rows={4}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="Project description"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Technologies (comma-separated)</label>
                    <input
                      type="text"
                      value={editForm.technologies?.join(', ') || ''}
                      onChange={(e) => setEditForm({ 
                        ...editForm, 
                        technologies: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                      })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="React, Node.js, TypeScript"
                    />
                  </div>
                  
                  {/* Image Input (new reusable component) */}
                  <ImageInput
                    value={editForm.image_url}
                    onChange={url => setEditForm(prev => ({ ...prev, image_url: url }))}
                    label="Project Image"
                    uploadFolder="projects"
                  />
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">App Store URL (Optional)</label>
                      <input
                        type="url"
                        value={editForm.app_store_url || ''}
                        onChange={(e) => setEditForm({ ...editForm, app_store_url: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        placeholder="https://apps.apple.com/..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">Play Store URL (Optional)</label>
                      <input
                        type="url"
                        value={editForm.play_store_url || ''}
                        onChange={(e) => setEditForm({ ...editForm, play_store_url: e.target.value })}
                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                        placeholder="https://play.google.com/..."
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">GitHub URL (Optional)</label>
                    <input
                      type="url"
                      value={editForm.github_url || ''}
                      onChange={(e) => setEditForm({ ...editForm, github_url: e.target.value })}
                      className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                      placeholder="https://github.com/user/repo"
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={editForm.featured || false}
                      onChange={(e) => setEditForm({ ...editForm, featured: e.target.checked })}
                      className="w-4 h-4 text-primary-600 bg-gray-800 border-gray-600 rounded focus:ring-primary-600"
                    />
                    <label htmlFor="featured" className="text-sm font-medium text-gray-300">
                      Featured Project
                    </label>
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
                    {editing ? 'Update Project' : 'Add Project'}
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

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onEdit, onDelete }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-gray-900 rounded-xl overflow-hidden group"
    >
      <div className="relative">
        <img
          src={project.image_url || 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=1'}
          alt={project.title}
          className="w-full h-48 object-cover"
        />
        {project.featured && (
          <div className="absolute top-3 right-3 bg-primary-600 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1">
            <Star size={12} />
            <span>Featured</span>
          </div>
        )}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(project)}
            className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors"
          >
            <Edit3 size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(project.id!)}
            className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
          >
            <Trash2 size={16} />
          </motion.button>
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="text-lg font-bold text-white mb-2">{project.title}</h3>
        <p className="text-gray-400 text-sm mb-3 line-clamp-2 text-justify">{project.description}</p>
        
        <div className="flex flex-wrap gap-1 mb-3">
          {project.technologies.slice(0, 3).map((tech, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-800 text-primary-600 rounded text-xs"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 3 && (
            <span className="px-2 py-1 bg-gray-800 text-gray-400 rounded text-xs">
              +{project.technologies.length - 3}
            </span>
          )}
        </div>
        
        <div className="flex space-x-2">
          {project.app_store_url && (
            <a
              href={project.app_store_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 text-primary-600 hover:text-primary-700 text-sm"
            >
              <Smartphone size={14} />
              <span>App Store</span>
            </a>
          )}
          {project.play_store_url && (
            <a
              href={project.play_store_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 text-green-600 hover:text-green-700 text-sm"
            >
              <Smartphone size={14} />
              <span>Play Store</span>
            </a>
          )}
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 text-gray-400 hover:text-white text-sm"
            >
              <Github size={14} />
              <span>Code</span>
            </a>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectsManager;