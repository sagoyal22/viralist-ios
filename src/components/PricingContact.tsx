import { Mail, Instagram, Send, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const PricingContact = () => {
  return (
    <section className="py-32 px-4 sm:px-6 lg:px-9 bg-white">
      <div className="max-w-7xl mx-auto">
        {/* Pricing Card */}
        <div className="mb-24">
          <div className="bg-white rounded-2xl p-12 lg:p-16 shadow-2xl border border-gray-200 mx-auto hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="flex flex-col lg:flex-row items-start justify-between gap-12">
              <div className="flex-1">
                <h3 className="text-4xl lg:text-5xl xl:text-6xl font-bricolage font-bold text-gray-900 mb-6 leading-tight">
                  Want to know exact<br />
                  costs and timing<br />
                  for your task?
                </h3>
                <p className="text-gray-600 text-lg lg:text-xl leading-relaxed">
                  Just answer some questions and we<br />
                  will send all the information to you!
                </p>
              </div>
              <div className="flex-shrink-0">
                <Button className="bg-gradient-to-r from-purple-500 to-orange-400 hover:from-purple-600 hover:to-orange-500 text-white px-10 py-4 text-lg lg:text-xl font-medium rounded-full shadow-sm hover:shadow-md transition-all duration-300">
                  Calculate the price
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mb-16">
          <h2 className="text-5xl lg:text-6xl xl:text-7xl font-bricolage font-bold text-gray-900 mb-20">
            Ready for launch?
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl p-10 lg:p-12 shadow-2xl border border-gray-200 hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="mb-10">
              <h3 className="text-2xl lg:text-3xl font-bricolage font-medium text-gray-900 mb-3">Feel free to contact us!</h3>
              <p className="text-gray-600 text-lg lg:text-xl">We'll answer all your questions :)</p>
            </div>
            
            <form className="space-y-8">
              <Input 
                placeholder="Your name" 
                className="h-14 lg:h-16 border-0 border-b-2 border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 text-lg placeholder:text-gray-400"
              />
              <Input 
                type="email" 
                placeholder="Your Email" 
                className="h-14 lg:h-16 border-0 border-b-2 border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 text-lg placeholder:text-gray-400"
              />
              <Input 
                placeholder="Your brand name" 
                className="h-14 lg:h-16 border-0 border-b-2 border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 text-lg placeholder:text-gray-400"
              />
              <Textarea 
                placeholder="Tell us about your brand or product" 
                className="min-h-[100px] lg:min-h-[120px] border-0 border-b-2 border-gray-300 rounded-none focus:border-gray-500 focus:ring-0 bg-transparent px-0 resize-none text-lg placeholder:text-gray-400"
              />
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-10 py-4 rounded-full font-medium mt-10 text-lg">
                Send
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="bg-white rounded-2xl p-10 lg:p-12 shadow-2xl border border-gray-200 hover:shadow-3xl transition-all duration-500 transform hover:scale-105">
            <div className="mb-12">
              <h3 className="text-2xl lg:text-3xl font-bricolage font-medium text-gray-900 mb-3">Don't want to wait?</h3>
              <p className="text-gray-600 text-lg lg:text-xl">Write to us directly!</p>
            </div>

            {/* Email Contact */}
            <div className="mb-12">
              <div className="bg-gray-100 rounded-xl p-6 lg:p-8 text-center">
                <div className="flex items-center justify-center space-x-3">
                  <Mail className="w-5 h-5 lg:w-6 lg:h-6 text-gray-600" />
                  <span className="text-gray-900 font-medium text-lg lg:text-xl">info@virualist.com</span>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="space-y-4">
              <div className="flex space-x-4">
                <Button variant="outline" className="flex items-center space-x-3 px-6 py-4 text-base lg:text-lg rounded-lg border-gray-300 hover:border-gray-400 bg-white">
                  <Instagram className="w-5 h-5 lg:w-6 lg:h-6" />
                  <span>Instagram</span>
                </Button>
                <Button variant="outline" className="flex items-center space-x-3 px-6 py-4 text-base lg:text-lg rounded-lg border-gray-300 hover:border-gray-400 bg-white">
                  <Send className="w-5 h-5 lg:w-6 lg:h-6" />
                  <span>Telegram</span>
                </Button>
              </div>
              <Button variant="outline" className="flex items-center space-x-3 px-6 py-4 text-base lg:text-lg rounded-lg border-gray-300 hover:border-gray-400 bg-white w-fit">
                <Linkedin className="w-5 h-5 lg:w-6 lg:h-6" />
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