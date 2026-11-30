
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useUserType } from '@/hooks/useUserType';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { LoadingSpinner } from '@/components/verification/LoadingSpinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SubmissionDetailModal } from '@/components/submissions/SubmissionDetailModal';
import { AmbassadorSection } from '@/components/ambassador/AmbassadorSection';
import { Users } from 'lucide-react';

import { 
  CheckCircle,
  AlertCircle,
  Clock,
  ExternalLink,
  Trophy,
  Info,
  Gift,
  Mail,
  Instagram,
  Music2,
  Calendar,
  Sparkles,
  ArrowRight,
  Pencil,
  Camera,
  Loader2,
  Check,
  X,
  ChevronRight,
  MapPin,
  ClipboardCheck

} from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { formatRewardDisplay, getRewardAriaLabel } from '@/utils/rewardDisplay';


interface TaskSubmission {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
  reviewed_at?: string;
  proof_url: string;
  tips_comments?: string;
  tasks: {
    title: string;
    reward: number;
    reward_description?: string;
    platform: string;
    businesses: {
      business_name: string;
    };
  } | null;
}

const Profile = () => {
  const { user } = useAuth();
  const { userType, influencerData, businessData, loading: userTypeLoading } = useUserType();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [submissions, setSubmissions] = useState<TaskSubmission[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [activeVoucherCount, setActiveVoucherCount] = useState(0);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [bio, setBio] = useState<string>('');
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [savingBio, setSavingBio] = useState(false);

  // Sync local profile state from fetched data
  useEffect(() => {
    if (influencerData) {
      setAvatarUrl(influencerData.profile_image_url || null);
      setBio((influencerData as any).bio || '');
    }
  }, [influencerData]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid file', description: 'Please choose an image.', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Too large', description: 'Max 5MB.', variant: 'destructive' });
      return;
    }

    setUploadingAvatar(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from('profile-images')
        .upload(path, file, { upsert: true, cacheControl: '3600' });
      if (upErr) throw upErr;

      const { data: pub } = supabase.storage.from('profile-images').getPublicUrl(path);
      const publicUrl = pub.publicUrl;

      const { error: updErr } = await supabase
        .from('influencers')
        .update({ profile_image_url: publicUrl })
        .eq('user_id', user.id);
      if (updErr) throw updErr;

      setAvatarUrl(publicUrl);
      toast({ title: 'Profile photo updated' });
    } catch (err: any) {
      console.error(err);
      toast({ title: 'Upload failed', description: err.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleSaveBio = async () => {
    if (!user) return;
    setSavingBio(true);
    try {
      const trimmed = bioDraft.trim().slice(0, 150);
      const { error } = await supabase
        .from('influencers')
        .update({ bio: trimmed } as any)
        .eq('user_id', user.id);
      if (error) throw error;
      setBio(trimmed);
      setEditingBio(false);
      toast({ title: 'Bio updated' });
    } catch (err: any) {
      console.error(err);
      toast({ title: 'Save failed', description: err.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setSavingBio(false);
    }
  };

  // Inline editing for email / instagram / tiktok
  type EditableField = 'email' | 'instagram_handle' | 'tiktok_handle';
  const [editingField, setEditingField] = useState<EditableField | null>(null);
  const [fieldDraft, setFieldDraft] = useState('');
  const [savingField, setSavingField] = useState(false);

  const startEditField = (field: EditableField, current: string) => {
    setEditingField(field);
    setFieldDraft(current || '');
  };

  const handleSaveField = async () => {
    if (!user || !editingField) return;
    setSavingField(true);
    try {
      let value: string | null = fieldDraft.trim();

      if (editingField === 'email') {
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRe.test(value)) {
          toast({ title: 'Invalid email', variant: 'destructive' });
          setSavingField(false);
          return;
        }
        if (value.length > 255) value = value.slice(0, 255);
      } else {
        value = value.replace(/^@+/, '').slice(0, 30);
        if (value && !/^[A-Za-z0-9._]+$/.test(value)) {
          toast({ title: 'Invalid handle', description: 'Use letters, numbers, dots or underscores.', variant: 'destructive' });
          setSavingField(false);
          return;
        }
        if (!value) value = null;
      }

      const { error } = await supabase
        .from('influencers')
        .update({ [editingField]: value } as any)
        .eq('user_id', user.id);
      if (error) throw error;

      toast({ title: 'Updated' });
      setEditingField(null);
      // Optimistically update local view
      (influencerData as any)[editingField] = value;
    } catch (err: any) {
      console.error(err);
      toast({ title: 'Save failed', description: err.message || 'Please try again.', variant: 'destructive' });
    } finally {
      setSavingField(false);
    }
  };

  useEffect(() => {
    const fetchActiveVouchers = async () => {
      if (!user) return;
      const { count } = await supabase
        .from('vouchers')
        .select('*', { count: 'exact', head: true })
        .eq('influencer_id', user.id)
        .eq('status', 'active');
      setActiveVoucherCount(count || 0);
    };
    fetchActiveVouchers();
  }, [user]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (!userTypeLoading && userType === 'business' && businessData) {
      navigate(`/business/${businessData.id}/dashboard`);
      return;
    }
  }, [user, userType, businessData, userTypeLoading, navigate]);

  useEffect(() => {
    const fetchSubmissions = async () => {
      if (!user) return;

      try {
        console.log('Fetching user submissions for:', user.id);
        
        const { data, error } = await supabase
          .from('task_submissions')
          .select(`
            *,
            tasks (
              title,
              reward,
              reward_description,
              platform,
              description,
              businesses (
                business_name,
                location,
                logo_url
              )
            )
          `)
          .eq('influencer_id', user.id)
          .order('submitted_at', { ascending: false });

        if (error) {
          console.error('Error fetching submissions:', error);
          throw error;
        }

        console.log('Fetched submissions:', data);
        setSubmissions(data || []);

      } catch (error: any) {
        console.error('Error fetching submissions:', error);
        toast({
          title: "Error",
          description: "Failed to load your submissions",
          variant: "destructive"
        });
      } finally {
        setLoadingSubmissions(false);
      }
    };

    fetchSubmissions();
  }, [user, toast]);


  const handleSubmissionClick = (submission: any) => {
    setSelectedSubmission(submission);
    setShowDetailModal(true);
  };

  const isToday = (dateString: string) => {
    const today = new Date();
    const submissionDate = new Date(dateString);
    return today.toDateString() === submissionDate.toDateString();
  };

  if (userTypeLoading) {
    return <LoadingSpinner />;
  }

  if (userType !== 'influencer' || !influencerData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <Card className="w-full max-w-md text-center rounded-2xl shadow-xl border-0">
          <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-r from-red-400 to-pink-400 rounded-full flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-4 bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">Profile Not Found</h2>
            <p className="text-gray-600 mb-6">Unable to load your profile information.</p>
            <Button 
              onClick={() => navigate('/businesses')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-6 py-2 rounded-full font-medium transition-all duration-200 hover:scale-105"
            >
              Go to Businesses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleInviteFriends = async () => {
    const inviteUrl = 'https://viralist.live';
  
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Join me on Viralist',
          text: 'I think you’d love Viralist! Discover local businesses, post content, and earn rewards.',
          url: inviteUrl,
        });
      } else {
        await navigator.clipboard.writeText(inviteUrl);
  
        toast({
          title: 'Invite link copied!',
          description: 'Share it with a friend.',
        });
      }
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        console.error('Share failed:', error);
      }
    }
  };

  const pendingSubmissions = submissions.filter(s => s.status === 'pending' && s.tasks !== null);
  const approvedSubmissions = submissions.filter(s => s.status === 'approved' && s.reviewed_at && isToday(s.reviewed_at) && s.tasks !== null);
  const completedTaskCount = submissions.filter(s => s.status === 'approved').length;
  const creatorLocation = (influencerData as any)?.location || '';


  return (
    <div className="min-h-screen bg-background pb-28 sm:pb-0 overflow-x-hidden">
      {/* Submission Detail Modal */}
      <SubmissionDetailModal
        submission={selectedSubmission}
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
      />

     {/* Mobile profile hero */}
<div className="sm:hidden">
  <div className="relative bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 px-5 pt-[72px] pb-10 rounded-b-[2.25rem] shadow-lg shadow-purple-500/20">

    <div className="flex flex-col items-center text-center">

      {/* Larger avatar */}
      <div className="relative">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={influencerData.full_name || 'Profile'}
            className="w-[126px] h-[126px] rounded-full object-cover border-4 border-white shadow-xl"
          />
        ) : (
          <div className="w-[126px] h-[126px] rounded-full bg-white flex items-center justify-center border-4 border-white shadow-xl">
            <span className="text-4xl font-bold bg-gradient-to-br from-purple-600 to-pink-500 bg-clip-text text-transparent">
              {(influencerData.full_name || influencerData.username || 'U')
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </span>
          </div>
        )}

        <label
          htmlFor="avatar-upload-mobile"
          className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-white shadow-lg border border-black/5 flex items-center justify-center cursor-pointer active:scale-95 transition"
          aria-label="Change profile photo"
        >
          {uploadingAvatar ? (
            <Loader2 className="w-4 h-4 text-purple-600 animate-spin" />
          ) : (
            <Camera className="w-4 h-4 text-purple-600" />
          )}

          <input
            id="avatar-upload-mobile"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarUpload}
            disabled={uploadingAvatar}
          />
        </label>
      </div>

      {/* Name */}
      <h1 className="mt-5 text-[26px] font-bricolage font-bold text-white leading-tight">
        {influencerData.full_name || influencerData.username || 'Creator'}
      </h1>

      {/* Instagram handle */}
      {influencerData.instagram_handle && (
        <p className="mt-1 text-[15px] font-medium text-white/90">
          @{influencerData.instagram_handle}
        </p>
      )}

      {/* Location */}
      {creatorLocation && (
        <p className="mt-2 inline-flex items-center gap-1 text-[13px] text-white/80">
          <MapPin className="w-3.5 h-3.5" />
          <span>{creatorLocation}</span>
        </p>
      )}

      {/* Bio */}
      {bio && (
        <p className="mt-3 text-[13px] leading-snug text-white/90 max-w-[280px]">
          {bio}
        </p>
      )}

      {/* Edit Profile */}
      <button
        type="button"
        onClick={() => {
          setBioDraft(bio);
          setEditingBio(true);
        }}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-5 py-2 text-[13px] font-semibold text-white border border-white/20 active:scale-95 transition"
      >
        <Pencil className="w-3.5 h-3.5" />
        Edit Profile
      </button>
    </div>
  </div>
</div>


      {/* Edit profile dialog */}
      <Dialog open={editingBio} onOpenChange={(o) => { if (!o) setEditingBio(false); }}>
        <DialogContent className="max-w-[calc(100vw-2.5rem)] sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-bricolage">Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="bio-input" className="text-sm">Bio</Label>
            <Textarea
              id="bio-input"
              value={bioDraft}
              onChange={(e) => setBioDraft(e.target.value.slice(0, 150))}
              placeholder="Tell people about yourself..."
              rows={3}
              maxLength={150}
              className="resize-none rounded-2xl"
            />
            <p className="text-[11px] text-black/40 text-right">{bioDraft.length}/150</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 rounded-full"
              onClick={() => { setEditingBio(false); setBioDraft(bio); }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveBio}
              disabled={savingBio}
              className="flex-1 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white"
            >
              {savingBio ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Social / contact field editor */}
<Dialog
  open={editingField !== null}
  onOpenChange={(open) => {
    if (!open) {
      setEditingField(null);
      setFieldDraft('');
    }
  }}
>
  <DialogContent className="max-w-[calc(100vw-2.5rem)] sm:max-w-md rounded-3xl">
    <DialogHeader>
      <DialogTitle className="font-bricolage">
        {editingField === 'instagram_handle'
          ? 'Edit Instagram'
          : editingField === 'tiktok_handle'
          ? 'Edit TikTok'
          : 'Edit Email'}
      </DialogTitle>
    </DialogHeader>

    <div className="space-y-2">
      <Label htmlFor="profile-field-input" className="text-sm">
        {editingField === 'instagram_handle'
          ? 'Instagram username'
          : editingField === 'tiktok_handle'
          ? 'TikTok username'
          : 'Email address'}
      </Label>

      <div className="relative">
        {editingField !== 'email' && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40 font-medium">
            @
          </span>
        )}

        <Input
          id="profile-field-input"
          type={editingField === 'email' ? 'email' : 'text'}
          value={fieldDraft}
          onChange={(e) => setFieldDraft(e.target.value)}
          placeholder={
            editingField === 'instagram_handle'
              ? 'yourusername'
              : editingField === 'tiktok_handle'
              ? 'yourusername'
              : 'you@example.com'
          }
          className={`rounded-2xl h-12 ${
            editingField !== 'email' ? 'pl-8' : ''
          }`}
          autoFocus
        />
      </div>

      {editingField !== 'email' && (
        <p className="text-[11px] text-black/40">
          Enter your username without the @.
        </p>
      )}
    </div>

    <div className="flex gap-2 mt-2">
      <Button
        variant="outline"
        className="flex-1 rounded-full"
        onClick={() => {
          setEditingField(null);
          setFieldDraft('');
        }}
      >
        Cancel
      </Button>

      <Button
        onClick={handleSaveField}
        disabled={savingField}
        className="flex-1 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white"
      >
        {savingField ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          'Save'
        )}
      </Button>
    </div>
  </DialogContent>
</Dialog>



      {/* Desktop header */}
      <div className="hidden sm:block max-w-6xl mx-auto px-4 pt-12">
        <div className="flex items-start justify-between mb-12">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">My Profile</h1>
            <p className="text-sm md:text-base text-muted-foreground mt-1">Manage your influencer account</p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link
              to="/businesses"
              className="rounded-full px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 hover:-translate-y-0.5 transition min-h-[40px] flex items-center"
            >
              Browse Businesses
            </Link>
            <Link
              to="/rewards"
              className="rounded-full px-5 py-2 text-sm font-semibold border border-border bg-background hover:shadow-sm transition min-h-[40px] flex items-center"
            >
              <Trophy className="w-3.5 h-3.5 mr-1" aria-hidden="true" />
              Rewards
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 sm:px-4 pt-8 sm:pt-0 pb-6 sm:pb-12">

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-8">
          {/* Profile Information */}
          {/* My Creator Profile */}
          <Card className="rounded-3xl border border-black/[0.05] bg-white shadow-[0_10px_34px_-8px_rgba(88,28,135,0.18),0_2px_10px_rgba(17,17,26,0.06)] transition-all duration-300 hover:shadow-[0_18px_46px_-10px_rgba(88,28,135,0.26),0_4px_14px_rgba(17,17,26,0.08)] hover:-translate-y-0.5">
            <CardContent className="p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-bricolage font-bold text-black">My Creator Profile</h3>
              <p className="text-[13px] text-black/50 mt-0.5 leading-snug">
                Manage the social accounts connected to your creator profile.
              </p>

              <div className="mt-3 divide-y divide-black/[0.035]">
                {/* Instagram */}
                <div
                onClick={() =>
                  startEditField(
                    'instagram_handle',
                    influencerData.instagram_handle || ''
                  )
                }
                className="group flex w-full items-center gap-3.5 py-3 px-2 -mx-2 rounded-2xl cursor-pointer transition-all duration-200 hover:bg-black/[0.025] active:scale-[0.98] [-webkit-tap-highlight-color:transparent]"
              >
                 
             <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FEDA75] via-[#D62976] to-[#4F5BD5] flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                <Instagram
                  className="w-[18px] h-[18px] text-white"
                  strokeWidth={2}
                />
              </div>
                 
                  <div className="min-w-0 flex-1">

                    <p className="text-[14px] font-bold text-black tracking-tight">Instagram</p>
                    <p className="text-[13px] text-black/40 truncate mt-0.5">
                      {influencerData.instagram_handle ? `@${influencerData.instagram_handle}` : 'Not connected'}
                    </p>
                  </div>
                  {influencerData.instagram_handle && (
                    <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-semibold px-2.5 py-1">
                      <Check className="w-3 h-3" strokeWidth={3} /> Connected
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-black/15 shrink-0 transition-all duration-200 group-hover:text-black/40 group-hover:translate-x-0.5" strokeWidth={2.5} />
                </div>

                {/* TikTok */}
                <div
                  onClick={() =>
                    startEditField(
                      'tiktok_handle',
                      influencerData.tiktok_handle || ''
                    )
                  }

                  
                  className="group flex w-full items-center gap-3.5 py-3 px-2 -mx-2 rounded-2xl cursor-pointer transition-all duration-200 hover:bg-black/[0.025] active:scale-[0.98] [-webkit-tap-highlight-color:transparent]"
                >

              <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                <Music2
                  className="w-[18px] h-[18px] text-[#25F4EE]"
                  strokeWidth={2}
                />
              </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-black tracking-tight">TikTok</p>
                    <p className="text-[13px] text-black/40 truncate mt-0.5">
                      {influencerData.tiktok_handle ? `@${influencerData.tiktok_handle}` : 'Not connected'}
                    </p>
                  </div>
                  {influencerData.tiktok_handle && (
                    <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-semibold px-2.5 py-1">
                      <Check className="w-3 h-3" strokeWidth={3} /> Connected
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-black/15 shrink-0 transition-all duration-200 group-hover:text-black/40 group-hover:translate-x-0.5" strokeWidth={2.5} />
                </div>

                {/* Email */}
                <div className="flex w-full items-center gap-3.5 py-3 px-2 -mx-2 rounded-2xl">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                    <Mail className="w-[18px] h-[18px] text-white" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-black tracking-tight">Email</p>
                    <p className="text-[13px] text-black/40 truncate mt-0.5">{influencerData.email || user?.email}</p>
                  </div>
                </div>

                {/* Tasks Completed */}
                <div className="group flex w-full items-center gap-3.5 py-3 px-2 -mx-2 rounded-2xl cursor-pointer transition-all duration-200 hover:bg-black/[0.025] active:scale-[0.98] [-webkit-tap-highlight-color:transparent]">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-500 flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                    <ClipboardCheck className="w-[18px] h-[18px] text-white" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-bold text-black tracking-tight">Tasks Completed</p>
                    <p className="text-[13px] text-black/40 mt-0.5">
                      {completedTaskCount} {completedTaskCount === 1 ? 'task' : 'tasks'}
                    </p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>


          {/* Rewards Alert - only show when active vouchers exist */}
          {activeVoucherCount > 0 && (
            <Card className="rounded-2xl md:rounded-xl border border-purple-200/60 bg-gradient-to-br from-purple-50/80 via-pink-50/50 to-orange-50/40 shadow-sm lg:col-span-2 transition-all hover:shadow-md">
              <CardContent className="flex items-center gap-4 py-4 px-4 sm:px-6">
                <div className="w-10 h-10 shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-sm">
                  <Gift className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-black">
                    You have <span className="text-purple-600">{activeVoucherCount}</span> approved reward{activeVoucherCount !== 1 ? 's' : ''} waiting 🎉
                  </p>
                  <p className="text-xs text-black/50 mt-0.5">Go to your rewards to redeem {activeVoucherCount === 1 ? 'it' : 'them'}</p>
                </div>
                <Button
                  onClick={() => navigate('/rewards')}
                  size="sm"
                  className="shrink-0 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs px-4"
                >
                  View Rewards
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Account Status */}
          <Card className="hidden sm:block rounded-2xl md:rounded-xl border border-black/5 md:border-black/10 bg-white shadow-sm md:shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-black/20">
            <div className="rounded-t-2xl md:rounded-t-xl bg-gray-50/70 border-b border-black/5 md:border-black/10 px-4 py-2.5 sm:py-3 hover:bg-gray-100 transition-colors">
              <h3 className="text-sm sm:text-base font-semibold text-black">Account Status</h3>
            </div>
            <CardContent className="space-y-4 sm:space-y-6 pt-3 sm:pt-6 px-3 sm:px-6">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 p-3 sm:p-4 text-xs sm:text-sm">
                <p className="font-medium flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  Account Active — you have full access to browse and submit tasks.
                </p>
              </div>
              <div className="space-y-2 text-xs sm:text-sm text-gray-600">
                <div className="flex justify-between py-1.5 border-b border-black/5">
                  <span className="text-gray-500">Total Submissions</span>
                  <span className="font-semibold text-black">{submissions.length}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-black/5">
                  <span className="text-gray-500">Pending</span>
                  <span className="font-semibold text-black">{submissions.filter(s => s.status === 'pending').length}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-gray-500">Approved</span>
                  <span className="font-semibold text-black">{submissions.filter(s => s.status === 'approved').length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ambassador Section (only renders for ambassadors) */}
        <div className="mt-5 sm:mt-8">
          <AmbassadorSection />
        </div>


       {/* Invite friends */}
<div className="relative mt-5 overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 p-5 shadow-[0_14px_34px_rgba(168,85,247,0.28)]">

{/* subtle decorative glow */}
<div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
    <div className="pointer-events-none absolute -left-12 -bottom-16 h-36 w-36 rounded-full bg-white/10 blur-2xl" />

    <div className="relative">
      <h3 className="text-[20px] font-bold text-white leading-snug">
        Viralist is better with friends
      </h3>

      <p className="mt-2 text-[14px] leading-relaxed text-white/85">
        Invite your friends to post together, discover local spots, and redeem rewards.
      </p>
    </div>

    <button
      type="button"
      onClick={handleInviteFriends}
      className="relative mt-5 flex h-12 w-full items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-md text-[14px] font-bold text-white shadow-sm active:scale-[0.98] transition-all hover:bg-white/30"

    >
      Invite Friends
    </button>

    </div>


        {/* My Submissions Section */}
        <Card className="mt-5 sm:mt-8 rounded-2xl md:rounded-xl border border-black/5 md:border-black/10 bg-white shadow-sm md:shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-black/20">
          <div className="rounded-t-2xl md:rounded-t-xl bg-gray-50/70 border-b border-black/5 md:border-black/10 px-4 py-2.5 sm:py-3 hover:bg-gray-100 transition-colors">
            <h3 className="text-sm sm:text-base font-semibold text-black">My Submissions</h3>
          </div>
          <div className="border-t border-gray-200 mt-2 pt-2">
            <CardContent className="pt-3 sm:pt-6 px-3 sm:px-6">
              {loadingSubmissions ? (
                <div className="text-center py-8 sm:py-12">
                  <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-4 border-purple-200 border-t-purple-500 mx-auto"></div>
                  <p className="font-sans text-black mt-3 sm:mt-4 text-sm">Loading submissions...</p>
                </div>
              ) : (
                <Tabs defaultValue="pending" className="w-full">
                  <TabsList className="rounded-full bg-gray-100 p-1">
                    <TabsTrigger 
                      value="pending"
                      className="text-[11px] md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full transition data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-orange-400 data-[state=active]:text-white hover:bg-gray-200"
                    >
                      Pending ({pendingSubmissions.length})
                    </TabsTrigger>
                    <TabsTrigger 
                      value="approved"
                      className="text-[11px] md:text-sm px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full transition data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-orange-400 data-[state=active]:text-white hover:bg-gray-200"
                    >
                      Approved Today ({approvedSubmissions.length})
                    </TabsTrigger>
                  </TabsList>
                
                <TabsContent value="pending" className="space-y-4 sm:space-y-6 mt-4 sm:mt-8">
                  {pendingSubmissions.length === 0 ? (
                    <div className="text-center py-8 sm:py-16">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                        <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500" />
                      </div>
                      <p className="text-base sm:text-lg font-semibold font-sans text-black">No submissions yet</p>
                      <p className="text-xs sm:text-sm mt-1 sm:mt-2 font-sans text-black/60 max-w-xs mx-auto">Complete your first task to start earning rewards</p>
                      <Button
                        onClick={() => navigate('/businesses')}
                        className="mt-5 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 hover:opacity-90 text-white px-6 shadow-md active:scale-95 transition"
                      >
                        Browse Tasks
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-2.5 sm:gap-4">
                      {pendingSubmissions.map((submission) => {
                        if (!submission.tasks) {
                          return null;
                        }
                        
                        return (
                          <Card 
                            key={submission.id} 
                            className="rounded-2xl shadow-sm border border-black/5 bg-white cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] max-md:rounded-xl max-md:border-l-0 max-md:border-t-2 max-md:border-t-yellow-400 md:border-l-4 md:border-l-yellow-400"
                            onClick={() => handleSubmissionClick(submission)}
                          >
                            <CardContent className="p-4 sm:p-6">
                              {/* Mobile compact layout */}
                              <div className="md:hidden">
                                <h4 className="text-[13px] font-semibold text-black line-clamp-2 leading-snug mb-1.5">{submission.tasks.title}</h4>
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-[11px] text-gray-600 truncate max-w-[55%]">{submission.tasks.businesses?.business_name || 'Unknown Business'}</p>
                                  <p className="text-[10px] text-gray-400">{new Date(submission.submitted_at).toLocaleDateString()}</p>
                                </div>
                                <div className="flex items-center gap-1.5 mb-3">
                                  <Badge className="bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium flex items-center space-x-1 text-[10px]">
                                    <Clock className="w-2.5 h-2.5" />
                                    <span>Pending</span>
                                  </Badge>
                                  <span 
                                    className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700 truncate max-w-[160px]"
                                    aria-label={getRewardAriaLabel(submission.tasks)}
                                  >
                                    {formatRewardDisplay(submission.tasks)}
                                  </span>
                                </div>
                                <div className="flex justify-end">
                                  <span className="text-[12px] font-medium text-violet-600 min-h-[44px] flex items-center">
                                    View details →
                                  </span>
                                </div>
                              </div>
                              {/* Desktop layout */}
                              <div className="hidden md:block">
                                <div className="flex items-start justify-between mb-4">
                                  <div className="flex-1">
                                    <h4 className="text-base font-semibold text-black mb-1 hover:text-violet-600">{submission.tasks.title}</h4>
                                    <p className="text-xs text-gray-600">{submission.tasks.businesses?.business_name || 'Unknown Business'}</p>
                                    <p className="text-xs text-gray-600 mt-1">Submitted: {new Date(submission.submitted_at).toLocaleDateString()}</p>
                                  </div>
                                  <div className="flex flex-col items-end space-y-2">
                                    <Badge className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full font-medium flex items-center space-x-1 text-xs">
                                      <Clock className="w-3 h-3" />
                                      <span>Pending</span>
                                    </Badge>
                                    <span 
                                      className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-200"
                                      aria-label={getRewardAriaLabel(submission.tasks)}
                                    >
                                      {formatRewardDisplay(submission.tasks)}
                                    </span>
                                  </div>
                                </div>
                                <div className="h-9 rounded-full text-sm bg-gradient-to-r from-violet-500 to-orange-400 text-white flex items-center justify-center transition hover:opacity-90 hover:scale-[1.01] cursor-pointer">
                                  Click to view details
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>
                
                <TabsContent value="approved" className="space-y-4 sm:space-y-6 mt-4 sm:mt-8">
                  <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6 flex items-center space-x-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r from-blue-400 to-cyan-400 flex items-center justify-center shrink-0">
                      <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <p className="text-blue-800 text-xs sm:text-sm font-medium font-sans">Only tasks approved today are shown here</p>
                  </div>
                  
                  {approvedSubmissions.length === 0 ? (
                    <div className="text-center py-8 sm:py-16">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-8 h-8 sm:w-10 sm:h-10 text-green-500" />
                      </div>
                      <p className="text-base sm:text-lg font-semibold font-sans text-black">No approvals yet today</p>
                      <p className="text-xs sm:text-sm mt-1 sm:mt-2 font-sans text-black/60 max-w-xs mx-auto">Submit more tasks to grow your approved posts</p>
                      <Button
                        onClick={() => navigate('/businesses')}
                        className="mt-5 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 hover:opacity-90 text-white px-6 shadow-md active:scale-95 transition"
                      >
                        Browse Tasks
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-2.5 sm:gap-4">
                      {approvedSubmissions.map((submission) => {
                        if (!submission.tasks) {
                          return null;
                        }
                        
                        return (
                          <Card 
                            key={submission.id} 
                            className="rounded-2xl shadow-sm border border-black/5 bg-white cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] max-md:rounded-xl max-md:border-l-0 max-md:border-t-2 max-md:border-t-green-400 md:border-l-4 md:border-l-green-400"
                            onClick={() => handleSubmissionClick(submission)}
                          >
                            <CardContent className="p-4 sm:p-6">
                              {/* Mobile compact layout */}
                              <div className="md:hidden">
                                <h4 className="text-[13px] font-semibold text-black line-clamp-2 leading-snug mb-1.5">{submission.tasks.title}</h4>
                                <div className="flex items-center justify-between mb-2">
                                  <p className="text-[11px] text-gray-600 truncate max-w-[55%]">{submission.tasks.businesses?.business_name || 'Unknown Business'}</p>
                                  <p className="text-[10px] text-gray-400">{new Date(submission.submitted_at).toLocaleDateString()}</p>
                                </div>
                                <div className="flex items-center gap-1.5 mb-3">
                                  <Badge className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium flex items-center space-x-1 text-[10px]">
                                    <CheckCircle className="w-2.5 h-2.5" />
                                    <span>Approved</span>
                                  </Badge>
                                  <span 
                                    className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-700 truncate max-w-[160px]"
                                    aria-label={getRewardAriaLabel(submission.tasks)}
                                  >
                                    {formatRewardDisplay(submission.tasks)}
                                  </span>
                                </div>
                                <div className="flex justify-end">
                                  <span className="text-[12px] font-medium text-violet-600 min-h-[44px] flex items-center">
                                    View details →
                                  </span>
                                </div>
                              </div>
                              {/* Desktop layout */}
                              <div className="hidden md:block">
                                <div className="flex items-start justify-between mb-4">
                                  <div className="flex-1">
                                    <h4 className="text-base font-semibold text-black mb-1 hover:text-violet-600">{submission.tasks.title}</h4>
                                    <p className="text-xs text-gray-600">{submission.tasks.businesses?.business_name || 'Unknown Business'}</p>
                                    <p className="text-xs text-gray-600 mt-1">Completed: {new Date(submission.submitted_at).toLocaleDateString()}</p>
                                  </div>
                                  <div className="flex flex-col items-end space-y-2">
                                    <Badge className="bg-green-100 text-green-800 px-3 py-1 rounded-full font-medium flex items-center space-x-1 text-xs">
                                      <CheckCircle className="w-3 h-3" />
                                      <span>Approved</span>
                                    </Badge>
                                    <span 
                                      className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-200"
                                      aria-label={getRewardAriaLabel(submission.tasks)}
                                    >
                                      {formatRewardDisplay(submission.tasks)}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex gap-3">
                                  <div className="flex-1 h-9 rounded-full text-sm bg-gradient-to-r from-violet-500 to-orange-400 text-white flex items-center justify-center transition hover:opacity-90 hover:scale-[1.01] cursor-pointer">
                                    View details
                                  </div>
                                  {submission.proof_url && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      asChild
                                      className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-black hover:bg-gray-100 hover:border-black/20 focus-visible:ring-2 focus-visible:ring-black/20"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      <a
                                        href={submission.proof_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      >
                                        <ExternalLink className="w-4 h-4 mr-2" />
                                        View Post
                                      </a>
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>
                </Tabs>
              )}
            </CardContent>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
