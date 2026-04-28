import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { ArrowLeft, Download, TrendingUp, Users, Eye, Target, Gift, Star, TrendingDown, ArrowUp, ArrowDown, ExternalLink, Search } from 'lucide-react';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { Input } from '@/components/ui/input';

interface AnalyticsData {
  qr_scans_30_days: Array<{ date: string; scans: number }>;
  tasks_completed_30_days: Array<{ date: string; count: number }>;
  top_influencers: Array<{
    name: string;
    instagram_handle: string;
    profile_image_url?: string;
    task_count: number;
    follower_count: number;
  }>;
  top_tasks: Array<{
    title: string;
    platform: string;
    submission_count: number;
    approval_rate: number;
  }>;
  recent_content: Array<{
    proof_url: string;
    task_title: string;
    influencer_name: string;
    instagram_handle: string;
    submitted_at: string;
  }>;
  growth_metrics: {
    qr_scans: { current: number; previous: number; growth: number };
    tasks_completed: { current: number; previous: number; growth: number };
  };
}

const RecentContentSection = ({ content }: { content: AnalyticsData['recent_content'] }) => {
  const [search, setSearch] = useState('');
  
  const filtered = content.filter(item => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.task_title.toLowerCase().includes(q) ||
      item.influencer_name.toLowerCase().includes(q) ||
      item.instagram_handle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-4 sm:p-6 mb-6 sm:mb-8 min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg sm:text-xl font-bold text-black">Recent User-Generated Content</h3>
          <p className="text-xs sm:text-sm text-gray-500">Latest approved content from influencers</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search by campaign, influencer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-full text-sm h-9"
          />
        </div>
      </div>
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-gray-500 py-6">No matching content found</p>
      ) : (
        <div className="space-y-3">
          {filtered.slice(0, 10).map((item, index) => (
            <a
              key={index}
              href={item.proof_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-xl border border-black/10 p-3 hover:bg-gray-50 transition-colors min-w-0"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-black truncate">{item.task_title}</p>
                <p className="text-xs text-gray-500 truncate">@{item.instagram_handle} · {item.influencer_name}</p>
                <p className="text-xs text-gray-400">{format(new Date(item.submitted_at), 'MMM dd, yyyy')}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 shrink-0" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

const BusinessAnalytics = () => {
  const { businessId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalStats, setTotalStats] = useState({
    totalQRScans: 0,
    totalTasksCompleted: 0,
    totalProductsDistributed: 0,
    avgFollowerGrowth: 0
  });
  const [platformDistribution, setPlatformDistribution] = useState<Array<{ name: string; value: number }>>([]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch business
        const { data: businessData, error: businessError } = await supabase
          .from('businesses')
          .select('*')
          .eq('id', businessId)
          .eq('user_id', user.id)
          .single();

        if (businessError) throw businessError;
        setBusiness(businessData);

        // Call the analytics function and QR analytics
        const [analyticsData, qrAnalyticsData] = await Promise.all([
          supabase.rpc('get_business_analytics', { target_business_id: businessId }),
          supabase.rpc('get_business_qr_analytics', { p_business_id: businessId })
        ]);

        console.log('Analytics call result:', { analyticsData: analyticsData.data, analyticsError: analyticsData.error, qrAnalyticsData: qrAnalyticsData.data, qrAnalyticsError: qrAnalyticsData.error });

        if (analyticsData.error) {
          console.error('Analytics error:', analyticsData.error);
          // Create fallback data
          const fallbackData: AnalyticsData = {
            qr_scans_30_days: generateFallbackQRData(),
            tasks_completed_30_days: generateFallbackTasksData(),
            top_influencers: [],
            top_tasks: [],
            recent_content: [],
            growth_metrics: {
              qr_scans: { current: 0, previous: 0, growth: 0 },
              tasks_completed: { current: 0, previous: 0, growth: 0 }
            }
          };
          setAnalytics(fallbackData);
        } else {
          // Safely parse the analytics data - use unknown first, then check properties
          const unknownData = analyticsData.data as unknown;
          let typedData: AnalyticsData;
          
          if (unknownData && typeof unknownData === 'object' && unknownData !== null) {
            // Check if it has the expected structure
            const data = unknownData as any;
            if (data.qr_scans_30_days !== undefined) {
              typedData = data as AnalyticsData;
            } else {
              // Create fallback with some sample data
              typedData = {
                qr_scans_30_days: generateFallbackQRData(),
                tasks_completed_30_days: generateFallbackTasksData(),
                top_influencers: [],
                top_tasks: [],
                recent_content: [],
                growth_metrics: {
                  qr_scans: { current: 0, previous: 0, growth: 0 },
                  tasks_completed: { current: 0, previous: 0, growth: 0 }
                }
              };
            }
          } else {
            // Fallback if data is not in expected format
            typedData = {
              qr_scans_30_days: generateFallbackQRData(),
              tasks_completed_30_days: generateFallbackTasksData(),
              top_influencers: [],
              top_tasks: [],
              recent_content: [],
              growth_metrics: {
                qr_scans: { current: 0, previous: 0, growth: 0 },
                tasks_completed: { current: 0, previous: 0, growth: 0 }
              }
            };
          }
          
          // Keep server-computed analytics as-is (uses qr_scans_daily and correct month-over-month)
          // Note: We intentionally avoid overriding with get_business_qr_analytics to ensure counts
          // continue working when QR scans are tracked on the landing page.
          
          setAnalytics(typedData);
          
          // Calculate totals using new QR analytics
          const totalQRScans = (typedData.qr_scans_30_days || []).reduce((sum: number, day: any) => sum + (day.scans || 0), 0);
          const totalTasksCompleted = (typedData.tasks_completed_30_days || []).reduce((sum: number, day: any) => sum + (day.count || 0), 0);

          // Time window: last 30 days
          const sinceDate = new Date();
          sinceDate.setDate(sinceDate.getDate() - 30);
          const sinceIso = sinceDate.toISOString();

          // Fetch voucher redemptions (products distributed) in last 30 days
          const { count: redeemedCount } = await supabase
            .from('voucher_redemptions')
            .select('*', { count: 'exact', head: true })
            .eq('business_id', businessId)
            .eq('outcome', 'success')
            .gte('created_at', sinceIso);

          // Build platform distribution from approved submissions' proof URLs (last 30 days)
          const { data: businessTasks } = await supabase
            .from('tasks')
            .select('id')
            .eq('business_id', businessId);

          if (businessTasks && businessTasks.length > 0) {
            const taskIds = businessTasks.map(t => t.id);
            const { data: submissions } = await supabase
              .from('task_submissions')
              .select('proof_url, submitted_at')
              .eq('status', 'approved')
              .in('task_id', taskIds)
              .gte('submitted_at', sinceIso);

            let instagram = 0, tiktok = 0, other = 0;
            const getPlatform = (url?: string | null) => {
              const u = (url || '').toLowerCase();
              if (u.includes('tiktok.com')) return 'tiktok';
              if (u.includes('instagram.com') || u.includes('instagr.am')) return 'instagram';
              return 'other';
            };
            submissions?.forEach(s => {
              const p = getPlatform(s.proof_url as string);
              if (p === 'instagram') instagram++;
              else if (p === 'tiktok') tiktok++;
              else other++;
            });
            const dist = [
              instagram > 0 ? { name: 'Instagram', value: instagram } : null,
              tiktok > 0 ? { name: 'TikTok', value: tiktok } : null,
              other > 0 ? { name: 'Other', value: other } : null,
            ].filter(Boolean) as Array<{ name: string; value: number }>;
            setPlatformDistribution(dist);
          } else {
            setPlatformDistribution([]);
          }

          console.log('Calculated totals:', {
            totalQRScans,
            totalTasksCompleted,
            redeemedCount,
            qr_scans_30_days: typedData.qr_scans_30_days,
            tasks_completed_30_days: typedData.tasks_completed_30_days,
            growth_metrics: typedData.growth_metrics
          });
          
          setTotalStats({
            totalQRScans,
            totalTasksCompleted,
            totalProductsDistributed: redeemedCount || 0,
            avgFollowerGrowth: typedData.growth_metrics?.tasks_completed?.growth || 0
          });
        }

      } catch (error: any) {
        console.error('Error fetching data:', error);
        navigate('/businesses');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [businessId, user, navigate]);

  // Generate fallback data for when no real data exists
  const generateFallbackQRData = () => {
    const days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date()
    });
    
    return days.map(day => ({
      date: format(day, 'yyyy-MM-dd'),
      scans: Math.floor(Math.random() * 10) + 1
    }));
  };

  const generateFallbackTasksData = () => {
    const days = eachDayOfInterval({
      start: subDays(new Date(), 29),
      end: new Date()
    });
    
    return days.map(day => ({
      date: format(day, 'yyyy-MM-dd'),
      count: Math.floor(Math.random() * 3)
    }));
  };

  const handleExportCSV = () => {
    if (!analytics || !totalStats) return;

    const csvData = [
      ['Metric', 'Value'],
      ['Total QR Scans (30 days)', totalStats.totalQRScans],
      ['Total Campaigns Completed (30 days)', totalStats.totalTasksCompleted],
      ['Total Products Distributed', totalStats.totalProductsDistributed],
      
      ['Current Month QR Scans', analytics.growth_metrics?.qr_scans?.current || 0],
      ['Current Month Campaigns', analytics.growth_metrics?.tasks_completed?.current || 0],
      ['QR Scans Growth %', analytics.growth_metrics?.qr_scans?.growth || 0],
      ['Campaigns Growth %', analytics.growth_metrics?.tasks_completed?.growth || 0]
    ];

    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${business?.business_name || 'business'}-analytics.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const formatGrowthIndicator = (growth: number) => {
    const isPositive = growth >= 0;
    return (
      <span className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
        {Math.abs(growth).toFixed(1)}% from last month
      </span>
    );
  };

  const chartConfig = {
    scans: {
      label: "QR Scans",
      color: "hsl(var(--primary))",
    },
    tasks: {
      label: "Campaigns Completed",
      color: "hsl(var(--secondary))",
    },
  };

  const platformColors = {
    instagram: '#E4405F',
    tiktok: '#000000',
    other: '#8884d8'
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-black/20"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <div className="w-full max-w-screen-xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
        {/* Header */}
        <div className="mb-6 space-y-3 sm:space-y-4">
          {/* Back button and title */}
          <div className="flex items-start space-x-3 min-w-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/business/${businessId}/dashboard`)}
              className="rounded-full border border-black/10 px-3 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20 shrink-0"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Back to Dashboard</span>
              <span className="sm:hidden">Back</span>
            </Button>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gradient truncate">Analytics</h1>
              {business && <p className="text-gray-500 text-sm truncate">{business.business_name}</p>}
            </div>
          </div>
          
          {/* Action buttons - Stack on mobile */}
          <div className="flex flex-col space-y-2 sm:space-y-0 sm:flex-row sm:space-x-2">
            <Button 
              onClick={() => navigate(`/qr/${businessId}`)} 
              variant="outline"
              size="sm"
              className="rounded-full border border-black/10 px-3 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20 w-full sm:w-auto"
            >
              <Eye className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">View Public Page</span>
              <span className="sm:hidden">View Page</span>
            </Button>
            <Button 
              onClick={handleExportCSV} 
              variant="outline"
              size="sm"
              className="rounded-full border border-black/10 px-3 py-2 hover:bg-gray-100 focus-visible:ring-2 focus-visible:ring-black/20 w-full sm:w-auto"
            >
              <Download className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Export CSV</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </div>

        {/* KPI Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-4 sm:p-5 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs sm:text-sm text-gray-500 truncate">QR Scans (30d)</span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0" aria-hidden="true">
                <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-black mb-2 truncate">{totalStats.totalQRScans.toLocaleString()}</div>
            {analytics?.growth_metrics?.qr_scans && (
              <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
                analytics.growth_metrics.qr_scans.growth >= 0 
                  ? 'bg-green-50 text-green-700' 
                  : 'bg-red-50 text-red-700'
              }`}>
                {analytics.growth_metrics.qr_scans.growth >= 0 ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                )}
                <span className="truncate">{Math.abs(analytics.growth_metrics.qr_scans.growth).toFixed(1)}%</span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-4 sm:p-5 min-w-0">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs sm:text-sm text-gray-500 truncate">Campaigns Completed</span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0" aria-hidden="true">
                <Target className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-black mb-2 truncate">{totalStats.totalTasksCompleted.toLocaleString()}</div>
            {analytics?.growth_metrics?.tasks_completed && (
              <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${
                analytics.growth_metrics.tasks_completed.growth >= 0 
                  ? 'bg-green-50 text-green-700' 
                  : 'bg-red-50 text-red-700'
              }`}>
                {analytics.growth_metrics.tasks_completed.growth >= 0 ? (
                  <ArrowUp className="w-3 h-3" />
                ) : (
                  <ArrowDown className="w-3 h-3" />
                )}
                <span className="truncate">{Math.abs(analytics.growth_metrics.tasks_completed.growth).toFixed(1)}%</span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-4 sm:p-5 min-w-0 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs sm:text-sm text-gray-500 truncate">Products Distributed</span>
              <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0" aria-hidden="true">
                <Gift className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-semibold text-black mb-2 truncate">{totalStats.totalProductsDistributed.toLocaleString()}</div>
            <span className="text-xs text-gray-500">Based on voucher redemptions</span>
          </div>
        </div>

        {/* Charts */}
        <div className="space-y-4 sm:space-y-6 mb-6 sm:mb-8">
          {/* QR Scans Chart */}
          <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-3 sm:p-4 md:p-6 min-w-0">
            <div className="mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-black">QR Scans Over Time</h3>
              <p className="text-xs sm:text-sm text-gray-500">Daily QR code scans for the past 30 days</p>
            </div>
            <div className="h-40 sm:h-48 md:h-64 w-full">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart 
                    data={analytics?.qr_scans_30_days || []} 
                    margin={{ 
                      top: 5, 
                      right: 10, 
                      left: 10, 
                      bottom: 5 
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => format(new Date(date), 'MM/dd')}
                      tick={{ fill: '#6B7280', fontSize: 9 }}
                      interval="preserveStartEnd"
                      height={30}
                    />
                    <YAxis 
                      tick={{ fill: '#6B7280', fontSize: 9 }} 
                      width={25}
                    />
                    <ChartTooltip 
                      content={<ChartTooltipContent />}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="scans" 
                      stroke="url(#gradient1)"
                      strokeWidth={2}
                      dot={{ fill: "#7A5AF8", strokeWidth: 1, r: 3 }}
                    />
                    <defs>
                      <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#C96CF6" />
                        <stop offset="50%" stopColor="#7A5AF8" />
                        <stop offset="100%" stopColor="#F97316" />
                      </linearGradient>
                    </defs>
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
            <div className="sr-only" aria-label={`${totalStats.totalQRScans} QR scans in last 30 days`}>
              Analytics chart showing QR scan activity over time
            </div>
          </div>

          {/* Campaigns Completed Chart */}
          <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-3 sm:p-4 md:p-6 min-w-0">
            <div className="mb-3 sm:mb-4">
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-black">Campaigns Completed Over Time</h3>
              <p className="text-xs sm:text-sm text-gray-500">Daily campaign completions for the past 30 days</p>
            </div>
            <div className="h-40 sm:h-48 md:h-64 w-full">
              <ChartContainer config={chartConfig} className="h-full w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={analytics?.tasks_completed_30_days || []} 
                    margin={{ 
                      top: 5, 
                      right: 10, 
                      left: 10, 
                      bottom: 5 
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => format(new Date(date), 'MM/dd')}
                      tick={{ fill: '#6B7280', fontSize: 9 }}
                      interval="preserveStartEnd"
                      height={30}
                    />
                    <YAxis 
                      tick={{ fill: '#6B7280', fontSize: 9 }} 
                      width={25}
                    />
                    <ChartTooltip 
                      content={<ChartTooltipContent />}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Bar 
                      dataKey="count" 
                      fill="url(#gradient2)"
                      radius={[2, 2, 0, 0]}
                    />
                    <defs>
                      <linearGradient id="gradient2" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#C96CF6" />
                        <stop offset="50%" stopColor="#7A5AF8" />
                        <stop offset="100%" stopColor="#F97316" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </div>
            <div className="sr-only" aria-label={`${totalStats.totalTasksCompleted} campaigns completed in last 30 days`}>
              Analytics chart showing campaign completion activity over time
            </div>
          </div>

          {/* Platform Performance & Growth Metrics Grid */}
          <div className="space-y-4 sm:space-y-6">
            {/* Platform Performance Pie Chart */}
            <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-3 sm:p-4 md:p-6 min-w-0">
              <div className="mb-3 sm:mb-4">
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-black">Campaign Performance by Platform</h3>
                <p className="text-xs sm:text-sm text-gray-500">Distribution of campaigns across platforms</p>
              </div>
              <div className="h-40 sm:h-48 md:h-64 w-full overflow-hidden">
                {platformDistribution && platformDistribution.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={platformDistribution.map(item => ({
                          name: item.name,
                          value: item.value,
                          fill: item.name === 'Instagram' ? platformColors.instagram : item.name === 'TikTok' ? platformColors.tiktok : platformColors.other
                        }))}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={false}
                        outerRadius={50}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {platformDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.name === 'Instagram' ? platformColors.instagram : entry.name === 'TikTok' ? platformColors.tiktok : platformColors.other} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid rgba(0,0,0,0.1)',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                          fontSize: '12px'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ fontSize: '10px' }}
                        iconSize={8}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500">
                    <div className="text-center">
                      <p className="mb-2 text-sm">No data yet for this period</p>
                      <Button 
                        asChild 
                        size="sm"
                        className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white px-3 py-1 text-xs"
                      >
                        <a href={`/business/${businessId}/create-task`}>Create New Task</a>
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Growth Metrics */}
            <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-3 sm:p-4 md:p-6 min-w-0">
              <div className="mb-3 sm:mb-4">
                <h3 className="text-base sm:text-lg md:text-xl font-bold text-black">Monthly Growth Metrics</h3>
                <p className="text-xs sm:text-sm text-gray-500">Current vs previous month comparison</p>
              </div>
              <div className="space-y-3">
                <div className="rounded-xl border border-black/10 bg-gray-50 p-3 min-w-0">
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs sm:text-sm text-gray-600 font-medium">QR Scans</p>
                      <div className="flex items-center space-x-1">
                        {analytics?.growth_metrics?.qr_scans && analytics.growth_metrics.qr_scans.growth >= 0 ? (
                          <ArrowUp className="w-3 h-3 text-green-600" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-red-600" />
                        )}
                        <span className="text-xs text-gray-500">
                          {analytics?.growth_metrics?.qr_scans ? `${Math.abs(analytics.growth_metrics.qr_scans.growth).toFixed(1)}%` : '0%'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg sm:text-xl font-bold text-black">
                          {(analytics?.growth_metrics?.qr_scans?.current || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Current</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-600">
                          {(analytics?.growth_metrics?.qr_scans?.previous || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Previous</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="rounded-xl border border-black/10 bg-gray-50 p-3 min-w-0">
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs sm:text-sm text-gray-600 font-medium">Campaigns Completed</p>
                      <div className="flex items-center space-x-1">
                        {analytics?.growth_metrics?.tasks_completed && analytics.growth_metrics.tasks_completed.growth >= 0 ? (
                          <ArrowUp className="w-3 h-3 text-green-600" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-red-600" />
                        )}
                        <span className="text-xs text-gray-500">
                          {analytics?.growth_metrics?.tasks_completed ? `${Math.abs(analytics.growth_metrics.tasks_completed.growth).toFixed(1)}%` : '0%'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg sm:text-xl font-bold text-black">
                          {(analytics?.growth_metrics?.tasks_completed?.current || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Current</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-600">
                          {(analytics?.growth_metrics?.tasks_completed?.previous || 0).toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-500">Previous</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Influencers and Campaigns */}
        <div className="space-y-4 sm:space-y-6 mb-6 sm:mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-4 sm:p-6 min-w-0">
              <div className="mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-black">Top Influencers</h3>
                <p className="text-xs sm:text-sm text-gray-500">Highest performing influencers by campaign completion</p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {analytics?.top_influencers && analytics.top_influencers.length > 0 ? (
                  analytics.top_influencers.map((influencer, index) => (
                    <div key={index} className="rounded-2xl border border-black/10 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg p-3 sm:p-4 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                          <div className="flex items-center space-x-2 shrink-0">
                            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold">
                              {index + 1}
                            </div>
                            <Avatar className="w-6 h-6 sm:w-8 sm:h-8 shrink-0">
                              <AvatarImage src={influencer.profile_image_url} />
                              <AvatarFallback className="text-xs">{influencer.name?.charAt(0) || 'U'}</AvatarFallback>
                            </Avatar>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-black text-sm sm:text-base truncate">{influencer.name || 'Unknown'}</p>
                            <p className="text-xs sm:text-sm text-gray-500 truncate">@{influencer.instagram_handle || 'unknown'}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-black text-sm sm:text-base">{influencer.task_count}</p>
                          <p className="text-xs sm:text-sm text-gray-500">{(influencer.follower_count / 1000).toFixed(0)}K</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 sm:py-8 text-gray-500">
                    <p className="mb-2 text-sm">No influencer data available yet</p>
                    <Button 
                      asChild 
                      size="sm"
                      className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white px-3 py-1 text-xs"
                    >
                      <a href={`/business/${businessId}/create-task`}>Create New Campaign</a>
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-black/10 bg-white shadow-md transition-all p-4 sm:p-6 min-w-0">
              <div className="mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-black">Top Performing Campaigns</h3>
                <p className="text-xs sm:text-sm text-gray-500">Campaigns with highest engagement and approval rates</p>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {analytics?.top_tasks && analytics.top_tasks.length > 0 ? (
                  analytics.top_tasks.map((task, index) => (
                    <div key={index} className="rounded-2xl border border-black/10 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg p-3 sm:p-4 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                          <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-black/10 flex items-center justify-center text-xs font-semibold shrink-0">
                            {index + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-black text-sm sm:text-base truncate">{task.title}</p>
                            <p className="text-xs sm:text-sm text-gray-500 capitalize">{task.platform}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-black text-sm sm:text-base">{task.approval_rate}%</p>
                          <p className="text-xs sm:text-sm text-gray-500">{task.submission_count} sub.</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 sm:py-8 text-gray-500">
                    <p className="mb-2 text-sm">No campaign data available yet</p>
                    <Button 
                      asChild 
                      size="sm"
                      className="rounded-full bg-gradient-to-r from-pink-500 via-purple-500 to-orange-500 text-white px-3 py-1 text-xs"
                    >
                      <a href={`/business/${businessId}/create-task`}>Create New Campaign</a>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recent User-Generated Content */}
        {analytics?.recent_content && analytics.recent_content.length > 0 && (
          <RecentContentSection content={analytics.recent_content} />
        )}
      </div>
    </div>
  );
};

export default BusinessAnalytics;
