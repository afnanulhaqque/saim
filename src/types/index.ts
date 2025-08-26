export interface Profile {
  id?: string;
  name: string;
  title: string;
  bio: string;
  email: string;
  phone: string;
  location: string;
  avatar_url?: string;
  cv_url?: string;
  linkedin_url?: string;
  github_url?: string;
  facebook_url?: string;
  instagram_url?: string;
  x_url?: string;
  whatsapp_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id?: string;
  name: string;
  level: number;
  category: 'technical' | 'soft';
  created_at?: string;
}

export interface Project {
  id?: string;
  title: string;
  description: string;
  technologies: string[];
  image_url?: string;
  app_store_url?: string;
  play_store_url?: string;
  github_url?: string;
  featured: boolean;
  created_at?: string;
}

export interface Experience {
  id?: string;
  type: 'work' | 'education';
  title: string;
  company: string;
  location: string;
  start_date: string;
  end_date?: string;
  current: boolean;
  description: string;
  created_at?: string;
}

export interface Certificate {
  id?: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_id?: string;
  credential_url?: string;
  image_url?: string;
  created_at?: string;
}

export interface Testimonial {
  id?: string;
  name: string;
  title: string;
  company: string;
  content: string;
  rating: number;
  avatar_url?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at?: string;
}

export interface Contact {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  created_at?: string;
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  timestamp: number;
}