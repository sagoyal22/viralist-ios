import { Mail, Instagram, Send, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const PricingContact = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        {/* Pricing Card */}
        <div className="mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row items-start justify-between gap-8">
              <div className="flex-1">
                <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                  Want to know exact<br />
                  costs and timing<br />
                  for your task?
                </h3>
                <p className="text-gray-600 text-base">
                  Just answer some questions and we<br />
                  will send all the information to you!
                </p>
              </div>
              <div className="flex-shrink-0">
                <Button className="bg-gradient-to-r from-purple-500 to-orange-400 hover:from-purple-600 hover:to-orange-500 text-white px-8 py-3 text-base font-medium rounded-full shadow-sm hover:shadow-md transition-all duration-300">
                  Calculate the price
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-16">
            Ready for launch?
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <div className="mb-8">
              <h3 className="text-xl font-medium text-gray-900 mb-1">Feel free to contact us!</h3>
              <p className="text-gray-600 text-base">We'll answer all your questions :)</p>
            </div>
            
            <form className="space-y-6">
              <Input 
                placeholder="Your name" 
                className="h-12 border-0 border-b border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0"
              />
              <Input 
                type="email" 
                placeholder="Your Email" 
                className="h-12 border-0 border-b border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0"
              />
              <Input 
                placeholder="Your brand name" 
                className="h-12 border-0 border-b border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0"
              />
              <Textarea 
                placeholder="Tell us about your brand or product" 
                className="min-h-[80px] border-0 border-b border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 resize-none"
              />
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-3 rounded-full font-medium mt-8">
                Send
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <div className="mb-8">
              <h3 className="text-xl font-medium text-gray-900 mb-1">Don't want to wait?</h3>
              <p className="text-gray-600 text-base">Write to us directly!</p>
            </div>

            {/* Email Contact */}
            <div className="mb-8">
              <div className="bg-gray-100 rounded-xl p-4 text-center">
                <div className="flex items-center justify-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-900 font-medium text-sm">info@virualist.com</span>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-3">
              <div className="flex space-x-3">
                <Button variant="outline" className="flex items-center space-x-2 px-4 py-2 text-sm rounded-lg border-gray-300 hover:border-gray-400 bg-white">
                  <Instagram className="w-4 h-4" />
                  <span>Instagram</span>
                </Button>
                <Button variant="outline" className="flex items-center space-x-2 px-4 py-2 text-sm rounded-lg border-gray-300 hover:border-gray-400 bg-white">
                  <Send className="w-4 h-4" />
                  <span>Telegram</span>
                </Button>
              </div>
              <Button variant="outline" className="flex items-center space-x-2 px-4 py-2 text-sm rounded-lg border-gray-300 hover:border-gray-400 bg-white w-fit">
                <Linkedin className="w-4 h-4" />
                <span>LinkedIn</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingContact;