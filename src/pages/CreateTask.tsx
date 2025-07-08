
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ArrowLeft } from 'lucide-react';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import type { Database } from '@/integrations/supabase/types';

type PlatformType = Database['public']['Enums']['platform_type'];

const CreateTask = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    platform: '' as PlatformType,
    reward_description: '',
    quantity: '1',
    repeat_allowed: false
  });

  const platforms: PlatformType[] = ['instagram', 'tiktok', 'youtube', 'twitter', 'facebook'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !businessId) {
      navigate('/auth');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('tasks')
        .insert({
          business_id: businessId,
          title: formData.title,
          description: formData.description,
          platform: formData.platform,
          reward: 0, // Legacy field, keeping for compatibility
          reward_description: formData.reward_description,
          quantity: parseInt(formData.quantity),
          repeat_allowed: formData.repeat_allowed,
          status: 'live'
        });

      if (error) throw error;

      toast({
        title: "Task Created!",
        description: "Your task is now live and visible to influencers.",
      });

      navigate(`/business/${businessId}/dashboard`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <div className="flex items-center space-x-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/business/${businessId}/dashboard`)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-gradient">Create New Task</CardTitle>
            <CardDescription>
              Create a campaign for influencers to promote your business
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Task Title *</Label>
                <Input
                  id="title"
                  required
                  placeholder="e.g., Post about our new menu item"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description / Instructions *</Label>
                <Textarea
                  id="description"
                  required
                  placeholder="Describe what you want influencers to do..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="platform">Platform *</Label>
                  <Select onValueChange={(value: PlatformType) => setFormData(prev => ({ ...prev, platform: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {platforms.map(platform => (
                        <SelectItem key={platform} value={platform}>
                          {platform.charAt(0).toUpperCase() + platform.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Max Influencers Allowed *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    required
                    placeholder="10"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reward_description">What free item is the influencer receiving? *</Label>
                <Input
                  id="reward_description"
                  required
                  placeholder="1 Boba drink of choice"
                  value={formData.reward_description}
                  onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="repeat_allowed"
                  checked={formData.repeat_allowed}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, repeat_allowed: checked }))}
                />
                <Label htmlFor="repeat_allowed">Allow repeat submissions from same influencer</Label>
              </div>

              <div className="flex space-x-3 pt-4">
                <Button 
                  type="submit" 
                  className="flex-1 bg-primary hover:bg-primary/90 text-white font-medium px-8 py-4 transition-colors"
                  disabled={loading}
                >
                  {loading ? 'Creating Task...' : 'Create Task'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => navigate(`/business/${businessId}/dashboard`)}
                  className="border-gray-300 text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 font-medium px-8 py-4 transition-colors"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CreateTask;
