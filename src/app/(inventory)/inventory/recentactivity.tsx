'use client';

import { useEffect, useState } from 'react';
import supabase from '@/lib/supabaseClient';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

type InventoryLogWithProduct = {
  id: number;
  change_type: 'increased' | 'decreased';
  quantity_changed: number;
  reason: string | null;
  created_at: string;
  product_id: number;
  products: {
    name: string;
  };
  users:{
    name:string
  }
};

export default function InventoryLogsTable() {
  const [logs, setLogs] = useState<InventoryLogWithProduct[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      const { data, error } = await supabase
        .from('inventory_logs')
        .select('*, products(name),users(name)')
        .order('created_at', { ascending: false });
    console.log("data",data)
      if (error) {
        console.error('Error fetching inventory logs:', error.message);
      } else {
        setLogs(data as InventoryLogWithProduct[]);
      }
    };

    fetchLogs();
  }, []);

  return (
    <Card className="m-6">
      <CardHeader>
        <CardTitle>📋 Inventory Logs</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Change</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Date & Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{log.id}</TableCell>
                <TableCell>{log.products?.name || 'Unknown'}</TableCell>
                <TableCell>
                <Badge
  variant="outline"
  className={
    log.change_type === 'increased'
      ? 'bg-white text-green-600 border border-green-400'
      : log.change_type === 'decreased'
      ? 'bg-white text-red-600 border border-red-400'
      : 'bg-white text-gray-600 border border-gray-400'
  }
>
  {log.change_type}
</Badge>

                </TableCell>
                <TableCell>{log.quantity_changed}</TableCell>
                <TableCell>{log.reason || '-'}</TableCell>
                <TableCell>{log.users?.name?log.users?.name:"unknown"}</TableCell>
                <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
