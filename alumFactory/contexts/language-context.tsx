import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { storage } from '@/utils/storage';

export type Language = 'he' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translations
const translations: Record<Language, Record<string, string>> = {
  he: {
    // Navigation
    'nav.dashboard': 'לוח בקרה',
    'nav.products': 'מוצרים',
    'nav.orders': 'הזמנות',
    'nav.customers': 'לקוחות',
    'nav.measurements': 'מדידות',
    'nav.search': 'חיפוש',
    'nav.materials': 'חומרים',
    
    // Common
    'common.add': 'הוסף',
    'common.edit': 'ערוך',
    'common.delete': 'מחק',
    'common.save': 'שמור',
    'common.cancel': 'ביטול',
    'common.search': 'חפש',
    'common.print': 'הדפס',
    'common.loading': 'טוען...',
    'common.noData': 'אין נתונים',
    
    // Dashboard
    'dashboard.title': 'לוח בקרה',
    'dashboard.welcome': 'ברוך הבא',
    'dashboard.welcomeBack': 'ברוך שובך',
    'dashboard.products': 'מוצרים',
    'dashboard.orders': 'הזמנות',
    'dashboard.customers': 'לקוחות',
    'dashboard.measurements': 'מדידות',
    'dashboard.quickActions': 'פעולות מהירות',
    'dashboard.useToolbar': 'השתמש בסרגל הכלים למעלה כדי לנווט לחלקים שונים של האפליקציה',
    
    // Materials
    'materials.title': 'הזמנת חומרים',
    'materials.selectOrder': 'בחר הזמנה',
    'materials.selectOrderPlaceholder': 'לחץ לבחירת הזמנה',
    'materials.order': 'הזמנה',
    'materials.date': 'תאריך',
    'materials.customer': 'לקוח',
    'materials.phone': 'טלפון',
    'materials.address': 'כתובת',
    'materials.materialsList': 'רשימת חומרים',
    'materials.materialType': 'סוג חומר',
    'materials.quantityMt': 'כמות (מ"ט)',
    'materials.quantityMeters': 'כמות (מטר)',
    'materials.total': 'סה"כ',
    'materials.noMaterials': 'אין חומרים להזמנה עבור הזמנה זו',
    'materials.addMeasurements': 'הוסף מדידות להזמנה כדי לראות את החומרים הנדרשים',
    'materials.selectOrderFirst': 'בחר הזמנה להצגת חומרים',
    'materials.clickToSelect': 'לחץ על כפתור "בחר הזמנה" למעלה',
    'materials.printError': 'אנא בחר הזמנה להדפסה',
    'materials.glass': 'זכוכית',
    'materials.allMaterials': 'כל החומרים',
    'materials.orderType': 'סוג הזמנה',
    
    // Search
    'search.title': 'חיפוש',
    'search.subtitle': 'עוזר AI מופעל על ידי ChatGPT',
    'search.placeholder': 'שאל אותי כל דבר...',
    'search.welcome': 'שלום! אני ChatGPT, העוזר האישי שלך. אני יכול לענות על שאלות, לעזור בקוד, להסביר מושגים ועוד. מה תרצה לדעת?',
    
    // Orders
    'orders.title': 'הזמנות',
    'orders.addOrder': 'הוסף הזמנה',
    'orders.search': 'חפש הזמנות...',
    'orders.noOrders': 'אין הזמנות',
    'orders.addFirst': 'הוסף הזמנה תחילה',
    'orders.noOrdersFound': 'לא נמצאו הזמנות',
    'orders.tryDifferent': 'נסה מונח חיפוש אחר',
    'orders.addCustomerFirst': 'אנא הוסף לפחות לקוח אחד תחילה',
    'orders.tapToStart': 'לחץ על "הוסף הזמנה" כדי להתחיל',
    
    // Products
    'products.title': 'מוצרים',
    'products.addProduct': 'הוסף מוצר',
    
    // Customers
    'customers.title': 'לקוחות',
    'customers.addCustomer': 'הוסף לקוח',
    
    // Measurements
    'measurements.title': 'מדידות',
    'measurements.addMeasurement': 'הוסף מדידה',
  },
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.products': 'Products',
    'nav.orders': 'Orders',
    'nav.customers': 'Customers',
    'nav.measurements': 'Measurements',
    'nav.search': 'Search',
    'nav.materials': 'Materials',
    
    // Common
    'common.add': 'Add',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.search': 'Search',
    'common.print': 'Print',
    'common.loading': 'Loading...',
    'common.noData': 'No data',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.welcome': 'Welcome',
    'dashboard.welcomeBack': 'Welcome back',
    'dashboard.products': 'Products',
    'dashboard.orders': 'Orders',
    'dashboard.customers': 'Customers',
    'dashboard.measurements': 'Measurements',
    'dashboard.quickActions': 'Quick Actions',
    'dashboard.useToolbar': 'Use the toolbar above to navigate to different sections of the application',
    
    // Materials
    'materials.title': 'Materials Order',
    'materials.selectOrder': 'Select Order',
    'materials.selectOrderPlaceholder': 'Click to select order',
    'materials.order': 'Order',
    'materials.date': 'Date',
    'materials.customer': 'Customer',
    'materials.phone': 'Phone',
    'materials.address': 'Address',
    'materials.materialsList': 'Materials List',
    'materials.materialType': 'Material Type',
    'materials.quantityMt': 'Quantity (מ"ט)',
    'materials.quantityMeters': 'Quantity (Meters)',
    'materials.total': 'Total',
    'materials.noMaterials': 'No materials to order for this order',
    'materials.addMeasurements': 'Add measurements to the order to see required materials',
    'materials.selectOrderFirst': 'Select order to view materials',
    'materials.clickToSelect': 'Click "Select Order" button above',
    'materials.printError': 'Please select an order to print',
    'materials.glass': 'Glass',
    'materials.allMaterials': 'All Materials',
    'materials.orderType': 'Order Type',
    
    // Search
    'search.title': 'Search',
    'search.subtitle': 'AI Assistant powered by ChatGPT',
    'search.placeholder': 'Ask me anything...',
    'search.welcome': 'Hello! I\'m ChatGPT, your AI assistant. I can answer questions, help with coding, explain concepts, and much more. What would you like to know?',
    
    // Orders
    'orders.title': 'Orders',
    'orders.addOrder': 'Add Order',
    'orders.search': 'Search orders...',
    'orders.noOrders': 'No orders',
    'orders.addFirst': 'Add order first',
    'orders.noOrdersFound': 'No orders found',
    'orders.tryDifferent': 'Try a different search term',
    'orders.addCustomerFirst': 'Please add at least one customer first',
    'orders.tapToStart': 'Tap "Add Order" to get started',
    
    // Products
    'products.title': 'Products',
    'products.addProduct': 'Add Product',
    
    // Customers
    'customers.title': 'Customers',
    'customers.addCustomer': 'Add Customer',
    
    // Measurements
    'measurements.title': 'Measurements',
    'measurements.addMeasurement': 'Add Measurement',
  },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('he');

  useEffect(() => {
    // Load saved language preference
    const loadLanguage = async () => {
      try {
        const savedLang = await storage.getItem('language');
        if (savedLang === 'he' || savedLang === 'en') {
          setLanguageState(savedLang as Language);
        }
      } catch (error) {
        console.error('Error loading language:', error);
      }
    };
    loadLanguage();
  }, []);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    try {
      await storage.setItem('language', lang);
    } catch (error) {
      console.error('Error saving language:', error);
    }
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
