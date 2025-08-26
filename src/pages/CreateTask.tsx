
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
    quantity: '1'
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
          repeat_allowed: false,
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
      <div className="max-w-[800px] mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">Create New Task</h1>
          <p className="text-lg text-muted-foreground">
            Create a campaign for influencers to promote your business
          </p>
        </div>

        <div className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-semibold text-black">Task Title *</Label>
              <Input
                id="title"
                required
                placeholder="e.g., Post about our new menu item"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold text-black">Description / Instructions *</Label>
              <Textarea
                id="description"
                required
                placeholder="Describe what you want influencers to do..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full min-h-[100px]"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="platform" className="text-sm font-semibold text-black">Platform *</Label>
                <Select onValueChange={(value: PlatformType) => setFormData(prev => ({ ...prev, platform: value }))}>
                  <SelectTrigger className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    {platforms.map(platform => (
                      <SelectItem key={platform} value={platform} className="capitalize">
                        {platform}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity" className="text-sm font-semibold text-black">Max Influencers Allowed *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  required
                  placeholder="10"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                  className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reward_description" className="text-sm font-semibold text-black">What free item is the influencer receiving? *</Label>
              <Input
                id="reward_description"
                required
                placeholder="1 Boba drink of choice"
                value={formData.reward_description}
                onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
                className="rounded-lg border border-black/10 focus:ring-2 focus:ring-black/20 px-3 py-2 w-full"
              />
              <p className="text-xs text-muted-foreground">This is what will be displayed to influencers as their reward</p>
            </div>

            <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg">
              <p className="text-purple-900 text-sm mb-2 font-medium">Changes go live immediately</p>
              <p className="text-purple-800 text-xs">
                Your task will be visible to influencers as soon as you create it.
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:brightness-110 hover:-translate-y-0.5 text-white font-bold px-6 py-3 transition-all shadow-md"
              disabled={loading}
            >
              {loading ? 'Creating Task...' : 'Create Task'}
            </Button>

            <div className="flex justify-center">
              <Button 
                type="button" 
                variant="ghost"
                onClick={() => navigate(`/business/${businessId}/dashboard`)}
                className="text-muted-foreground hover:text-black"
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
