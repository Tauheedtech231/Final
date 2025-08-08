'use client';

import { useEffect, useState } from 'react';
import supabase from '@/lib/supabaseClient';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

type Transaction = {
  id: number;
  change_type: 'add' | 'remove';
  quantity_changed: number;
  created_at: string;
  source_type: string;
  products: {
    name: string;
  } | null;
  sales: {
    id: number;
    customer_name: string;
  } | null;
};

export default function InventoryTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const { data, error } = await supabase
          .from('inventory_transactions')
          .select(`
            id,
            change_type,
            quantity_changed,
            created_at,
            source_type,
            products(name),
            sales(id, customer_name)
          `)
          .order('created_at', { ascending: false })
          .limit(100);

        if (error) throw error;

        const transformedData = data.map(item => ({
          id: item.id,
          change_type: item.change_type,
          quantity_changed: item.quantity_changed,
          created_at: item.created_at,
          source_type: item.source_type,
          products: item.products ? item.products : null,
          sales: item.sales ? item.sales : null
        }));

        setTransactions(transformedData as Transaction[]);
      } catch (err) {
        console.error('Error fetching transactions:', err);
        setError('Failed to load transactions. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getChangeTypeVariant = (type: 'add' | 'remove') => {
    return type === 'add' ? 'default' : 'destructive';
  };

  const getChangeTypeClass = (type: 'add' | 'remove') => {
    return type === 'add' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="border-none shadow-sm">
        <CardHeader className="px-6 pt-6 pb-4">
          <CardTitle className="text-2xl font-semibold text-gray-800">
            Inventory Transactions
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="mx-6 rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-destructive">
              {error}
            </div>
          ) : transactions.length === 0 ? (
            <div className="mx-6 rounded-lg border p-6 text-center text-muted-foreground">
              No transactions found
            </div>
          ) : (
            <div className="overflow-hidden">
              <Table className="min-w-full">
                <TableHeader className="bg-gray-50">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-6 py-3 text-left font-medium text-gray-500">Date & Time</TableHead>
                    <TableHead className="px-6 py-3 text-left font-medium text-gray-500">Product</TableHead>
                    <TableHead className="px-6 py-3 text-left font-medium text-gray-500">Type</TableHead>
                    <TableHead className="px-6 py-3 text-right font-medium text-gray-500">Quantity</TableHead>
                    <TableHead className="px-6 py-3 text-left font-medium text-gray-500">Source</TableHead>
                    <TableHead className="px-6 py-3 text-left font-medium text-gray-500">Sales Info</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-gray-100">
                  {transactions.map((txn) => (
                    <TableRow key={txn.id} className="hover:bg-gray-50">
                      <TableCell className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                        {formatDate(txn.created_at)}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <span className="font-medium">{txn.products?.name || '-'}</span>
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <Badge 
                          variant={getChangeTypeVariant(txn.change_type)}
                          className={`${getChangeTypeClass(txn.change_type)} min-w-[80px] justify-center`}
                        >
                          {txn.change_type.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-6 py-4 text-right font-mono">
                        <span className={txn.change_type === 'add' ? 'text-green-600' : 'text-red-600'}>
                          {txn.change_type === 'add' ? '+' : '-'}{txn.quantity_changed}
                        </span>
                      </TableCell>
                      <TableCell className="px-6 py-4 capitalize text-gray-600">
                        {txn.source_type}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        {txn.sales ? (
                          <div>
                            <div className="font-medium">Sale #{txn.sales.id}</div>
                            <div className="text-sm text-gray-500">
                              {txn.sales.customer_name}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}