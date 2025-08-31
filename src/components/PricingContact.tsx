import { Mail, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

interface FormData {
  name: string;
  email: string;
  brand_name: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  brand_name?: string;
  message?: string;
}

const PricingContact = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    brand_name: "",
    message: ""
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Brand is optional, no validation needed

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // 1) Insert into Supabase table
      const { error: insertError } = await supabase
        .from('contact_messages')
        .insert({
          name: formData.name,
          email: formData.email,
          brand_name: formData.brand_name,
          message: formData.message,
          user_agent: navigator.userAgent
        });

      if (insertError) {
        console.error('Database insert error:', insertError);
        throw new Error('Failed to save your message. Please try again.');
      }

      // 2) Send email notification via edge function
      const { error: emailError } = await supabase.functions.invoke('contact-intake', {
        body: {
          name: formData.name,
          email: formData.email,
          brand_name: formData.brand_name,
          message: formData.message,
          user_agent: navigator.userAgent
        }
      });

      if (emailError) {
        console.error('Email function error:', emailError);
        // Don't throw here - the message was saved, email is just a notification
      }

      toast({
        title: "Message sent!",
        description: "Thanks! We'll be in touch soon.",
      });

      // Clear form
      setFormData({
        name: "",
        email: "",
        brand_name: "",
        message: ""
      });
      setErrors({});

    } catch (error: any) {
      console.error('Contact form error:', error);
      toast({
        title: "Error",
        description: error.message || "Something went wrong—please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-32 px-4 sm:px-6 lg:px-9 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Get Started Card */}
        <div className="mb-24">
          <div className="bg-white rounded-2xl p-12 lg:p-16 shadow-2xl border border-gray-200 mx-auto hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="flex-1">
                <h3 className="text-4xl lg:text-5xl xl:text-6xl font-bricolage font-bold text-gray-900 mb-6 leading-tight">
                  Want to Get Started?
                </h3>
                <p className="text-gray-600 text-lg lg:text-xl leading-relaxed">
                  Join Viralist today and start connecting with influencers and businesses instantly.
                </p>
              </div>
              
              <div className="flex-shrink-0 text-center lg:text-right">
                <Button 
                  asChild
                  className="bg-gradient-to-r from-pink-500 via-orange-500 to-purple-500 hover:from-pink-600 hover:via-orange-600 hover:to-purple-600 text-white px-12 py-6 rounded-full font-bold text-xl transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
                  aria-label="Get started with Viralist"
                >
                  <Link to="/auth">Get Started</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mb-16">
          <h2 className="text-5xl lg:text-6xl xl:text-7xl font-bricolage font-bold text-gray-900 mb-20">
            Ready for launch?
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl p-10 lg:p-12 shadow-2xl border border-gray-200 hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="mb-10">
              <h3 className="text-2xl lg:text-3xl font-bricolage font-medium text-gray-900 mb-3">Feel free to contact us!</h3>
              <p className="text-gray-600 text-lg lg:text-xl">We'll answer all your questions :)</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <Input 
                  placeholder="Your name" 
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`h-14 lg:h-16 border-0 border-b-2 ${errors.name ? 'border-red-500' : 'border-gray-300'} rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 text-lg placeholder:text-gray-400`}
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <Input 
                  type="email" 
                  placeholder="Your Email" 
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`h-14 lg:h-16 border-0 border-b-2 ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 text-lg placeholder:text-gray-400`}
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>
              
              <div>
                <Input 
                  placeholder="Your brand name" 
                  value={formData.brand_name}
                  onChange={(e) => handleInputChange('brand_name', e.target.value)}
                  className={`h-14 lg:h-16 border-0 border-b-2 ${errors.brand_name ? 'border-red-500' : 'border-gray-300'} rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 text-lg placeholder:text-gray-400`}
                />
                {errors.brand_name && <p className="text-red-500 text-sm mt-1">{errors.brand_name}</p>}
              </div>
              
              <div>
                <Textarea 
                  placeholder="Tell us about your brand or product" 
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  className={`min-h-[100px] lg:min-h-[120px] border-0 border-b-2 ${errors.message ? 'border-red-500' : 'border-gray-300'} rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 resize-none text-lg placeholder:text-gray-400`}
                />
                {errors.message && <p className="text-red-500 text-sm mt-1">{errors.message}</p>}
              </div>

              {/* Honeypot field - hidden from users */}
              <input
                type="text"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                style={{ display: 'none' }}
              />
              
              <Button 
                type="submit"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-10 py-4 rounded-full font-medium mt-10 text-lg"
              >
                {isSubmitting ? "Sending..." : "Send"}
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-2xl p-10 lg:p-12 shadow-2xl border border-gray-200 hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="mb-12">
              <h3 className="text-2xl lg:text-3xl font-bricolage font-medium text-gray-900 mb-3">Don't want to wait?</h3>
              <p className="text-gray-600 text-lg lg:text-xl">Write to us directly!</p>
            </div>

            {/* Email Contact */}
            <div className="mb-12">
              <div className="bg-gray-100 rounded-xl p-6 lg:p-8 text-center">
                <div className="flex items-center justify-center space-x-3">
                  <Mail className="w-5 h-5 lg:w-6 lg:h-6 text-gray-600" />
                  <a 
                    href="mailto:viralist.lcc@gmail.com" 
                    className="text-gray-900 font-medium text-lg lg:text-xl hover:text-purple-600 transition-colors"
                    aria-label="Email Viralist"
                  >
                    viralist.lcc@gmail.com
                  </a>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-4">
              <div className="flex justify-center">
                <Button 
                  variant="outline" 
                  className="bg-gray-100 rounded-xl p-6 lg:p-8 text-center w-full border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 transition-all duration-200"
                  asChild
                >
                  <a 
                    href="https://www.instagram.com/viraalist?igsh=ZnVpa3Y1dXBmNnpq" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label="Follow Viralist on Instagram"
                    className="flex items-center justify-center space-x-3"
                  >
                    <Instagram className="w-5 h-5 lg:w-6 lg:h-6 text-gray-600" />
                    <span className="text-gray-900 font-medium text-lg lg:text-xl">Instagram</span>
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingContact;