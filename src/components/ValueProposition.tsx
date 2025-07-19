import { Building2, Calendar, Smartphone } from 'lucide-react';

const ValueProposition = () => {
  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            What's In It For You?
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* For Businesses */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold mb-6 text-black">For Businesses</h3>
            <ul className="space-y-4 text-gray-600 text-left">
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                Turn everyday people into your advertisements
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                Turn local events into marketing opportunities
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                No manual work – fully automated
              </li>
            </ul>
          </div>

          {/* For Event Organizers */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold mb-6 text-black">For Event Organizers</h3>
            <ul className="space-y-4 text-gray-600 text-left">
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                Let businesses come to you
              </li>
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                No more cold outreach
              </li>
            </ul>
          </div>

          {/* For Social Media Users */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Smartphone className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold mb-6 text-black">For Social Media Users</h3>
            <ul className="space-y-4 text-gray-600 text-left">
              <li className="flex items-start">
                <span className="text-primary mr-2">•</span>
                Get free stuff from places you love
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;