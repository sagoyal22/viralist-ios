import { Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-10 md:py-16 px-5 sm:px-6 lg:px-8 pb-28 md:pb-16">
      <div className="max-w-7xl mx-auto w-full">
        
        {/* Mobile Layout */}
        <div className="md:hidden mb-8 space-y-8">
          {/* Brand */}
          <div>
            <div className="flex items-center space-x-3 mb-3">
              <img 
                src="/lovable-uploads/689ccfca-8b05-4cc9-920c-0cf4a204e074.png" 
                alt="Viralist Logo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-2xl font-bold">Viralist</span>
            </div>
            <p className="text-gray-400 text-sm mb-3">
              Connecting influencers with local businesses for authentic, rewarding partnerships.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.instagram.com/viralist.live/?utm_source=ig_web_button_share_sheet" 
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Viralist on Instagram"
              >
                <Instagram className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              </a>
            </div>
          </div>

          {/* Single Nav Column */}
          <div>
            <h4 className="text-base font-bold mb-3">For Influencers</h4>
            <ul className="space-y-2.5 text-gray-400 text-sm">
              <li><a href="/#how-it-works" className="hover:text-white transition-colors" aria-label="Navigate to How It Works section">How It Works</a></li>
              <li><a href="/#why-us" className="hover:text-white transition-colors" aria-label="Navigate to Why Us section">Why Us</a></li>
              <li><a href="/#business-insights" className="hover:text-white transition-colors" aria-label="Navigate to Insights section">Insights</a></li>
              <li><Link to="/help" className="hover:text-white transition-colors" aria-label="Navigate to FAQ page">FAQ</Link></li>
              <li><a href="/#contact" className="hover:text-white transition-colors" aria-label="Navigate to Contact section">Contact</a></li>
            </ul>
          </div>
        </div>

        {/* Desktop Layout */}
        <div className="hidden md:grid md:grid-cols-4 md:gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center space-x-3 mb-3">
              <img 
                src="/lovable-uploads/689ccfca-8b05-4cc9-920c-0cf4a204e074.png" 
                alt="Viralist Logo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-2xl font-bold">Viralist</span>
            </div>
            <p className="text-gray-400 text-sm mb-3">
              Connecting influencers with local businesses for authentic, rewarding partnerships.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.instagram.com/viralist.live/?utm_source=ig_web_button_share_sheet" 
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Viralist on Instagram"
              >
                <Instagram className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              </a>
            </div>
          </div>

          {/* For Influencers */}
          <div>
            <h4 className="text-lg font-bold mb-4">For Influencers</h4>
            <ul className="space-y-2.5 text-gray-400 text-sm">
              <li><a href="/#how-it-works" className="hover:text-white transition-colors" aria-label="Navigate to How It Works section">How It Works</a></li>
              <li><a href="/#why-viralist-works" className="hover:text-white transition-colors" aria-label="Navigate to What We Do section">What We Do</a></li>
            </ul>
          </div>

          {/* For Businesses */}
          <div>
            <h4 className="text-lg font-bold mb-4">For Businesses</h4>
            <ul className="space-y-2.5 text-gray-400 text-sm">
              <li><a href="/#why-viralist-works" className="hover:text-white transition-colors" aria-label="Navigate to What We Do section">What We Do</a></li>
              <li><a href="/#business-insights" className="hover:text-white transition-colors" aria-label="Navigate to Business Insights section">Business Insights</a></li>
              <li><a href="/#why-us" className="hover:text-white transition-colors" aria-label="Navigate to Why Us section">Why Us</a></li>
              <li><a href="/#contact" className="hover:text-white transition-colors" aria-label="Navigate to Contact Us section">Contact Us</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-lg font-bold mb-4">Support</h4>
            <ul className="space-y-2.5 text-gray-400 text-sm">
              <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
              <li><a href="/#contact" className="hover:text-white transition-colors" aria-label="Navigate to Contact Us section">Contact Us</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; 2026 Viralist. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;