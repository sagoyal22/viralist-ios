
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Link2, Plus, X, CalendarIcon, Infinity } from 'lucide-react';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type PlatformType = Database['public']['Enums']['platform_type'];

const CONTENT_FORMATS = ['Stories', 'Posts', 'Reels'];

const CreateTask = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [indefinite, setIndefinite] = useState(true);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>(undefined);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    platform: '' as PlatformType,
    reward_description: '',
    quantity: '1',
    content_formats: [] as string[],
    inspiration_links: [''] as string[],
  });

  const platforms: PlatformType[] = ['instagram', 'tiktok'];

  const toggleFormat = (format: string) => {
    setFormData(prev => ({
      ...prev,
      content_formats: prev.content_formats.includes(format)
        ? prev.content_formats.filter(f => f !== format)
        : [...prev.content_formats, format],
    }));
  };

  const addLink = () => {
    setFormData(prev => ({ ...prev, inspiration_links: [...prev.inspiration_links, ''] }));
  };

  const updateLink = (index: number, value: string) => {
    setFormData(prev => {
      const links = [...prev.inspiration_links];
      links[index] = value;
      return { ...prev, inspiration_links: links };
    });
  };

  const removeLink = (index: number) => {
    setFormData(prev => ({
      ...prev,
      inspiration_links: prev.inspiration_links.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !businessId) {
      navigate('/auth');
      return;
    }

    if (!indefinite && !expiresAt) {
      toast({
        title: "Expiration date required",
        description: "Please select an expiration date or choose indefinite.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const filledLinks = formData.inspiration_links.filter(l => l.trim() !== '');

      const { error } = await (supabase
        .from('tasks')
        .insert({
          business_id: businessId,
          title: formData.title,
          description: formData.description,
          platform: formData.platform,
          reward: 0,
          reward_description: formData.reward_description,
          quantity: parseInt(formData.quantity),
          repeat_allowed: false,
          status: 'live',
          content_formats: formData.content_formats,
          inspiration_links: filledLinks,
          expires_at: indefinite ? null : expiresAt?.toISOString(),
        } as any));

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
    <div className="min-h-screen bg-background">
      <div className="max-w-[800px] mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">Create New Task</h1>
          <p className="text-lg text-muted-foreground">
            Create a campaign for influencers to promote your business
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-semibold text-foreground">Task Title *</Label>
              <Input
                id="title"
                required
                placeholder="e.g., Post about our new menu item"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-semibold text-foreground">Description / Instructions *</Label>
              <Textarea
                id="description"
                required
                placeholder="Describe what you want influencers to do..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="min-h-[100px]"
              />
            </div>

            {/* Inspiration Links */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-muted-foreground" />
                Inspiration / Reference Links
                <span className="text-muted-foreground font-normal text-xs">(optional)</span>
              </Label>
              <p className="text-xs text-muted-foreground -mt-1">Add example links to show creators the kind of content you want.</p>
              <div className="space-y-2">
                {formData.inspiration_links.map((link, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={link}
                      onChange={(e) => updateLink(index, e.target.value)}
                    />
                    {formData.inspiration_links.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                        onClick={() => removeLink(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground gap-1.5 px-0"
                onClick={addLink}
              >
                <Plus className="w-4 h-4" />
                Add another link
              </Button>
            </div>

            {/* Content Format */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground">Content Format *</Label>
              <p className="text-xs text-muted-foreground -mt-1">What kind of content should creators post?</p>
              <div className="flex gap-2 flex-wrap">
                {CONTENT_FORMATS.map(fmt => {
                  const selected = formData.content_formats.includes(fmt);
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => toggleFormat(fmt)}
                      className={`px-4 py-1.5 rounded-full border text-sm font-medium transition-all ${
                        selected
                          ? 'bg-foreground text-background border-foreground'
                          : 'bg-background text-foreground border-border hover:border-foreground/50'
                      }`}
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Platform + Quantity */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="platform" className="text-sm font-semibold text-foreground">Platform *</Label>
                <Select onValueChange={(value: PlatformType) => setFormData(prev => ({ ...prev, platform: value }))}>
                  <SelectTrigger>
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
                <Label htmlFor="quantity" className="text-sm font-semibold text-foreground">Max Influencers Allowed *</Label>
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

            {/* Reward */}
            <div className="space-y-2">
              <Label htmlFor="reward_description" className="text-sm font-semibold text-foreground">What free item is the influencer receiving? *</Label>
              <Input
                id="reward_description"
                required
                placeholder="1 Boba drink of choice"
                value={formData.reward_description}
                onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">This is what will be displayed to influencers as their reward</p>
            </div>

            {/* Expiration Date */}
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-foreground">Task Expiration</Label>
              <p className="text-xs text-muted-foreground -mt-1">Set a date when this task stops being visible to influencers, or keep it running indefinitely.</p>
              <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-muted/30">
                <div className="flex items-center gap-2">
                  <Infinity className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Indefinite</span>
                  <span className="text-xs text-muted-foreground">(no end date)</span>
                </div>
                <Switch
                  checked={indefinite}
                  onCheckedChange={(checked) => {
                    setIndefinite(checked);
                    if (checked) setExpiresAt(undefined);
                  }}
                />
              </div>

              {!indefinite && (
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Expiration Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !expiresAt && 'text-muted-foreground'
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {expiresAt ? format(expiresAt, 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={expiresAt}
                        onSelect={setExpiresAt}
                        disabled={(date) => date < new Date()}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}
            </div>

            {/* Info banner */}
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
                className="text-muted-foreground hover:text-foreground"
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
