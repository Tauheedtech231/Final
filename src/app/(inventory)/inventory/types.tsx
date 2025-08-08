export interface InventoryItem {
  id: number;
  dateTime: string;
  user: string;
  type: 'In' | 'Out';
  quantity: string;
  remarks: string;
}