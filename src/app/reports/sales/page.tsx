"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */


import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp, DollarSign, ShoppingCart, Package } from "lucide-react";
import supabase from "@/lib/supabaseClient";



interface Sale {
  id: number;
  created_at: string;
  total_amount: number;
  payment_method: string;
  user_id: number | null;
  order_id: number | null;
  customer_name: string | null;
  user_name?: string;
  user_email?: string;
  items_count?: number;
  sale_items?: {
    product_id: number;
    quantity: number;
    price: number;
    subtotal: number;
    products: {
      name: string;
    } | null;
  }[];
}

export default function SalesReportPage() {
  const [branch, setBranch] = useState("all");
  const [payment, setPayment] = useState("all");
  const [salesData, setSalesData] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch sales data from Supabase
  useEffect(() => {
    const fetchSalesData = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('sales')
          .select(`
            id,
            created_at,
            total_amount,
            payment_method,
            user_id,
            order_id,
            customer_name,
            users:user_id (name, email),
            sale_items: sale_items (
              product_id,
              quantity,
              price,
              subtotal,
              products:product_id (name)
            )
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;

        // Transform data to include user info and items count
        const transformedData = data.map((sale:any) => ({
          ...sale,
          user_name: sale.users?.name || sale.customer_name || 'Unknown',
          user_email: sale.users?.email || 'Unknown',
          items_count: sale.sale_items?.length || 0
        }));

        setSalesData(transformedData);
      } catch (error) {
        console.error("Error fetching sales data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSalesData();
  }, []);

  // Static branch assignment based on order ID
  const getBranchFromOrderId = (orderId: number | null) => {
    if (!orderId) return "Main Street";
    const hash = orderId.toString().split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return hash % 2 === 0 ? "Main Street" : "Downtown";
  };

  // Filter data based on selected filters
  const filteredData = salesData.filter(sale => 
    (branch === "all" || getBranchFromOrderId(sale.order_id) === branch) &&
    (payment === "all" || sale.payment_method === payment)
  );

  // Calculate summary metrics
  const totalSales = filteredData.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
  const totalOrders = filteredData.length;
  const totalItems = filteredData.reduce((sum, sale) => sum + (sale.items_count || 0), 0);
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;

  return (
    <div className="p-4 space-y-4">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-950/20 dark:to-emerald-950/20 p-4 rounded-xl border border-green-200/50 dark:border-green-800/50">
        <div className="flex items-center gap-2 mb-1">
          <BarChart3 className="h-5 w-5 text-green-600 dark:text-green-400" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Sales Report</h1>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">Analyze sales performance by branch and payment method</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                <DollarSign className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Total Sales</p>
                {loading ? (
                  <Skeleton className="h-6 w-24 mt-1" />
                ) : (
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    Rs. {totalSales.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg">
                <ShoppingCart className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Total Orders</p>
                {loading ? (
                  <Skeleton className="h-6 w-24 mt-1" />
                ) : (
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {totalOrders.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Avg Order Value</p>
                {loading ? (
                  <Skeleton className="h-6 w-24 mt-1" />
                ) : (
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    Rs. {avgOrderValue.toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg">
                <Package className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-600 dark:text-gray-400">Items Sold</p>
                {loading ? (
                  <Skeleton className="h-6 w-24 mt-1" />
                ) : (
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {totalItems.toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Filters</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="flex gap-4">
            <div className="flex-1">
              <Select value={branch} onValueChange={setBranch}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  <SelectItem value="Main Street">Main Street</SelectItem>
                  <SelectItem value="Downtown">Downtown</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Select value={payment} onValueChange={setPayment}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Payment Methods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Payment Methods</SelectItem>
                  <SelectItem value="Credit Card">Credit Card</SelectItem>
                  <SelectItem value="Cash">Cash</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales Data Table */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Sales Data</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-200 dark:border-gray-700">
                  <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Date</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Branch</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Order ID</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Customer</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Items</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Payment</TableHead>
                  <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-b border-gray-100 dark:border-gray-800">
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredData.length > 0 ? (
                  filteredData.map((sale) => (
                    <TableRow key={sale.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      <TableCell className="text-sm text-gray-900 dark:text-gray-100 py-2">
                        {new Date(sale.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                        {getBranchFromOrderId(sale.order_id)}
                      </TableCell>
                      <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                        {sale.order_id || 'N/A'}
                      </TableCell>
                      <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                        <div>
                          <p className="font-medium">{sale.user_name}</p>
                          {sale.user_email && <p className="text-xs text-gray-500">{sale.user_email}</p>}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                        {sale.items_count || 0}
                      </TableCell>
                      <TableCell className="py-2">
                        <Badge 
                          className={`text-xs px-2 py-1 ${
                            sale.payment_method === 'Credit Card' 
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' 
                              : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                          }`}
                        >
                          {sale.payment_method || 'Unknown'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm font-semibold text-green-600 dark:text-green-400 py-2">
                        Rs. {(sale.total_amount || 0).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-4 text-gray-500">
                      No sales data found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}