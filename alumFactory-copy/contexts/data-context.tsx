import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  availability: string;
}

export interface Order {
  id: string;
  orderName: string;
  date: string;
  price: string;
  status: string;
  customerId: string;
}

export interface Measurement {
  id: string;
  productName: string;
  width: string;
  length: string;
  orderId: string;
  price?: string; // Automatically calculated based on product price and dimensions
}

export interface CustomFormula {
  id: string;
  label: string;
  formula: string; // e.g., "length - 200", "width + 50", "(width - 30) / 2"
}

export interface Product {
  id: string;
  productNum: string;
  productName: string;
  price: string;
  productType?: string; // Optional: can be determined from product name/number
  customFormulas?: CustomFormula[]; // Custom calculation formulas
}

interface DataContextType {
  customers: Customer[];
  orders: Order[];
  measurements: Measurement[];
  products: Product[];
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addOrder: (order: Order) => void;
  updateOrder: (id: string, order: Partial<Order>) => void;
  deleteOrder: (id: string) => void;
  addMeasurement: (measurement: Measurement) => void;
  updateMeasurement: (id: string, measurement: Partial<Measurement>) => void;
  deleteMeasurement: (id: string) => void;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  getCustomerById: (id: string) => Customer | undefined;
  getOrderById: (id: string) => Order | undefined;
  getProductById: (id: string) => Product | undefined;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const addCustomer = (customer: Customer) => {
    setCustomers([...customers, customer]);
  };

  const updateCustomer = (id: string, customer: Partial<Customer>) => {
    setCustomers(customers.map(c => c.id === id ? { ...c, ...customer } : c));
  };

  const deleteCustomer = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
    // Also delete related orders and measurements
    const relatedOrders = orders.filter(o => o.customerId === id);
    relatedOrders.forEach(order => {
      setOrders(orders.filter(o => o.id !== order.id));
      setMeasurements(measurements.filter(m => m.orderId !== order.id));
    });
  };

  const addOrder = (order: Order) => {
    setOrders([...orders, order]);
  };

  const updateOrder = (id: string, order: Partial<Order>) => {
    setOrders(orders.map(o => o.id === id ? { ...o, ...order } : o));
  };

  const deleteOrder = (id: string) => {
    setOrders(orders.filter(o => o.id !== id));
    // Also delete related measurements
    setMeasurements(measurements.filter(m => m.orderId !== id));
  };

  // Helper function to calculate measurement price
  const calculateMeasurementPrice = (productPrice: string, width: string, length: string): string => {
    const price = parseFloat(productPrice);
    const w = parseFloat(width);
    const l = parseFloat(length);
    
    if (isNaN(price) || isNaN(w) || isNaN(l) || price < 0 || w <= 0 || l <= 0) {
      return '0';
    }
    
    // Calculate price: product price per square meter * (width * length in square meters)
    // Assuming dimensions are in millimeters, convert to meters: (width/1000) * (length/1000)
    const areaInSquareMeters = (w / 1000) * (l / 1000);
    const totalPrice = price * areaInSquareMeters;
    
    return totalPrice.toFixed(2);
  };

  // Helper function to recalculate order total from all measurements
  const recalculateOrderPrice = (orderId: string) => {
    const orderMeasurements = measurements.filter(m => m.orderId === orderId);
    const totalPrice = orderMeasurements.reduce((sum, m) => {
      const price = parseFloat(m.price || '0');
      return sum + (isNaN(price) ? 0 : price);
    }, 0);
    
    const order = orders.find(o => o.id === orderId);
    if (order) {
      updateOrder(orderId, { price: totalPrice.toFixed(2) });
    }
  };

  const addMeasurement = (measurement: Measurement) => {
    // Calculate price if product exists
    const product = products.find(p => p.productName === measurement.productName);
    let measurementWithPrice = measurement;
    
    if (product && measurement.width && measurement.length) {
      const calculatedPrice = calculateMeasurementPrice(
        product.price,
        measurement.width,
        measurement.length
      );
      measurementWithPrice = { ...measurement, price: calculatedPrice };
    }
    
    setMeasurements(prevMeasurements => {
      const newMeasurements = [...prevMeasurements, measurementWithPrice];
      
      // Recalculate order total
      if (measurement.orderId) {
        const orderMeasurements = newMeasurements.filter(m => m.orderId === measurement.orderId);
        const totalPrice = orderMeasurements.reduce((sum, m) => {
          const price = parseFloat(m.price || '0');
          return sum + (isNaN(price) ? 0 : price);
        }, 0);
        
        setOrders(prevOrders => 
          prevOrders.map(o => o.id === measurement.orderId ? { ...o, price: totalPrice.toFixed(2) } : o)
        );
      }
      
      return newMeasurements;
    });
  };

  const updateMeasurement = (id: string, measurement: Partial<Measurement>) => {
    setMeasurements(prevMeasurements => {
      const existingMeasurement = prevMeasurements.find(m => m.id === id);
      if (!existingMeasurement) return prevMeasurements;
      
      const updatedMeasurement = { ...existingMeasurement, ...measurement };
      
      // Recalculate price if product, width, or length changed
      const product = products.find(p => p.productName === updatedMeasurement.productName);
      if (product && updatedMeasurement.width && updatedMeasurement.length) {
        const calculatedPrice = calculateMeasurementPrice(
          product.price,
          updatedMeasurement.width,
          updatedMeasurement.length
        );
        updatedMeasurement.price = calculatedPrice;
      }
      
      const newMeasurements = prevMeasurements.map(m => m.id === id ? updatedMeasurement : m);
      
      // Recalculate order total for both old and new order (if order changed)
      const orderId = updatedMeasurement.orderId || existingMeasurement.orderId;
      if (orderId) {
        const orderMeasurements = newMeasurements.filter(m => m.orderId === orderId);
        const totalPrice = orderMeasurements.reduce((sum, m) => {
          const price = parseFloat(m.price || '0');
          return sum + (isNaN(price) ? 0 : price);
        }, 0);
        
        setOrders(prevOrders => 
          prevOrders.map(o => o.id === orderId ? { ...o, price: totalPrice.toFixed(2) } : o)
        );
      }
      
      return newMeasurements;
    });
  };

  const deleteMeasurement = (id: string) => {
    setMeasurements(prevMeasurements => {
      const measurement = prevMeasurements.find(m => m.id === id);
      const orderId = measurement?.orderId;
      
      const newMeasurements = prevMeasurements.filter(m => m.id !== id);
      
      // Recalculate order total
      if (orderId) {
        const orderMeasurements = newMeasurements.filter(m => m.orderId === orderId);
        const totalPrice = orderMeasurements.reduce((sum, m) => {
          const price = parseFloat(m.price || '0');
          return sum + (isNaN(price) ? 0 : price);
        }, 0);
        
        setOrders(prevOrders => 
          prevOrders.map(o => o.id === orderId ? { ...o, price: totalPrice.toFixed(2) } : o)
        );
      }
      
      return newMeasurements;
    });
  };

  const getCustomerById = (id: string) => {
    return customers.find(c => c.id === id);
  };

  const getOrderById = (id: string) => {
    return orders.find(o => o.id === id);
  };

  const addProduct = (product: Product) => {
    setProducts([...products, product]);
  };

  const updateProduct = (id: string, product: Partial<Product>) => {
    setProducts(products.map(p => p.id === id ? { ...p, ...product } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const getProductById = (id: string) => {
    return products.find(p => p.id === id);
  };

  return (
    <DataContext.Provider
      value={{
        customers,
        orders,
        measurements,
        products,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        addOrder,
        updateOrder,
        deleteOrder,
        addMeasurement,
        updateMeasurement,
        deleteMeasurement,
        addProduct,
        updateProduct,
        deleteProduct,
        getCustomerById,
        getOrderById,
        getProductById,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

