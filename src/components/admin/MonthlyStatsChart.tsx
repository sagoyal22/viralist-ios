import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

import { useMonthlyStats } from '@/hooks/useMonthlyStats';

export const MonthlyStatsChart = () => {
  const { monthlyData, loading } = useMonthlyStats();

  if (loading) {
    return (
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-2xl">
            Monthly Growth
          </CardTitle>

          <CardDescription className="text-xs sm:text-sm">
            Verified influencers and registered businesses
          </CardDescription>
        </CardHeader>

        <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
          <div className="h-[190px] sm:h-[300px] flex items-center justify-center">
            <p className="text-sm text-gray-600">
              Loading chart...
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-lg sm:text-2xl">
          Monthly Growth
        </CardTitle>

        <CardDescription className="text-xs sm:text-sm">
          Verified influencers and registered businesses
        </CardDescription>
      </CardHeader>

      <CardContent className="px-2 pb-4 sm:px-6 sm:pb-6">

        {/* Mobile chart */}
        <div className="h-[200px] sm:hidden">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyData}
              margin={{
                top: 10,
                right: 5,
                left: -18,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                fontSize={9}
                tick={{ fill: '#6B7280' }}
                interval={1}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                fontSize={9}
                tick={{ fill: '#6B7280' }}
                width={28}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  fontSize: '11px',
                }}
              />

              <Legend
                wrapperStyle={{
                  fontSize: '10px',
                  paddingTop: '6px',
                }}
              />

              <Bar
                dataKey="verifiedInfluencers"
                fill="#3B82F6"
                name="Influencers"
                radius={[2, 2, 0, 0]}
              />

              <Bar
                dataKey="businesses"
                fill="#10B981"
                name="Businesses"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Desktop chart — keep current size */}
        <div className="hidden sm:block h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyData}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="month"
                fontSize={12}
                tick={{ fill: '#6B7280' }}
              />

              <YAxis
                fontSize={12}
                tick={{ fill: '#6B7280' }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #E5E7EB',
                  borderRadius: '6px',
                }}
              />

              <Legend />

              <Bar
                dataKey="verifiedInfluencers"
                fill="#3B82F6"
                name="Verified Influencers"
                radius={[2, 2, 0, 0]}
              />

              <Bar
                dataKey="businesses"
                fill="#10B981"
                name="Registered Businesses"
                radius={[2, 2, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </CardContent>
    </Card>
  );
};