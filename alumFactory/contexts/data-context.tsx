import { customersAPI, measurementsAPI, ordersAPI, productsAPI } from '@/utils/api';
import { useAuth } from '@/contexts/auth-context';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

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
  fixedLength?: string; // אורך קבוע (hight2) – for products with window + fixed section
  price?: string; // Automatically calculated based on product price and dimensions
  notes?: string; // Notes for the measurement
  tarisHazaza?: string; // 'yes' or 'no' for תריס הזזה (only for חלון category)
  taris?: string; // 'yes' or 'no' for תריס (only for חלון category)
  tarisType?: string; // 'אור' or 'מקוצף' for תריס type (only when תריס is 'yes')
  // הוספת חלון מתקדמת – שמירה ב-DB
  glassType?: string; // סוג זכוכית
  ralColorCode?: string; // קוד צבע RAL (למשל RAL 9016)
  ralColorName?: string; // שם צבע RAL
  imageBase64?: string; // תמונת תצוגה (base64) – אופציונלי
}

export interface CustomFormula {
  id: string;
  label: string;
  formula: string; // e.g., "length - 200", "width + 50", "(width - 30) / 2", or "yes"/"no" for תריס הזזה
  shutterMeasurement?: string; // For תריס הזזה when formula is "yes"
  quantity?: number;
  profileNumber?: string; // מס פרופיל – for selected measurement types
}

export interface Product {
  id: string;
  productNum: string;
  productName: string;
  price: string;
  category?: 'חלון' | 'קייפ' | 'דלת' | 'קבוע'; // Product category
  productType?: string; // Optional: can be determined from product name/number
  /** כובע – כיסוי קצה / רכיב משלים לפרופיל */
  hasCap?: boolean;
  customFormulas?: CustomFormula[]; // Custom calculation formulas
  categoryFields?: Record<string, any>; // Category-specific fields (measurements, options, etc.)
}

interface DataContextType {
  customers: Customer[];
  orders: Order[];
  measurements: Measurement[];
  products: Product[];
  isLoading: boolean;
  refreshData: () => Promise<void>;
  addCustomer: (customer: Customer) => Promise<void>;
  updateCustomer: (id: string, customer: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  addOrder: (order: Order) => Promise<void>;
  updateOrder: (id: string, order: Partial<Order>) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
  addMeasurement: (measurement: Measurement) => Promise<void>;
  updateMeasurement: (id: string, measurement: Partial<Measurement>) => Promise<void>;
  deleteMeasurement: (id: string) => Promise<void>;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (id: string, product: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  getCustomerById: (id: string) => Customer | undefined;
  getOrderById: (id: string) => Order | undefined;
  getProductById: (id: string) => Product | undefined;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isUnauthorized = (err: unknown) => {
    const msg = err instanceof Error ? err.message : String(err);
    return msg.includes('Not authorized') || msg.includes('התחברות פגה') || msg.includes('התחבר מחדש');
  };

  const clearUserData = () => {
    setCustomers([]);
    setOrders([]);
    setMeasurements([]);
  };

  // כשמשתנה המשתמש המחובר – לאפס נתונים ולטעון מחדש (כדי לא להציג פרטים של חשבון אחר)
  useEffect(() => {
    const userId = user?.id ?? null;
    clearUserData();
    if (!userId) {
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    const load = async () => {
      try {
        await Promise.all([
          loadProducts(),
          loadCustomers(),
          loadOrders(),
          loadMeasurements(),
        ]);
      } catch (error) {
        if (!cancelled) {
          console.error('Error refreshing data:', error);
          if (isUnauthorized(error)) await logout();
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const refreshData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([
        loadProducts(),
        loadCustomers(),
        loadOrders(),
        loadMeasurements(),
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
      if (isUnauthorized(error)) await logout();
    } finally {
      setIsLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      console.log('Loading products from database...');
      const response = await productsAPI.getAll();
      console.log('Products API response:', response);
      
      if (response?.success && response?.data) {
        const formattedProducts = await Promise.all(
          response.data.map(async (p: any) => {
            // Filter out 'שלבים' from customFormulas
            const originalFormulas = p.customFormulas || [];
            const cleanedFormulas = originalFormulas.filter((f: any) => f.label !== 'שלבים');
            
            // If formulas were cleaned, update the product in database
            if (cleanedFormulas.length !== originalFormulas.length) {
              console.log(`Cleaning 'שלבים' from product ${p.id} (${p.productName})`);
              try {
                await productsAPI.update(p.id, {
                  productNum: p.productNum,
                  productName: p.productName,
                  price: p.price,
                  category: p.category,
                  hasCap: !!(p as { hasCap?: boolean }).hasCap,
                  customFormulas: cleanedFormulas,
                });
                console.log(`Successfully cleaned product ${p.id}`);
              } catch (updateError) {
                console.error(`Error cleaning product ${p.id}:`, updateError);
              }
            }
            
            return {
              id: p.id,
              productNum: p.productNum,
              productName: p.productName,
              price: p.price,
              category: p.category,
              hasCap: !!(p as { hasCap?: boolean }).hasCap,
              customFormulas: cleanedFormulas,
            };
          })
        );
        console.log('Formatted products:', formattedProducts);
        setProducts(formattedProducts);
      } else {
        console.warn('Products response format unexpected:', response);
        // Try to handle if data is directly in response
        if (Array.isArray(response)) {
          const formattedProducts = await Promise.all(
            response.map(async (p: any) => {
              // Filter out 'שלבים' from customFormulas
              const originalFormulas = p.customFormulas || [];
              const cleanedFormulas = originalFormulas.filter((f: any) => f.label !== 'שלבים');
              
              // If formulas were cleaned, update the product in database
              if (cleanedFormulas.length !== originalFormulas.length) {
                console.log(`Cleaning 'שלבים' from product ${p.id} (${p.productName})`);
                try {
                  await productsAPI.update(p.id, {
                    productNum: p.productNum,
                    productName: p.productName,
                    price: p.price,
                    category: p.category,
                    hasCap: !!(p as { hasCap?: boolean }).hasCap,
                    customFormulas: cleanedFormulas,
                  });
                  console.log(`Successfully cleaned product ${p.id}`);
                } catch (updateError) {
                  console.error(`Error cleaning product ${p.id}:`, updateError);
                }
              }
              
              return {
                id: p.id,
                productNum: p.productNum,
                productName: p.productName,
                price: p.price,
                category: p.category,
                hasCap: !!(p as { hasCap?: boolean }).hasCap,
                customFormulas: cleanedFormulas,
              };
            })
          );
          setProducts(formattedProducts);
        }
      }
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const loadCustomers = async () => {
    try {
      console.log('Loading customers from database...');
      const response = await customersAPI.getAll();
      console.log('Customers API response:', response);
      
      if (response?.success && response?.data) {
        const formattedCustomers = response.data.map((c: any) => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          address: c.address,
          availability: c.availability,
        }));
        console.log('Formatted customers:', formattedCustomers);
        setCustomers(formattedCustomers);
      } else {
        console.warn('Customers response format unexpected:', response);
        if (Array.isArray(response)) {
          const formattedCustomers = response.map((c: any) => ({
            id: c.id,
            name: c.name,
            phone: c.phone,
            address: c.address,
            availability: c.availability,
          }));
          setCustomers(formattedCustomers);
        }
      }
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  const loadOrders = async () => {
    try {
      console.log('Loading orders from database...');
      const response = await ordersAPI.getAll();
      console.log('Orders API response:', response);
      
      if (response?.success && response?.data) {
        const formattedOrders = response.data.map((o: any) => ({
          id: o.id,
          orderName: o.orderName,
          date: o.date,
          price: o.price || '0',
          status: o.status,
          customerId: o.customerId,
        }));
        console.log('Formatted orders:', formattedOrders);
        setOrders(formattedOrders);
      } else {
        console.warn('Orders response format unexpected:', response);
        if (Array.isArray(response)) {
          const formattedOrders = response.map((o: any) => ({
            id: o.id,
            orderName: o.orderName,
            date: o.date,
            price: o.price || '0',
            status: o.status,
            customerId: o.customerId,
          }));
          setOrders(formattedOrders);
        }
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const loadMeasurements = async () => {
    try {
      console.log('Loading measurements from database...');
      const response = await measurementsAPI.getAll();
      console.log('Measurements API response:', response);
      
      if (response?.success && response?.data) {
        const formattedMeasurements = response.data.map((m: any) => ({
          id: m.id,
          productName: m.productName,
          width: m.width,
          fixedLength: m.fixedLength,
          length: m.length,
          orderId: m.orderId,
          price: m.price || m.computed_value || '0',
          notes: m.notes || '',
          tarisHazaza: m.tarisHazaza || m.taris_hazaza,
          taris: m.taris,
          tarisType: m.tarisType || m.taris_type,
          glassType: m.glassType,
          ralColorCode: m.ralColorCode,
          ralColorName: m.ralColorName,
          imageBase64: m.imageBase64 ?? m.image_base64 ?? null,
        }));
        console.log('Formatted measurements:', formattedMeasurements);
        setMeasurements(formattedMeasurements);
      } else {
        console.warn('Measurements response format unexpected:', response);
        if (Array.isArray(response)) {
          const formattedMeasurements = response.map((m: any) => ({
            id: m.id,
            productName: m.productName,
            width: m.width,
            fixedLength: m.fixedLength,
            length: m.length,
            orderId: m.orderId,
            price: m.price || m.computed_value || '0',
            notes: m.notes || '',
            tarisHazaza: m.tarisHazaza || m.taris_hazaza,
            taris: m.taris,
            tarisType: m.tarisType || m.taris_type,
            glassType: m.glassType,
            ralColorCode: m.ralColorCode,
            ralColorName: m.ralColorName,
            imageBase64: m.imageBase64 ?? m.image_base64 ?? null,
          }));
          setMeasurements(formattedMeasurements);
        }
      }
    } catch (error) {
      console.error('Error loading measurements:', error);
      if (isUnauthorized(error)) await logout();
    }
  };

  const addCustomer = async (customer: Customer) => {
    try {
      const response = await customersAPI.create({
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        availability: customer.availability,
      });
      
      if (response?.success && response?.data) {
        const newCustomer = {
          id: response.data.id,
          name: response.data.name,
          phone: response.data.phone,
          address: response.data.address,
          availability: response.data.availability,
        };
        setCustomers([...customers, newCustomer]);
      } else {
        throw new Error(response?.message || 'Failed to create customer');
      }
    } catch (error) {
      console.error('Error adding customer:', error);
      throw error;
    }
  };

  const updateCustomer = async (id: string, customer: Partial<Customer>) => {
    try {
      const response = await customersAPI.update(id, {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        availability: customer.availability,
      });
      
      if (response?.success && response?.data) {
        const updatedCustomer = {
          id: response.data.id,
          name: response.data.name,
          phone: response.data.phone,
          address: response.data.address,
          availability: response.data.availability,
        };
        setCustomers(customers.map(c => c.id === id ? updatedCustomer : c));
      } else {
        throw new Error(response?.message || 'Failed to update customer');
      }
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  };

  const deleteCustomer = async (id: string) => {
    try {
      const response = await customersAPI.delete(id);
      if (response?.success) {
    setCustomers(customers.filter(c => c.id !== id));
    // Also delete related orders and measurements
    const relatedOrders = orders.filter(o => o.customerId === id);
    relatedOrders.forEach(order => {
      setOrders(orders.filter(o => o.id !== order.id));
      setMeasurements(measurements.filter(m => m.orderId !== order.id));
    });
      } else {
        throw new Error(response?.message || 'Failed to delete customer');
      }
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  };

  const addOrder = async (order: Order) => {
    try {
      const response = await ordersAPI.create({
        orderName: order.orderName,
        date: order.date,
        customerId: order.customerId,
        status: order.status || 'PENDING',
        price: order.price || '0',
      });
      
      if (response?.success && response?.data) {
        const newOrder = {
          id: response.data.id,
          orderName: response.data.orderName,
          date: response.data.date,
          price: response.data.price || '0',
          status: response.data.status,
          customerId: response.data.customerId,
        };
        setOrders([...orders, newOrder]);
      } else {
        throw new Error(response?.message || 'Failed to create order');
      }
    } catch (error) {
      console.error('Error adding order:', error);
      throw error;
    }
  };

  const updateOrder = async (id: string, order: Partial<Order>) => {
    try {
      const response = await ordersAPI.update(id, {
        orderName: order.orderName,
        date: order.date,
        customerId: order.customerId,
        status: order.status != null ? String(order.status) : undefined,
        price: order.price,
      });
      
      if (response?.success && response?.data) {
        const updatedOrder = {
          id: response.data.id,
          orderName: response.data.orderName,
          date: response.data.date,
          price: response.data.price || '0',
          status: response.data.status,
          customerId: response.data.customerId,
        };
        setOrders(orders.map(o => o.id === id ? updatedOrder : o));
      } else {
        throw new Error(response?.message || 'Failed to update order');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      throw error;
    }
  };

  const deleteOrder = async (id: string) => {
    try {
      const response = await ordersAPI.delete(id);
      if (response?.success) {
    setOrders(orders.filter(o => o.id !== id));
    // Also delete related measurements
    setMeasurements(measurements.filter(m => m.orderId !== id));
      } else {
        throw new Error(response?.message || 'Failed to delete order');
      }
    } catch (error) {
      console.error('Error deleting order:', error);
      throw error;
    }
  };

  // Helper function to calculate measurement price
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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

  const addMeasurement = async (measurement: Measurement) => {
    try {
      // Get product to find product_id
    const product = products.find(p => p.productName === measurement.productName);
      if (!product) {
        throw new Error('Product not found');
      }

      // Always send taris fields, even if null
      const createData: any = {
        productName: measurement.productName,
        width: measurement.width,
        length: measurement.length,
        orderId: measurement.orderId,
        typeId: null, // Can be added later if needed
        notes: measurement.notes || '',
      };
      if (measurement.fixedLength !== undefined && measurement.fixedLength !== '') {
        createData.fixedLength = measurement.fixedLength;
      }

      // Always include taris fields - send the actual value or null
      // Make sure to send 'yes' or 'no' if they exist, otherwise null
      createData.taris_hazaza = measurement.tarisHazaza || null;
      createData.taris = measurement.taris || null;
      createData.taris_type = measurement.tarisType || null;

      // הוספת חלון מתקדמת – מידות, סוג זכוכית, צבע RAL, תמונה (נשמר ב-DB)
      createData.glassType = measurement.glassType ?? null;
      createData.ralColorCode = measurement.ralColorCode ?? null;
      createData.ralColorName = measurement.ralColorName ?? null;
      createData.imageBase64 = measurement.imageBase64 ?? null;

      console.log('Creating measurement with data:', createData);
      console.log('Original measurement data:', {
        tarisHazaza: measurement.tarisHazaza,
        taris: measurement.taris,
        tarisType: measurement.tarisType,
      });

      const response = await measurementsAPI.create(createData);

      if (response?.success && response?.data) {
        const newMeasurement = {
          id: response.data.id,
          productName: response.data.productName || measurement.productName,
          width: response.data.width || measurement.width,
          length: response.data.length || measurement.length,
          fixedLength: response.data.fixedLength !== undefined ? response.data.fixedLength : measurement.fixedLength,
          orderId: response.data.orderId || measurement.orderId,
          price: response.data.price || '0',
          notes: response.data.notes || measurement.notes || '',
          tarisHazaza: response.data.tarisHazaza || response.data.taris_hazaza || measurement.tarisHazaza,
          taris: response.data.taris || measurement.taris,
          tarisType: response.data.tarisType || response.data.taris_type || measurement.tarisType,
          glassType: response.data.glassType ?? measurement.glassType,
          ralColorCode: response.data.ralColorCode ?? measurement.ralColorCode,
          ralColorName: response.data.ralColorName ?? measurement.ralColorName,
          imageBase64: response.data.imageBase64 ?? measurement.imageBase64,
        };
        setMeasurements([...measurements, newMeasurement]);
        
        // Refresh orders to get updated total_price
        await loadOrders();
      } else {
        throw new Error(response?.message || 'Failed to create measurement');
      }
    } catch (error: any) {
      console.error('Error adding measurement:', error);
      const msg = error?.message || '';
      if (msg === 'Failed to fetch' || msg.includes('Network request failed') || msg.includes('לא ניתן להתחבר לשרת')) {
        throw new Error('לא ניתן להתחבר לשרת. וודא שהשרת פועל (למשל localhost:3000) ושה־EXPO_PUBLIC_API_URL נכון.');
      }
      throw error;
    }
  };

  const updateMeasurement = async (id: string, measurement: Partial<Measurement>) => {
    try {
      const existingMeasurement = measurements.find(m => m.id === id);
      if (!existingMeasurement) {
        throw new Error('Measurement not found');
      }

      // Prepare update data - use provided values or keep existing ones
      const updateData: any = {
        productName: measurement.productName !== undefined ? measurement.productName : existingMeasurement.productName,
        width: measurement.width !== undefined ? measurement.width : existingMeasurement.width,
        length: measurement.length !== undefined ? measurement.length : existingMeasurement.length,
        orderId: measurement.orderId !== undefined ? measurement.orderId : existingMeasurement.orderId,
        notes: measurement.notes !== undefined ? measurement.notes : existingMeasurement.notes,
      };
      // אורך קבוע (H2) – למוצרי קבוע תחתון, חייב לשלוח בעדכון כדי שהחישובים יהיו נכונים
      if (measurement.fixedLength !== undefined) {
        updateData.fixedLength = measurement.fixedLength !== null && measurement.fixedLength !== '' ? measurement.fixedLength : null;
      } else if (existingMeasurement.fixedLength !== undefined) {
        updateData.fixedLength = existingMeasurement.fixedLength !== null && existingMeasurement.fixedLength !== '' ? existingMeasurement.fixedLength : null;
      }

      // Handle taris fields - always send if provided in measurement object
      // The measurement object from handleSave always includes these fields (even if null)
      console.log('Measurement data received:', {
        tarisHazaza: measurement.tarisHazaza,
        taris: measurement.taris,
        tarisType: measurement.tarisType,
      });
      console.log('Existing measurement:', {
        tarisHazaza: existingMeasurement.tarisHazaza,
        taris: existingMeasurement.taris,
        tarisType: existingMeasurement.tarisType,
      });

      // Always send taris fields if they exist in measurement object
      // This ensures they are saved to database even if 'no' or null
      if (measurement.tarisHazaza !== undefined) {
        // Field is provided - use it (could be 'yes', 'no', or null)
        updateData.taris_hazaza = measurement.tarisHazaza;
        console.log('Setting taris_hazaza to:', measurement.tarisHazaza);
      } else {
        // Field not provided - keep existing or set to null
        updateData.taris_hazaza = existingMeasurement.tarisHazaza !== undefined ? existingMeasurement.tarisHazaza : null;
        console.log('Keeping existing taris_hazaza:', updateData.taris_hazaza);
      }

      if (measurement.taris !== undefined) {
        updateData.taris = measurement.taris;
        console.log('Setting taris to:', measurement.taris);
      } else {
        updateData.taris = existingMeasurement.taris !== undefined ? existingMeasurement.taris : null;
        console.log('Keeping existing taris:', updateData.taris);
      }

      if (measurement.tarisType !== undefined) {
        updateData.taris_type = measurement.tarisType;
        console.log('Setting taris_type to:', measurement.tarisType);
      } else {
        updateData.taris_type = existingMeasurement.tarisType !== undefined ? existingMeasurement.tarisType : null;
        console.log('Keeping existing taris_type:', updateData.taris_type);
      }

      if (measurement.glassType !== undefined) updateData.glassType = measurement.glassType;
      if (measurement.ralColorCode !== undefined) updateData.ralColorCode = measurement.ralColorCode;
      if (measurement.ralColorName !== undefined) updateData.ralColorName = measurement.ralColorName;
      if (measurement.imageBase64 !== undefined) updateData.imageBase64 = measurement.imageBase64;

      console.log('Updating measurement with data:', updateData);

      const response = await measurementsAPI.update(id, updateData);

      if (response?.success && response?.data) {
        const updatedMeasurement = {
          id: response.data.id,
          productName: response.data.productName || existingMeasurement.productName,
          width: response.data.width || existingMeasurement.width,
          length: response.data.length || existingMeasurement.length,
          fixedLength: response.data.fixedLength !== undefined ? response.data.fixedLength : existingMeasurement.fixedLength,
          orderId: response.data.orderId || existingMeasurement.orderId,
          price: response.data.price || existingMeasurement.price,
          notes: response.data.notes || existingMeasurement.notes || '',
          tarisHazaza: response.data.tarisHazaza !== undefined ? response.data.tarisHazaza : (response.data.taris_hazaza !== undefined ? response.data.taris_hazaza : existingMeasurement.tarisHazaza),
          taris: response.data.taris !== undefined ? response.data.taris : existingMeasurement.taris,
          tarisType: response.data.tarisType !== undefined ? response.data.tarisType : (response.data.taris_type !== undefined ? response.data.taris_type : existingMeasurement.tarisType),
        };
        console.log('Updated measurement from response:', updatedMeasurement);
        setMeasurements(measurements.map(m => m.id === id ? updatedMeasurement : m));
        
        // Refresh orders to get updated total_price
        await loadOrders();
      } else {
        console.error('Update failed:', response);
        throw new Error(response?.message || 'Failed to update measurement');
      }
    } catch (error) {
      console.error('Error updating measurement:', error);
      throw error;
    }
  };

  const deleteMeasurement = async (id: string) => {
    try {
      console.log('=== DELETE MEASUREMENT START ===');
      console.log('Deleting measurement ID:', id);
      console.log('ID type:', typeof id);
      console.log('Current measurements count:', measurements.length);
      console.log('Current measurements:', measurements.map(m => ({ id: m.id, productName: m.productName })));
      
      const response = await measurementsAPI.delete(id);
      console.log('Delete API response:', JSON.stringify(response, null, 2));
      console.log('Response type:', typeof response);
      console.log('Response success:', response?.success);
      console.log('Response message:', response?.message);
      
      // Check if response is successful
      if (response && (response.success === true || response.success === 'true')) {
        console.log('✅ Delete successful, updating state');
        const filteredMeasurements = measurements.filter(m => m.id !== id);
        console.log('Filtered measurements count:', filteredMeasurements.length);
        console.log('Removed measurement ID:', id);
        setMeasurements(filteredMeasurements);
        
        // Refresh orders to get updated total_price
        console.log('Refreshing orders...');
        await loadOrders();
        console.log('✅ Orders refreshed after deletion');
        console.log('=== DELETE MEASUREMENT SUCCESS ===');
      } else {
        const errorMessage = response?.message || 'Failed to delete measurement';
        console.error('❌ Delete failed:', errorMessage);
        console.error('Full response:', response);
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('=== DELETE MEASUREMENT ERROR ===');
      console.error('Error type:', error?.name);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      console.error('Full error:', error);
      throw error;
    }
  };

  const getCustomerById = (id: string) => {
    return customers.find(c => c.id === id);
  };

  const getOrderById = (id: string) => {
    return orders.find(o => o.id === id);
  };

  const addProduct = async (product: Product) => {
    try {
      const response = await productsAPI.create({
        productNum: product.productNum,
        productName: product.productName,
        price: product.price,
        category: product.category,
        hasCap: !!product.hasCap,
        customFormulas: product.customFormulas || [],
      });
      
      if (response?.success && response?.data) {
        const newProduct = {
          id: response.data.id,
          productNum: response.data.productNum,
          productName: response.data.productName,
          price: response.data.price,
          category: response.data.category,
          hasCap: !!response.data.hasCap,
          customFormulas: response.data.customFormulas || [],
        };
        setProducts([...products, newProduct]);
      } else {
        throw new Error(response?.message || 'Failed to create product');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  };

  const updateProduct = async (id: string, product: Partial<Product>) => {
    try {
      const existing = products.find((p) => p.id === id);
      const merged: Product = {
        id,
        productNum: product.productNum ?? existing?.productNum ?? '',
        productName: product.productName ?? existing?.productName ?? '',
        price: product.price ?? existing?.price ?? '',
        category: product.category !== undefined ? product.category : existing?.category,
        hasCap: product.hasCap !== undefined ? product.hasCap : existing?.hasCap ?? false,
        customFormulas: product.customFormulas !== undefined ? product.customFormulas : existing?.customFormulas ?? [],
      };
      const response = await productsAPI.update(id, {
        productNum: merged.productNum,
        productName: merged.productName,
        price: merged.price,
        category: merged.category,
        hasCap: !!merged.hasCap,
        customFormulas: merged.customFormulas,
      });
      
      if (response?.success && response?.data) {
        const updatedProduct = {
          id: response.data.id,
          productNum: response.data.productNum,
          productName: response.data.productName,
          price: response.data.price,
          category: response.data.category,
          hasCap: !!response.data.hasCap,
          customFormulas: response.data.customFormulas || [],
        };
        setProducts(products.map(p => p.id === id ? updatedProduct : p));
      } else {
        throw new Error(response?.message || 'Failed to update product');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      const response: any = await productsAPI.delete(id);
      if (response && response.success) {
        setProducts(products.filter(p => p.id !== id));
      } else {
        throw new Error(response?.message || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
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
        isLoading,
        refreshData,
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

