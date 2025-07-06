
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { Button } from '@/components/ui/button';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Users, FileText, Building } from 'lucide-react';

export const AdminHeader = () => {
  const { signOutAdmin } = useAdminAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: Shield },
    { path: '/admin/verification', label: 'Influencer Verification', icon: Users },
    { path: '/admin/submissions', label: 'Task Submissions', icon: FileText },
    { path: '/admin/businesses', label: 'Business Management', icon: Building },
  ];

  const handleSignOut = async () => {
    console.log('Admin signing out');
    try {
      await signOutAdmin();
      // Navigate to homepage instead of non-existent admin login page
      navigate('/');
    } catch (error) {
      console.error('Error signing out admin:', error);
      // On error, still navigate to homepage
      navigate('/');
    }
  };

  return (
    <div className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-bold text-gradient">Viralist Admin</h1>
            <nav className="flex space-x-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-pink-100 text-pink-700'
                        : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
          <Button onClick={handleSignOut} variant="outline">
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
};
