import { createContext, useContext, useState, ReactNode, useEffect, useRef, useCallback } from "react";
import { api } from "../services/api";

export type Reservation = {
  id: string;
  name: string;
  guests: number;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "cancelled";
  phone: string;
  note?: string;
  createdAt: string;
};

export type MenuItem = {
  id: number;
  name: string;
  category: string;
  price: string;
  description: string;
  status: "active" | "inactive";
  image: string;
  featured?: boolean;
  rating?: number;
};

export type Order = {
  id: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  total_amount: string;
  status: string;
  payment_method: string;
  note: string | null;
  created_at: string;
  updated_at: string;
  user_email: string | null;
};

interface DataContextType {
  reservations: Reservation[];
  addReservation: (reservation: Omit<Reservation, "id" | "status" | "createdAt">) => Promise<Reservation>;
  updateReservationStatus: (id: string, status: Reservation["status"]) => Promise<void>;
  deleteReservation: (id: string) => Promise<void>;
  refreshReservations: () => Promise<void>;

  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, "id">) => Promise<void>;
  updateMenuItem: (id: number, item: Partial<Omit<MenuItem, "id">>) => Promise<void>;
  updateMenuItemStatus: (id: number, status: MenuItem["status"]) => Promise<void>;
  deleteMenuItem: (id: number) => Promise<void>;
  refreshMenuItems: () => Promise<void>;

  orders: Order[];
  refreshOrders: () => Promise<void>;
}

const POLL_INTERVAL = 10000; // 10 seconds

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const isFirstRender = useRef(true);

  const refreshReservations = async () => {
    try {
      const data = await api.getReservations();
      setReservations(data);
    } catch (error) {
      console.error('Error fetching reservations:', error);
    }
  };

  const refreshMenuItems = async () => {
    try {
      const data = await api.getMenuItems();
      setMenuItems(data);
    } catch (error) {
      console.error('Error fetching menu items:', error);
    }
  };

  const refreshOrders = async () => {
    try {
      const data = await api.getOrders();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  // Initial load
  useEffect(() => {
    refreshReservations();
    refreshMenuItems();
    refreshOrders();
  }, []);

  // Auto-polling: refresh data every POLL_INTERVAL
  useEffect(() => {
    const interval = setInterval(() => {
      refreshReservations();
      refreshMenuItems();
      refreshOrders();
    }, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, []);

  const addReservation = async (reservationData: Omit<Reservation, "id" | "status" | "createdAt">) => {
    const newReservation = await api.createReservation(reservationData);
    setReservations((prev) => [newReservation, ...prev]);
    return newReservation;
  };

  const updateReservationStatus = async (id: string, status: Reservation["status"]) => {
    await api.updateReservationStatus(id, status);
    setReservations((prev) => prev.map((res) => (res.id === id ? { ...res, status } : res)));
    // Also refresh orders to keep everything in sync
    refreshOrders();
  };

  const deleteReservation = async (id: string) => {
    await api.deleteReservation(id);
    setReservations((prev) => prev.filter((res) => res.id !== id));
  };

  const addMenuItem = async (itemData: Omit<MenuItem, "id">) => {
    await api.createMenuItem(itemData);
    await refreshMenuItems();
  };

  const updateMenuItem = async (id: number, itemData: Partial<Omit<MenuItem, "id">>) => {
    await api.updateMenuItem(id, itemData);
    await refreshMenuItems();
  };

  const updateMenuItemStatus = async (id: number, status: MenuItem["status"]) => {
    await api.updateMenuItemStatus(id, status);
    await refreshMenuItems();
  };

  const deleteMenuItem = async (id: number) => {
    await api.deleteMenuItem(id);
    await refreshMenuItems();
  };

  return (
    <DataContext.Provider
      value={{
        reservations,
        addReservation,
        updateReservationStatus,
        deleteReservation,
        refreshReservations,
        menuItems,
        addMenuItem,
        updateMenuItem,
        updateMenuItemStatus,
        deleteMenuItem,
        refreshMenuItems,
        orders,
        refreshOrders,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within DataProvider");
  }
  return context;
}