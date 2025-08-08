'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from 'react';


import { motion} from 'framer-motion';
import RecentActivity from "@/components/RecentActivity";
import QuickAccess from '@/components/QuickAccess';
import {
  ShoppingCart,
  Package,

  Users,

  Settings,
 
  AlertTriangle,
 
  TrendingUp,
  DollarSign,
  Activity,

} from 'lucide-react';


import supabase from '@/lib/supabaseClient';
import SalesAnalyticsChart from './chart';

const navItems = [{ name: '', path: '/settings', icon: Settings }];



const outOfStockItems = [
  { name: 'HDMI Cable', quantity: 0 },
  { name: 'Laptop Charger', quantity: 0 },
];
// types.ts
interface Product {
  id: number;
  name: string;
  quantity: number;
  [key: string]: any; // all other fields are fetched, but unused
}


 interface ProductSales {
  product_id: string;
  name: string;
  sale_count: number;
}






export default function DashboardPage() {

const [topProducts1, setTopProducts] = useState<ProductSales[]>([]);
const  [totalOrders, setTotalOrders] = useState<number>(0);
    const [todaysSales, setTodaysSales] = useState<number>(0);
    const [productsSold, setProductsSold] = useState<number>(0);
     const [avgOrderValue, setAvgOrderValue] = useState<number>(0);
const [lowStockCount, setLowStockCount] = useState<number>(0);
  const [outOfStockCount, setOutOfStockCount] = useState<number>(0);
  const [activeCustomersCount, setActiveCustomersCount] = useState<number>(0)
   const [revenueGrowth, setRevenueGrowth] = useState<number | null>(null)
     const [lowStockItems, setLowStockItems] = useState<Product[]>([]);


console.log("top",topProducts1)

  useEffect(()=>{
    const get_orders = async () => {
      //get low stock products
     const  { data:hard, error:er } = await supabase
        .from('products')
        .select('*'); // fetch all fields

      if (er) {
        console.error('Error fetching products:', er);
        setLowStockItems([]);
      } else {
        const filtered = hard.filter(
          (item: Product) => item.quantity > 0 && item.quantity <= 5
        );
        setLowStockItems(filtered);
      }
      //get top products
       const { data: salesItems, error: salesItemsError } = await supabase
        .from('sale_items')
        .select('product_id');

      if (salesItemsError) {
        console.error('Error fetching sales items:', salesItemsError);
        return;
      }

      // 2. Count occurrences of each product_id
      const countMap: Record<string, number> = {};
      salesItems?.forEach(item => {
        countMap[item.product_id] = (countMap[item.product_id] || 0) + 1;
      });
      console.log("the count",countMap)

      // 3. Convert to array and sort
      const sortedCounts = Object.entries(countMap)
        .map(([product_id, sale_count]) => ({ product_id, sale_count }))
        .sort((a, b) => b.sale_count - a.sale_count)
        .slice(0, 5); // Top 5

      // 4. Fetch product names for top 5 product_ids
      const productIds = sortedCounts.map(item => item.product_id);

      const { data: productsData, error: productsError } = await supabase
        .from('products')
        .select('id, name')
        .in('id', productIds);

      if (productsError) {
        console.error('Error fetching product names:', productsError);
        return;
      }
  console.log("the products data",productsData)
      // 5. Merge product names with counts
      const finalData: ProductSales[] = sortedCounts.map(item => {
        const product = productsData?.find(p => p.id ==Number(item.product_id));
        console.log("the pro",product)
        return {
          product_id: item.product_id,
          name: product?.name || 'Unknown',
          sale_count: item.sale_count,
        };
      });

      setTopProducts(finalData);
    
  const { count, error } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true });
    console.log("the ",count)

  if (error) {
    console.error('Error fetching total orders:', error.message);
    return;
  }

   setTotalOrders(count || 0)
  // console.log('Total Orders:', totalOrders);
  const today = new Date().toISOString().split('T')[0]; // e.g. 2025-08-07
      const { data: todayOrders, error: salesError } = await supabase
        .from('orders')
        .select('total, created_at')
        .gte('created_at', `${today}T00:00:00`)
        .lte('created_at', `${today}T23:59:59`);

      if (!salesError && todayOrders) {
        const total = todayOrders.reduce((sum, order) => sum + order.total, 0);
        setTodaysSales(total);
      }
      //product sold
      const { data: orderItems } = await supabase.from('order_items').select('quantity')
    const totalSold = orderItems?.reduce((sum, item) => sum + (item.quantity || 0), 0)
    setProductsSold(totalSold || 0)
    //avg order
    const { data: allOrders } = await supabase
        .from('orders')
        .select('total');
      const orderSum = allOrders?.reduce((acc, item) => acc + item.total, 0) ?? 0;
      const avgValue = allOrders && allOrders.length > 0 ? orderSum / allOrders.length : 0;
      setAvgOrderValue(avgValue);
      //get low stoct and out
       const { data: products } = await supabase.from("products").select("quantity");

  if (products) {
    const lowStock = products.filter(p => p.quantity > 0 && p.quantity <= 5).length;
    const outOfStock = products.filter(p => p.quantity === 0).length;
    const outproducts=products.filter(p=>p.quantity==0)
    console.log("out",outproducts)
    console.log("the out",outOfStock)

    setLowStockCount(lowStock);
    setOutOfStockCount(outOfStock);
  }
      
  //get active customers
  const { data } = await supabase
      .from('orders')
      .select('customer_name', { count: 'exact', head: false })

    if (error) {
      console.error('Error fetching active customers:', error)
      return
    }

    const uniqueCustomers = new Set(data?.map(order => order.customer_name))
    setActiveCustomersCount(uniqueCustomers.size)
    //get reveneu growth
     const now = new Date()
      const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0)

      // Revenue for this month
      const { data: thisMonthData, error: error1 } = await supabase
        .from('orders')
        .select('total')
        .gte('created_at', startOfThisMonth.toISOString())

      // Revenue for last month
      const { data: lastMonthData, error: error2 } = await supabase
        .from('orders')
        .select('total')
        .gte('created_at', startOfLastMonth.toISOString())
        .lte('created_at', endOfLastMonth.toISOString())

      if (error1 || error2) {
        console.error('Error fetching revenue:', error1 || error2)
        return
      }

      const thisMonthRevenue = thisMonthData?.reduce((sum, order) => sum + (order.total || 0), 0)
      const lastMonthRevenue = lastMonthData?.reduce((sum, order) => sum + (order.total|| 0), 0)

      // Calculate percentage growth
      let growth = 0
      if (lastMonthRevenue === 0 && thisMonthRevenue > 0) {
        growth = 100 // Infinite growth
      } else if (lastMonthRevenue === 0 && thisMonthRevenue === 0) {
        growth = 0 // No growth
      } else {
        growth = ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
      }

      setRevenueGrowth(parseFloat(growth.toFixed(2)))
      //get top products
      

    

      // Step 2: Group by product_id
      const salesMap: Record<string, { name: string; count: number }> = {};

      data?.forEach((item: any) => {
        const pid = item.product_id;
        const pname = item.products?.name || 'Unknown';

        if (!salesMap[pid]) {
          salesMap[pid] = { name: pname, count: 1 };
        } else {
          salesMap[pid].count += 1;
        }
      });

   
 
      
      
    


};
get_orders()
  },[])
  console.log(totalOrders)


  

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-black dark:to-gray-800 transition-all duration-500">
      {/* Background Pattern */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(34,197,94,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(16,185,129,0.1),transparent_50%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto p-2 space-y-2">
        {/* Professional Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
          className="group"
        >
          <div className="relative overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(34,197,94,0.12)] dark:shadow-[0_8px_30px_rgb(34,197,94,0.08)] hover:shadow-[0_12px_40px_rgb(34,197,94,0.18)] dark:hover:shadow-[0_12px_40px_rgb(34,197,94,0.12)] transition-all duration-300">
            {/* Enhanced Gradient Border */}
            <div className="absolute inset-0 p-[1px] rounded-2xl bg-gradient-to-br from-green-500/25 via-white/15 to-emerald-500/25 dark:from-green-500/20 dark:via-white/8 dark:to-emerald-500/20">
              {/* Glass Background */}
              <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-2xl" />
            </div>

            <div className="relative z-10 p-3">
              <div className="flex items-center justify-between">
                {/* Left Side - Title and Icon */}
                <div className="flex items-center space-x-2">
                  {/* Dashboard Icon/Badge */}
                  <div className="relative group/icon">
                    <div className="p-1 rounded-md bg-gradient-to-br from-green-400/10 via-green-300/5 to-green-400/10 group-hover/icon:from-green-400/15 group-hover/icon:to-green-400/15 transition-all duration-300">
                      <Activity className="w-3 h-3 text-green-500" />
                    </div>
                    {/* Subtle glow */}
                    <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 to-green-500/20 blur-xl opacity-0 group-hover/icon:opacity-100 transition-opacity duration-500" />
                  </div>

                  {/* Title Section */}
                  <div className="space-y-1">
                    <h1 className="relative group/title">
                      <span className="text-base font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 dark:from-white dark:via-gray-100 dark:to-white tracking-tight group-hover/title:from-green-600 group-hover/title:via-green-500 group-hover/title:to-emerald-600 dark:group-hover/title:from-green-400 dark:group-hover/title:via-green-300 dark:group-hover/title:to-emerald-400 transition-all duration-500">
                        POS Dashboard
                      </span>
                      {/* Subtle underline effect */}
                      <div className="absolute -bottom-1 left-0 h-0.5 w-0 bg-gradient-to-r from-green-400 to-emerald-500 group-hover/title:w-full transition-all duration-500" />
                    </h1>
                    <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                      Daily business overview
                    </p>
                  </div>
                </div>

                {/* Right Side - Stats */}
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-xs font-medium text-gray-900 dark:text-white">
                      Store Status
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      🟢 Open • Today
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle shine effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-out opacity-0 group-hover:opacity-100" />
          </div>
        </motion.div>

        {/* Primary Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
          <StatCard
            title="Today's Sales"
            value={`$${todaysSales.toLocaleString()}`}
            trend="+12.5% from yesterday"
            trendUp={true}
            icon={DollarSign}
            delay={0.1}
          />
          <StatCard
            title="Total Orders"
            value={totalOrders.toString()}
            trend="+8.2% from yesterday"
            trendUp={true}
            icon={ShoppingCart}
            delay={0.2}
          />
         
          <StatCard
            title="Products Sold"
            value={productsSold.toString()}
            trend="+15.3% from yesterday"
            trendUp={true}
            icon={Package}
            delay={0.3}
          />
          <StatCard
            title="Avg. Order Value"
            value={`$${avgOrderValue.toFixed(2)}`}
            trend="+5.7% from yesterday"
            trendUp={true}
            icon={TrendingUp}
            delay={0.4}
          />
        </div>

        {/* Secondary Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
          <StatCard
            title="Low Stock Items"
            value={lowStockCount.toString()}
            trend="Need attention"
            trendUp={false}
            icon={AlertTriangle}
            delay={0.5}
          />
          <StatCard
            title="Out of Stock"
            value={outOfStockCount.toString()}
            trend="Requires restocking"
            trendUp={false}
            icon={Package}
            delay={0.6}
          />
          <StatCard
            title="Active Customers"
            value={activeCustomersCount.toString()}
            trend="This week"
            trendUp={true}
            icon={Users}
            delay={0.7}
          />
          <StatCard
  title="Revenue Growth"
  value={`${revenueGrowth?.toFixed(2) ?? '0'}%`}
  trend="This month"
  trendUp={true}
  icon={TrendingUp}
  delay={0.8}
/>

        </div>

        {/* Analytics Chart */}
       <SalesAnalyticsChart/>

        {/* Top Products & Low Stock Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {/* Top Products */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="group"
          >
            <div className="relative overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(34,197,94,0.12)] dark:shadow-[0_8px_30px_rgb(34,197,94,0.08)] hover:shadow-[0_12px_40px_rgb(34,197,94,0.18)] dark:hover:shadow-[0_12px_40px_rgb(34,197,94,0.12)] transition-all duration-300">
              {/* Enhanced Gradient Border */}
              <div className="absolute inset-0 p-[1px] rounded-2xl bg-gradient-to-br from-green-500/25 via-white/15 to-emerald-500/25 dark:from-green-500/20 dark:via-white/8 dark:to-emerald-500/20">
                {/* Glass Background */}
                <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-2xl" />
              </div>

              <div className="relative z-10 p-3">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Top Products
                  </h3>
                  <div className="px-2 py-0.5 bg-green-50 dark:bg-green-900/20 rounded-md">
                    <span className="text-xs font-medium text-green-700 dark:text-green-400">
                      Best Sellers
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {topProducts1.map((item, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.1 + idx * 0.1 }}
                      whileHover={{ scale: 1.02, x: 5 }}
                      className="flex items-center justify-between p-2 bg-white/60 dark:bg-gray-700/60 backdrop-blur-sm rounded-md border border-white/30 dark:border-gray-600/30 hover:bg-white/80 dark:hover:bg-gray-600/80 transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex items-center space-x-2">
                        <motion.div 
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-white font-bold text-xs shadow-lg ${
                            idx === 0 ? 'bg-gradient-to-br from-yellow-500 to-orange-500' :
                            idx === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
                            idx === 2 ? 'bg-gradient-to-br from-orange-600 to-red-500' :
                            'bg-gradient-to-br from-blue-500 to-purple-600'
                          }`}
                        >
                          {idx + 1}
                        </motion.div>
                        <div>
                          <h4 className="font-medium text-xs text-gray-900 dark:text-white">{item.name}</h4>
                          <p className="text-xs text-gray-600 dark:text-gray-400">{item.sale_count} units</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-xs text-gray-900 dark:text-white">{item.sale_count}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Sales</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Low Stock Alert */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="group"
          >
            <div className="relative overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(239,68,68,0.12)] dark:shadow-[0_8px_30px_rgb(239,68,68,0.08)] hover:shadow-[0_12px_40px_rgb(239,68,68,0.18)] dark:hover:shadow-[0_12px_40px_rgb(239,68,68,0.12)] transition-all duration-300">
              {/* Enhanced Gradient Border */}
              <div className="absolute inset-0 p-[1px] rounded-2xl bg-gradient-to-br from-red-500/25 via-white/15 to-orange-500/25 dark:from-red-500/20 dark:via-white/8 dark:to-orange-500/20">
                {/* Glass Background */}
                <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-2xl" />
              </div>

              <div className="relative z-10 p-3">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Low Stock Alerts
                  </h3>
                  <div className="px-2 py-0.5 bg-red-50 dark:bg-red-900/20 rounded-md">
                    <span className="text-xs font-medium text-red-700 dark:text-red-400">
                      {lowStockItems.length + outOfStockItems.length} Alerts
                    </span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {[...lowStockItems, ...outOfStockItems].slice(0, 5).map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.2 + index * 0.1 }}
                      whileHover={{ scale: 1.02, x: 5 }}
                      className={`p-2 rounded-md border transition-all duration-300 cursor-pointer ${
                        item.quantity === 0
                          ? 'bg-red-50/80 dark:bg-red-900/30 border-red-200/60 dark:border-red-700/60 hover:bg-red-100/80 dark:hover:bg-red-800/40'
                          : 'bg-yellow-50/80 dark:bg-yellow-900/30 border-yellow-200/60 dark:border-yellow-700/60 hover:bg-yellow-100/80 dark:hover:bg-yellow-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <motion.div 
                            whileHover={{ scale: 1.1 }}
                            className={`w-6 h-6 rounded-md flex items-center justify-center shadow-lg ${
                              item.quantity === 0
                                ? 'bg-gradient-to-br from-red-500 to-red-600 text-white'
                                : 'bg-gradient-to-br from-yellow-500 to-orange-500 text-white'
                            }`}
                          >
                            {item.quantity === 0 ? <AlertTriangle size={12} /> : <Package size={12} />}
                          </motion.div>
                          <div>
                            <h4 className="font-medium text-xs text-gray-900 dark:text-white">{item.name}</h4>
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              {item.quantity} units
                            </p>
                          </div>
                        </div>
                        <motion.div 
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 1.3 + index * 0.1 }}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            item.quantity === 0
                              ? 'bg-red-500/20 text-red-700 dark:text-red-400 border border-red-300/50 dark:border-red-600/50'
                              : 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border border-yellow-300/50 dark:border-yellow-600/50'
                          }`}
                        >
                          {item.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                        </motion.div>
                      </div>
                    </motion.div>
                  ))}
                </div>
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.8 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full mt-2 p-1.5 bg-gradient-to-r from-green-500 via-emerald-500 to-green-600 text-white rounded-md font-medium hover:from-green-600 hover:via-emerald-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl text-xs"
                >
                  View All Alerts
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Access & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="group"
          >
            <div className="relative overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(34,197,94,0.12)] dark:shadow-[0_8px_30px_rgb(34,197,94,0.08)] hover:shadow-[0_12px_40px_rgb(34,197,94,0.18)] dark:hover:shadow-[0_12px_40px_rgb(34,197,94,0.12)] transition-all duration-300">
              {/* Enhanced Gradient Border */}
              <div className="absolute inset-0 p-[1px] rounded-2xl bg-gradient-to-br from-green-500/25 via-white/15 to-emerald-500/25 dark:from-green-500/20 dark:via-white/8 dark:to-emerald-500/20">
                {/* Glass Background */}
                <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-2xl" />
              </div>
              <div className="relative z-10 p-3">
                <RecentActivity />
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3, duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
            className="group"
          >
            <div className="relative overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(34,197,94,0.12)] dark:shadow-[0_8px_30px_rgb(34,197,94,0.08)] hover:shadow-[0_12px_40px_rgb(34,197,94,0.18)] dark:hover:shadow-[0_12px_40px_rgb(34,197,94,0.12)] transition-all duration-300">
              {/* Enhanced Gradient Border */}
              <div className="absolute inset-0 p-[1px] rounded-2xl bg-gradient-to-br from-green-500/25 via-white/15 to-emerald-500/25 dark:from-green-500/20 dark:via-white/8 dark:to-emerald-500/20">
                {/* Glass Background */}
                <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-2xl" />
              </div>
              <div className="relative z-10 p-3">
                <QuickAccess />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ 
  title, 
  value, 
  trend,
  trendUp,
  icon: Icon = Activity, 
  delay = 0
}: { 
  title: string; 
  value: string; 
  trend: string;
  trendUp: boolean;
  icon?: any; 
  delay?: number;
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="group cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(34,197,94,0.12)] dark:shadow-[0_8px_30px_rgb(34,197,94,0.08)] hover:shadow-[0_12px_40px_rgb(34,197,94,0.18)] dark:hover:shadow-[0_12px_40px_rgb(34,197,94,0.12)] transition-all duration-300">
        {/* Enhanced Gradient Border */}
        <div className="absolute inset-0 p-[1px] rounded-2xl bg-gradient-to-br from-green-500/25 via-white/15 to-emerald-500/25 dark:from-green-500/20 dark:via-white/8 dark:to-emerald-500/20">
          {/* Glass Background */}
          <div className="absolute inset-0 bg-white/90 dark:bg-black/80 backdrop-blur-md rounded-2xl" />
        </div>
        
        <div className="relative z-10 p-3">
          <div className="flex items-center justify-between mb-2">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="p-1.5 bg-gradient-to-br from-green-500 to-emerald-600 backdrop-blur-sm border border-white/30 dark:border-gray-600/30 rounded-md shadow-lg"
            >
              <Icon className="w-3 h-3 text-white" />
            </motion.div>
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: delay + 0.2 }}
              className={`text-xs font-semibold px-1.5 py-0.5 rounded-full backdrop-blur-sm border shadow-lg ${
                trendUp 
                  ? 'bg-green-100/80 dark:bg-green-900/40 text-green-700 dark:text-green-400 border-green-200/50 dark:border-green-700/50' 
                  : 'bg-red-100/80 dark:bg-red-900/40 text-red-700 dark:text-red-400 border-red-200/50 dark:border-red-700/50'
              }`}
            >
              {trend}
            </motion.div>
          </div>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.1 }}
            className="text-gray-600 dark:text-gray-300 text-xs font-medium mb-0.5 uppercase tracking-wide"
          >
            {title}
          </motion.p>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.2 }}
            className="text-lg font-bold text-gray-900 dark:text-white"
          >
            {value}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}
