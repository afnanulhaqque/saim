import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { name, email, subject, message } = await req.json()

    // Email to admin (saimmirzapk@gmail.com)
    const adminEmailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #333; border-bottom: 3px solid #dc2626; padding-bottom: 10px;">New Contact Form Submission</h2>
          
          <div style="margin: 20px 0;">
            <h3 style="color: #555; margin-bottom: 5px;">Contact Details:</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px; background-color: #f8f8f8; border: 1px solid #ddd; font-weight: bold; width: 30%;">Name:</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 8px; background-color: #f8f8f8; border: 1px solid #ddd; font-weight: bold;">Email:</td>
                <td style="padding: 8px; border: 1px solid #ddd;"><a href="mailto:${email}" style="color: #dc2626;">${email}</a></td>
              </tr>
              <tr>
                <td style="padding: 8px; background-color: #f8f8f8; border: 1px solid #ddd; font-weight: bold;">Subject:</td>
                <td style="padding: 8px; border: 1px solid #ddd;">${subject}</td>
              </tr>
            </table>
          </div>
          
          <div style="margin: 20px 0;">
            <h3 style="color: #555; margin-bottom: 10px;">Message:</h3>
            <div style="background-color: #f8f8f8; padding: 15px; border-left: 4px solid #dc2626; border-radius: 5px;">
              <p style="margin: 0; line-height: 1.6; color: #333;">${message.replace(/\n/g, '<br>')}</p>
            </div>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
            <p style="color: #888; font-size: 14px; margin: 0;">
              <em>This message was sent from your portfolio contact form on ${new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}</em>
            </p>
          </div>
        </div>
      </div>
    `

    // Thank you email to user
    const userEmailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h2 style="color: #333; border-bottom: 3px solid #dc2626; padding-bottom: 10px;">Thank You for Reaching Out!</h2>
          
          <p style="color: #555; line-height: 1.6; font-size: 16px;">Dear ${name},</p>
          
          <p style="color: #555; line-height: 1.6; font-size: 16px;">
            Thank you for contacting me through my portfolio website. I have received your message and truly appreciate you taking the time to reach out.
          </p>
          
          <div style="background-color: #f8f8f8; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333; margin-top: 0;">Your Message Summary:</h3>
            <p style="margin: 5px 0; color: #666;"><strong>Subject:</strong> ${subject}</p>
            <div style="background-color: #fff; padding: 15px; border-left: 4px solid #dc2626; border-radius: 5px; margin-top: 10px;">
              <p style="margin: 0; color: #333; font-style: italic;">"${message}"</p>
            </div>
          </div>
          
          <p style="color: #555; line-height: 1.6; font-size: 16px;">
            I will review your message carefully and get back to you as soon as possible, typically within 24-48 hours. 
            If your inquiry is urgent, please feel free to reach out to me directly at 
            <a href="mailto:saimmirzapk@gmail.com" style="color: #dc2626;">saimmirzapk@gmail.com</a>.
          </p>
          
          <div style="margin: 30px 0; padding: 20px; background-color: #f0f9ff; border-radius: 8px; border-left: 4px solid #3b82f6;">
            <p style="margin: 0; color: #1e40af; font-weight: 500;">
              💡 In the meantime, feel free to explore my portfolio and connect with me on social media!
            </p>
          </div>
          
          <p style="color: #555; line-height: 1.6; font-size: 16px;">
            Best regards,<br>
            <strong style="color: #333;">Muhammad Saim Arshad</strong><br>
            <span style="color: #888;">Flutter Developer</span>
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
            <p style="color: #888; font-size: 12px; margin: 0;">
              <em>This is an automated response. Please do not reply to this email.</em><br>
              <em>Sent on ${new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}</em>
            </p>
          </div>
        </div>
      </div>
    `

    // In a real implementation, you would use a service like SendGrid, Resend, or similar
    // For now, we'll just log the emails and return success
    console.log('Admin Email:', {
      to: 'saimmirzapk@gmail.com',
      subject: `New Portfolio Contact: ${subject}`,
      html: adminEmailBody
    })

    console.log('User Email:', {
      to: email,
      subject: 'Thank you for your message - Muhammad Saim Arshad',
      html: userEmailBody
    })

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Contact form submitted successfully. Thank you for reaching out!' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    console.error('Contact form error:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Failed to process contact form. Please try again later.',
        details: error.message 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})