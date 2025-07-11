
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
import { Building2 } from 'lucide-react';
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
  const { user } = useAuth();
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
    if (!user) {
      navigate('/auth?type=business');
      return;
    }
  }, [user, navigate]);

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

      // Redirect to business dashboard
      navigate(`/business/${data.id}/dashboard`);
    } catch (error: any) {
      console.error('Business signup error:', error);
      setError(error.message || 'Failed to create business profile');
      toast({
        title: "Error",
        description: error.message || 'Failed to create business profile',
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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gradient mb-2">Complete Your Business Profile</h1>
          <p className="text-gray-600">Tell us about your business to get started</p>
        </div>

        {/* Signup Form */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="businessName">Business Name</Label>
              <Input
                type="text"
                id="businessName"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                placeholder="Enter business name"
                required
              />
            </div>

            <LogoUpload 
              onLogoUpload={handleLogoUpload}
              currentLogo={formData.logoUrl}
            />

            <div>
              <Label htmlFor="industry">Industry</Label>
              <Select onValueChange={handleSelectChange}>
                <SelectTrigger className="w-full">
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
              <Label htmlFor="location">Location</Label>
              <Input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter location"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Tell us about your business..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="menuUrl">Menu URL (Optional)</Label>
              <Input
                type="url"
                id="menuUrl"
                name="menuUrl"
                value={formData.menuUrl}
                onChange={handleChange}
                placeholder="Enter menu URL"
              />
            </div>

            <div>
              <Label>Social Links (Optional)</Label>
              <Input
                type="url"
                name="instagram"
                value={formData.instagram}
                onChange={handleChange}
                placeholder="Instagram URL"
                className="mb-2"
              />
              <Input
                type="url"
                name="facebook"
                value={formData.facebook}
                onChange={handleChange}
                placeholder="Facebook URL"
                className="mb-2"
              />
              <Input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleChange}
                placeholder="Website URL"
              />
            </div>

            {error && <p className="text-red-500">{error}</p>}

            <Button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-3"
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
