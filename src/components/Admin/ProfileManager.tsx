import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Upload, User } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { notificationManager } from '../../lib/notifications';
import { Profile } from '../../types';

interface ProfileManagerProps {
  onUpdate: () => void;
}

const ProfileManager: React.FC<ProfileManagerProps> = ({ onUpdate }) => {
  const [profile, setProfile] = useState<Profile>({
    name: '',
    title: '',
    bio: '',
    email: '',
    phone: '',
    location: '',
    avatar_url: '',
    cv_url: '',
    linkedin_url: '',
    github_url: '',
    facebook_url: '',
    instagram_url: '',
    x_url: '',
    whatsapp_url: ''
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data) setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'cv') => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (type === 'avatar') {
      if (!file.type.startsWith('image/')) {
        notificationManager.addNotification('Please select an image file (PNG, JPEG)', 'error');
        return;
      }
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      notificationManager.addNotification('File size should be less than 5MB', 'error');
      return;
    }

    setUploading(true);
    try {
      // Create a simple file name with timestamp
      const fileExt = file.name.split('.').pop();
      const fileName = `${type}_${Date.now()}.${fileExt}`;
      
      // Try to upload to storage bucket
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('uploads')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        // If storage upload fails, fall back to using a placeholder URL
        console.warn('Storage upload failed, using placeholder:', uploadError);
        notificationManager.addNotification('Storage not configured. Please use direct URL input below.', 'error');
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(fileName);

      setProfile(prev => ({
        ...prev,
        [type === 'avatar' ? 'avatar_url' : 'cv_url']: publicUrl
      }));

      notificationManager.addNotification(`${type === 'avatar' ? 'Image' : 'CV'} uploaded successfully!`, 'success');
    } catch (error) {
      console.error('Error uploading file:', error);
      notificationManager.addNotification('Upload failed. Please use the URL input field instead.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('id')
        .single();

      if (existingProfile) {
        const { error } = await supabase
          .from('profiles')
          .update(profile)
          .eq('id', existingProfile.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('profiles')
          .insert(profile);
        if (error) throw error;
      }

      notificationManager.addNotification('Profile updated successfully!', 'success');
      onUpdate();
    } catch (error) {
      console.error('Error saving profile:', error);
      notificationManager.addNotification('Failed to save profile. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-white">Profile Management</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSave}
          disabled={loading}
          className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
        >
          <Save size={16} />
          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Basic Information */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Basic Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Professional Title</label>
              <input
                type="text"
                value={profile.title}
                onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="e.g., Flutter Developer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                rows={4}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="Tell people about yourself..."
              />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Contact Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Location</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="City, Country"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">WhatsApp Number</label>
              <input
                type="tel"
                value={profile.whatsapp_url}
                onChange={(e) => setProfile({ ...profile, whatsapp_url: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="+923001234567 (with country code)"
              />
              <p className="text-gray-500 text-xs mt-1">
                Enter your WhatsApp number with country code (e.g., +923001234567)
              </p>
            </div>
          </div>
        </div>

        {/* Media & Files */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Media & Files</h3>
          <div className="space-y-6">
            {/* Avatar Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Profile Picture</label>
              
              {/* Current Image Preview */}
              {profile.avatar_url && (
                <div className="mb-4">
                  <img
                    src={profile.avatar_url}
                    alt="Profile"
                    className="w-20 h-20 object-cover border border-gray-700"
                  />
                </div>
              )}
              
              {/* Upload Options */}
              <div className="space-y-3">
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'avatar')}
                    className="hidden"
                    id="avatar-upload"
                  />
                  <label
                    htmlFor="avatar-upload"
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors cursor-pointer"
                  >
                    <Upload size={16} />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  </label>
                  <span className="text-gray-400 text-sm">or</span>
                </div>
                
                <input
                  type="url"
                  value={profile.avatar_url}
                  onChange={(e) => setProfile({ ...profile, avatar_url: e.target.value })}
                  className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                  placeholder="Enter image URL"
                />
                <p className="text-gray-500 text-xs">
                  Upload an image file or enter an image URL. Max file size: 5MB.
                </p>
              </div>
            </div>

            {/* CV Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">CV/Resume (Google Drive Link)</label>
              <input
                type="url"
                value={profile.cv_url}
                onChange={(e) => setProfile({ ...profile, cv_url: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="https://drive.google.com/file/d/..."
              />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="bg-gray-900 rounded-xl p-6">
          <h3 className="text-xl font-semibold text-white mb-6">Social Links</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">LinkedIn</label>
              <input
                type="url"
                value={profile.linkedin_url}
                onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">GitHub</label>
              <input
                type="url"
                value={profile.github_url}
                onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="https://github.com/username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">X (Twitter)</label>
              <input
                type="url"
                value={profile.x_url}
                onChange={(e) => setProfile({ ...profile, x_url: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="https://x.com/username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Facebook</label>
              <input
                type="url"
                value={profile.facebook_url}
                onChange={(e) => setProfile({ ...profile, facebook_url: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="https://facebook.com/username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Instagram</label>
              <input
                type="url"
                value={profile.instagram_url}
                onChange={(e) => setProfile({ ...profile, instagram_url: e.target.value })}
                className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary-600 focus:outline-none"
                placeholder="https://instagram.com/username"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileManager;