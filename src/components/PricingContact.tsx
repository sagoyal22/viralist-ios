import { Mail, Instagram, Send, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const PricingContact = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Pricing Card */}
        <div className="mb-16">
          <div className="bg-white rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 border border-gray-100 max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1">
                <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                  Want to know exact costs and timing for your task?
                </h3>
                <p className="text-gray-600 text-lg">
                  Just answer some questions and we will send all the information to you!
                </p>
              </div>
              <div className="flex-shrink-0">
                <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 text-lg font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300">
                  Calculate the price
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mb-8">
          <h2 className="text-4xl md:text-5xl font-bricolage font-bold text-gray-900 text-center mb-16">
            Ready for launch?
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl border border-gray-100">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Feel free to contact us!</h3>
              <p className="text-gray-600">We'll answer all your questions :)</p>
            </div>
            
            <form className="space-y-6">
              <Input 
                placeholder="Your name" 
                className="h-12 border-gray-200 focus:border-purple-500 rounded-lg"
              />
              <Input 
                type="email" 
                placeholder="Your Email" 
                className="h-12 border-gray-200 focus:border-purple-500 rounded-lg"
              />
              <Input 
                placeholder="Your brand name" 
                className="h-12 border-gray-200 focus:border-purple-500 rounded-lg"
              />
              <Textarea 
                placeholder="Tell us about your brand or product" 
                className="min-h-[120px] border-gray-200 focus:border-purple-500 rounded-lg resize-none"
              />
              <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white h-12 rounded-lg font-semibold">
                Send
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-3xl p-8 shadow-2xl border border-gray-100">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Don't want to wait?</h3>
              <p className="text-gray-600">Write to us directly!</p>
            </div>

            {/* Email Contact */}
            <div className="mb-8">
              <div className="bg-gray-50 rounded-xl p-6 flex items-center justify-center">
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900 font-medium">info@virualist.com</span>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <Button variant="outline" className="flex items-center space-x-2 px-6 py-3 rounded-xl border-gray-200 hover:border-purple-500 hover:bg-purple-50">
                  <Instagram className="w-5 h-5" />
                  <span>Instagram</span>
                </Button>
                <Button variant="outline" className="flex items-center space-x-2 px-6 py-3 rounded-xl border-gray-200 hover:border-purple-500 hover:bg-purple-50">
                  <Send className="w-5 h-5" />
                  <span>Telegram</span>
                </Button>
              </div>
              <Button variant="outline" className="flex items-center space-x-2 px-6 py-3 rounded-xl border-gray-200 hover:border-purple-500 hover:bg-purple-50">
                <Linkedin className="w-5 h-5" />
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