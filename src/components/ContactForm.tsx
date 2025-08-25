import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface FormData {
  name: string;
  email: string;
  brand: string;
  message: string;
  company_website: string; // honeypot (renamed to match backend)
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactForm = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    brand: '',
    message: '',
    company_website: '', // honeypot
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const firstErrorRef = useRef<HTMLInputElement>(null);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Name validation: 2-100 characters
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Name must be less than 100 characters';
    }

    // Email validation: RFC5322 compliant
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Message validation: 10-2000 characters
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    } else if (formData.message.trim().length > 2000) {
      newErrors.message = 'Message must be less than 2000 characters';
    }

    setErrors(newErrors);
    
    // Focus first invalid field
    if (Object.keys(newErrors).length > 0) {
      setTimeout(() => {
        const firstError = Object.keys(newErrors)[0];
        const element = document.getElementById(firstError);
        if (element) {
          element.focus();
        }
      }, 100);
    }
    
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke('send-contact-email', {
        body: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          brand: formData.brand.trim() || null,
          message: formData.message.trim(),
          company_website: formData.company_website, // honeypot
        },
      });

      if (error) {
        throw error;
      }

      if (data?.ok) {
        toast({
          title: "Message sent!",
          description: "Thanks! We'll be in touch.",
        });
        
        // Reset form
        setFormData({
          name: '',
          email: '',
          brand: '',
          message: '',
          company_website: '',
        });
        setErrors({});
        
        // Return focus to submit button after success
        setTimeout(() => {
          const submitButton = document.querySelector('button[type="submit"]') as HTMLButtonElement;
          if (submitButton) {
            submitButton.focus();
          }
        }, 100);
      } else {
        throw new Error(data?.error || 'Unknown error');
      }
    } catch (error: any) {
      console.error('Contact form error:', error);
      
      // Handle rate limiting specifically
      if (error.message?.includes('Rate limit') || error.message?.includes('Too many')) {
        toast({
          title: "Too many requests",
          description: "Please wait a moment before trying again.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Something went wrong",
          description: "Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Card className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
      <CardContent className="p-0">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Honeypot field - hidden from users */}
          <input
            type="text"
            name="company_website"
            value={formData.company_website}
            onChange={(e) => handleChange('company_website', e.target.value)}
            style={{ display: 'none' }}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-bold text-black">
              Name *
            </Label>
            <Input
              ref={errors.name ? firstErrorRef : undefined}
              id="name"
              type="text"
              placeholder="Enter your name..."
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              disabled={isSubmitting}
              required
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'name-error' : undefined}
              className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
            />
            {errors.name && (
              <p id="name-error" className="text-sm text-destructive" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-bold text-black">
              Email *
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email..."
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              disabled={isSubmitting}
              required
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
              className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
            />
            {errors.email && (
              <p id="email-error" className="text-sm text-destructive" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="brand" className="text-sm font-bold text-black">
              Brand (Optional)
            </Label>
            <Input
              id="brand"
              type="text"
              placeholder="https://instagram.com/yourbusiness"
              value={formData.brand}
              onChange={(e) => handleChange('brand', e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message" className="text-sm font-bold text-black">
              Message *
            </Label>
            <Textarea
              id="message"
              placeholder="Tell us about your brand or product (10-2000 characters)..."
              value={formData.message}
              onChange={(e) => handleChange('message', e.target.value)}
              disabled={isSubmitting}
              required
              rows={5}
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? 'message-error' : undefined}
              className="w-full rounded-lg border border-black/10 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-black/20 resize-none"
            />
            {errors.message && (
              <p id="message-error" className="text-sm text-destructive" role="alert">
                {errors.message}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {formData.message.length}/2000 characters
            </p>
          </div>

          <div className="p-4 bg-muted/50 rounded-lg border border-black/5">
            <p className="text-sm text-muted-foreground text-center">
              Your business profile helps influencers discover and promote you.
            </p>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="w-full rounded-full px-6 py-3 font-medium bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white transition-all hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};