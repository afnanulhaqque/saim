import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../../lib/supabase';
import { Profile, Skill } from '../../types';

const About: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileRes, skillsRes] = await Promise.all([
        supabase.from('profiles').select('*').single(),
        supabase.from('skills').select('*').order('name', { ascending: true })
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (skillsRes.data) setSkills(skillsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const SkillBubble: React.FC<{ skill: Skill; index: number }> = ({ skill, index }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      whileHover={{ scale: 1.05 }}
      className="bg-gray-800 px-4 py-3 rounded-full border border-gray-700 hover:border-primary-600 transition-all duration-300 hover:shadow-lg hover:shadow-primary-600/20"
    >
      <span className="text-white font-medium text-sm sm:text-base">{skill.name}</span>
    </motion.div>
  );

  if (loading) {
    return (
      <section id="about" className="py-12 sm:py-16 lg:py-20 bg-gray-900">
        <div className="container mx-auto px-4 animate-pulse">
          <div className="h-6 sm:h-8 bg-gray-800 rounded w-32 sm:w-48 mx-auto mb-6 sm:mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="space-y-4">
              <div className="h-4 sm:h-6 bg-gray-800 rounded w-full"></div>
              <div className="h-4 sm:h-6 bg-gray-800 rounded w-3/4"></div>
              <div className="h-4 sm:h-6 bg-gray-800 rounded w-5/6"></div>
            </div>
            <div className="space-y-4 sm:space-y-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 sm:h-4 bg-gray-800 rounded w-1/3"></div>
                  <div className="h-2 bg-gray-800 rounded w-full"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="about" className="py-6 bg-gray-900 relative overflow-hidden">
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
            About <span className="text-primary-600">Me</span>
          </h2>
          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto">
            Get to know more about my background, skills, and what drives my passion for development.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Profile Information */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-3"
          >
            <h3 className="text-xl sm:text-2xl font-bold text-white">Personal Info</h3>

            {profile && (
              <div className="space-y-6">
                <p className="text-gray-300 leading-relaxed text-base sm:text-lg mb-0" style={{ textAlign: 'justify', hyphens: 'auto' }}>{profile.bio}</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                  <div className="space-y-1">
                    <div>
                      <span className="text-primary-600 font-medium text-sm sm:text-base">Email:</span>
                      <p className="text-white text-sm sm:text-base break-all">{profile.email}</p>
                    </div>
                    <div>
                      <span className="text-primary-600 font-medium text-sm sm:text-base">Phone:</span>
                      <p className="text-white text-sm sm:text-base">{profile.phone}</p>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div>
                      <span className="text-primary-600 font-medium text-sm sm:text-base">Location:</span>
                      <p className="text-white text-sm sm:text-base">{profile.location}</p>
                    </div>
                    <div>
                      <span className="text-primary-600 font-medium text-sm sm:text-base">Experience:</span>
                      <p className="text-white text-sm sm:text-base">5+ Years</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* Skills */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6 sm:space-y-8"
          >
            <h3 className="text-xl sm:text-2xl font-bold text-white">Skills & Expertise</h3>
            
            {/* Technical Skills */}
            <div>
              <h4 className="text-base sm:text-lg font-semibold text-primary-600 mb-4">Technical Skills</h4>
              <div className="flex flex-wrap gap-3">
                {skills.filter(skill => skill.category === 'technical').map((skill, index) => (
                  <SkillBubble key={skill.id} skill={skill} index={index} />
                ))}
              </div>
            </div>

            {/* Soft Skills */}
            <div>
              <h4 className="text-base sm:text-lg font-semibold text-primary-600 mb-4">Soft Skills</h4>
              <div className="flex flex-wrap gap-3">
                {skills.filter(skill => skill.category === 'soft').map((skill, index) => (
                  <SkillBubble key={skill.id} skill={skill} index={index} />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default About;