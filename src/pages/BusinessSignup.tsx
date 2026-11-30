
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';
import LogoUpload from '@/components/LogoUpload';
import type { Database } from '@/integrations/supabase/types';

type IndustryType = Database['public']['Enums']['industry_type'];

interface FormData {
  businessName: string;
  industry: string;
  location: string;
  description: string;
  menuUrl: string;
  instagram: string;
  facebook: string;
  website: string;
  logoUrl: string;
}

const BusinessSignup = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    businessName: '',
    industry: '',
    location: '',
    description: '',
    menuUrl: '',
    instagram: '',
    facebook: '',
    website: '',
    logoUrl: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      // Wait for the Supabase session to hydrate (Google OAuth returns here before
      // the auth state settles) so we never bounce a valid signup back to /auth.
      if (authLoading) return;

      if (!user) {
        if (isMounted) navigate('/auth?type=business');
        return;
      }


      // Enforce 3-store cap client-side: if user already owns 3 stores, bounce to first dashboard
      const { data: existing } = await supabase
        .from('businesses')
        .select('id, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (existing && existing.length >= 3 && isMounted) {
        toast({
          title: 'Store limit reached',
          description: 'You can have a maximum of 3 stores per account.',
          variant: 'destructive',
        });
        navigate(`/business/${existing[0].id}/dashboard`);
      }
    };

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, [user, authLoading]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, industry: value }));
  };

  const handleLogoUpload = (url: string) => {
    console.log('Logo uploaded with URL:', url);
    setFormData(prev => ({ ...prev, logoUrl: url }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent duplicate submissions
    if (loading) return;
    
    setLoading(true);
    setError(null);

    try {
      console.log('Submitting business data:', formData);
      
      const { data, error } = await supabase
        .from('businesses')
        .insert({
          user_id: user?.id,
          business_name: formData.businessName,
          industry: formData.industry as IndustryType,
          location: formData.location,
          description: formData.description,
          logo_url: formData.logoUrl || null,
          menu_url: formData.menuUrl || null,
          social_links: {
            instagram: formData.instagram || null,
            facebook: formData.facebook || null,
            website: formData.website || null
          }
        })
        .select()
        .single();

      if (error) {
        console.error('Business creation error:', error);
        throw error;
      }

      console.log('Business created successfully:', data);

      toast({
        title: "Success",
        description: "Your business profile has been created successfully!",
      });

      // Redirect to business verification/success page
      navigate(`/business/${data.id}/success`);
    } catch (error: any) {
      console.error('Business signup error:', error);
      const isLimit = typeof error?.message === 'string' && error.message.includes('STORE_LIMIT_REACHED');
      const friendly = isLimit
        ? 'You already have 3 stores. Remove one to add another.'
        : error.message || 'Failed to create business profile';
      setError(friendly);
      toast({
        title: isLimit ? 'Store limit reached' : 'Error',
        description: friendly,
        variant: "destructive",
      })
    } finally {
      setLoading(false);
    }
  };

  const industries = [
    'restaurant', 'retail', 'fitness', 'beauty', 'entertainment', 
    'healthcare', 'education', 'technology', 'other'
  ];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[800px] mx-auto px-4 md:px-6 pt-[calc(env(safe-area-inset-top)+72px)] md:pt-[72px] pb-10">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-black mb-2">Complete Your Business Profile</h1>
          <p className="text-gray-500">Tell us about your business to get started</p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-black/10 bg-white shadow-md p-4 md:p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <div>
                <Label htmlFor="businessName" className="text-sm font-bold text-black">Business Name</Label>
                <Input
                  type="text"
                  id="businessName"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  placeholder="Enter business name..."
                  className="text-[16px] md:text-sm rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-3 w-full mt-1 resize-none"
                  aria-label="Business name"
                  required
                />
              </div>

              <LogoUpload 
                onLogoUpload={handleLogoUpload}
                currentLogo={formData.logoUrl}
              />

              <div>
                <Label htmlFor="industry" className="text-sm font-bold text-black">Industry</Label>
                <Select onValueChange={handleSelectChange}>
                  <SelectTrigger className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full mt-1">
                    <SelectValue placeholder="Select an industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map(industry => (
                      <SelectItem key={industry} value={industry}>
                        {industry.charAt(0).toUpperCase() + industry.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="location" className="text-sm font-bold text-black">Location</Label>
                <Input
                  type="text"
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter location..."
                  className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full mt-1"
                  aria-label="Business location"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description" className="text-sm font-bold text-black">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell us about your business..."
                  rows={4}
                  className="text-[16px] leading-6 rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-3 w-full mt-1 resize-none"
                  aria-label="Business description"
                />
              </div>

              {/* Optional Links Section */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-500 mb-4">Optional Links</h3>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="menuUrl" className="text-sm font-bold text-black">Menu URL</Label>
                    <Input
                      type="url"
                      id="menuUrl"
                      name="menuUrl"
                      value={formData.menuUrl}
                      onChange={handleChange}
                      placeholder="https://yourmenu.com"
                      className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full mt-1"
                      aria-label="Menu URL"
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-bold text-black">Social Links</Label>
                    <div className="space-y-3 mt-1">
                      <Input
                        type="url"
                        name="instagram"
                        value={formData.instagram}
                        onChange={handleChange}
                        placeholder="https://instagram.com/yourbusiness"
                        className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
                        aria-label="Instagram URL"
                      />
                      <Input
                        type="url"
                        name="facebook"
                        value={formData.facebook}
                        onChange={handleChange}
                        placeholder="https://facebook.com/yourbusiness"
                        className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
                        aria-label="Facebook URL"
                      />
                      <Input
                        type="url"
                        name="website"
                        value={formData.website}
                        onChange={handleChange}
                        placeholder="https://yourbusiness.com"
                        className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
                        aria-label="Website URL"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {/* Info Box */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
              <p className="text-sm text-gray-600">
                Your business profile helps influencers discover and promote you.
              </p>
            </div>

            <Button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white font-bold px-6 py-3 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Complete business profile"
            >
              {loading ? 'Creating Profile...' : 'Complete Profile'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BusinessSignup;
