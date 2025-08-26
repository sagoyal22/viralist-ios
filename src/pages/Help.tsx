import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone } from 'lucide-react';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const Help = () => {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <div className="max-w-[900px] mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold text-black mb-4">Help & Support</h1>
          <p className="text-lg text-muted-foreground">
            Need assistance? Get in touch with our team
          </p>
        </div>

        <div className="space-y-6">
          <Card className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
            <div className="flex items-center space-x-4">
              <Mail className="h-6 w-6 text-black" aria-hidden="true" />
              <div>
                <h3 className="font-semibold text-black text-sm">Email Support</h3>
                <a 
                  href="mailto:viralist.llc@gmail.com"
                  className="text-muted-foreground hover:text-black hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:underline"
                >
                  viralist.llc@gmail.com
                </a>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
            <div className="flex items-center space-x-4">
              <Phone className="h-6 w-6 text-black" aria-hidden="true" />
              <div>
                <h3 className="font-semibold text-black text-sm">Phone Support</h3>
                <a 
                  href="tel:224-279-7270"
                  className="text-muted-foreground hover:text-black hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:underline"
                >
                  224-279-7270
                </a>
              </div>
            </div>
          </Card>

          <Card className="rounded-2xl border border-black/10 bg-white shadow-md p-8 transition-all hover:-translate-y-0.5 hover:shadow-xl">
            <div>
              <h3 className="font-semibold text-black text-sm mb-2">Support Hours</h3>
              <p className="text-muted-foreground text-sm">
                Our team is available Monday through Friday, 9 AM to 5 PM CST. 
                We typically respond to emails within 24 hours.
              </p>
            </div>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Help;