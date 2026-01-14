import { Mail, Instagram, Phone, User } from "lucide-react";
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
    <section id="contact" className="py-16 sm:py-24 lg:py-32 bg-white">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        {/* Get Started Card */}
        <div className="mb-16 sm:mb-24">
          <div className="bg-white rounded-2xl p-8 sm:p-12 lg:p-16 shadow-2xl border border-gray-200 mx-auto hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">
              <div className="flex-1 text-center lg:text-left">
                <h3 className="font-bricolage font-bold text-gray-900 mb-4 sm:mb-6 leading-tight tracking-tight [text-wrap:balance] text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
                  Want to Get Started?
                </h3>
                <p className="text-gray-600 text-base sm:text-lg lg:text-xl leading-relaxed">
                  Join Viralist today and start connecting with influencers and businesses instantly.
                </p>
              </div>
              
              <div className="flex-shrink-0 text-center">
                <Button 
                  asChild
                  className="bg-gradient-to-r from-pink-500 via-orange-500 to-purple-500 hover:from-pink-600 hover:via-orange-600 hover:to-purple-600 text-white px-8 sm:px-12 py-4 sm:py-6 rounded-full font-bold text-lg sm:text-xl transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl w-full sm:w-auto"
                  aria-label="Get started with Viralist"
                >
                  <Link to="/auth">Get Started</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mb-8 sm:mb-16 text-center lg:text-left">
          <h2 className="font-bricolage font-bold text-gray-900 mb-12 sm:mb-20 tracking-tight [text-wrap:balance] text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl">
            Ready for launch?
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 lg:p-10 xl:p-12 shadow-2xl border border-gray-200 hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="mb-6 sm:mb-8 lg:mb-10">
              <h3 className="font-bricolage font-medium text-gray-900 mb-2 sm:mb-3 text-xl sm:text-2xl lg:text-3xl">Feel free to contact us!</h3>
              <p className="text-gray-600 text-base sm:text-lg lg:text-xl">We'll answer all your questions :)</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
              <div>
                <Input 
                  placeholder="Your name" 
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 sm:p-4 text-base sm:text-lg placeholder:text-gray-400 ${errors.name ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <Input 
                  type="email" 
                  placeholder="Your Email" 
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 sm:p-4 text-base sm:text-lg placeholder:text-gray-400 ${errors.email ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>
              
              <div>
                <Input 
                  placeholder="Your brand name" 
                  value={formData.brand_name}
                  onChange={(e) => handleInputChange('brand_name', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 sm:p-4 text-base sm:text-lg placeholder:text-gray-400 ${errors.brand_name ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
                />
                {errors.brand_name && <p className="text-red-500 text-sm mt-1">{errors.brand_name}</p>}
              </div>
              
              <div>
                <Textarea 
                  placeholder="Tell us about your brand or product" 
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 sm:p-4 min-h-[100px] sm:min-h-[120px] resize-none text-base sm:text-lg placeholder:text-gray-400 ${errors.message ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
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
                className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 sm:px-10 py-3 sm:py-4 rounded-full font-medium text-base sm:text-lg"
              >
                {isSubmitting ? "Sending..." : "Send"}
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 lg:p-10 xl:p-12 shadow-2xl border border-gray-200 hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="mb-8 sm:mb-12">
              <h3 className="font-bricolage font-medium text-gray-900 mb-2 sm:mb-3 text-xl sm:text-2xl lg:text-3xl">Don't want to wait?</h3>
              <p className="text-gray-600 text-base sm:text-lg lg:text-xl">Write to us directly!</p>
            </div>

            {/* General Email Contact */}
            <div className="mb-6 sm:mb-8">
              <div className="bg-gray-100 rounded-xl p-4 sm:p-6 text-center">
                <div className="flex items-center justify-center space-x-3">
                  <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
                  <a 
                    href="mailto:viralist.llc@gmail.com" 
                    className="text-gray-900 font-medium text-base sm:text-lg lg:text-xl hover:text-purple-600 transition-colors break-all"
                    aria-label="Email Viralist"
                  >
                    viralist.llc@gmail.com
                  </a>
                </div>
              </div>
            </div>

            {/* Personal Contacts */}
            <div className="mb-6 sm:mb-8 space-y-4">
              <h4 className="text-gray-700 font-medium text-sm sm:text-base text-center mb-3">Our Team</h4>
              
              {/* Sundarram */}
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5 border border-gray-200">
                <div className="flex items-center gap-3 mb-2">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500" />
                  <span className="text-gray-900 font-semibold text-base sm:text-lg">Sundarram</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 ml-7 sm:ml-8">
                  <a 
                    href="mailto:sdatla@wisc.edu" 
                    className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition-colors text-sm sm:text-base"
                  >
                    <Mail className="w-4 h-4 text-gray-500" />
                    sdatla@wisc.edu
                  </a>
                  <a 
                    href="tel:+12242797270" 
                    className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition-colors text-sm sm:text-base"
                  >
                    <Phone className="w-4 h-4 text-gray-500" />
                    224-279-7270
                  </a>
                </div>
              </div>

              {/* Saniya */}
              <div className="bg-gray-50 rounded-xl p-4 sm:p-5 border border-gray-200">
                <div className="flex items-center gap-3 mb-2">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500" />
                  <span className="text-gray-900 font-semibold text-base sm:text-lg">Saniya</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 ml-7 sm:ml-8">
                  <a 
                    href="mailto:sagoyal@wisc.edu" 
                    className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition-colors text-sm sm:text-base"
                  >
                    <Mail className="w-4 h-4 text-gray-500" />
                    sagoyal@wisc.edu
                  </a>
                  <a 
                    href="tel:+19296769417" 
                    className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition-colors text-sm sm:text-base"
                  >
                    <Phone className="w-4 h-4 text-gray-500" />
                    929-676-9417
                  </a>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-4">
              <div className="flex justify-center">
                <Button 
                  variant="outline" 
                  className="bg-gray-100 rounded-xl p-4 sm:p-6 lg:p-8 text-center w-full border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 transition-all duration-200"
                  asChild
                >
                  <a 
                    href="https://www.instagram.com/viralist.live/?utm_source=ig_web_button_share_sheet" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label="Follow Viralist on Instagram"
                    className="flex items-center justify-center space-x-3"
                  >
                    <Instagram className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
                    <span className="text-gray-900 font-medium text-base sm:text-lg lg:text-xl">Instagram</span>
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