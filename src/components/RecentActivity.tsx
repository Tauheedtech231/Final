"use client";

import { JSX, useEffect, useState } from "react";

import { Clock, User, ShoppingCart, CheckCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import supabase from "@/lib/supabaseClient";

const iconMap: Record<string, JSX.Element> = {
  sale: <ShoppingCart className="w-4 h-4 text-green-600 dark:text-green-400" />,
  inventory: <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
  user: <User className="w-4 h-4 text-yellow-500 dark:text-yellow-400" />,
};

type Activity = {
  id: number;
  type: "sale" | "inventory" | "user";
  description: string;
  created_at: string;
};

export default function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      // 1. Fetch sales
      const { data: salesData } = await supabase
        .from("sales")
        .select("id, created_at, customer_name")
        .order("created_at", { ascending: false })
        .limit(3);

      // 2. Fetch inventory logs
      const { data: inventoryLogs } = await supabase
        .from("inventory_logs")
        .select("id, created_at, quantity_changed, reason")
        .order("created_at", { ascending: false })
        .limit(3);

      // 3. Fetch customers (simulate user signup)
      const { data: customers } = await supabase
        .from("Customer")
        .select("id, createdAt, name")
        .order("createdAt", { ascending: false })
        .limit(3);

      const activityItems: Activity[] = [];

      salesData?.forEach((sale) => {
        activityItems.push({
          id: sale.id,
          type: "sale",
          description: `Sale completed: ${sale.customer_name || "Unknown"} (#${sale.id})`,
          created_at: sale.created_at,
        });
      });

      inventoryLogs?.forEach((log) => {
        activityItems.push({
          id: log.id,
          type: "inventory",
          description: `Inventory updated: ${log.quantity_changed ?? 0} changed – ${log.reason ?? "No reason"}`,
          created_at: log.created_at,
        });
      });

      customers?.forEach((customer) => {
        activityItems.push({
          id: customer.id,
          type: "user",
          description: `New customer registered: ${customer.name}`,
          created_at: customer.createdAt,
        });
      });

      // Sort all by date descending
      activityItems.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setActivities(activityItems.slice(0, 6)); // show latest 6
    };

    fetchData();
  }, []);

  return (
    <div className="bg-white dark:bg-black text-gray-800 dark:text-white rounded-2xl shadow-md p-4 w-full h-full">
      <h2 className="text-lg font-semibold mb-4 border-b border-gray-300 dark:border-gray-600 pb-2">
        Recent Activity
      </h2>

      <div className="flex flex-col gap-4 text-sm">
        {activities.map((activity) => (
          <div key={activity.id + activity.type} className="flex items-start gap-3">
            <span className="mt-1">{iconMap[activity.type]}</span>
            <div>
              <p>{activity.description}</p>
              <span className="text-gray-500 text-xs flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
