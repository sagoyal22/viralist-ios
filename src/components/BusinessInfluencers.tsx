
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Users, TrendingUp, MapPin, Instagram, Heart } from 'lucide-react';

const BusinessInfluencers = () => {
  const businesses = [
    {
      name: "Brew & Bean Coffee",
      type: "Coffee Shop",
      location: "Downtown",
      image: "https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=400&h=300&fit=crop",
      stats: { influencers: 45, posts: 120, followers: "2.5K" },
      description: "Local artisan coffee roasters offering premium brews and cozy workspace"
    },
    {
      name: "Sunset Bistro",
      type: "Restaurant",
      location: "Waterfront",
      image: "https://images.unsplash.com/photo-1721322800607-8c38375eef04?w=400&h=300&fit=crop",
      stats: { influencers: 32, posts: 89, followers: "1.8K" },
      description: "Fine dining with scenic views and Instagram-worthy presentations"
    },
    {
      name: "Urban Fitness Studio",
      type: "Gym",
      location: "Midtown",
      image: "https://images.unsplash.com/photo-1582562124811-c09040d0a901?w=400&h=300&fit=crop",
      stats: { influencers: 28, posts: 75, followers: "3.2K" },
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
                <div className="flex items-center space-x-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  <span className="font-semibold">40+ New Customers/Week</span>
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
          <h3 className="text-3xl font-bold text-center mb-12">
            <span className="text-gradient">Partner Businesses</span>
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            {businesses.map((business, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-xl transition-all transform hover:-translate-y-2">
                <div className="relative">
                  <img 
                    src={business.image} 
                    alt={business.name} 
                    className="w-full h-48 object-cover"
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
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-gradient">{business.stats.influencers}</div>
                      <div className="text-xs text-gray-500">Influencers</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-gradient">{business.stats.posts}</div>
                      <div className="text-xs text-gray-500">Posts</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-gradient">{business.stats.followers}</div>
                      <div className="text-xs text-gray-500">New Followers</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Top Influencers */}
        <div className="mb-16">
          <h3 className="text-3xl font-bold text-center mb-12">
            <span className="text-gradient">Top Influencers</span>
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
          <h3 className="text-3xl font-bold mb-4">Ready to Join Our Community?</h3>
          <p className="text-xl mb-8 opacity-90">
            Connect with local businesses and start earning rewards today
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white text-pink-600 hover:bg-gray-100 border-white px-8 py-4 text-lg"
            >
              Join as Influencer
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-transparent border-white text-white hover:bg-white/10 px-8 py-4 text-lg"
            >
              Partner with Us
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusinessInfluencers;
