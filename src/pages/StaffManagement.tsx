import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import BusinessHeader from '@/components/BusinessHeader';
import { Users, Plus, Trash2, Mail, CheckCircle, Clock, XCircle } from 'lucide-react';
import { z } from 'zod';

const staffSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
});

interface StaffMember {
  id: string;
  name: string;
  email: string;
  status: string;
  invited_at: string;
  activated_at: string | null;
}

const StaffManagement = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [business, setBusiness] = useState<any>(null);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    fetchData();
  }, [user, businessId]);

  const fetchData = async () => {
    try {
      const [{ data: biz, error: bizErr }, { data: staffData, error: staffErr }] = await Promise.all([
        supabase.from('businesses').select('*').eq('id', businessId).eq('user_id', user!.id).single(),
        supabase.from('business_staff').select('*').eq('business_id', businessId!).neq('status', 'removed').order('created_at', { ascending: false }),
      ]);
      if (bizErr) throw bizErr;
      setBusiness(biz);
      setStaff((staffData as StaffMember[]) || []);
    } catch (error) {
      console.error('Error:', error);
      navigate('/businesses');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = staffSchema.safeParse({ name, email });
    if (!parsed.success) {
      toast({ title: "Validation Error", description: parsed.error.errors[0].message, variant: "destructive" });
      return;
    }

    setAdding(true);
    try {
      // Check if this email was previously removed for this business
      const { data: existing } = await supabase
        .from('business_staff')
        .select('*')
        .eq('business_id', businessId!)
        .eq('email', parsed.data.email)
        .eq('status', 'removed')
        .maybeSingle();

      let newStaff: any;

      if (existing) {
        // Re-invite the previously removed staff member with a new token
        const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().replace(/-/g, '');
        const { data: updated, error } = await supabase
          .from('business_staff')
          .update({
            name: parsed.data.name,
            status: 'invited',
            invite_token: token,
            user_id: null,
            activated_at: null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id)
          .select()
          .single();
        if (error) throw error;
        newStaff = updated;
      } else {
        // Insert new staff record
        const { data: inserted, error } = await supabase
          .from('business_staff')
          .insert({ business_id: businessId!, name: parsed.data.name, email: parsed.data.email })
          .select()
          .single();

        if (error) {
          if (error.message.includes('duplicate')) {
            toast({ title: "Already Added", description: "This email is already on your staff list.", variant: "destructive" });
          } else if (error.message.includes('Maximum')) {
            toast({ title: "Staff Limit Reached", description: "You can have up to 10 staff members.", variant: "destructive" });
          } else {
            throw error;
          }
          return;
        }
        newStaff = inserted;
      }

      // Send invite email
      await supabase.functions.invoke('send-staff-invite', {
        body: {
          staffName: parsed.data.name,
          staffEmail: parsed.data.email,
          businessId,
          inviteToken: (newStaff as any).invite_token,
        },
      });

      toast({ title: "Staff Invited!", description: `Invitation sent to ${parsed.data.email}` });
      setName('');
      setEmail('');
      setShowForm(false);
      fetchData();
    } catch (error: any) {
      console.error('Error adding staff:', error);
      toast({ title: "Error", description: "Failed to add staff member.", variant: "destructive" });
    } finally {
      setAdding(false);
    }
  };

  const handleRemoveStaff = async (staffId: string, staffName: string) => {
    if (!confirm(`Remove ${staffName} from your staff?`)) return;
    try {
      const { error } = await supabase
        .from('business_staff')
        .update({ status: 'removed', updated_at: new Date().toISOString() })
        .eq('id', staffId);
      if (error) throw error;
      toast({ title: "Staff Removed", description: `${staffName} has been removed.` });
      fetchData();
    } catch (error) {
      console.error('Error removing staff:', error);
      toast({ title: "Error", description: "Failed to remove staff member.", variant: "destructive" });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'invited':
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100"><Clock className="w-3 h-3 mr-1" />Invited</Badge>;
      default:
        return <Badge variant="secondary"><XCircle className="w-3 h-3 mr-1" />{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-2 border-pink-500 border-t-transparent" /></div>;
  }

  if (!business) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="max-w-[800px] mx-auto px-6 py-10">
        <BusinessHeader business={business} onBack={() => navigate(`/business/${businessId}/dashboard`)} />

        <Card className="rounded-2xl border border-white/20 bg-white/80 backdrop-blur-sm shadow-lg">
         
        <CardHeader className="flex flex-row items-center justify-between gap-2 px-5 py-5">
              <CardTitle className="flex items-center gap-1.5 text-gray-800 font-bold text-[18px] leading-tight">
                <Users className="w-4 h-4 shrink-0" />
                Staff Members ({staff.length}/10)
              </CardTitle>

              {staff.length < 10 && (
                <Button
                  onClick={() => setShowForm(!showForm)}
                  size="sm"
                  className="shrink-0 h-8 px-3 text-[12px] rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 hover:opacity-90 text-white"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Add Staff
                </Button>
              )}
    </CardHeader>
          <CardContent className="space-y-4">
            {showForm && (
              <form onSubmit={handleAddStaff} className="p-4 bg-gray-50 rounded-xl space-y-3 border border-gray-200">
                <div className="space-y-2">
                  <Label htmlFor="staffName">Staff Name</Label>
                  <Input id="staffName" placeholder="Enter name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="staffEmail">Email Address</Label>
                  <Input id="staffEmail" type="email" placeholder="staff@example.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={255} />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={adding} className="rounded-full bg-gradient-to-r from-pink-500 to-purple-500 text-white">
                    {adding ? 'Sending Invite...' : 'Send Invite'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-full">Cancel</Button>
                </div>
              </form>
            )}

            {staff.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No staff members yet. Add staff to help redeem rewards.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {staff.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-400 to-purple-400 flex items-center justify-center text-white font-bold text-sm">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">{member.name}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Mail className="w-3 h-3" />{member.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusBadge(member.status)}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveStaff(member.id, member.name)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StaffManagement;
