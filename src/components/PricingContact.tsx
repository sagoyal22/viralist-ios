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

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
      }

      toast({
        title: "Message sent!",
        description: "Thanks! We'll be in touch soon.",
      });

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
    <section id="contact" className="py-10 md:py-32 bg-white">
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        {/* Get Started Card - hidden on mobile (CTA is sticky instead) */}
        <div className="hidden md:block mb-16 sm:mb-24">
          <div className="bg-white rounded-2xl p-8 sm:p-12 lg:p-16 shadow-2xl border border-gray-200 mx-auto hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 lg:gap-8">
              <div className="flex-1 text-center lg:text-left">
                <h3 className="font-bricolage font-bold text-gray-900 mb-4 sm:mb-6 leading-tight tracking-tight text-2xl sm:text-3xl md:text-4xl lg:text-5xl">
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
        <div className="mb-5 md:mb-16 text-center lg:text-left">
          <h2 className="font-bricolage font-bold text-gray-900 mb-6 md:mb-20 tracking-tight text-xl md:text-5xl xl:text-6xl">
            Ready for launch?
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-5 md:gap-12">
          {/* Contact Form */}
          <div className="bg-white rounded-xl md:rounded-2xl p-5 md:p-12 shadow-lg md:shadow-2xl border border-gray-200 md:hover:shadow-3xl transition-all duration-500 md:transform md:hover:scale-105">
            <div className="mb-4 md:mb-10">
              <h3 className="font-bricolage font-medium text-gray-900 mb-1 md:mb-3 text-lg md:text-3xl">Feel free to contact us!</h3>
              <p className="text-gray-600 text-sm md:text-xl">We'll answer all your questions :)</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4 md:space-y-8">
              <div>
                <Input 
                  placeholder="Your name" 
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 md:p-4 text-sm md:text-lg placeholder:text-gray-400 ${errors.name ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
                />
                {errors.name && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.name}</p>}
              </div>
              
              <div>
                <Input 
                  type="email" 
                  placeholder="Your Email" 
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 md:p-4 text-sm md:text-lg placeholder:text-gray-400 ${errors.email ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
                />
                {errors.email && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.email}</p>}
              </div>
              
              <div>
                <Input 
                  placeholder="Your brand name" 
                  value={formData.brand_name}
                  onChange={(e) => handleInputChange('brand_name', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 md:p-4 text-sm md:text-lg placeholder:text-gray-400 ${errors.brand_name ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
                />
                {errors.brand_name && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.brand_name}</p>}
              </div>
              
              <div>
                <Textarea 
                  placeholder="Tell us about your brand or product" 
                  value={formData.message}
                  onChange={(e) => handleInputChange('message', e.target.value)}
                  className={`w-full rounded-xl border border-gray-200 p-3 md:p-4 min-h-[80px] md:min-h-[120px] resize-none text-sm md:text-lg placeholder:text-gray-400 ${errors.message ? 'border-red-500' : 'focus:border-purple-500'} focus:ring-0`}
                />
                {errors.message && <p className="text-red-500 text-xs md:text-sm mt-1">{errors.message}</p>}
              </div>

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
                className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 md:px-10 py-2.5 md:py-4 rounded-full font-medium text-sm md:text-lg"
              >
                {isSubmitting ? "Sending..." : "Send"}
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-xl md:rounded-2xl p-5 md:p-12 shadow-lg md:shadow-2xl border border-gray-200 md:hover:shadow-3xl transition-all duration-500 md:transform md:hover:scale-105">
            <div className="mb-5 md:mb-12">
              <h3 className="font-bricolage font-medium text-gray-900 mb-1 md:mb-3 text-lg md:text-3xl">Don't want to wait?</h3>
              <p className="text-gray-600 text-sm md:text-xl">Write to us directly!</p>
            </div>

            {/* General Email Contact */}
            <div className="mb-4 md:mb-8">
              <div className="bg-gray-100 rounded-xl p-3 md:p-6 text-center">
                <div className="flex items-center justify-center space-x-2 md:space-x-3">
                  <Mail className="w-4 h-4 md:w-6 md:h-6 text-gray-600" />
                  <a 
                    href="mailto:viralist.llc@gmail.com" 
                    className="text-gray-900 font-medium text-sm md:text-xl hover:text-purple-600 transition-colors break-all"
                    aria-label="Email Viralist"
                  >
                    viralist.llc@gmail.com
                  </a>
                </div>
              </div>
            </div>

            {/* Personal Contacts */}
            <div className="mb-4 md:mb-8 space-y-3 md:space-y-4">
              <h4 className="text-gray-700 font-medium text-xs md:text-base text-center mb-2 md:mb-3">Our Team</h4>
              
              {[
                { name: "Sundarram", email: "sdatla@wisc.edu", phone: "224-279-7270", color: "text-purple-500" },
                { name: "Saniya", email: "sagoyal@wisc.edu", phone: "929-676-9417", color: "text-pink-500" },
              ].map((person) => (
                <div key={person.name} className="bg-gray-50 rounded-xl p-3 md:p-5 border border-gray-200">
                  <div className="flex items-center gap-2 md:gap-3 mb-1.5 md:mb-2">
                    <User className={`w-3.5 h-3.5 md:w-5 md:h-5 ${person.color}`} />
                    <span className="text-gray-900 font-semibold text-sm md:text-lg">{person.name}</span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 md:gap-4 ml-5 md:ml-8">
                    <a href={`mailto:${person.email}`} className="flex items-center gap-1.5 md:gap-2 text-gray-700 hover:text-purple-600 transition-colors text-xs md:text-base">
                      <Mail className="w-3 h-3 md:w-4 md:h-4 text-gray-500" />
                      {person.email}
                    </a>
                    <a href={`tel:+1${person.phone.replace(/-/g, '')}`} className="flex items-center gap-1.5 md:gap-2 text-gray-700 hover:text-purple-600 transition-colors text-xs md:text-base">
                      <Phone className="w-3 h-3 md:w-4 md:h-4 text-gray-500" />
                      {person.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Social Links */}
            <div className="space-y-3 md:space-y-4">
              <div className="flex justify-center">
                <Button 
                  variant="outline" 
                  className="bg-gray-100 rounded-xl p-3 md:p-8 text-center w-full border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 transition-all duration-200"
                  asChild
                >
                  <a 
                    href="https://www.instagram.com/viralist.live/?utm_source=ig_web_button_share_sheet" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label="Follow Viralist on Instagram"
                    className="flex items-center justify-center space-x-2 md:space-x-3"
                  >
                    <Instagram className="w-4 h-4 md:w-6 md:h-6 text-gray-600" />
                    <span className="text-gray-900 font-medium text-sm md:text-xl">Instagram</span>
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
