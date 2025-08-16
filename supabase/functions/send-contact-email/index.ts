import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ContactFormRequest {
  name: string;
  email: string;
  brand?: string;
  message: string;
  website?: string; // honeypot field
  company_website?: string; // legacy honeypot field
}

// Simple in-memory rate limiting
const rateLimitMap = new Map<string, number>();
const RATE_LIMIT_WINDOW = 60000; // 60 seconds
const MAX_REQUESTS = 1;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const lastRequest = rateLimitMap.get(ip);
  
  if (!lastRequest || now - lastRequest > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(ip, now);
    return false;
  }
  
  return true;
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMessage(message: string): string {
  return escapeHtml(message).replace(/\n/g, '<br>');
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { 
      status: 204,
      headers: corsHeaders 
    });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ ok: false, error: "Method not allowed" }),
      {
        status: 405,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }

  try {
    // Rate limiting by IP
    const clientIP = req.headers.get("cf-connecting-ip") || 
                    req.headers.get("x-forwarded-for") || 
                    "unknown";
    
    if (isRateLimited(clientIP)) {
      console.log(`Rate limit exceeded for IP: ${clientIP}`);
      return new Response(
        JSON.stringify({ ok: false, error: "Too many requests" }),
        {
          status: 429,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const { name, email, brand, message, website, company_website }: ContactFormRequest = await req.json();

    console.log(`Contact form received from: ${email}`);

    // Honeypot spam protection - check both fields for backwards compatibility
    if ((website && website.trim() !== "") || (company_website && company_website.trim() !== "")) {
      console.log("Honeypot triggered, silently discarding");
      return new Response(
        JSON.stringify({ ok: true }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Validation
    const trimmedName = name?.trim();
    const trimmedEmail = email?.trim();
    const trimmedBrand = brand?.trim();
    const trimmedMessage = message?.trim();

    if (!trimmedName) {
      return new Response(
        JSON.stringify({ ok: false, error: "Name is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    if (!trimmedEmail || !validateEmail(trimmedEmail)) {
      return new Response(
        JSON.stringify({ ok: false, error: "Valid email is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    if (!trimmedMessage || trimmedMessage.length < 5) {
      return new Response(
        JSON.stringify({ ok: false, error: "Message must be at least 5 characters" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Prepare email content
    const subject = `New Contact Form: ${trimmedName}${trimmedBrand ? ' • ' + trimmedBrand : ''}`;
    
    const textContent = `
New contact form submission:

Name: ${trimmedName}
Email: ${trimmedEmail}
${trimmedBrand ? `Brand: ${trimmedBrand}` : ''}

Message:
${trimmedMessage}

Sent from Viralist Contact Form
    `.trim();

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">New Contact Form Submission</h2>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Name:</strong> ${escapeHtml(trimmedName)}</p>
          <p><strong>Email:</strong> ${escapeHtml(trimmedEmail)}</p>
          ${trimmedBrand ? `<p><strong>Brand:</strong> ${escapeHtml(trimmedBrand)}</p>` : ''}
        </div>
        
        <div style="margin: 20px 0;">
          <p><strong>Message:</strong></p>
          <div style="background: white; padding: 15px; border-left: 4px solid #8B5CF6; border-radius: 4px;">
            ${formatMessage(trimmedMessage)}
          </div>
        </div>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="color: #666; font-size: 12px;">Sent from Viralist Contact Form</p>
      </div>
    `;

    // Send email using Resend
    const emailResponse = await resend.emails.send({
      from: "Viralist <no-reply@viralist.com>",
      to: ["viralist.llc@gmail.com"],
      replyTo: trimmedEmail,
      subject: subject,
      text: textContent,
      html: htmlContent,
    });

    console.log("Contact email sent successfully:", emailResponse.id);

    return new Response(
      JSON.stringify({ ok: true }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );

  } catch (error: any) {
    console.error("Error in send-contact-email function:", error);
    return new Response(
      JSON.stringify({ ok: false, error: "Failed to send message" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);