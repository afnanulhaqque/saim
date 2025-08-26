import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Initialize with demo data if needed
export const initializeData = async () => {
  try {
    // Check if profile exists
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .single();

    if (!profile) {
      // Insert demo data
      await supabase.from('profiles').insert({
        name: 'Muhammad Saim Arshad',
        title: 'Flutter Developer',
        bio: 'Results-driven Flutter developer with a strong background in iOS development, specializing in building scalable, high-performance mobile applications. Skilled in leveraging native iOS expertise to deliver seamless cross-platform solutions with intuitive UI/UX and robust functionality."',
        email: 'saimmirzapk@gmail.com',
        phone: '+92 305 8706275',
        location: 'Islamabad, Pakistan',
        linkedin_url: 'https://linkedin.com/in/saym-arshad',
        github_url: 'https://github.com/saym-arshad'
      });

      // Insert demo skills
      await supabase.from('skills').insert([
        { name: 'React.js', level: 95, category: 'technical' },
        { name: 'Node.js', level: 90, category: 'technical' },
        { name: 'TypeScript', level: 88, category: 'technical' },
        { name: 'PostgreSQL', level: 85, category: 'technical' },
        { name: 'UI/UX Design', level: 80, category: 'technical' },
        { name: 'Leadership', level: 85, category: 'soft' },
        { name: 'Communication', level: 92, category: 'soft' },
        { name: 'Problem Solving', level: 88, category: 'soft' }
      ]);

      // Insert demo projects
      await supabase.from('projects').insert([
        {
          title: 'E-Commerce Platform',
          description: 'A full-featured e-commerce platform built with React, Node.js, and PostgreSQL. Features include user authentication, payment processing, inventory management, and admin dashboard.',
          technologies: ['React', 'Node.js', 'PostgreSQL', 'Stripe', 'AWS'],
          featured: true,
          image_url: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        },
        {
          title: 'Task Management App',
          description: 'A collaborative task management application with real-time updates, team collaboration features, and advanced project tracking capabilities.',
          technologies: ['React', 'Firebase', 'Tailwind CSS', 'Framer Motion'],
          featured: true,
          image_url: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        },
        {
          title: 'Portfolio Website',
          description: 'A modern, responsive portfolio website showcasing my work and skills. Built with attention to detail and optimized for performance.',
          technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
          featured: false,
          image_url: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
        }
      ]);

      // Insert demo experience
      await supabase.from('experiences').insert([
        {
          type: 'work',
          title: 'Senior Full Stack Developer',
          company: 'TechCorp Solutions',
          location: 'Karachi, Pakistan',
          start_date: '2022-01-01',
          current: true,
          description: 'Led development of multiple client projects, mentored junior developers, and implemented best practices for code quality and performance.'
        },
        {
          type: 'work',
          title: 'Frontend Developer',
          company: 'Digital Innovations',
          location: 'Lahore, Pakistan',
          start_date: '2020-06-01',
          end_date: '2021-12-31',
          current: false,
          description: 'Developed responsive web applications using React.js and collaborated with design teams to implement pixel-perfect UIs.'
        },
        {
          type: 'education',
          title: 'Bachelor of Computer Science',
          company: 'University of Karachi',
          location: 'Karachi, Pakistan',
          start_date: '2016-09-01',
          end_date: '2020-06-30',
          current: false,
          description: 'Graduated with honors. Focused on software engineering, data structures, and algorithms.'
        }
      ]);

      // Insert demo certificates
      await supabase.from('certificates').insert([
        {
          title: 'AWS Certified Developer',
          issuer: 'Amazon Web Services',
          issue_date: '2023-03-15',
          credential_id: 'AWS-CDA-123456',
          image_url: 'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=1'
        },
        {
          title: 'React Developer Certification',
          issuer: 'Meta',
          issue_date: '2022-11-20',
          credential_id: 'META-REACT-789012',
          image_url: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=1'
        }
      ]);

      // Insert demo testimonials with status field
      await supabase.from('testimonials').insert([
        {
          name: 'Ahmed Hassan',
          title: 'Project Manager',
          company: 'TechCorp Solutions',
          content: 'Saim is an exceptional developer who consistently delivers high-quality work. His attention to detail and problem-solving skills are outstanding.',
          rating: 5,
          status: 'approved',
          avatar_url: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1'
        },
        {
          name: 'Sara Ali',
          title: 'UI/UX Designer',
          company: 'Digital Innovations',
          content: 'Working with Saim was a pleasure. He translated our designs into perfect, responsive implementations and provided valuable technical insights.',
          rating: 5,
          status: 'approved',
          avatar_url: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1'
        }
      ]);
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
};