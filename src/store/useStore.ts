import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface User {
  id: string;
  username: string;
  role: 'operator' | 'supervisor' | 'manager';
  name: string;
  assignedMachines?: string[];
}

export interface Engineer {
  id: string;
  name: string;
  phone: string;
  email: string;
  specialization: string;
}

export interface PreOperationChecklist {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  critical: boolean;
}

export interface Machine {
  id: string;
  name: string;
  status: 'operational' | 'warning' | 'critical' | 'maintenance';
  lastMaintenance: string;
  nextMaintenance: string;
  oee: number;
  engineer?: Engineer;
  preOperationChecklist: PreOperationChecklist[];
}

export interface MaintenanceRequest {
  id: string;
  machineId: string;
  operatorId: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  actionsTaken: string[];
  requiredActions: string[];
  spareParts?: string[];
}

export interface Fault {
  id: string;
  machineId: string;
  code: string;
  title: string;
  description: string;
  possibleCauses: string[];
  requiredActions: string[];
  solutionSteps: Array<{
    step: number;
    instruction: string;
    hasCheckbox: boolean;
  }>;
  spareParts: string[];
  engineerActionRequired: boolean;
}

interface AppState {
  currentUser: User | null;
  language: 'en' | 'fa';
  machines: Machine[];
  requests: MaintenanceRequest[];
  faults: Fault[];
  login: (username: string, password: string) => boolean;
  logout: () => void;
  setLanguage: (lang: 'en' | 'fa') => void;
  createRequest: (request: Omit<MaintenanceRequest, 'id' | 'createdAt'>) => void;
  updateRequestStatus: (requestId: string, status: MaintenanceRequest['status']) => void;
  getMachineFaults: (machineId: string) => Fault[];
  getAssignedMachines: (userId: string) => Machine[];
  updateChecklistItem: (machineId: string, checklistId: string, completed: boolean) => void;
  resetMachineChecklist: (machineId: string) => void;
}

// داده‌های اولیه به فارسی
const initialMachines: Machine[] = [
  {
    id: 'M001',
    name: 'دستگاه CNC شماره ۱',
    status: 'operational',
    lastMaintenance: '1402/10/25',
    nextMaintenance: '1402/11/25',
    oee: 85,
    engineer: {
      id: 'E001',
      name: 'مهندس احمدی',
      phone: '09123456789',
      email: 'ahmadi@company.com',
      specialization: 'سیستم‌های CNC'
    },
    preOperationChecklist: [
      {
        id: 'C001',
        title: 'بررسی سطح روغن هیدرولیک',
        description: 'از کافی بودن سطح روغن در مخزن هیدرولیک اطمینان حاصل کنید',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C002',
        title: 'بررسی فشار هوا',
        description: 'فشار هوا باید بین 6-8 بار باشد',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C003',
        title: 'بررسی سیستم خنک‌کننده',
        description: 'سیستم خنک‌کننده باید فعال و دمای آن مناسب باشد',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C004',
        title: 'بررسی ابزارهای نصب شده',
        description: 'از سالم بودن و صحت نصب ابزارها اطمینان حاصل کنید',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C005',
        title: 'تست سیستم ایمنی',
        description: 'کلیدهای اضطراری و حفاظ‌های ایمنی را تست کنید',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C006',
        title: 'تمیزکاری دستگاه',
        description: 'سطح دستگاه و محیط اطراف را از گرد و غبار تمیز کنید',
        isCompleted: false,
        critical: false
      }
    ]
  },
  {
    id: 'M002',
    name: 'دستگاه تزریق پلاستیک شماره ۲',
    status: 'warning',
    lastMaintenance: '1402/10/20',
    nextMaintenance: '1402/11/20',
    oee: 72,
    engineer: {
      id: 'E002',
      name: 'مهندس رضایی',
      phone: '09129876543',
      email: 'rezaei@company.com',
      specialization: 'تزریق پلاستیک'
    },
    preOperationChecklist: [
      {
        id: 'C007',
        title: 'بررسی دمای هیتینگ',
        description: 'دمای هیتینگ باید به حد مطلوب رسیده باشد',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C008',
        title: 'بررسی سیستم خنک کننده',
        description: 'سیستم خنک کننده باید فعال و در دمای مناسب باشد',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C009',
        title: 'بررسی مواد اولیه',
        description: 'از کافی بودن و کیفیت مواد اولیه اطمینان حاصل کنید',
        isCompleted: false,
        critical: false
      },
      {
        id: 'C010',
        title: 'بررسی قالب',
        description: 'قالب باید تمیز و بدون آسیب باشد',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C011',
        title: 'بررسی فشار تزریق',
        description: 'فشار تزریق باید در محدوده مجاز باشد',
        isCompleted: false,
        critical: true
      }
    ]
  },
  {
    id: 'M003',
    name: 'دستگاه فرزکاری صنعتی',
    status: 'operational',
    lastMaintenance: '1402/10/15',
    nextMaintenance: '1402/11/15',
    oee: 88,
    engineer: {
      id: 'E003',
      name: 'مهندس کریمی',
      phone: '09137654321',
      email: 'karimi@company.com',
      specialization: 'دستگاه‌های فرز CNC'
    },
    preOperationChecklist: [
      {
        id: 'C012',
        title: 'بررسی سیستم روغن کاری',
        description: 'از عملکرد صحیح سیستم روغن کاری اطمینان حاصل کنید',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C013',
        title: 'بررسی دقت محورها',
        description: 'دقت حرکت محورها را بررسی کنید',
        isCompleted: false,
        critical: true
      },
      {
        id: 'C014',
        title: 'بررسی گیربکس',
        description: 'از عدم وجود صداهای غیرعادی در گیربکس اطمینان حاصل کنید',
        isCompleted: false,
        critical: false
      },
      {
        id: 'C015',
        title: 'بررسی سیستم برق',
        description: 'ولتاژ و جریان ورودی را بررسی کنید',
        isCompleted: false,
        critical: true
      }
    ]
  }
];

const initialFaults: Fault[] = [
  // عیوب دستگاه CNC
  {
    id: 'F001',
    machineId: 'M001',
    code: 'ERR-CNC-001',
    title: 'گرمای بیش از حد موتور اسپیندل',
    description: 'دمای موتور اسپیندل از حد مجاز فراتر رفته و دستگاه خاموش می‌شود',
    possibleCauses: [
      'تجمع گرد و غبار روی رادیاتور خنک‌کننده',
      'خرابی فن خنک‌کننده موتور',
      'بارگذاری بیش از حد موتور',
      'ساییدگی بلبرینگ‌های موتور'
    ],
    requiredActions: [
      'قطع کامل برق دستگاه و انتظار برای خنک شدن',
      'بررسی دمای موتور با ترمومتر مادون قرمز',
      'تمیز کردن رادیاتور با هوای فشرده',
      'بررسی عملکرد فن خنک‌کننده',
      'بررسی پارامترهای بار موتور در سیستم کنترل'
    ],
    solutionSteps: [
      {
        step: 1,
        instruction: 'دستگاه را خاموش کرده و اجازه دهید کاملاً خنک شود (حداقل 30 دقیقه)',
        hasCheckbox: true
      },
      {
        step: 2,
        instruction: 'رادیاتور و مسیرهای تهویه را با هوای فشرده تمیز کنید',
        hasCheckbox: true
      },
      {
        step: 3,
        instruction: 'عملکرد فن خنک‌کننده را بررسی و در صورت نیاز تعویض کنید',
        hasCheckbox: true
      }
    ],
    spareParts: ['فن خنک‌کننده 40x40mm', 'خمیر حرارتی درجه یک', 'بلبرینگ موتور 6202ZZ'],
    engineerActionRequired: true
  },
  {
    id: 'F002',
    machineId: 'M001',
    code: 'ERR-CNC-002',
    title: 'ارتعاش غیرعادی در حین کار',
    description: 'دستگاه هنگام حرکت محورها ارتعاش شدید دارد و کیفیت کار کاهش یافته',
    possibleCauses: [
      'عدم تراز بودن دستگاه',
      'ساییدگی بال اسکرو',
      'لق بودن پیچ‌های پایه',
      'عدم تعادل موتور سروو'
    ],
    requiredActions: [
      'توقف فوری دستگاه برای جلوگیری از آسیب بیشتر',
      'بررسی تراز دستگاه با تراز لیزری',
      'بازرسی پیچ‌های پایه و اتصالات',
      'بررسی ساییدگی بال اسکرو و گایدهای خطی'
    ],
    solutionSteps: [
      {
        step: 1,
        instruction: 'تراز بودن دستگاه را با تراز لیزری بررسی و تنظیم کنید',
        hasCheckbox: true
      },
      {
        step: 2,
        instruction: 'پیچ‌های پایه و اتصالات را با گشتاور مناسب سفت کنید',
        hasCheckbox: true
      }
    ],
    spareParts: ['بال اسکرو 32mm', 'بلبرینگ خطی LME30', 'کوپلینگ انعطاف‌پذیر'],
    engineerActionRequired: true
  },

  // عیوب دستگاه تزریق پلاستیک
  {
    id: 'F003',
    machineId: 'M002',
    code: 'ERR-INJ-001',
    title: 'عدم تزریق مواد پلاستیکی',
    description: 'مواد پلاستیکی به داخل قالب تزریق نمی‌شود و خطای فشار نشان می‌دهد',
    possibleCauses: [
      'گیر کردن مواد در قیف ورودی',
      'خرابی هیترهای بشکه',
      'مسدود شدن نازل تزریق',
      'پمپ هیدرولیک معیوب'
    ],
    requiredActions: [
      'خاموش کردن سیستم حرارتی و هیدرولیک',
      'بررسی قیف مواد از نظر انسداد',
      'چک کردن دمای هیترهای مختلف',
      'بررسی نازل تزریق از نظر انسداد'
    ],
    solutionSteps: [
      {
        step: 1,
        instruction: 'قیف مواد را از نظر انسداد بررسی و در صورت نیاز تمیز کنید',
        hasCheckbox: true
      },
      {
        step: 2,
        instruction: 'دمای هیترهای مختلف را با ترمومتر چک کنید',
        hasCheckbox: true
      }
    ],
    spareParts: ['هیتر 800 وات', 'نازل تزریق فولادی', 'پمپ هیدرولیک 15cc'],
    engineerActionRequired: false
  },
  {
    id: 'F004',
    machineId: 'M002',
    code: 'ERR-INJ-002',
    title: 'باز نشدن قالب پس از تزریق',
    description: 'قالب پس از اتمام سیکل تزریق باز نمی‌شود و دستگاه خطا می‌دهد',
    possibleCauses: [
      'کمبود فشار هوا',
      'مشکل در سیلندرهای هیدرولیک',
      'گیر کردن قالب',
      'مشکل در سنسور موقعیت'
    ],
    requiredActions: [
      'قطع فشار هوا و هیدرولیک',
      'بررسی فشار هوای ورودی',
      'بازرسی سیلندرهای هیدرولیک از نظر نشتی',
      'بررسی قالب از نظر گیر کردن'
    ],
    solutionSteps: [
      {
        step: 1,
        instruction: 'فشار هوا را بررسی و روی 6-8 بار تنظیم کنید',
        hasCheckbox: true
      },
      {
        step: 2,
        instruction: 'سیلندرهای هیدرولیک را از نظر نشتی بررسی کنید',
        hasCheckbox: true
      }
    ],
    spareParts: ['سیلندر هیدرولیک 80mm', 'شیر برقی 4/3', 'سنسور القایی NPN'],
    engineerActionRequired: false
  },

  // عیوب دستگاه فرزکاری
  {
    id: 'F005',
    machineId: 'M003',
    code: 'ERR-MILL-001',
    title: 'صدای غیرعادی از گیربکس',
    description: 'گیربکس دستگاه صداهای غیرعادی تولید می‌کند و لرزش دارد',
    possibleCauses: [
      'کمبود روغن در گیربکس',
      'ساییدگی چرخ دنده‌ها',
      'خرابی بلبرینگ‌ها',
      'عدم تراز شفت‌ها'
    ],
    requiredActions: [
      'توقف دستگاه و خنک شدن کامل',
      'بررسی سطح و کیفیت روغن گیربکس',
      'گوش دادن به صدا و تشخیص محل دقیق',
      'بازرسی چرخ دنده‌ها از نظر ساییدگی'
    ],
    solutionSteps: [
      {
        step: 1,
        instruction: 'سطح روغن گیربکس را بررسی و در صورت نیاز تکمیل کنید',
        hasCheckbox: true
      },
      {
        step: 2,
        instruction: 'روغن را در صورت کثیف بودن تعویض کنید',
        hasCheckbox: true
      }
    ],
    spareParts: ['روغن گیربکس ISO 68', 'چرخ دنده 20 دندان', 'بلبرینگ 6005'],
    engineerActionRequired: true
  }
];

const initialRequests: MaintenanceRequest[] = [
  {
    id: 'R001',
    machineId: 'M002',
    operatorId: 'U001',
    title: 'عدم تزریق مواد پلاستیکی',
    description: 'دستگاه مواد را به قالب تزریق نمی‌کند و خطای فشار نشان می‌دهد',
    status: 'pending',
    priority: 'high',
    createdAt: '2024-01-20T10:30:00Z',
    actionsTaken: ['بررسی قیف مواد', 'چک کردن دمای هیترها'],
    requiredActions: ['تعویض هیترهای معیوب', 'تمیز کردن نازل تزریق'],
    spareParts: ['هیتر 800 وات', 'نازل تزریق']
  }
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      language: 'fa',
      machines: initialMachines,
      requests: initialRequests,
      faults: initialFaults,
      
      login: (username, password) => {
        const users: User[] = [
          {
            id: 'U001',
            username: 'operator1',
            role: 'operator',
            name: 'علی محمدی',
            assignedMachines: ['M001', 'M002', 'M003']
          },
          {
            id: 'U002',
            username: 'supervisor1',
            role: 'supervisor',
            name: 'رضا کریمی'
          },
          {
            id: 'U003',
            username: 'manager1',
            role: 'manager',
            name: 'محمد حسینی'
          }
        ];
        
        const user = users.find(u => u.username === username);
        if (user) {
          set({ currentUser: user });
          return true;
        }
        return false;
      },
      
      logout: () => {
        set({ currentUser: null });
      },
      
      setLanguage: (lang) => {
        set({ language: lang });
      },
      
      createRequest: (request) => {
        const newRequest: MaintenanceRequest = {
          ...request,
          id: `R${Date.now()}`,
          createdAt: new Date().toISOString()
        };
        
        set((state) => ({
          requests: [...(state.requests || []), newRequest]
        }));
      },
      
      updateRequestStatus: (requestId, status) => {
        set((state) => ({
          requests: (state.requests || []).map(req =>
            req.id === requestId ? { ...req, status } : req
          )
        }));
      },
      
      getMachineFaults: (machineId) => {
        const { faults } = get();
        return (faults || []).filter(fault => fault.machineId === machineId);
      },
      
      getAssignedMachines: (userId) => {
        const { machines, currentUser } = get();
        const safeMachines = machines || [];
        
        if (currentUser?.role === 'operator' && currentUser.assignedMachines) {
          return safeMachines.filter(machine => 
            currentUser.assignedMachines!.includes(machine.id)
          );
        }
        return safeMachines;
      },

      updateChecklistItem: (machineId, checklistId, completed) => {
        set((state) => ({
          machines: (state.machines || []).map(machine =>
            machine.id === machineId
              ? {
                  ...machine,
                  preOperationChecklist: machine.preOperationChecklist.map(item =>
                    item.id === checklistId
                      ? { ...item, isCompleted: completed }
                      : item
                  )
                }
              : machine
          )
        }));
      },

      resetMachineChecklist: (machineId) => {
        set((state) => ({
          machines: (state.machines || []).map(machine =>
            machine.id === machineId
              ? {
                  ...machine,
                  preOperationChecklist: machine.preOperationChecklist.map(item => ({
                    ...item,
                    isCompleted: false
                  }))
                }
              : machine
          )
        }));
      }
    }),
    {
      name: 'tpm-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);