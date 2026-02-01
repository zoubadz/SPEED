
import React, { useState, useEffect, useMemo } from 'react';
import { Tab, Expense, Delivery, AppData, DailyHistory } from './types';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import DeliveryList from './components/DeliveryList';
import AddModal from './components/AddModal';
import SplashScreen from './components/SplashScreen';
import { 
  LayoutDashboard, 
  Receipt, 
  Truck, 
  Settings
} from 'lucide-react';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Dashboard);
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('delivery_calc_data');
    return saved ? JSON.parse(saved) : {
      totalStartingPrice: 0,
      expenses: [],
      deliveries: [],
      history: []
    };
  });

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'expense' | 'delivery' | 'initial'>('expense');
  
  // التحكم في شاشة الترحيب
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000); // تظهر لمدة 3 ثواني

    return () => clearTimeout(timer);
  }, []);

  // Ensure history array exists for older saved data
  useEffect(() => {
    if (!data.history) {
      setData(prev => ({ ...prev, history: [] }));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('delivery_calc_data', JSON.stringify(data));
  }, [data]);

  const totals = useMemo(() => {
    const sumExpenses = data.expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const sumDeliveries = data.deliveries.reduce((acc, curr) => acc + curr.price, 0);
    
    // تصحيح المعادلة: الباقي من الكلي = (الرصيد الافتتاحي + مجموع التوصيلات) - مجموع المصروف
    const remainingFromTotal = (data.totalStartingPrice + sumDeliveries) - sumExpenses;
    
    const officeShare = sumDeliveries / 3;
    const profit = sumDeliveries - officeShare;
    
    // Net Total (User's Share) = Total Cash in Hand - Office Share
    // This maintains the logic: Starting - Expenses + Profit
    const netTotal = remainingFromTotal - officeShare;

    return {
      sumExpenses,
      sumDeliveries,
      remainingFromTotal,
      officeShare,
      profit,
      netTotal
    };
  }, [data]);

  const getCurrentDateTime = () => {
    const now = new Date();
    const months = ["جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان", "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    
    const day = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const datePart = `${day} ${month} ${year}`;
    
    const timePart = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    
    return `${datePart} | ${timePart}`;
  };

  const handleAddExpense = (name: string, amount: number) => {
    const newExpense: Expense = {
      id: Date.now().toString(),
      name,
      amount,
      date: getCurrentDateTime()
    };
    setData(prev => ({ ...prev, expenses: [newExpense, ...prev.expenses] }));
    setIsAddModalOpen(false);
  };

  const handleAddDelivery = (location: string, price: number) => {
    const newDelivery: Delivery = {
      id: Date.now().toString(),
      location,
      price,
      date: getCurrentDateTime()
    };
    setData(prev => ({ ...prev, deliveries: [newDelivery, ...prev.deliveries] }));
    setIsAddModalOpen(false);
  };

  const handleUpdateInitialPrice = (mode: string, amount: number) => {
    setData(prev => ({
      ...prev,
      totalStartingPrice: mode === 'add' ? prev.totalStartingPrice + amount : amount
    }));
    setIsAddModalOpen(false);
  };

  const handleNewDay = () => {
    // Calculate final stats based on corrected logic
    const sumExpenses = data.expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const sumDeliveries = data.deliveries.reduce((acc, curr) => acc + curr.price, 0);
    
    const remainingFromTotal = (data.totalStartingPrice + sumDeliveries) - sumExpenses;
    const officeShare = sumDeliveries / 3;
    const profit = sumDeliveries - officeShare;
    const netTotal = remainingFromTotal - officeShare;

    const now = new Date();
    const months = ["جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان", "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    const days = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    
    const dayName = days[now.getDay()];
    const day = now.getDate();
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const time = now.toLocaleTimeString('en-US', {hour: '2-digit', minute:'2-digit', hour12: true});
    
    const dateStr = `${dayName} ${day} ${month} ${year} (${time})`;

    const historyRecord: DailyHistory = {
      date: dateStr,
      netTotal: netTotal,
      profit: profit,
      deliveryCount: data.deliveries.length,
      expenseCount: data.expenses.length,
      expenses: [...data.expenses], 
      deliveries: [...data.deliveries]
    };

    setData(prev => ({
      ...prev,
      history: [historyRecord, ...(prev.history || [])],
      expenses: [],
      deliveries: []
    }));
    
    setIsAddModalOpen(false);
  };

  const deleteExpense = (id: string) => {
    setData(prev => ({ ...prev, expenses: prev.expenses.filter(e => e.id !== id) }));
  };

  const deleteDelivery = (id: string) => {
    setData(prev => ({ ...prev, deliveries: prev.deliveries.filter(d => d.id !== id) }));
  };

  const openModal = (type: 'expense' | 'delivery' | 'initial') => {
    setModalType(type);
    setIsAddModalOpen(true);
  };

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <div className="h-[100dvh] flex flex-col max-w-md mx-auto bg-slate-50 shadow-xl overflow-hidden relative animate-in fade-in duration-700">
      
      {/* Scrollable Container (Header + Main) */}
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <header className={`relative z-10 brand-gradient text-white p-5 transition-all duration-300 shadow-xl ${activeTab === Tab.Dashboard ? 'pb-10 rounded-b-[2.5rem]' : 'pb-5 rounded-b-2xl'}`}>
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                  <div className="absolute inset-0 bg-white/20 blur-xl rounded-full"></div>
                  {/* Updated Logo Container for Blue Logo */}
                  <div className="relative w-16 h-16 rounded-full border-2 border-white overflow-hidden bg-white shadow-2xl">
                      <img 
                        src="logo.png" 
                        alt="Speed Delivery Logo" 
                        className="w-full h-full object-contain" 
                        onError={(e) => (e.currentTarget.style.display = 'none')} 
                      />
                  </div>
              </div>
              <div>
                  <h1 className="text-xl font-black leading-tight tracking-tight">SPEED DELIVERY</h1>
                  <p className="text-xs opacity-80 font-bold tracking-[0.3em] text-blue-100">OUARGLA</p>
              </div>
            </div>
            <button 
              onClick={() => openModal('initial')}
              className="p-2.5 bg-white/10 backdrop-blur-md rounded-xl hover:bg-white/20 transition-colors border border-white/10"
            >
              <Settings size={22} />
            </button>
          </div>
          
          {activeTab === Tab.Dashboard && (
            <div 
              onClick={() => openModal('initial')}
              className="bg-white/10 backdrop-blur-xl rounded-3xl p-5 border border-white/20 cursor-pointer active:scale-[0.98] transition-all animate-in fade-in slide-in-from-top-4 duration-500 shadow-inner"
            >
              <div className="flex justify-between items-center mb-1">
                  <p className="text-xs uppercase tracking-widest opacity-70 font-bold">الرصيد الافتتاحي</p>
                  <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              </div>
              <p className="text-4xl font-black flex items-baseline gap-2">
                  {data.totalStartingPrice.toLocaleString()} 
                  <span className="text-sm font-medium opacity-60">د.ج</span>
              </p>
            </div>
          )}
        </header>

        {/* Main Content Area */}
        <main className={`px-4 pb-6 transition-all ${activeTab === Tab.Dashboard ? '-mt-5' : 'mt-2'}`}>
          {activeTab === Tab.Dashboard && (
            <Dashboard 
              totals={totals} 
              totalStartingPrice={data.totalStartingPrice} 
              onAddExpense={() => openModal('expense')}
              onAddDelivery={() => openModal('delivery')}
            />
          )}
          {activeTab === Tab.Expenses && <ExpenseList expenses={data.expenses} onDelete={deleteExpense} />}
          {activeTab === Tab.Deliveries && <DeliveryList deliveries={data.deliveries} onDelete={deleteDelivery} />}
        </main>
      </div>

      {/* Bottom Navigation - Fixed at bottom of flex container */}
      <nav className="bg-white/80 backdrop-blur-md border-t border-slate-200 p-2 pb-6 flex justify-around items-center z-20 shrink-0">
        <button 
          onClick={() => setActiveTab(Tab.Dashboard)}
          className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${activeTab === Tab.Dashboard ? 'text-blue-900 bg-blue-50 font-bold' : 'text-slate-400'}`}
        >
          <LayoutDashboard size={24} />
          <span className="text-[10px] font-bold">الرئيسية</span>
        </button>
        <button 
          onClick={() => setActiveTab(Tab.Expenses)}
          className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${activeTab === Tab.Expenses ? 'text-rose-600 bg-rose-50 font-bold' : 'text-slate-400'}`}
        >
          <Receipt size={24} />
          <span className="text-[10px] font-bold">المصاريف</span>
        </button>
        <button 
          onClick={() => setActiveTab(Tab.Deliveries)}
          className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl transition-all ${activeTab === Tab.Deliveries ? 'text-emerald-600 bg-emerald-50 font-bold' : 'text-slate-400'}`}
        >
          <Truck size={24} />
          <span className="text-[10px] font-bold">التوصيلات</span>
        </button>
      </nav>

      {isAddModalOpen && (
        <AddModal 
          type={modalType} 
          onClose={() => setIsAddModalOpen(false)} 
          onAdd={
            modalType === 'expense' ? handleAddExpense : 
            modalType === 'delivery' ? handleAddDelivery : 
            handleUpdateInitialPrice
          }
          onNewDay={handleNewDay}
          history={data.history}
        />
      )}
    </div>
  );
};

export default App;
