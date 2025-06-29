
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, TrendingUp, MapPin, Instagram, Heart } from 'lucide-react';

const BusinessInfluencers = () => {
  const businesses = [
    {
      name: "Brew & Bean Coffee",
      type: "Coffee Shop",
      location: "Downtown",
      logo: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=200&h=200&fit=crop",
      description: "Local artisan coffee roasters offering premium brews and cozy workspace"
    },
    {
      name: "Sunset Bistro",
      type: "Restaurant",
      location: "Waterfront",
      logo: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&h=200&fit=crop",
      description: "Fine dining with scenic views and Instagram-worthy presentations"
    },
    {
      name: "Urban Fitness Studio",
      type: "Gym",
      location: "Midtown",
      logo: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=200&h=200&fit=crop",
      description: "Modern fitness facility with state-of-the-art equipment"
    }
  ];

  const influencers = [
    {
      name: "@sarah_eats",
      category: "Food Blogger",
      followers: "12.5K",
      engagement: "8.2%",
      tasksCompleted: 23,
      image: "https://images.unsplash.com/photo-1494790108755-2616c9153997?w=150&h=150&fit=crop&crop=face"
    },
    {
      name: "@fit_mike",
      category: "Fitness",
      followers: "8.7K",
      engagement: "9.1%",
      tasksCompleted: 18,
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
    },
    {
      name: "@coffee_emma",
      category: "Lifestyle",
      followers: "15.2K",
      engagement: "7.8%",
      tasksCompleted: 31,
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
    }
  ];

  const ugcContent = [
    {
      image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=300&h=300&fit=crop",
      business: "Brew & Bean Coffee",
      creator: "@sarah_eats"
    },
    {
      image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=300&fit=crop",
      business: "Sunset Bistro",
      creator: "@foodie_jane"
    },
    {
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop",
      business: "Urban Fitness Studio",
      creator: "@fit_mike"
    },
    {
      image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300&h=300&fit=crop",
      business: "Brew & Bean Coffee",
      creator: "@coffee_emma"
    },
    {
      image: "https://images.unsplash.com/photo-1559563458-527698bf5295?w=300&h=300&fit=crop",
      business: "Sunset Bistro",
      creator: "@local_foodie"
    },
    {
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=300&h=300&fit=crop",
      business: "Urban Fitness Studio",
      creator: "@gym_life"
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Our
            <span className="text-gradient"> Community </span>
            of Success
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Meet the businesses and influencers creating authentic connections and driving real results
          </p>
        </div>

        {/* Top User-Generated Content */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-center mb-12 text-black">
            Top User-Generated Content
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {ugcContent.map((content, index) => (
              <div key={index} className="relative group overflow-hidden rounded-xl hover:scale-105 transition-transform">
                <img 
                  src={content.image} 
                  alt={`UGC from ${content.creator}`} 
                  className="w-full h-40 object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <div className="text-white text-xs">
                    <div className="font-semibold">{content.creator}</div>
                    <div className="text-gray-200">{content.business}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Success Story Highlight */}
        <div className="bg-white rounded-3xl p-8 mb-16 shadow-xl">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Star className="w-6 h-6 text-yellow-500" />
                <span className="text-lg font-semibold text-gray-700">Success Story</span>
              </div>
              <h3 className="text-3xl font-bold mb-4 text-gradient">
                Brew & Bean Coffee: 300% Social Media Growth
              </h3>
              <p className="text-gray-600 mb-6 leading-relaxed">
                "Within 3 months of joining Viralist, our Instagram followers grew from 800 to 2,500. 
                The authentic content from local influencers brought in 40+ new customers weekly. 
                Our daily coffee sales increased by 35%!"
              </p>
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-green-500" />
                  <span className="font-semibold">300% Growth</span>
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-4">
                - Maria Rodriguez, Owner of Brew & Bean Coffee
              </p>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=500&h=400&fit=crop" 
                alt="Brew & Bean Coffee Success" 
                className="rounded-2xl shadow-lg w-full h-80 object-cover"
              />
              <div className="absolute -bottom-4 -right-4 bg-gradient-primary text-white p-4 rounded-2xl shadow-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold">2.5K</div>
                  <div className="text-sm">Followers</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Partner Businesses */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-center mb-12 text-black">
            Partner Businesses
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            {businesses.map((business, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-2">
                <div className="relative bg-gray-50 p-8 flex items-center justify-center">
                  <img 
                    src={business.logo} 
                    alt={`${business.name} logo`} 
                    className="w-24 h-24 object-contain rounded-lg"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium">
                    {business.type}
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {business.name}
                    <div className="flex items-center space-x-1 text-gray-500">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">{business.location}</span>
                    </div>
                  </CardTitle>
                  <CardDescription>{business.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>

        {/* Top Influencers */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-center mb-12 text-black">
            Top Influencers
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            {influencers.map((influencer, index) => (
              <Card key={index} className="text-center hover:shadow-xl transition-all transform hover:-translate-y-2">
                <CardHeader>
                  <div className="w-24 h-24 mx-auto mb-4 relative">
                    <img 
                      src={influencer.image} 
                      alt={influencer.name} 
                      className="w-full h-full rounded-full object-cover border-4 border-gradient-primary"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-gradient-primary text-white p-1 rounded-full">
                      <Instagram className="w-4 h-4" />
                    </div>
                  </div>
                  <CardTitle className="text-gradient">{influencer.name}</CardTitle>
                  <CardDescription>{influencer.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-center mb-4">
                    <div>
                      <div className="text-lg font-bold">{influencer.followers}</div>
                      <div className="text-xs text-gray-500">Followers</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-green-600">{influencer.engagement}</div>
                      <div className="text-xs text-gray-500">Engagement</div>
                    </div>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span>{influencer.tasksCompleted} tasks completed</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-primary rounded-3xl p-12 text-white">
          <h3 className="text-3xl font-bold mb-4 text-black">Ready to Join Our Community?</h3>
          <p className="text-xl mb-8 opacity-90 text-black">
            Connect with local businesses and start earning rewards today
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white text-pink-600 hover:bg-gray-100 border-white px-8 py-4 text-lg"
            >
              For Influencers
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-transparent border-white text-white hover:bg-white/10 px-8 py-4 text-lg"
            >
              For Business
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusinessInfluencers;
