import { Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <img 
                src="/lovable-uploads/3e00f6fc-6b4b-4b15-acd9-4c4c22e9074f.png" 
                alt="Viralist Logo" 
                className="w-8 h-8 object-contain"
              />
              <span className="text-2xl font-bold">Viralist</span>
            </div>
            <p className="text-gray-400 mb-4">
              Connecting influencers with local businesses for authentic, rewarding partnerships.
            </p>
            <div className="flex space-x-4">
              <a 
                href="https://www.instagram.com/viraalist?igsh=ZnVpa3Y1dXBmNnpq" 
                target="_blank" 
                rel="noopener noreferrer"
                aria-label="Follow Viralist on Instagram"
              >
                <Instagram className="w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition-colors" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4">For Influencers</h4>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#how-it-works" className="hover:text-white transition-colors" aria-label="Navigate to How It Works section">How It Works</a></li>
              <li><a href="#why-viralist-works" className="hover:text-white transition-colors" aria-label="Navigate to What We Do section">What We Do</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4">For Businesses</h4>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#why-viralist-works" className="hover:text-white transition-colors" aria-label="Navigate to What We Do section">What We Do</a></li>
              <li><a href="#business-insights" className="hover:text-white transition-colors" aria-label="Navigate to Business Insights section">Business Insights</a></li>
              <li><a href="#why-us" className="hover:text-white transition-colors" aria-label="Navigate to Why Us section">Why Us</a></li>
              <li><a href="#contact" className="hover:text-white transition-colors" aria-label="Navigate to Contact Us section">Contact Us</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
              <li><a href="#contact" className="hover:text-white transition-colors" aria-label="Navigate to Contact Us section">Contact Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Viralist. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
