
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useUserType } from '@/hooks/useUserType';
import { Link, useNavigate } from 'react-router-dom';

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { user, signOut } = useAuth();
  const { userType, businessData } = useUserType();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (user) {
      if (userType === 'business' && businessData) {
        window.location.href = `/business/${businessData.id}/dashboard`;
      } else {
        window.location.href = '/businesses';
      }
    } else {
      window.location.href = '/auth?type=influencer';
    }
  };

  const handleSignOut = async () => {
    if (isSigningOut) return;
    
    try {
      setIsSigningOut(true);
      console.log('Navigation: Starting sign out...');
      
      await signOut();
      
      console.log('Navigation: Sign out successful, redirecting...');
      // Force a complete page reload to clear all state
      window.location.href = '/';
      
    } catch (error) {
      console.error('Navigation: Error during sign out:', error);
      // Force redirect regardless of error
      window.location.href = '/';
    } finally {
      // Don't set isSigningOut to false here since we're redirecting
    }
  };

  return (
    <nav className="bg-white/95 backdrop-blur-sm shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3">
              <img 
                src="/lovable-uploads/62e67f88-de3b-4384-bcb6-6ce68bf91e91.png" 
                alt="Viralist Logo" 
                className="h-10 w-10"
              />
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                Viralist
              </span>
            </Link>
          </div>

          <div className="hidden md:block">
            <div className="ml-4 flex items-center space-x-4">
              <Link 
                to="/help"
                className="text-gray-700 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:bg-clip-text hover:text-transparent font-medium transition-all duration-300"
              >
                Help
              </Link>
              {user ? (
                <div className="flex items-center space-x-4">
                  <Button 
                    onClick={handleGetStarted}
                    size="lg"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full"
                  >
                    Dashboard
                  </Button>
                  <Button 
                    onClick={handleSignOut}
                    size="lg"
                    disabled={isSigningOut}
                    className="border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-8 py-4 transition-all duration-300 rounded-full"
                  >
                    {isSigningOut ? 'Signing Out...' : 'Sign Out'}
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <Button 
                    asChild
                    size="lg"
                    className="border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-8 py-4 transition-all duration-300 rounded-full"
                  >
                    <Link 
                      to="/auth" 
                      className="no-underline"
                    >
                      Sign In
                    </Link>
                  </Button>
                  <Button 
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full"
                  >
                    <Link 
                      to="/auth?type=influencer" 
                      className="no-underline"
                    >
                      Start as Influencer
                    </Link>
                  </Button>
                  <Button 
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full"
                  >
                    <Link 
                      to="/auth?type=business" 
                      className="no-underline"
                    >
                      Join as Business
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 hover:text-gray-900 transition-colors"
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
              <Link 
                to="/help"
                className="block px-3 py-2 text-gray-700 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:bg-clip-text hover:text-transparent font-medium transition-all duration-300"
              >
                Help
              </Link>
              <div className="pt-2 space-y-2">
                {user ? (
                  <>
                    <Button 
                      onClick={handleGetStarted}
                      size="lg"
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full"
                    >
                      Dashboard
                    </Button>
                    <Button 
                      onClick={handleSignOut}
                      size="lg"
                      className="w-full border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-8 py-4 transition-all duration-300 rounded-full"
                      disabled={isSigningOut}
                    >
                      {isSigningOut ? 'Signing Out...' : 'Sign Out'}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      asChild
                      size="lg"
                      className="w-full border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-8 py-4 transition-all duration-300 rounded-full"
                    >
                      <Link 
                        to="/auth" 
                        className="no-underline"
                      >
                        Sign In
                      </Link>
                    </Button>
                    <Button 
                      asChild
                      size="lg"
                      className="w-full bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full"
                    >
                      <Link 
                        to="/auth?type=influencer" 
                        className="no-underline"
                      >
                        Start as Influencer
                      </Link>
                    </Button>
                    <Button 
                      asChild
                      size="lg"
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full"
                    >
                      <Link 
                        to="/auth?type=business" 
                        className="no-underline font-medium"
                      >
                        Join as Business
                      </Link>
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
