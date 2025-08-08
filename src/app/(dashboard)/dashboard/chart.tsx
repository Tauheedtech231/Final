import { useState, useEffect } from 'react';
/* eslint-disable @typescript-eslint/no-explicit-any */
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import supabase from '@/lib/supabaseClient';

type ChartDataPoint = {
  name: string;
  sales: number;
  date: Date;
};

const SalesAnalyticsChart = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  useEffect(() => {
    const fetchSalesData = async () => {
      setIsLoading(true);
      try {
        // Get the start date (7 days ago from today at midnight)
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
        startDate.setHours(0, 0, 0, 0);

        // Fetch data from Supabase with related sale_items
        const { data, error } = await supabase
          .from('sales')
          .select(`
            created_at,
            sale_items: sale_items (quantity, price)
          `)
          .gte('created_at', startDate.toISOString())
          .order('created_at', { ascending: true });

        if (error) throw error;

        // Process data if available
        if (data && data.length > 0) {
          // Create a map for each day's sales
          const dailySales = new Map<string, number>();
          
          // Initialize with empty values for last 7 days
          const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const today = new Date();
          const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date(today);
            date.setDate(date.getDate() - (6 - i)); // Fill from oldest to newest
            date.setHours(0, 0, 0, 0);
            return {
              name: daysOfWeek[date.getDay()],
              date,
              sales: 0
            };
          });

          // Calculate total sales for each record
          data.forEach(sale => {
            const recordDate = new Date(sale.created_at);
            recordDate.setHours(0, 0, 0, 0);
            const dateKey = recordDate.toISOString();
            
            // Calculate total from sale_items if available
            let saleTotal = 0;
            if (sale.sale_items && sale.sale_items.length > 0) {
              saleTotal = sale.sale_items.reduce((sum: number, item: any) => {
                return sum + (item.quantity * item.price);
              }, 0);
            }
            
            const currentAmount = dailySales.get(dateKey) || 0;
            dailySales.set(dateKey, currentAmount + saleTotal);
          });

          // Merge with our 7-day structure
          const mergedData = last7Days.map(day => {
            const dateKey = day.date.toISOString();
            return {
              ...day,
              sales: dailySales.get(dateKey) || 0
            };
          });

          setChartData(mergedData);
        } else {
          // No data available - show empty chart
          const emptyData = Array.from({ length: 7 }, (_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i));
            return {
              name: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
              date,
              sales: 0
            };
          });
          setChartData(emptyData);
        }
      } catch (error) {
        console.error('Error fetching sales data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSalesData();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.9, duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
      className="group"
    >
      <div className="relative overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(34,197,94,0.12)] dark:shadow-[0_8px_30px_rgb(34,197,94,0.08)] hover:shadow-[0_12px_40px_rgb(34,197,94,0.18)] dark:hover:shadow-[0_12px_40px_rgb(34,197,94,0.12)] transition-all duration-300">
        <div className="absolute inset-0 p-[1px] rounded-2xl bg-gradient-to-br from-green-500/25 via-white/15 to-emerald-500/25 dark:from-green-500/20 dark:via-white/8 dark:to-emerald-500/20">
          <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-2xl" />
        </div>

        <div className="relative z-10 p-3">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              {isLoading ? 'Loading...' : 'Sales Analytics'}
            </h3>
            <div className="px-2 py-0.5 bg-green-50 dark:bg-green-900/20 rounded-md">
              <span className="text-xs font-medium text-green-700 dark:text-green-400">
                Last 7 Days
              </span>
            </div>
          </div>
          <div className="h-32">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <div className="animate-pulse text-gray-400">Loading data...</div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#6b7280" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#6b7280" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: 'none',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      backdropFilter: 'blur(4px)'
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, 'Sales']}
                    labelFormatter={(label) => `${label}`}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="url(#salesGradient)" 
                    strokeWidth={3}
                    dot={{ 
                      fill: '#10b981', 
                      strokeWidth: 2, 
                      r: 4,
                      stroke: '#fff'
                    }}
                    activeDot={{ 
                      r: 6, 
                      stroke: '#10b981', 
                      strokeWidth: 2, 
                      fill: '#ffffff' 
                    }}
                  />
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SalesAnalyticsChart;