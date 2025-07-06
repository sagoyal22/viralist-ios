import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useUserType } from '@/hooks/useUserType';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { userType, businessData } = useUserType();

  const handleSignOut = async () => {
    console.log('Navigation: Signing out user');
    try {
      await signOut();
      // Navigation will be handled by the auth state change in useAuth
    } catch (error) {
      console.error('Sign out error:', error);
      // Force redirect on error
      window.location.href = '/';
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

  const handleGetStarted = () => {
    if (user) {
      if (userType === 'business' && businessData) {
        window.location.href = `/business/${businessData.id}/dashboard`;
      } else {
        window.location.href = '/businesses';
      }
    } else {
      window.location.href = '/signup?type=influencer';
    }
  };

  return (
    <nav className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-2xl font-bold text-gradient">
              Viralist
            </Link>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-pink-600"
            >
              <Link to="/">
                <Home className="w-4 h-4 mr-2" />
                Home
              </Link>
            </Button>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <button 
                onClick={() => scrollToSection('features')}
                className="text-gray-600 hover:text-pink-600 transition-colors"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="text-gray-600 hover:text-pink-600 transition-colors"
              >
                How It Works
              </button>
              <button 
                onClick={() => scrollToSection('community')}
                className="text-gray-600 hover:text-pink-600 transition-colors"
              >
                Community
              </button>
            </div>
          </div>

          <div className="hidden md:block">
            <div className="ml-4 flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  <Button 
                    onClick={handleGetStarted}
                    className="bg-gradient-primary hover:opacity-90"
                  >
                    Dashboard
                  </Button>
                  <Button 
                    onClick={handleSignOut}
                    variant="outline"
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Button 
                    asChild
                    variant="ghost"
                  >
                    <Link to="/auth">Sign In</Link>
                  </Button>
                  <Button 
                    onClick={handleGetStarted}
                    className="bg-gradient-primary hover:opacity-90"
                  >
                    Start as Influencer
                  </Button>
                  <Button 
                    asChild
                    variant="outline"
                    className="ml-2"
                  >
                    <Link to="/signup?type=business">Join as Business</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-pink-600 transition-colors"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
              <Button 
                asChild
                variant="ghost"
                className="w-full justify-start"
              >
                <Link to="/">
                  <Home className="w-4 h-4 mr-2" />
                  Home
                </Link>
              </Button>
              <button 
                onClick={() => scrollToSection('features')}
                className="block px-3 py-2 text-gray-600 hover:text-pink-600 transition-colors"
              >
                Features
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="block px-3 py-2 text-gray-600 hover:text-pink-600 transition-colors"
              >
                How It Works
              </button>
              <button 
                onClick={() => scrollToSection('community')}
                className="block px-3 py-2 text-gray-600 hover:text-pink-600 transition-colors"
              >
                Community
              </button>
              <div className="pt-2 space-y-2">
                {user ? (
                  <>
                    <Button 
                      onClick={handleGetStarted}
                      className="w-full bg-gradient-primary hover:opacity-90"
                    >
                      Dashboard
                    </Button>
                    <Button 
                      onClick={handleSignOut}
                      variant="outline"
                      className="w-full"
                    >
                      Sign Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      asChild
                      variant="ghost"
                      className="w-full"
                    >
                      <Link to="/auth">Sign In</Link>
                    </Button>
                    <Button 
                      onClick={handleGetStarted}
                      className="w-full bg-gradient-primary hover:opacity-90"
                    >
                      Start as Influencer
                    </Button>
                    <Button 
                      asChild
                      variant="outline"
                      className="w-full"
                    >
                      <Link to="/signup?type=business">Join as Business</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
