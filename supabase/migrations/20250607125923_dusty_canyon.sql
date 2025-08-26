/*
  # Portfolio Website Database Schema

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

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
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
CREATE TABLE IF NOT EXISTS skills (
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
CREATE TABLE IF NOT EXISTS projects (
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
CREATE TABLE IF NOT EXISTS experiences (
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
CREATE TABLE IF NOT EXISTS certificates (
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
CREATE TABLE IF NOT EXISTS testimonials (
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
CREATE TABLE IF NOT EXISTS contacts (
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
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(featured);
CREATE INDEX IF NOT EXISTS idx_experiences_type ON experiences(type);
CREATE INDEX IF NOT EXISTS idx_experiences_start_date ON experiences(start_date DESC);
CREATE INDEX IF NOT EXISTS idx_certificates_issue_date ON certificates(issue_date DESC);
CREATE INDEX IF NOT EXISTS idx_testimonials_rating ON testimonials(rating);
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at DESC);