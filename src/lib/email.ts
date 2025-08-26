import { supabase } from './supabase';

export const sendContactEmail = async (contactData: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) => {
  try {
    // Call the edge function to send emails
    const { data, error } = await supabase.functions.invoke('send-contact-email', {
      body: contactData
    });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error };
  }
};