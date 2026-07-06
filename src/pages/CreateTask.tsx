import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Link2, Plus, X, CalendarIcon, Infinity, Music2, Users, FileText, Clapperboard, ArrowLeft, Instagram, Tag, ShieldAlert, ListOrdered, KeyRound, ChevronsRight } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Database } from '@/integrations/supabase/types';

type PlatformType = Database['public']['Enums']['platform_type'];

const CONTENT_FORMATS = [
  { label: 'Stories', icon: <Clapperboard className="w-4 h-4" /> },
  { label: 'Posts', icon: <FileText className="w-4 h-4" /> },
  { label: 'Reels', icon: <Music2 className="w-4 h-4" /> },
];

const PLATFORMS = [
  { value: 'instagram' as PlatformType, label: 'Instagram', icon: <Instagram className="w-4 h-4" /> },
  { value: 'tiktok' as PlatformType, label: 'TikTok', icon: <Music2 className="w-4 h-4" /> },
];

const SectionCard = ({ step, title, description, children }: {
  step: number; title: string; description: string; children: React.ReactNode;
}) => (
  <div className="rounded-2xl border border-border bg-card shadow-sm p-6 space-y-4">
    <div className="flex items-start gap-3">
      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400 text-white text-xs font-bold flex items-center justify-center mt-0.5 shadow-sm">
        {step}
      </span>
      <div>
        <h3 className="font-semibold text-foreground leading-tight">{title}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
    </div>
    <div className="pl-10">{children}</div>
  </div>
);

const CreateTask = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [indefinite, setIndefinite] = useState(true);
  const [rewardIndefinite, setRewardIndefinite] = useState(true);
  const [codeMode, setCodeMode] = useState<'auto' | 'fixed' | 'pool'>('auto');
  const [redemptionMethod, setRedemptionMethod] = useState<'code' | 'swipe'>('code');
  const [poolCodes, setPoolCodes] = useState<string[]>(['']);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>(undefined);
  const [rewardExpiresAt, setRewardExpiresAt] = useState<Date | undefined>(undefined);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    platform: '' as PlatformType,
    reward_description: '',
    custom_voucher_prefix: '',
    quantity: '10',
    content_formats: [] as string[],
    inspiration_links: [''] as string[],
  });

  const sanitizeCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9\-_]/g, '').slice(0, 30);

  const updatePoolCode = (i: number, v: string) => {
    setPoolCodes(prev => prev.map((c, idx) => (idx === i ? sanitizeCode(v) : c)));
  };

  // Resize pool codes when quantity changes (only in pool mode)
  const resizePoolForQuantity = (qtyStr: string) => {
    const qty = Math.max(1, parseInt(qtyStr) || 0);
    setPoolCodes(prev => {
      if (prev.length === qty) return prev;
      if (prev.length < qty) return [...prev, ...Array(qty - prev.length).fill('')];
      return prev.slice(0, qty);
    });
  };

  const toggleFormat = (fmt: string) => {
    setFormData(prev => ({
      ...prev,
      content_formats: prev.content_formats.includes(fmt)
        ? prev.content_formats.filter(f => f !== fmt)
        : [...prev.content_formats, fmt],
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
    if (!user || !businessId) { navigate('/auth'); return; }

    if (!formData.platform) {
      toast({ title: "Platform required", description: "Please select a platform.", variant: "destructive" });
      return;
    }
    if (!indefinite && !expiresAt) {
      toast({ title: "Expiration date required", description: "Please select a date or choose indefinite.", variant: "destructive" });
      return;
    }
    if (!rewardIndefinite && !rewardExpiresAt) {
      toast({ title: "Reward expiry required", description: "Please select a reward expiry date or choose indefinite.", variant: "destructive" });
      return;
    }

    const qtyNum = parseInt(formData.quantity);

    // Validate pool codes when in pool mode
    let cleanedPool: string[] = [];
    if (codeMode === 'pool') {
      cleanedPool = poolCodes.map(c => c.trim().toUpperCase()).filter(Boolean);
      if (cleanedPool.length !== qtyNum) {
        toast({ title: "Code count mismatch", description: `You must enter exactly ${qtyNum} codes (one per influencer spot).`, variant: "destructive" });
        return;
      }
      const dupe = new Set();
      for (const c of cleanedPool) {
        if (dupe.has(c)) {
          toast({ title: "Duplicate code", description: `Code "${c}" is listed more than once. All codes must be unique.`, variant: "destructive" });
          return;
        }
        dupe.add(c);
      }
    }

    setLoading(true);
    try {
      const filledLinks = formData.inspiration_links.filter(l => l.trim() !== '');
      const customPrefix = codeMode === 'fixed' && formData.custom_voucher_prefix.trim()
        ? formData.custom_voucher_prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
        : null;

      const { data: insertedTask, error } = await (supabase.from('tasks').insert({
        business_id: businessId,
        title: formData.title,
        description: formData.description,
        platform: formData.platform,
        reward: 0,
        reward_description: formData.reward_description,
        quantity: qtyNum,
        repeat_allowed: false,
        status: 'live',
        content_formats: formData.content_formats,
        inspiration_links: filledLinks,
        expires_at: indefinite ? null : expiresAt?.toISOString(),
        custom_voucher_prefix: customPrefix,
        redemption_method: redemptionMethod,
      } as any).select('id').single());

      if (error) throw error;

      if (codeMode === 'pool' && insertedTask?.id) {
        const rows = cleanedPool.map(code => ({ task_id: insertedTask.id, code }));
        const { error: poolErr } = await (supabase.from('task_code_pool' as any).insert(rows));
        if (poolErr) throw poolErr;
      }

      toast({ title: "Campaign Created!", description: "Your campaign is now live and visible to influencers." });
      navigate(`/business/${businessId}/dashboard`);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Gradient header bar */}
      <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400">
        <div className="max-w-2xl mx-auto px-6 py-5 flex items-center gap-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full text-white hover:bg-white/20"
            onClick={() => navigate(`/business/${businessId}/dashboard`)}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-xl font-bold text-white">Create New Campaign</h1>
            <p className="text-xs text-white/75">Build a campaign for influencers</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-6 py-8 space-y-4">

        {/* Step 1: Basics */}
        <SectionCard step={1} title="Campaign Basics" description="Give your campaign a clear name and instructions.">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="title" className="text-sm font-medium">Campaign Title *</Label>
              <Input
                id="title"
                required
                placeholder="e.g. Post about our new menu item"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="focus-visible:ring-pink-400"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-sm font-medium">Instructions *</Label>
              <Textarea
                id="description"
                required
                placeholder="Describe what you want influencers to create..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="min-h-[90px] resize-none focus-visible:ring-pink-400"
              />
            </div>
          </div>
        </SectionCard>

        {/* Step 2: Content Format */}
        <SectionCard step={2} title="Content Format" description="What type of content should creators post?">
          <div className="flex gap-2 flex-wrap">
            {CONTENT_FORMATS.map(({ label, icon }) => {
              const selected = formData.content_formats.includes(label);
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => toggleFormat(label)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all',
                    selected
                      ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 text-white border-transparent shadow-sm'
                      : 'bg-background text-foreground border-border hover:border-pink-400/60'
                  )}
                >
                  {icon}
                  {label}
                </button>
              );
            })}
          </div>
        </SectionCard>

        {/* Step 3: Platform + Audience */}
        <SectionCard step={3} title="Platform & Audience" description="Where should the content be posted and how many influencers?">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Platform *</Label>
              <div className="flex gap-2">
                {PLATFORMS.map(({ value, label, icon }) => {
                  const selected = formData.platform === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, platform: value }))}
                      className={cn(
                        'flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-medium transition-all flex-1 justify-center',
                        selected
                          ? 'bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 text-white border-transparent shadow-sm'
                          : 'bg-background text-foreground border-border hover:border-pink-400/60'
                      )}
                    >
                      {icon}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="quantity" className="text-sm font-medium flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-muted-foreground" />
                Max Influencers *
              </Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                required
                placeholder="10"
                value={formData.quantity}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, quantity: e.target.value }));
                  if (codeMode === 'pool') resizePoolForQuantity(e.target.value);
                }}
                className="max-w-[160px] focus-visible:ring-pink-400"
              />
            </div>
          </div>
        </SectionCard>

        {/* Step 4: Reward */}
        <SectionCard step={4} title="Reward" description="What does the influencer receive in exchange for the content?">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="reward_description" className="text-sm font-medium">Free Item / Reward *</Label>
              <Input
                id="reward_description"
                required
                placeholder="e.g. 1 Boba drink of choice"
                value={formData.reward_description}
                onChange={(e) => setFormData(prev => ({ ...prev, reward_description: e.target.value }))}
                className="focus-visible:ring-pink-400"
              />
              <p className="text-xs text-muted-foreground">This is what influencers see as their reward when browsing campaigns.</p>
            </div>

            {/* Reward Code Mode Selector */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">Reward Code Type</p>
                  <p className="text-xs text-muted-foreground">How approved influencers receive their redemption code</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { value: 'auto', label: 'Auto VRL Codes', desc: 'Unique VRL-XXXX per influencer' },
                  { value: 'fixed', label: 'Fixed Custom Code', desc: 'Same code for everyone' },
                  { value: 'pool', label: 'Code Pool', desc: 'Unique POS codes, one per influencer' },
                ].map(opt => {
                  const selected = codeMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setCodeMode(opt.value as any);
                        if (opt.value === 'pool') resizePoolForQuantity(formData.quantity);
                        if (opt.value !== 'fixed') setFormData(prev => ({ ...prev, custom_voucher_prefix: '' }));
                      }}
                      className={cn(
                        'text-left p-3 rounded-lg border text-xs transition-all',
                        selected
                          ? 'bg-gradient-to-br from-pink-500/10 via-purple-500/10 to-orange-400/10 border-pink-400 shadow-sm'
                          : 'bg-background border-border hover:border-pink-400/60'
                      )}
                    >
                      <p className="font-semibold text-foreground">{opt.label}</p>
                      <p className="text-muted-foreground mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {codeMode === 'fixed' && (
                <div className="space-y-2 pt-2">
                  <Input
                    placeholder="e.g. SUMMER2024, FREEBOBA, POS-1234"
                    value={formData.custom_voucher_prefix}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      custom_voucher_prefix: e.target.value.toUpperCase().replace(/[^A-Z0-9\-_]/g, '').slice(0, 30)
                    }))}
                    className="focus-visible:ring-pink-400 font-mono uppercase tracking-widest"
                    maxLength={30}
                  />
                  <p className="text-xs text-muted-foreground px-1">Every influencer approved for this campaign will receive this exact code.</p>
                </div>
              )}

              {codeMode === 'pool' && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3">
                    <ShieldAlert className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-amber-900 space-y-1">
                      <p className="font-semibold">Enter {Math.max(1, parseInt(formData.quantity) || 0)} unique codes — one per influencer spot.</p>
                      <p>Each approved influencer is randomly assigned one unused code. No two influencers receive the same code.</p>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {poolCodes.map((code, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground w-6 text-right">{i + 1}.</span>
                        <Input
                          placeholder={`CODE${String(i + 1).padStart(3, '0')}`}
                          value={code}
                          onChange={(e) => updatePoolCode(i, e.target.value)}
                          className="focus-visible:ring-pink-400 font-mono uppercase tracking-widest text-sm"
                          maxLength={30}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3">
                    <ShieldAlert className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-red-900">
                      <span className="font-semibold">Influencer warning shown at redemption:</span> Each code is uniquely tied to one influencer.
                      If a business reports that a code was shared or attempted to be used by another person, that influencer and their social media accounts will be permanently banned from Viralist.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Redemption Method */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium text-foreground">How Customers Redeem</p>
                  <p className="text-xs text-muted-foreground">Choose how the reward is marked as used in-store.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { value: 'code', label: 'Show Code to Staff', desc: 'Staff reads the code from the customer\'s screen and enters it in the redemption portal.', icon: <Tag className="w-4 h-4" /> },
                  { value: 'swipe', label: 'Swipe to Redeem', desc: 'Customer swipes the reward on their own phone in front of staff. Code is instantly marked used.', icon: <ChevronsRight className="w-4 h-4" /> },
                ].map(opt => {
                  const selected = redemptionMethod === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRedemptionMethod(opt.value as 'code' | 'swipe')}
                      className={cn(
                        'text-left p-3 rounded-lg border text-xs transition-all',
                        selected
                          ? 'bg-gradient-to-br from-pink-500/10 via-purple-500/10 to-orange-400/10 border-pink-400 shadow-sm'
                          : 'bg-background border-border hover:border-pink-400/60'
                      )}
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-foreground">
                        {opt.icon}
                        {opt.label}
                      </div>
                      <p className="text-muted-foreground mt-1">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
              {redemptionMethod === 'swipe' && (
                <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3">
                  <ShieldAlert className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-amber-900">
                    Swipe-to-redeem should be done <span className="font-semibold">in front of your staff</span>. Once the customer swipes, the reward is permanently marked as used and cannot be reused.
                  </p>
                </div>
              )}
            </div>

            {/* Reward Expiry */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">
                  <Infinity className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Reward Code Expiry</p>
                    <p className="text-xs text-muted-foreground">How long issued reward codes remain valid</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Indefinite</span>
                  <Switch
                    checked={rewardIndefinite}
                    onCheckedChange={(checked) => {
                      setRewardIndefinite(checked);
                      if (checked) setRewardExpiresAt(undefined);
                    }}
                  />
                </div>
              </div>
              {!rewardIndefinite && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn('w-full justify-start text-left font-normal text-sm', !rewardExpiresAt && 'text-muted-foreground')}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {rewardExpiresAt ? format(rewardExpiresAt, 'PPP') : 'Pick an expiry date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={rewardExpiresAt}
                      onSelect={setRewardExpiresAt}
                      disabled={(date) => date < new Date()}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>
        </SectionCard>

        {/* Step 5: Inspiration */}
        <SectionCard step={5} title="Inspiration Links" description="Share examples of the kind of content you're looking for (optional).">
          <div className="space-y-2">
            {formData.inspiration_links.map((link, index) => (
              <div key={index} className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-muted-foreground shrink-0" />
                <Input
                  type="url"
                  placeholder="https://..."
                  value={link}
                  onChange={(e) => updateLink(index, e.target.value)}
                  className="focus-visible:ring-pink-400"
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
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-pink-500 hover:text-purple-600 gap-1.5 px-0 text-xs font-medium"
              onClick={addLink}
            >
              <Plus className="w-3.5 h-3.5" />
              Add another link
            </Button>
          </div>
        </SectionCard>

        {/* Step 6: Campaign Expiry */}
        <SectionCard step={6} title="Campaign Expiration" description="When does this campaign close?">
          <div className="space-y-3">
            {/* Always-on default info */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/50 border border-border">
              <Users className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">Closes when max influencers is reached</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Once <span className="font-semibold text-foreground">{formData.quantity || '—'} influencer{parseInt(formData.quantity) !== 1 ? 's' : ''}</span> claim this campaign, it will automatically close. You can also set an earlier end date below.
                </p>
              </div>
            </div>

            {/* Optional early end date */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Set an early end date</p>
                <p className="text-xs text-muted-foreground">Close before max influencers is reached</p>
              </div>
              <Switch
                checked={!indefinite}
                onCheckedChange={(checked) => {
                  setIndefinite(!checked);
                  if (!checked) setExpiresAt(undefined);
                }}
              />
            </div>
            {!indefinite && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn('w-full justify-start text-left font-normal text-sm', !expiresAt && 'text-muted-foreground')}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {expiresAt ? format(expiresAt, 'PPP') : 'Pick an end date'}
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
            )}
          </div>
        </SectionCard>

        {/* Submit */}
        <div className="pt-2 pb-8">
          <Button
            type="submit"
            className="w-full rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 hover:brightness-110 text-white font-bold py-6 text-base transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
            disabled={loading}
          >
            {loading ? 'Creating Campaign...' : 'Launch Campaign →'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(`/business/${businessId}/dashboard`)}
            className="w-full mt-2 text-muted-foreground hover:text-foreground"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;
