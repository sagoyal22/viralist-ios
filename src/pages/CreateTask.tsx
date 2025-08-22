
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

  const platforms: PlatformType[] = ['instagram', 'tiktok'];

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
    <div className="min-h-screen bg-white">
      <div className="max-w-[1000px] mx-auto px-6 py-6">
        <div className="flex items-center space-x-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/business/${businessId}/dashboard`)}
            className="rounded-full border border-black/10 px-4 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-black">Create New Task</h1>
            <p className="text-gray-500">Create a campaign for influencers to promote your business</p>
          </div>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-black">Task Title *</Label>
              <Input
                id="title"
                required
                placeholder="e.g., Post about our new menu item"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="rounded-xl border-black/10 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium text-black">Description / Instructions *</Label>
              <Textarea
                id="description"
                required
                placeholder="Describe what you want influencers to do..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="rounded-xl border-black/10 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 min-h-[100px]"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="platform" className="text-sm font-medium text-black">Platform *</Label>
                <Select onValueChange={(value: PlatformType) => setFormData(prev => ({ ...prev, platform: value }))}>
                  <SelectTrigger className="rounded-xl border-black/10 focus:ring-2 focus:ring-purple-500">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {platforms.map(platform => (
                      <SelectItem key={platform} value={platform} className="rounded-lg">
                        <div className="flex items-center space-x-2">
                          <div className="inline-flex items-center rounded-full bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 capitalize">
                            {platform}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-sm font-medium text-black">Max Influencers Allowed *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  required
                  placeholder="10"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                  className="rounded-xl border-black/10 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reward_description" className="text-sm font-medium text-black">What free item is the influencer receiving? *</Label>
              <Input
                id="reward_description"
                required
                placeholder="1 Boba drink of choice"
                value={formData.reward_description}
                onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
                className="rounded-xl border-black/10 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              />
              <p className="text-xs text-gray-500">This is what will be displayed to influencers as their reward</p>
            </div>

            <div className="flex items-center space-x-3 p-4 rounded-xl border border-black/10 bg-gray-50/50">
              <Switch
                id="repeat_allowed"
                checked={formData.repeat_allowed}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, repeat_allowed: checked }))}
              />
              <Label htmlFor="repeat_allowed" className="text-sm font-medium text-black cursor-pointer">
                Allow repeat submissions from same influencer
              </Label>
            </div>

            <div className="flex flex-col md:flex-row gap-3 pt-6 border-t border-gray-100">
              <Button 
                type="submit" 
                className="flex-1 md:min-w-[240px] rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white font-bold px-8 py-4 transition-all"
                disabled={loading}
              >
                {loading ? 'Creating Task...' : 'Create Task'}
              </Button>
              <Button 
                type="button" 
                variant="outline"
                onClick={() => navigate(`/business/${businessId}/dashboard`)}
                className="rounded-full border border-black/10 px-4 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20 font-medium px-8 py-4"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateTask;
