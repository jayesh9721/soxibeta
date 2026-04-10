import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Medicine } from '../data/medicinesDB';
import { defaultMedicines } from '../data/medicinesDB';

export interface CartItem {
  medicineId: string;
  quantity: number;
  price: number;
  purchasePrice: number;
  name: string;
  category: string;
}

export interface User {
  id: string;
  email: string;
  password?: string;
  role: 'admin' | 'patient';
  name: string;
  address?: string;
  phone?: string;
  familyMembers?: string[]; // Names
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  vat: number;
  total: number;
  status: 'Order Placed' | 'Processing' | 'Packed' | 'Out for Delivery' | 'Delivered';
  deliveryType: 'Instant' | 'Scheduled' | 'Pickup';
  paymentMethod: 'COD' | 'Card';
  date: string;
}

export interface RxSubmission {
  id: string;
  userId: string;
  imageUrl: string;
  date: string;
  status: 'Reviewing' | 'Approved' | 'Rejected';
  rejectionReason?: string;
  associatedMedicines?: string[]; // IDs
}

export interface Transaction {
  id: string;
  date: string; // ISO
  items: CartItem[];
  subtotal: number;
  vat: number;
  total: number;
  paymentMethod: 'Cash' | 'Card';
}

interface DatabaseContextType {
  inventory: Medicine[];
  transactions: Transaction[];
  users: User[];
  orders: Order[];
  rxQueue: RxSubmission[];
  currentUser: User | null;
  cart: CartItem[];
  addToCart: (medicine: Medicine, quantity: number) => void;
  updateCartQuantity: (medicineId: string, delta: number) => void;
  removeFromCart: (medicineId: string) => void;
  clearCart: () => void;
  processSale: (cartItems: CartItem[], paymentMethod: 'Cash' | 'Card') => string | null;
  createOrder: (orderData: Omit<Order, 'id' | 'date' | 'status'>) => string;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  submitPrescription: (imageUrl: string) => void;
  updateRxStatus: (rxId: string, status: RxSubmission['status'], reason?: string, medIds?: string[]) => void;
  signup: (userData: Omit<User, 'id' | 'role'>) => boolean;
  login: (email: string, password?: string, role?: 'admin' | 'patient') => User | null;
  logout: () => void;
  resetDatabase: () => void;
  reviewedAlerts: string[];
  markAlertAsReviewed: (id: string) => void;
  markAllAlertsAsReviewed: (ids: string[]) => void;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<Medicine[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [rxQueue, setRxQueue] = useState<RxSubmission[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [reviewedAlerts, setReviewedAlerts] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize from LocalStorage or Default
  useEffect(() => {
    const savedInventory = localStorage.getItem('pharma_inventory');
    const savedTransactions = localStorage.getItem('pharma_transactions');
    
    if (savedInventory) {
      setInventory(JSON.parse(savedInventory));
    } else {
      setInventory(defaultMedicines);
      localStorage.setItem('pharma_inventory', JSON.stringify(defaultMedicines));
    }

    if (savedTransactions) {
      setTransactions(JSON.parse(savedTransactions));
    } else {
      setTransactions([]);
    }

    const savedReviewed = localStorage.getItem('pharma_reviewed_alerts');
    if (savedReviewed) {
      setReviewedAlerts(JSON.parse(savedReviewed));
    }

    const savedUsers = localStorage.getItem('pharma_users');
    if (savedUsers) setUsers(JSON.parse(savedUsers));

    const savedOrders = localStorage.getItem('pharma_orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));

    const savedRx = localStorage.getItem('pharma_rx_submissions');
    if (savedRx) setRxQueue(JSON.parse(savedRx));

    const savedCurrentUser = localStorage.getItem('pharma_current_user');
    if (savedCurrentUser) setCurrentUser(JSON.parse(savedCurrentUser));

    const savedCart = localStorage.getItem('pharma_cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    setIsLoaded(true);
  }, []);

  const addToCart = (medicine: Medicine, quantity: number) => {
    setCart(prev => {
        const existing = prev.find(item => item.medicineId === medicine.id);
        let updated;
        if (existing) {
            updated = prev.map(item => item.medicineId === medicine.id 
                ? { ...item, quantity: item.quantity + quantity } 
                : item
            );
        } else {
            updated = [...prev, {
                medicineId: medicine.id,
                quantity,
                price: medicine.price,
                purchasePrice: medicine.purchasePrice,
                name: medicine.name,
                category: medicine.category
            }];
        }
        localStorage.setItem('pharma_cart', JSON.stringify(updated));
        return updated;
    });
  };

  const updateCartQuantity = (medicineId: string, delta: number) => {
    setCart(prev => {
        const updated = prev.map(item => item.medicineId === medicineId 
            ? { ...item, quantity: Math.max(1, item.quantity + delta) } 
            : item
        );
        localStorage.setItem('pharma_cart', JSON.stringify(updated));
        return updated;
    });
  };

  const removeFromCart = (medicineId: string) => {
    setCart(prev => {
        const updated = prev.filter(item => item.medicineId !== medicineId);
        localStorage.setItem('pharma_cart', JSON.stringify(updated));
        return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('pharma_cart');
  };

  const processSale = (cartItems: CartItem[], paymentMethod: 'Cash' | 'Card') => {
    if (cartItems.length === 0) return null;

    // 1. Calculate values
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const vat = subtotal * 0.05; // Strict 5% VAT
    const total = subtotal + vat;

    // 2. Create Transaction record
    const newTransaction: Transaction = {
      id: `TXN-${Date.now()}`,
      date: new Date().toISOString(),
      items: cartItems,
      subtotal,
      vat,
      total,
      paymentMethod
    };

    // 3. Update Inventory Stock
    const updatedInventory = inventory.map(med => {
      const cartItem = cartItems.find(item => item.medicineId === med.id);
      if (cartItem) {
        return { ...med, stock: Math.max(0, med.stock - cartItem.quantity) };
      }
      return med;
    });

    // Calculate new transactions array for both state and localStorage
    const updatedTransactions = [newTransaction, ...transactions];

    // Save to state
    setInventory(updatedInventory);
    setTransactions(updatedTransactions);

    // Save to localStorage
    localStorage.setItem('pharma_inventory', JSON.stringify(updatedInventory));
    localStorage.setItem('pharma_transactions', JSON.stringify(updatedTransactions));

    return newTransaction.id;
  };

  const resetDatabase = () => {
    setInventory(defaultMedicines);
    setTransactions([]);
    setReviewedAlerts([]);
    localStorage.setItem('pharma_inventory', JSON.stringify(defaultMedicines));
    localStorage.setItem('pharma_transactions', JSON.stringify([]));
    localStorage.setItem('pharma_reviewed_alerts', JSON.stringify([]));
  };

  const markAlertAsReviewed = (id: string) => {
    setReviewedAlerts(prev => {
      if (prev.includes(id)) return prev;
      const updated = [...prev, id];
      localStorage.setItem('pharma_reviewed_alerts', JSON.stringify(updated));
      return updated;
    });
  };

  const signup = (userData: Omit<User, 'id' | 'role'>) => {
    if (users.find(u => u.email === userData.email)) return false;
    const newUser: User = { 
      ...userData, 
      id: `USR-${Date.now()}`, 
      role: 'patient',
      familyMembers: []
    };
    const updated = [...users, newUser];
    setUsers(updated);
    localStorage.setItem('pharma_users', JSON.stringify(updated));
    return true;
  };

  const login = (email: string, password?: string, role: 'admin' | 'patient' = 'patient') => {
    if (role === 'admin' && email === 'admin' && password === 'Admin123') {
      const admin: User = { id: 'ADMIN', email: 'admin', name: 'Pharmacist Admin', role: 'admin' };
      setCurrentUser(admin);
      localStorage.setItem('pharma_current_user', JSON.stringify(admin));
      return admin;
    }
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('pharma_current_user', JSON.stringify(user));
      return user;
    }
    return null;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('pharma_current_user');
    localStorage.removeItem('isAuthenticated'); // For legacy support
  };

  const createOrder = (orderData: Omit<Order, 'id' | 'date' | 'status'>) => {
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Date.now()}`,
      date: new Date().toISOString(),
      status: 'Order Placed'
    };
    const updated = [newOrder, ...orders];
    setOrders(updated);
    localStorage.setItem('pharma_orders', JSON.stringify(updated));
    return newOrder.id;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    setOrders(updated);
    localStorage.setItem('pharma_orders', JSON.stringify(updated));
  };

  const submitPrescription = (imageUrl: string) => {
    if (!currentUser) return;
    const newRx: RxSubmission = {
      id: `RX-${Date.now()}`,
      userId: currentUser.id,
      imageUrl,
      date: new Date().toISOString(),
      status: 'Reviewing'
    };
    const updated = [newRx, ...rxQueue];
    setRxQueue(updated);
    localStorage.setItem('pharma_rx_submissions', JSON.stringify(updated));
  };

  const updateRxStatus = (rxId: string, status: RxSubmission['status'], reason?: string, medIds?: string[]) => {
    const updated = rxQueue.map(rx => rx.id === rxId ? { ...rx, status, rejectionReason: reason, associatedMedicines: medIds } : rx);
    setRxQueue(updated);
    localStorage.setItem('pharma_rx_submissions', JSON.stringify(updated));
  };

  const markAllAlertsAsReviewed = (ids: string[]) => {
    setReviewedAlerts(prev => {
      const uniqueNew = ids.filter(id => !prev.includes(id));
      const updated = [...prev, ...uniqueNew];
      localStorage.setItem('pharma_reviewed_alerts', JSON.stringify(updated));
      return updated;
    });
  };

  if (!isLoaded) return null;

  return (
    <DatabaseContext.Provider value={{ 
      inventory, 
      transactions, 
      users,
      orders,
      rxQueue,
      currentUser,
      cart,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      processSale, 
      createOrder,
      updateOrderStatus,
      submitPrescription,
      updateRxStatus,
      signup,
      login,
      logout,
      resetDatabase, 
      reviewedAlerts, 
      markAlertAsReviewed,
      markAllAlertsAsReviewed 
    }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase() {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}
