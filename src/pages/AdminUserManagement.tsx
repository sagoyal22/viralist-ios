
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AdminHeader } from '@/components/admin/AdminHeader';
import AdminRoute from '@/components/admin/AdminRoute';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Trash2, Users, Building, AlertTriangle } from 'lucide-react';

interface UserData {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string;
  influencer?: {
    full_name: string;
    instagram_handle: string;
    tiktok_handle: string;
    verification_status: string;
    is_verified: boolean;
  };
  business?: {
    business_name: string;
    industry: string;
    is_active: boolean;
  };
}

const AdminUserManagement = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      console.log('AdminUserManagement: Starting to fetch users with associated data...');
      setLoading(true);
      
      // Get all influencers with user data
      const { data: influencers, error: influencersError } = await supabase
        .from('influencers')
        .select('user_id, full_name, instagram_handle, tiktok_handle, verification_status, is_verified');

      if (influencersError) {
        console.error('AdminUserManagement: Error fetching influencers:', influencersError);
      } else {
        console.log('AdminUserManagement: Influencers data:', influencers);
      }

      // Get all businesses with user data
      const { data: businesses, error: businessesError } = await supabase
        .from('businesses')
        .select('user_id, business_name, industry, is_active');

      if (businessesError) {
        console.error('AdminUserManagement: Error fetching businesses:', businessesError);
      } else {
        console.log('AdminUserManagement: Businesses data:', businesses);
      }

      // Try to get auth users - this might fail if we don't have admin privileges
      let authUsers: any[] = [];
      try {
        const { data: authData, error: usersError } = await supabase.auth.admin.listUsers();
        
        if (usersError) {
          console.error('AdminUserManagement: Error fetching auth users (expected if not service role):', usersError);
          
          // Fallback: create synthetic user data from influencers and businesses
          const allUserIds = new Set([
            ...(influencers?.map(i => i.user_id) || []),
            ...(businesses?.map(b => b.user_id) || [])
          ]);

          authUsers = Array.from(allUserIds).map(userId => ({
            id: userId,
            email: 'Email not accessible',
            created_at: new Date().toISOString(),
            last_sign_in_at: null
          }));

          console.log('AdminUserManagement: Using fallback user data:', authUsers);
        } else {
          authUsers = authData.users || [];
          console.log('AdminUserManagement: Auth users data:', authUsers);
        }
      } catch (error) {
        console.error('AdminUserManagement: Auth users fetch failed, using fallback:', error);
        
        // Fallback approach
        const allUserIds = new Set([
          ...(influencers?.map(i => i.user_id) || []),
          ...(businesses?.map(b => b.user_id) || [])
        ]);

        authUsers = Array.from(allUserIds).map(userId => ({
          id: userId,
          email: 'Email not accessible',
          created_at: new Date().toISOString(),
          last_sign_in_at: null
        }));
      }

      // Combine the data
      const combinedUsers: UserData[] = authUsers.map(user => {
        const influencer = influencers?.find(inf => inf.user_id === user.id);
        const business = businesses?.find(biz => biz.user_id === user.id);

        return {
          id: user.id,
          email: user.email || 'Email not accessible',
          created_at: user.created_at,
          last_sign_in_at: user.last_sign_in_at || '',
          influencer: influencer || undefined,
          business: business || undefined,
        };
      });

      console.log('AdminUserManagement: Combined users data:', combinedUsers);
      console.log('AdminUserManagement: Total users loaded:', combinedUsers.length);
      
      setUsers(combinedUsers);
    } catch (error: any) {
      console.error('AdminUserManagement: Error in fetchUsers:', error);
      toast({
        title: "Error",
        description: "Failed to load users data. Check console for details.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      console.log('AdminUserManagement: Finished loading users');
    }
  };

  const deleteUser = async (userId: string, userEmail: string) => {
    try {
      setDeleting(userId);
      console.log('AdminUserManagement: Deleting user:', userId, userEmail);

      // Try to use Supabase Admin API to delete user
      try {
        const { error } = await supabase.auth.admin.deleteUser(userId);

        if (error) {
          console.error('AdminUserManagement: Error deleting user via admin API:', error);
          throw error;
        }

        toast({
          title: "User Deleted",
          description: `User ${userEmail} has been permanently deleted along with all associated data.`,
        });
      } catch (adminError) {
        console.error('AdminUserManagement: Admin delete failed, trying manual cleanup:', adminError);
        
        // Fallback: manually delete from our tables
        const { error: influencerError } = await supabase
          .from('influencers')
          .delete()
          .eq('user_id', userId);

        if (influencerError) {
          console.error('AdminUserManagement: Error deleting influencer:', influencerError);
        }

        const { error: businessError } = await supabase
          .from('businesses')
          .delete()
          .eq('user_id', userId);

        if (businessError) {
          console.error('AdminUserManagement: Error deleting business:', businessError);
        }

        toast({
          title: "Partial Delete",
          description: `Removed ${userEmail} from local tables. User may still exist in auth system.`,
          variant: "destructive"
        });
      }

      // Refresh the users list
      fetchUsers();
    } catch (error: any) {
      console.error('AdminUserManagement: Deletion error:', error);
      toast({
        title: "Error",
        description: `Failed to delete user: ${error.message}`,
        variant: "destructive"
      });
    } finally {
      setDeleting(null);
    }
  };

  const filteredUsers = users.filter(user => {
    if (activeTab === 'influencers') return user.influencer;
    if (activeTab === 'businesses') return user.business;
    return true;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <AdminHeader />
        <div className="flex items-center justify-center pt-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading user data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminRoute>
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
        <AdminHeader />
        <div className="max-w-7xl mx-auto p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gradient mb-2">User Management</h1>
            <p className="text-gray-600">Manage and delete user accounts with complete data cleanup</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">All Users ({users.length})</TabsTrigger>
              <TabsTrigger value="influencers">Influencers ({users.filter(u => u.influencer).length})</TabsTrigger>
              <TabsTrigger value="businesses">Businesses ({users.filter(u => u.business).length})</TabsTrigger>
            </TabsList>

            <TabsContent value={activeTab}>
              <div className="space-y-4">
                {filteredUsers.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-8">
                      <p className="text-gray-500">No users found</p>
                    </CardContent>
                  </Card>
                ) : (
                  filteredUsers.map((user) => (
                    <Card key={user.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center space-x-3">
                            {user.influencer && <Users className="w-5 h-5 text-pink-600" />}
                            {user.business && <Building className="w-5 h-5 text-blue-600" />}
                            <span>{user.email}</span>
                            {user.influencer?.is_verified && (
                              <Badge variant="default" className="bg-green-100 text-green-800">
                                Verified
                              </Badge>
                            )}
                            {user.business?.is_active && (
                              <Badge variant="default" className="bg-blue-100 text-blue-800">
                                Active Business
                              </Badge>
                            )}
                          </CardTitle>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                disabled={deleting === user.id}
                              >
                                {deleting === user.id ? (
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                ) : (
                                  <>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete User
                                  </>
                                )}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle className="flex items-center">
                                  <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                                  Permanently Delete User
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete <strong>{user.email}</strong> and ALL associated data including:
                                  <ul className="list-disc list-inside mt-2 space-y-1">
                                    {user.influencer && (
                                      <>
                                        <li>Influencer profile ({user.influencer.full_name})</li>
                                        <li>Instagram handle: @{user.influencer.instagram_handle}</li>
                                        {user.influencer.tiktok_handle && <li>TikTok handle: @{user.influencer.tiktok_handle}</li>}
                                        <li>All task submissions</li>
                                      </>
                                    )}
                                    {user.business && (
                                      <>
                                        <li>Business profile ({user.business.business_name})</li>
                                        <li>All business tasks</li>
                                        <li>Analytics data</li>
                                      </>
                                    )}
                                    <li>Verification records</li>
                                    <li>All other associated data</li>
                                  </ul>
                                  <p className="mt-2 font-semibold text-red-600">
                                    This action cannot be undone. The email and handles will become available for reuse.
                                  </p>
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteUser(user.id, user.email)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete Permanently
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                        <CardDescription>
                          User ID: {user.id}
                          <br />
                          Created: {new Date(user.created_at).toLocaleDateString()}
                          {user.last_sign_in_at && (
                            <>
                              <br />
                              Last Sign In: {new Date(user.last_sign_in_at).toLocaleDateString()}
                            </>
                          )}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {user.influencer && (
                            <div className="p-4 bg-pink-50 rounded-lg">
                              <h4 className="font-medium text-pink-800 mb-2">Influencer Profile</h4>
                              <div className="space-y-1 text-sm">
                                <p><strong>Name:</strong> {user.influencer.full_name}</p>
                                <p><strong>Instagram:</strong> @{user.influencer.instagram_handle}</p>
                                {user.influencer.tiktok_handle && (
                                  <p><strong>TikTok:</strong> @{user.influencer.tiktok_handle}</p>
                                )}
                                <p><strong>Status:</strong> {user.influencer.verification_status}</p>
                              </div>
                            </div>
                          )}
                          {user.business && (
                            <div className="p-4 bg-blue-50 rounded-lg">
                              <h4 className="font-medium text-blue-800 mb-2">Business Profile</h4>
                              <div className="space-y-1 text-sm">
                                <p><strong>Name:</strong> {user.business.business_name}</p>
                                <p><strong>Industry:</strong> {user.business.industry}</p>
                                <p><strong>Status:</strong> {user.business.is_active ? 'Active' : 'Inactive'}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AdminRoute>
  );
};

export default AdminUserManagement;
