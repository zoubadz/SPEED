
export interface Expense {
  id: string;
  name: string;
  amount: number;
  date: string;
}

export interface Delivery {
  id: string;
  location: string;
  price: number;
  date: string;
}

export interface DailyHistory {
  date: string;
  netTotal: number;
  profit: number;
  deliveryCount: number;
  expenseCount: number;
  expenses: Expense[]; // تمت الاضافة: لحفظ قائمة مصاريف ذلك اليوم
  deliveries: Delivery[]; // تمت الاضافة: لحفظ قائمة توصيلات ذلك اليوم
}

export interface AppData {
  totalStartingPrice: number;
  expenses: Expense[];
  deliveries: Delivery[];
  history: DailyHistory[];
}

export enum Tab {
  Dashboard = 'dashboard',
  Expenses = 'expenses',
  Deliveries = 'deliveries'
}
