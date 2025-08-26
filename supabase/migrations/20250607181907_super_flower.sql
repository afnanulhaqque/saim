/*
  # Portfolio Website Database Schema - Manual Setup
  
  Run this SQL script in your Supabase SQL Editor to create all necessary tables.
  
  1. New Tables
    - `profiles` - User profile information (name, title, bio, contact details)
    - `skills` - Technical and soft skills with proficiency levels
    - `projects` - Portfolio projects with descriptions and links
    - `experiences` - Work experience and education history
    - `certificates` - Professional certifications and achievements
    - `testimonials` - Client and colleague testimonials
    - `contacts` - Contact form submissions

  2. Security
    - Enable RLS on all tables
    - Add permissive policies for demo purposes (anon access)
    - **WARNING: These policies are for development only**

  3. Features
    - UUID primary keys with auto-generation
    - Timestamps for audit trails
    - Array support for technologies
    - Boolean flags for featured items and current positions
*/

-- Enable the uuid-ossp extension for uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS contacts CASCADE;
DROP TABLE IF EXISTS testimonials CASCADE;
DROP TABLE IF EXISTS certificates CASCADE;
DROP TABLE IF EXISTS experiences CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS skills CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  title TEXT,
  bio TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  avatar_url TEXT,
  cv_url TEXT,
  linkedin_url TEXT,
  github_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy for profiles: allow all operations for anon role (for demo purposes)
CREATE POLICY "Allow anon all access on profiles" ON profiles
  FOR ALL USING (true) WITH CHECK (true);

-- Create skills table
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  level INTEGER NOT NULL CHECK (level >= 0 AND level <= 100),
  category TEXT NOT NULL CHECK (category IN ('technical', 'soft')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for skills
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

-- Policy for skills: allow all operations for anon role (for demo purposes)
CREATE POLICY "Allow anon all access on skills" ON skills
  FOR ALL USING (true) WITH CHECK (true);

-- Create projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  technologies TEXT[] DEFAULT '{}',
  image_url TEXT,
  demo_url TEXT,
  github_url TEXT,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for projects
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- Policy for projects: allow all operations for anon role (for demo purposes)
CREATE POLICY "Allow anon all access on projects" ON projects
  FOR ALL USING (true) WITH CHECK (true);

-- Create experiences table
CREATE TABLE experiences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL CHECK (type IN ('work', 'education')),
  title TEXT NOT NULL,
  company TEXT,
  location TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  current BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for experiences
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;

-- Policy for experiences: allow all operations for anon role (for demo purposes)
CREATE POLICY "Allow anon all access on experiences" ON experiences
  FOR ALL USING (true) WITH CHECK (true);

-- Create certificates table
CREATE TABLE certificates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  issuer TEXT,
  issue_date DATE NOT NULL,
  credential_id TEXT,
  credential_url TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for certificates
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Policy for certificates: allow all operations for anon role (for demo purposes)
CREATE POLICY "Allow anon all access on certificates" ON certificates
  FOR ALL USING (true) WITH CHECK (true);

-- Create testimonials table
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  content TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for testimonials
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Policy for testimonials: allow all operations for anon role (for demo purposes)
CREATE POLICY "Allow anon all access on testimonials" ON testimonials
  FOR ALL USING (true) WITH CHECK (true);

-- Create contacts table (for the contact form)
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security for contacts
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- Policy for contacts: allow insert for anon users (contact form submission)
CREATE POLICY "Allow anon insert on contacts" ON contacts
  FOR INSERT WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_skills_category ON skills(category);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_experiences_type ON experiences(type);
CREATE INDEX idx_experiences_start_date ON experiences(start_date DESC);
CREATE INDEX idx_certificates_issue_date ON certificates(issue_date DESC);
CREATE INDEX idx_testimonials_rating ON testimonials(rating);
CREATE INDEX idx_contacts_created_at ON contacts(created_at DESC);

-- Insert demo data
-- Profile data
INSERT INTO profiles (name, title, bio, email, phone, location, linkedin_url, github_url) VALUES (
  'Muhammad Saim Arshad',
  'Flutter Developer',
  'Results-driven Flutter developer with a strong background in iOS development, specializing in building scalable, high-performance mobile applications. Skilled in leveraging native iOS expertise to deliver seamless cross-platform solutions with intuitive UI/UX and robust functionality.',
  'saym.arshad@example.com',
  '+92 300 1234567',
  'Karachi, Pakistan',
  'https://linkedin.com/in/saym-arshad',
  'https://github.com/saym-arshad'
);

-- Skills data
INSERT INTO skills (name, level, category) VALUES
  ('React.js', 95, 'technical'),
  ('Node.js', 90, 'technical'),
  ('TypeScript', 88, 'technical'),
  ('PostgreSQL', 85, 'technical'),
  ('UI/UX Design', 80, 'technical'),
  ('Leadership', 85, 'soft'),
  ('Communication', 92, 'soft'),
  ('Problem Solving', 88, 'soft');

-- Projects data
INSERT INTO projects (title, description, technologies, featured, image_url) VALUES
  (
    'E-Commerce Platform',
    'A full-featured e-commerce platform built with React, Node.js, and PostgreSQL. Features include user authentication, payment processing, inventory management, and admin dashboard.',
    ARRAY['React', 'Node.js', 'PostgreSQL', 'Stripe', 'AWS'],
    true,
    'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
  ),
  (
    'Task Management App',
    'A collaborative task management application with real-time updates, team collaboration features, and advanced project tracking capabilities.',
    ARRAY['React', 'Firebase', 'Tailwind CSS', 'Framer Motion'],
    true,
    'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
  ),
  (
    'Portfolio Website',
    'A modern, responsive portfolio website showcasing my work and skills. Built with attention to detail and optimized for performance.',
    ARRAY['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
    false,
    'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
  );

-- Experience data
INSERT INTO experiences (type, title, company, location, start_date, current, description) VALUES
  (
    'work',
    'Senior Full Stack Developer',
    'TechCorp Solutions',
    'Karachi, Pakistan',
    '2022-01-01',
    true,
    'Led development of multiple client projects, mentored junior developers, and implemented best practices for code quality and performance.'
  ),
  (
    'work',
    'Frontend Developer',
    'Digital Innovations',
    'Lahore, Pakistan',
    '2020-06-01',
    false,
    'Developed responsive web applications using React.js and collaborated with design teams to implement pixel-perfect UIs.'
  );

INSERT INTO experiences (type, title, company, location, start_date, end_date, current, description) VALUES
  (
    'education',
    'Bachelor of Computer Science',
    'University of Karachi',
    'Karachi, Pakistan',
    '2016-09-01',
    '2020-06-30',
    false,
    'Graduated with honors. Focused on software engineering, data structures, and algorithms.'
  );

-- Certificates data
INSERT INTO certificates (title, issuer, issue_date, credential_id, image_url) VALUES
  (
    'AWS Certified Developer',
    'Amazon Web Services',
    '2023-03-15',
    'AWS-CDA-123456',
    'https://images.pexels.com/photos/267350/pexels-photo-267350.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=1'
  ),
  (
    'React Developer Certification',
    'Meta',
    '2022-11-20',
    'META-REACT-789012',
    'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=400&h=300&dpr=1'
  );

-- Testimonials data
INSERT INTO testimonials (name, title, company, content, rating, avatar_url) VALUES
  (
    'Ahmed Hassan',
    'Project Manager',
    'TechCorp Solutions',
    'Saim is an exceptional developer who consistently delivers high-quality work. His attention to detail and problem-solving skills are outstanding.',
    5,
    'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1'
  ),
  (
    'Sara Ali',
    'UI/UX Designer',
    'Digital Innovations',
    'Working with Saim was a pleasure. He translated our designs into perfect, responsive implementations and provided valuable technical insights.',
    5,
    'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1'
  );