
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
      <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2 sm:space-x-3">
              <img 
                src="/lovable-uploads/62e67f88-de3b-4384-bcb6-6ce68bf91e91.png" 
                alt="Viralist Logo" 
                className="h-8 w-8 sm:h-10 sm:w-10 max-w-full h-auto object-contain"
              />
              <span className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                Viralist
              </span>
            </Link>
          </div>

          <div className="hidden md:block">
            <div className="ml-4 flex items-center space-x-3 lg:space-x-4">
              <Link 
                to="/help"
                className="text-gray-700 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:bg-clip-text hover:text-transparent font-medium transition-all duration-300 text-sm lg:text-base"
              >
                Help
              </Link>
              {user ? (
                <div className="flex items-center space-x-2 lg:space-x-4">
                  <Button 
                    onClick={handleGetStarted}
                    size="sm"
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium px-4 lg:px-8 py-2 lg:py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full text-sm lg:text-base"
                  >
                    Dashboard
                  </Button>
                  <Button 
                    onClick={handleSignOut}
                    size="sm"
                    disabled={isSigningOut}
                    className="border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-4 lg:px-8 py-2 lg:py-4 transition-all duration-300 rounded-full text-sm lg:text-base"
                  >
                    {isSigningOut ? 'Signing Out...' : 'Sign Out'}
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2 lg:space-x-4">
                  <Button 
                    asChild
                    size="sm"
                    className="border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-3 lg:px-8 py-2 lg:py-4 transition-all duration-300 rounded-full text-sm lg:text-base"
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
                    size="sm"
                    className="bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-3 lg:px-8 py-2 lg:py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full text-sm lg:text-base"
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
                    size="sm"
                    className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-medium px-3 lg:px-8 py-2 lg:py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full text-sm lg:text-base"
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
              className="text-gray-600 hover:text-gray-900 transition-colors p-2"
              aria-label="Toggle mobile menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {isMenuOpen && (
          <div className="md:hidden fixed inset-0 top-14 sm:top-16 bg-white z-50 overflow-y-auto">
            <div className="px-4 pt-4 pb-6 space-y-4 bg-white border-t">
              <Link 
                to="/help"
                className="block px-3 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-purple-500 hover:to-pink-500 hover:bg-clip-text hover:text-transparent font-medium transition-all duration-300 text-lg"
                onClick={() => setIsMenuOpen(false)}
              >
                Help
              </Link>
              <div className="pt-2 space-y-3">
                {user ? (
                  <>
                    <Button 
                      onClick={() => {
                        handleGetStarted();
                        setIsMenuOpen(false);
                      }}
                      size="lg"
                      className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full text-lg"
                    >
                      Dashboard
                    </Button>
                    <Button 
                      onClick={() => {
                        handleSignOut();
                        setIsMenuOpen(false);
                      }}
                      size="lg"
                      className="w-full border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-8 py-4 transition-all duration-300 rounded-full text-lg"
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
                      className="w-full border-2 border-purple-200 bg-white hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 hover:border-purple-300 text-gray-700 font-medium px-8 py-4 transition-all duration-300 rounded-full text-lg"
                    >
                      <Link 
                        to="/auth" 
                        className="no-underline"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Sign In
                      </Link>
                    </Button>
                    <Button 
                      asChild
                      size="lg"
                      className="w-full bg-gradient-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full text-lg"
                    >
                      <Link 
                        to="/auth?type=influencer" 
                        className="no-underline"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Start as Influencer
                      </Link>
                    </Button>
                    <Button 
                      asChild
                      size="lg"
                      className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-medium px-8 py-4 transition-all duration-300 shadow-lg hover:shadow-xl rounded-full text-lg"
                    >
                      <Link 
                        to="/auth?type=business" 
                        className="no-underline font-medium"
                        onClick={() => setIsMenuOpen(false)}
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
