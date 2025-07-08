
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserType } from '@/hooks/useUserType';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { 
  Building2, 
  Mail, 
  MapPin, 
  Calendar, 
  Globe,
  Instagram,
  Image
} from 'lucide-react';

const BusinessProfile = () => {
  const { user } = useAuth();
  const { userType, businessData, loading: userTypeLoading } = useUserType();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!userTypeLoading && userType === 'influencer') {
      navigate('/profile');
      return;
    }
  }, [user, userType, userTypeLoading, navigate]);

  if (userTypeLoading) {
    return <LoadingSpinner />;
  }

  if (userType !== 'business' || !businessData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-6">
            <h2 className="text-2xl font-bold mb-4">Business Profile Not Found</h2>
            <p className="text-gray-600 mb-6">Unable to load your business profile information.</p>
            <Button onClick={() => navigate('/businesses')}>Go to Businesses</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const socialLinks = businessData.social_links || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gradient">Business Profile</h1>
            <p className="text-gray-600">Manage your business account</p>
          </div>
          <div className="flex space-x-2">
            <Button
              onClick={() => navigate(`/business/${businessData.id}/dashboard`)}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Go to Dashboard
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/businesses')}
              className="border-2 border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400 text-gray-700"
            >
              Back to Businesses
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Business Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="w-5 h-5" />
                <span>Business Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {businessData.logo_url && (
                <div className="flex items-center space-x-3">
                  <Image className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Logo</p>
                    <img 
                      src={businessData.logo_url} 
                      alt="Business Logo" 
                      className="w-16 h-16 object-cover rounded-lg mt-2"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <Building2 className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Business Name</p>
                  <p className="font-medium">{businessData.business_name}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Badge variant="outline" className="w-fit">
                  {businessData.industry}
                </Badge>
                <div>
                  <p className="text-sm text-gray-500">Industry</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{user?.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <MapPin className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="font-medium">{businessData.location}</p>
                </div>
              </div>

              {businessData.description && (
                <div className="space-y-1">
                  <p className="text-sm text-gray-500">Description</p>
                  <p className="text-gray-700">{businessData.description}</p>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <Calendar className="w-4 h-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Member Since</p>
                  <p className="font-medium">
                    {new Date(businessData.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Social Links & Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="w-5 h-5" />
                <span>Social Links & Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Account Status</span>
                <Badge variant={businessData.is_active ? 'default' : 'secondary'}>
                  {businessData.is_active ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              {socialLinks.instagram && (
                <div className="flex items-center space-x-3">
                  <Instagram className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Instagram</p>
                    <a 
                      href={socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-pink-600 hover:text-pink-700"
                    >
                      @{socialLinks.instagram.replace(/@|https?:\/\/(www\.)?instagram\.com\//, '')}
                    </a>
                  </div>
                </div>
              )}

              {socialLinks.tiktok && (
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 text-gray-500">📱</div>
                  <div>
                    <p className="text-sm text-gray-500">TikTok</p>
                    <a 
                      href={socialLinks.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-pink-600 hover:text-pink-700"
                    >
                      @{socialLinks.tiktok.replace(/@|https?:\/\/(www\.)?tiktok\.com\//, '')}
                    </a>
                  </div>
                </div>
              )}

              {businessData.menu_url && (
                <div className="flex items-center space-x-3">
                  <Globe className="w-4 h-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Menu/Website</p>
                    <a 
                      href={businessData.menu_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-pink-600 hover:text-pink-700"
                    >
                      View Menu
                    </a>
                  </div>
                </div>
              )}

              <div className="pt-4">
                <Button
                  onClick={() => navigate(`/business/${businessData.id}/dashboard`)}
                  className="w-full bg-primary hover:bg-primary/90 text-white"
                >
                  Go to Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BusinessProfile;
