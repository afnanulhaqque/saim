import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, Briefcase, GraduationCap } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Experience } from '../../types';

const ExperienceSection: React.FC = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  const workExperiences = experiences.filter(exp => exp.type === 'work');
  const educationExperiences = experiences.filter(exp => exp.type === 'education');

  if (loading) {
    return (
      <section id="experience" className="py-20 bg-gray-900">
        <div className="container mx-auto px-4 animate-pulse">
          <div className="h-8 bg-gray-800 rounded w-48 mx-auto mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {[1, 2].map((i) => (
              <div key={i} className="space-y-6">
                <div className="h-6 bg-gray-800 rounded w-32"></div>
                {[1, 2, 3].map((j) => (
                  <div key={j} className="bg-gray-800 rounded-lg p-6 h-32"></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const TimelineItem: React.FC<{ experience: Experience; index: number }> = ({ experience, index }) => (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="relative pl-8 pb-8 border-l-2 border-primary-600 last:border-l-0"
    >
      <div className="absolute -left-2 top-0 w-4 h-4 bg-primary-600 rounded-full"></div>
      
      <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-750 transition-colors group">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-2">
            {experience.type === 'work' ? (
              <Briefcase size={20} className="text-primary-600" />
            ) : (
              <GraduationCap size={20} className="text-primary-600" />
            )}
            <h3 className="text-xl font-bold text-white">{experience.title}</h3>
          </div>
        </div>
        
        <h4 className="text-lg font-semibold text-primary-600 mb-2">{experience.company}</h4>
        
        <div className="flex flex-wrap gap-4 mb-4 text-sm text-gray-400">
          <div className="flex items-center space-x-1">
            <Calendar size={14} />
            <span>
              {formatDate(experience.start_date)} - {
                experience.current ? 'Present' : 
                experience.end_date ? formatDate(experience.end_date) : 'Present'
              }
            </span>
          </div>
          <div className="flex items-center space-x-1">
            <MapPin size={14} />
            <span>{experience.location}</span>
          </div>
        </div>
        
        <p className="text-gray-300 leading-relaxed mb-0" style={{ textAlign: 'justify', hyphens: 'auto' }}>{experience.description}</p>
      </div>
    </motion.div>
  );

  return (
    <section id="experience" className="py-8 bg-gray-900 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-600 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-primary-800 rounded-full mix-blend-multiply filter blur-xl opacity-5"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-6"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            My <span className="text-primary-600">Journey</span>
          </h2>
          <p className="text-gray-400 text-xl max-w-2xl mx-auto">
            A timeline of my professional experience and educational background.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Work Experience */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h3 className="text-2xl font-bold text-white mb-8 flex items-center space-x-2">
              <Briefcase className="text-primary-600" />
              <span>Work Experience</span>
            </h3>
            
            <div className="space-y-0">
              {workExperiences.map((experience, index) => (
                <TimelineItem key={experience.id} experience={experience} index={index} />
              ))}
            </div>
          </motion.div>

          {/* Education */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h3 className="text-2xl font-bold text-white mb-8 flex items-center space-x-2">
              <GraduationCap className="text-primary-600" />
              <span>Education</span>
            </h3>
            
            <div className="space-y-0">
              {educationExperiences.map((experience, index) => (
                <TimelineItem key={experience.id} experience={experience} index={index} />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;