"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, TrendingUp, TrendingDown, ArrowUpDown, Database, List } from "lucide-react";
import supabase from "@/lib/supabaseClient";

// Type definitions based on your Prisma schema
// interface Product {
//   id: number;
//   name: string | null;
//   sku: string | null;
// }

// interface User {
//   id: number;
//   name: string | null;
// }

// interface InventoryItem {
//   id: number;
//   product_id: number | null;
//   quantity: number | null;
//   location: string | null;
//   products: Product | null;
// }

// interface InventoryLog {
//   id: number;
//   product_id: number | null;
//   change_type: string | null;
//   quantity_changed: number | null;
//   reason: string | null;
//   created_at: string;
//   products: Product | null;
//   users: User | null;
// }

// interface InventoryTransaction {
//   id: number;
//   product_id: number | null;
//   quantity_changed: number | null;
//   change_type: string | null;
//   source_type: string | null;
//   created_at: string;
//   products: Product | null;
//   users: User | null;
// }

export default function InventoryReportPage() {
  const [activeTab, setActiveTab] = useState<"current" | "logs" | "transactions">("current");
  const [filter, setFilter] = useState<string>("all");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
const [data, setData] = useState<any[]>([]);


  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        if (activeTab === "current") {
          // Fetch current inventory
          const { data: inventory, error } = await supabase
            .from('inventory')
            .select(`
              id,
              quantity,
              location,
              products:product_id (id, name, sku)
            `)
            .order('products(name)', { ascending: true });

          if (error) throw error;
          setData(inventory || []);
        }
        else if (activeTab === "logs") {
          // Fetch inventory logs
          const { data: logs, error } = await supabase
            .from('inventory_logs')
            .select(`
              id,
              change_type,
              quantity_changed,
              reason,
              created_at,
              products:product_id (id, name, sku),
              users:user_id (id, name)
            `)
            .order('created_at', { ascending: false });

          if (error) throw error;
          setData(logs || []);
        }
        else if (activeTab === "transactions") {
          // Fetch inventory transactions
          const { data: transactions, error } = await supabase
            .from('inventory_transactions')
            .select(`
              id,
              change_type,
              source_type,
              quantity_changed,
              created_at,
              products:product_id (id, name, sku),
              users:user_id (id, name)
            `)
            .order('created_at', { ascending: false });

          if (error) throw error;
          setData(transactions || []);
        }
      } catch (error) {
        console.error("Error fetching inventory data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  // Calculate summary metrics for current inventory
  const totalItems = activeTab === "current" 
    ? data.reduce((sum, item) => sum + (item.quantity || 0), 0)
    : 0;

  const lowStockItems = activeTab === "current" 
    ? data.filter(item => (item.quantity || 0) < 10).length
    : 0;

  // Filter data based on selected filter
  const filteredData = filter === "all" 
    ? data 
    : data.filter(item => item.change_type === filter);

  return (
    <div className="p-4 space-y-4">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950/20 dark:to-indigo-950/20 p-4 rounded-xl border border-blue-200/50 dark:border-blue-800/50">
        <div className="flex items-center gap-2 mb-1">
          <Package className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Inventory Management</h1>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {activeTab === "current" ? "Current stock levels" : 
           activeTab === "logs" ? "Inventory change logs" : "Detailed inventory transactions"}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab("current")}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
            activeTab === "current"
              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-sm'
              : 'bg-white/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white/70 dark:hover:bg-gray-700/70'
          }`}
        >
          <Database className="h-4 w-4 inline mr-2" />
          Current Inventory
        </button>
        <button
          onClick={() => setActiveTab("logs")}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
            activeTab === "logs"
              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-sm'
              : 'bg-white/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white/70 dark:hover:bg-gray-700/70'
          }`}
        >
          <List className="h-4 w-4 inline mr-2" />
          Inventory Logs
        </button>
        <button
          onClick={() => setActiveTab("transactions")}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
            activeTab === "transactions"
              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-sm'
              : 'bg-white/50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 hover:bg-white/70 dark:hover:bg-gray-700/70'
          }`}
        >
          <ArrowUpDown className="h-4 w-4 inline mr-2" />
          Transactions
        </button>
      </div>

      {/* Summary Cards (only for current inventory) */}
      {activeTab === "current" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg">
                  <Package className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Total Items in Stock</p>
                  {loading ? (
                    <Skeleton className="h-6 w-24 mt-1" />
                  ) : (
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{totalItems}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg">
                  <TrendingDown className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Low Stock Items</p>
                  {loading ? (
                    <Skeleton className="h-6 w-24 mt-1" />
                  ) : (
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{lowStockItems}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters (for logs and transactions) */}
      {(activeTab === "logs" || activeTab === "transactions") && (
        <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">Filters</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="flex gap-4">
              <div className="flex-1">
                <Select value={filter} onValueChange={setFilter}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="All Changes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Changes</SelectItem>
                    <SelectItem value="PURCHASE">Purchases</SelectItem>
                    <SelectItem value="SALE">Sales</SelectItem>
                    <SelectItem value="TRANSFER_IN">Transfers In</SelectItem>
                    <SelectItem value="TRANSFER_OUT">Transfers Out</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Data Table */}
      <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border border-white/20 dark:border-gray-600/20 shadow-lg">
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {activeTab === "current" ? "Current Inventory" : 
             activeTab === "logs" ? "Inventory Change Logs" : "Inventory Transactions"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {activeTab === "current" ? (
                  <TableRow className="border-b border-gray-200 dark:border-gray-700">
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Product</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">SKU</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Location</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Quantity</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Status</TableHead>
                  </TableRow>
                ) : (
                  <TableRow className="border-b border-gray-200 dark:border-gray-700">
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Date</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Product</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">SKU</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Change Type</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Quantity</TableHead>
                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">User</TableHead>
                    {activeTab === "logs" && <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Reason</TableHead>}
                    {activeTab === "transactions" && <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2">Source</TableHead>}
                  </TableRow>
                )}
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-b border-gray-100 dark:border-gray-800">
                      {activeTab === "current" ? (
                        <>
                          <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                          <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                          {activeTab === "logs" && <TableCell><Skeleton className="h-4 w-32" /></TableCell>}
                          {activeTab === "transactions" && <TableCell><Skeleton className="h-4 w-24" /></TableCell>}
                        </>
                      )}
                    </TableRow>
                  ))
                ) : filteredData.length > 0 ? (
                  filteredData.map((item) => (
                    <TableRow key={item.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      {activeTab === "current" ? (
                        <>
                          <TableCell className="text-sm font-medium text-gray-900 dark:text-gray-100 py-2">
                            {item.products?.name || 'Unknown Product'}
                          </TableCell>
                          <TableCell className="py-2">
                            <Badge className="bg-gradient-to-r from-gray-500 to-gray-600 text-white text-xs px-2 py-1">
                              {item.products?.sku || 'N/A'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                            {item.location || 'N/A'}
                          </TableCell>
                          <TableCell className="text-sm font-semibold text-gray-900 dark:text-gray-100 py-2">
                            {item.quantity || 0}
                          </TableCell>
                          <TableCell className="py-2">
                            <Badge 
                              className={`text-xs px-2 py-1 ${
                                (item.quantity || 0) < 10
                                  ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white'
                                  : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                              }`}
                            >
                              {(item.quantity || 0) < 10 ? 'Low Stock' : 'In Stock'}
                            </Badge>
                          </TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="text-sm text-gray-900 dark:text-gray-100 py-2">
                            {new Date(item.created_at).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="text-sm font-medium text-gray-900 dark:text-gray-100 py-2">
                            {item.products?.name || 'Unknown Product'}
                          </TableCell>
                          <TableCell className="py-2">
                            <Badge className="bg-gradient-to-r from-gray-500 to-gray-600 text-white text-xs px-2 py-1">
                              {item.products?.sku || 'N/A'}
                            </Badge>
                          </TableCell>
                          <TableCell className="py-2">
                            <Badge 
                              className={`text-xs px-2 py-1 ${
                                ['PURCHASE', 'TRANSFER_IN'].includes(item.change_type)
                                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white'
                                  : 'bg-gradient-to-r from-red-500 to-pink-600 text-white'
                              }`}
                            >
                              {item.change_type || 'UNKNOWN'}
                            </Badge>
                          </TableCell>
                          <TableCell className={`text-sm font-semibold py-2 ${
                            ['PURCHASE', 'TRANSFER_IN'].includes(item.change_type)
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}>
                            {['PURCHASE', 'TRANSFER_IN'].includes(item.change_type) ? '+' : '-'}{item.quantity_changed || 0}
                          </TableCell>
                          <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                            {item.users?.name || 'System'}
                          </TableCell>
                          {activeTab === "logs" && (
                            <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                              {item.reason || 'N/A'}
                            </TableCell>
                          )}
                          {activeTab === "transactions" && (
                            <TableCell className="text-sm text-gray-700 dark:text-gray-300 py-2">
                              {item.source_type || 'N/A'}
                            </TableCell>
                          )}
                        </>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell 
                      colSpan={activeTab === "current" ? 5 : activeTab === "logs" ? 7 : 6} 
                      className="text-center py-4 text-gray-500"
                    >
                      No data found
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