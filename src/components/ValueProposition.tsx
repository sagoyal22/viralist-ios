import { Building2, Gift, CalendarDays } from 'lucide-react';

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
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold mb-6 text-black">For Businesses</h3>
            <ul className="space-y-4 text-gray-600 text-center">
              <li>Turn everyday people into your advertisements</li>
              <li>Turn local events into marketing opportunities</li>
              <li>No manual work – fully automated</li>
            </ul>
          </div>

          {/* For Event Organizers */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CalendarDays className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold mb-6 text-black">For Event Organizers</h3>
            <ul className="space-y-4 text-gray-600 text-center">
              <li>Let businesses come to you</li>
              <li>No more cold outreach</li>
            </ul>
          </div>

          {/* For Social Media Users */}
          <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Gift className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-semibold mb-6 text-black">For Social Media Users</h3>
            <ul className="space-y-4 text-gray-600 text-center">
              <li>Get free stuff from places you love</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;