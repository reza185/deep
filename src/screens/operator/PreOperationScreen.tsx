import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Linking } from 'react-native';
import { Card, Text, Button, List, Chip, Dialog, Portal, IconButton, Menu, Divider, ActivityIndicator } from 'react-native-paper';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

// Define navigation types
type RootStackParamList = {
  Login: undefined;
  PreOperation: undefined;
  // Add other screens as needed
};

type NavigationProp = StackNavigationProp<RootStackParamList, 'PreOperation'>;

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  critical: boolean;
  isCompleted: boolean;
  category?: string;
  instructions?: string;
}

interface Machine {
  id: string;
  name: string;
  model?: string;
  preOperationChecklist?: ChecklistItem[];
  engineer?: {
    name: string;
    specialization: string;
    phone: string;
    email: string;
    shift?: string;
  };
  lastMaintenance?: string;
  nextMaintenance?: string;
  oee?: number;
  status?: string;
}

const CHECKLIST_CATEGORIES = {
  SAFETY: 'ایمنی',
  MECHANICAL: 'مکانیکی',
  ELECTRICAL: 'الکتریکی',
  HYDRAULIC: 'هیدرولیک',
  LUBRICATION: 'روغن‌کاری',
  GENERAL: 'عمومی'
};

// Default checklist items for machines
const DEFAULT_CHECKLIST_ITEMS: ChecklistItem[] = [
  // ایمنی - Safety (Critical)
  {
    id: 'safety-1',
    title: 'بررسی تجهیزات حفاظت فردی',
    description: 'استفاده از کلاه ایمنی، عینک محافظ، دستکش و کفش ایمنی',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.SAFETY,
    instructions: 'از سالم بودن و مناسب بودن تمام تجهیزات حفاظت فردی اطمینان حاصل کنید'
  },
  {
    id: 'safety-2',
    title: 'بررسی سیستم‌های اضطراری',
    description: 'چک کردن دکمه توقف اضطراری و سیستم‌های هشدار',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.SAFETY,
    instructions: 'تمام دکمه‌های توقف اضطراری باید به راحتی قابل دسترس و عملکرد صحیح داشته باشند'
  },
  {
    id: 'safety-3',
    title: 'بررسی حفاظ‌های دستگاه',
    description: 'کنترل وجود و سالم بودن تمام حفاظ‌های ایمنی',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.SAFETY,
    instructions: 'هیچ حفاظی نباید برداشته شده یا آسیب دیده باشد'
  },

  // مکانیکی - Mechanical (Critical)
  {
    id: 'mech-1',
    title: 'بررسی تسمه و پولی‌ها',
    description: 'کنترل کشش و سلامت تسمه‌ها و پولی‌ها',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.MECHANICAL,
    instructions: 'تسمه‌ها نباید شل یا ساییده شده باشند. کشش مناسب داشته باشند'
  },
  {
    id: 'mech-2',
    title: 'بررسی یاتاقان‌ها',
    description: 'کنترل صدا و دمای یاتاقان‌ها',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.MECHANICAL,
    instructions: 'یاتاقان‌ها نباید صداهای غیرعادی تولید کنند یا过热 شده باشند'
  },
  {
    id: 'mech-3',
    title: 'بررسی اتصالات و پیچ‌ها',
    description: 'کنترل محکم بودن تمام اتصالات و پیچ‌ها',
    critical: false,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.MECHANICAL,
    instructions: 'تمام پیچ‌ها و اتصالات باید با گشتاور مناسب بسته شده باشند'
  },

  // الکتریکی - Electrical (Critical)
  {
    id: 'elec-1',
    title: 'بررسی کابل‌ها و اتصالات برق',
    description: 'کنترل سلامت کابل‌ها و اتصالات الکتریکی',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.ELECTRICAL,
    instructions: 'کابل‌ها نباید آسیب دیده، برهنه یا سوخته باشند'
  },
  {
    id: 'elec-2',
    title: 'بررسی فیوزها و مدارشکن‌ها',
    description: 'کنترل وضعیت فیوزها و کلیدهای مدارشکن',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.ELECTRICAL,
    instructions: 'فیوزها باید با آمپر مناسب و سالم باشند'
  },
  {
    id: 'elec-3',
    title: 'بررسی اتصال زمین',
    description: 'کنترل اتصال زمین دستگاه',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.ELECTRICAL,
    instructions: 'اتصال زمین باید کاملاً عملکردی و بدون مشکل باشد'
  },

  // هیدرولیک - Hydraulic (Critical)
  {
    id: 'hyd-1',
    title: 'بررسی سطح روغن هیدرولیک',
    description: 'کنترل سطح روغن در مخزن هیدرولیک',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.HYDRAULIC,
    instructions: 'سطح روغن باید بین حداقل و حداکثر مشخص شده باشد'
  },
  {
    id: 'hyd-2',
    title: 'بررسی نشتی‌های هیدرولیک',
    description: 'کنترل نشت روغن از شیلنگ‌ها و اتصالات',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.HYDRAULIC,
    instructions: 'هیچ نشتی قابل مشاهده‌ای نباید وجود داشته باشد'
  },

  // روغن‌کاری - Lubrication
  {
    id: 'lube-1',
    title: 'بررسی سطح روغن گیربکس',
    description: 'کنترل سطح روغن در گیربکس',
    critical: true,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.LUBRICATION,
    instructions: 'سطح روغن باید در حد مناسب باشد'
  },

  // عمومی - General
  {
    id: 'gen-1',
    title: 'تمیزکاری دستگاه',
    description: 'پاک‌سازی دستگاه از گرد و غبار و آلودگی',
    critical: false,
    isCompleted: false,
    category: CHECKLIST_CATEGORIES.GENERAL,
    instructions: 'تمام سطوح دستگاه باید تمیز و عاری از آلودگی باشد'
  }
];

// Default engineer information
const DEFAULT_ENGINEER = {
  name: 'رضا حاجی اقایی',
  specialization: 'مهندس مکانیک - مسئول فنی',
  phone: '09222996545',
  email: 'reza.hajiaqaee@company.com',
  shift: 'شیفت صبح (۸:۰۰ - ۱۶:۰۰)'
};

const PreOperationScreen: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser, machines, logout } = useStore();
  const navigation = useNavigation<NavigationProp>();
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [showEngineerDialog, setShowEngineerDialog] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string>('همه');
  const [menuVisible, setMenuVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [localMachines, setLocalMachines] = useState<Machine[]>([]);

  useEffect(() => {
    console.log('Current User:', currentUser);
    console.log('Machines from store:', machines);
    console.log('Assigned Machines IDs:', currentUser?.assignedMachines);
    
    initializeMachines();
    setLoading(false);
  }, [currentUser, machines]);

  // Initialize machines with proper data
  const initializeMachines = () => {
    let initializedMachines: Machine[] = [];

    if (machines && Array.isArray(machines) && machines.length > 0) {
      // Use store machines and add checklist/engineer if missing
      initializedMachines = machines.map(machine => ({
        ...machine,
        preOperationChecklist: DEFAULT_CHECKLIST_ITEMS.map(item => ({
          ...item,
          isCompleted: false // Reset completion status
        })),
        engineer: DEFAULT_ENGINEER
      }));
    } else {
      // Create sample machines based on assigned IDs
      const sampleMachinesData: Machine[] = [
        {
          id: 'M001',
          name: 'CNC Machine 1',
          model: 'CNC-5000',
          lastMaintenance: '2024-01-15',
          nextMaintenance: '2024-02-15',
          oee: 85,
          status: 'operational',
          preOperationChecklist: DEFAULT_CHECKLIST_ITEMS.map(item => ({ ...item, isCompleted: false })),
          engineer: DEFAULT_ENGINEER
        },
        {
          id: 'M002',
          name: 'Injection Molder 2',
          model: 'INJ-3000',
          lastMaintenance: '2024-01-10',
          nextMaintenance: '2024-02-10',
          oee: 72,
          status: 'warning',
          preOperationChecklist: DEFAULT_CHECKLIST_ITEMS.map(item => ({ ...item, isCompleted: false })),
          engineer: DEFAULT_ENGINEER
        },
        {
          id: 'M003',
          name: 'Lathe Machine 3',
          model: 'LATHE-2000',
          lastMaintenance: '2024-01-20',
          nextMaintenance: '2024-02-20',
          oee: 90,
          status: 'operational',
          preOperationChecklist: DEFAULT_CHECKLIST_ITEMS.map(item => ({ ...item, isCompleted: false })),
          engineer: DEFAULT_ENGINEER
        }
      ];

      initializedMachines = sampleMachinesData;
    }

    console.log('Initialized machines:', initializedMachines);
    setLocalMachines(initializedMachines);
  };

  const assignedMachines = React.useMemo(() => {
    if (!currentUser?.assignedMachines || !Array.isArray(currentUser.assignedMachines)) {
      console.warn('User assigned machines is not defined or not an array');
      return [];
    }

    const filtered = localMachines.filter((machine: Machine) => {
      return currentUser.assignedMachines.includes(machine.id);
    });

    console.log('Filtered assigned machines:', filtered);
    return filtered;
  }, [localMachines, currentUser?.assignedMachines]);

  // Safe update checklist item function - completely local
  const handleChecklistItemToggle = (machineId: string, checklistId: string, completed: boolean) => {
    try {
      console.log(`Updating checklist: Machine ${machineId}, Item ${checklistId}, Completed: ${completed}`);
      
      setLocalMachines(prevMachines => 
        prevMachines.map(machine => {
          if (machine.id === machineId) {
            const updatedChecklist = machine.preOperationChecklist?.map(item => 
              item.id === checklistId ? { ...item, isCompleted: completed } : item
            ) || DEFAULT_CHECKLIST_ITEMS.map(item => 
              item.id === checklistId ? { ...item, isCompleted: completed } : item
            );
            
            return {
              ...machine,
              preOperationChecklist: updatedChecklist
            };
          }
          return machine;
        })
      );

      console.log('Checklist updated successfully locally');
    } catch (error) {
      console.error('Error updating checklist item:', error);
      Alert.alert('خطا', 'در بروزرسانی آیتم مشکلی پیش آمده است');
    }
  };

  const getCategorizedChecklist = (checklist: ChecklistItem[] = []) => {
    const categorized: { [key: string]: ChecklistItem[] } = {};
    
    (checklist || []).forEach(item => {
      const category = item.category || CHECKLIST_CATEGORIES.GENERAL;
      if (!categorized[category]) {
        categorized[category] = [];
      }
      categorized[category].push(item);
    });
    
    return categorized;
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const handleStartMachine = (machine: Machine) => {
    console.log('Start machine initiated for:', machine.name);
    
    const checklist = machine.preOperationChecklist || [];
    const incompleteCriticalItems = checklist.filter(
      (item: ChecklistItem) => item.critical && !item.isCompleted
    );

    if (incompleteCriticalItems.length > 0) {
      const criticalItemsList = incompleteCriticalItems.map(item => 
        `• ${item.title} (${item.category})`
      ).join('\n');
      
      Alert.alert(
        '⚠️ اقدامات حیاتی تکمیل نشده',
        `لطفاً قبل از شروع کار، ${incompleteCriticalItems.length} اقدام حیاتی زیر را تکمیل کنید:\n\n${criticalItemsList}`,
        [
          { text: 'متوجه شدم' },
          { 
            text: 'تماس با مهندس',
            onPress: () => handleContactEngineer(machine)
          }
        ]
      );
      return;
    }

    const completedCount = checklist.filter((item: ChecklistItem) => item.isCompleted).length;
    const totalCount = checklist.length;
    const completionPercentage = Math.round((completedCount / totalCount) * 100);

    Alert.alert(
      '✅ دستگاه آماده به کار است',
      `تمام اقدامات لازم تکمیل شد.\n\n${completedCount} از ${totalCount} اقدام انجام شده (${completionPercentage}%)\n\nمی‌توانید دستگاه را راه‌اندازی کنید.`,
      [
        { 
          text: 'شروع کار',
          onPress: () => {
            startMachineOperation(machine);
          }
        },
        { 
          text: 'انصراف', 
          style: 'cancel' 
        }
      ]
    );
  };

  const startMachineOperation = (machine: Machine) => {
    console.log('دستگاه شروع به کار کرد:', machine.name);
    Alert.alert(
      '🚀 دستگاه راه‌اندازی شد',
      `دستگاه ${machine.name} با موفقیت راه‌اندازی شد.\n\nتاریخ: ${new Date().toLocaleDateString('fa-IR')}\nساعت: ${new Date().toLocaleTimeString('fa-IR')}`,
      [{ text: 'متوجه شدم' }]
    );
  };

  const handleCallEngineer = (phoneNumber: string) => {
    const url = `tel:${phoneNumber}`;
    Linking.openURL(url).catch(err => {
      Alert.alert('خطا', 'امکان برقراری تماس وجود ندارد');
    });
  };

  const handleEmailEngineer = (email: string) => {
    const url = `mailto:${email}`;
    Linking.openURL(url).catch(err => {
      Alert.alert('خطا', 'امکان ارسال ایمیل وجود ندارد');
    });
  };

  const handleSMSEngineer = (phoneNumber: string) => {
    const url = `sms:${phoneNumber}`;
    Linking.openURL(url).catch(err => {
      Alert.alert('خطا', 'امکان ارسال پیامک وجود ندارد');
    });
  };

  const handleContactEngineer = (machine: Machine) => {
    setSelectedMachine(machine);
    setShowEngineerDialog(true);
  };

  const handleResetChecklist = (machineId: string) => {
    Alert.alert(
      'بازنشانی چک‌لیست',
      'آیا مطمئن هستید که می‌خواهید تمام موارد چک‌لیست را بازنشانی کنید؟',
      [
        { text: 'انصراف', style: 'cancel' },
        { 
          text: 'بازنشانی', 
          style: 'destructive',
          onPress: () => {
            try {
              // Update local state only
              setLocalMachines(prevMachines => 
                prevMachines.map(machine => {
                  if (machine.id === machineId) {
                    const resetChecklist = machine.preOperationChecklist?.map(item => ({
                      ...item,
                      isCompleted: false
                    })) || DEFAULT_CHECKLIST_ITEMS.map(item => ({
                      ...item,
                      isCompleted: false
                    }));
                    
                    return {
                      ...machine,
                      preOperationChecklist: resetChecklist
                    };
                  }
                  return machine;
                })
              );
              
              Alert.alert('✅ موفق', 'چک‌لیست با موفقیت بازنشانی شد');
            } catch (error) {
              console.error('Error resetting checklist:', error);
              Alert.alert('خطا', 'در بازنشانی چک‌لیست مشکلی پیش آمده است');
            }
          }
        }
      ]
    );
  };

  const isChecklistComplete = (machine: Machine) => {
    const checklist = machine.preOperationChecklist || [];
    return checklist.every((item: ChecklistItem) => 
      item.critical ? item.isCompleted : true
    );
  };

  const getCompletionPercentage = (machine: Machine) => {
    const checklist = machine.preOperationChecklist || [];
    const completedCount = checklist.filter((item: ChecklistItem) => item.isCompleted).length;
    return checklist.length > 0 ? (completedCount / checklist.length) * 100 : 0;
  };

  const getCategoryCompletion = (items: ChecklistItem[] = []) => {
    const completed = items.filter(item => item.isCompleted).length;
    return {
      completed,
      total: items.length,
      percentage: items.length > 0 ? (completed / items.length) * 100 : 0
    };
  };

  const getFilteredChecklist = (machine: Machine) => {
    const checklist = machine.preOperationChecklist || [];
    if (selectedCategory === 'همه') return checklist;
    
    return checklist.filter(item => {
      const category = item.category || CHECKLIST_CATEGORIES.GENERAL;
      return category === selectedCategory;
    });
  };

  // Handle logout - FIXED VERSION
  const handleLogout = () => {
    Alert.alert(
      'خروج از سیستم',
      'آیا مطمئن هستید که می‌خواهید از سیستم خارج شوید؟',
      [
        { text: 'انصراف', style: 'cancel' },
        { 
          text: 'خروج', 
          style: 'destructive',
          onPress: () => {
            // Clear user data from store
            if (logout) {
              logout();
            }
            
            // Navigate to Login screen and reset navigation stack
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          }
        }
      ]
    );
  };

  // Alternative logout method if reset doesn't work
  const handleLogoutAlternative = () => {
    Alert.alert(
      'خروج از سیستم',
      'آیا مطمئن هستید که می‌خواهید از سیستم خارج شوید؟',
      [
        { text: 'انصراف', style: 'cancel' },
        { 
          text: 'خروج', 
          style: 'destructive',
          onPress: () => {
            // Clear user data from store
            if (logout) {
              logout();
            }
            
            // Alternative navigation method
            navigation.navigate('Login');
          }
        }
      ]
    );
  };

  // Get all available categories for filter
  const getAllCategories = () => {
    const allCategories = new Set<string>();
    assignedMachines.forEach(machine => {
      machine.preOperationChecklist?.forEach(item => {
        if (item.category) {
          allCategories.add(item.category);
        }
      });
    });
    return ['همه', ...Array.from(allCategories)];
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#2E86AB" />
        <Text style={styles.loadingText}>در حال بارگذاری...</Text>
      </View>
    );
  }

  if (!assignedMachines || assignedMachines.length === 0) {
    return (
      <View style={styles.container}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <View style={styles.headerRow}>
              <Text variant="headlineMedium" style={styles.title}>
                📋 اقدامات اولیه قبل از کار
              </Text>
              <IconButton
                icon="logout"
                iconColor="white"
                size={24}
                onPress={handleLogout}
              />
            </View>
            <Text variant="bodyMedium" style={styles.noMachineText}>
              هیچ دستگاه واگذار شده‌ای پیدا نشد.
            </Text>
            <Text variant="bodySmall" style={styles.noMachineSubtext}>
              دستگاه‌های واگذار شده: {currentUser?.assignedMachines?.join(', ') || 'none'}
            </Text>
            <View style={styles.emergencyContact}>
              <Text variant="bodySmall" style={styles.emergencyText}>
                📞 تماس اضطراری با مهندس مسئول:
              </Text>
              <Button 
                mode="contained" 
                onPress={() => handleCallEngineer(DEFAULT_ENGINEER.phone)}
                style={styles.emergencyButton}
                icon="phone"
              >
                {DEFAULT_ENGINEER.name} - {DEFAULT_ENGINEER.phone}
              </Button>
            </View>
          </Card.Content>
        </Card>
      </View>
    );
  }

  const availableCategories = getAllCategories();

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <View style={styles.headerRow}>
              <Text variant="headlineMedium" style={styles.title}>
                📋 چک‌لیست قبل از عملیات
              </Text>
              <IconButton
                icon="logout"
                iconColor="white"
                size={24}
                onPress={handleLogout}
              />
            </View>
            <Text variant="bodyMedium" style={styles.subtitle}>
              ایمنی اولویت اول - تمام اقدامات حیاتی باید تکمیل شوند
            </Text>
            <View style={styles.safetyWarning}>
              <Text variant="bodySmall" style={styles.safetyText}>
                ⚠️ توجه: عدم تکمیل اقدامات حیاتی ممکن است منجر به حوادث جانی و مالی شود
              </Text>
            </View>

            {/* Global Filter Section */}
            <View style={styles.globalFilterSection}>
              <Text variant="bodyMedium" style={styles.filterLabel}>
                فیلتر بر اساس دسته‌بندی:
              </Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.filterScrollView}
              >
                <View style={styles.filterChips}>
                  {availableCategories.map(category => (
                    <Chip
                      key={category}
                      mode={selectedCategory === category ? "flat" : "outlined"}
                      selected={selectedCategory === category}
                      onPress={() => setSelectedCategory(category)}
                      style={[
                        styles.filterChip,
                        selectedCategory === category && styles.selectedFilterChip
                      ]}
                      textStyle={styles.filterChipText}
                    >
                      {category}
                    </Chip>
                  ))}
                </View>
              </ScrollView>
            </View>
          </Card.Content>
        </Card>

        {assignedMachines.map((machine: Machine) => {
          const completionPercentage = getCompletionPercentage(machine);
          const isReady = isChecklistComplete(machine);
          const checklist = getFilteredChecklist(machine);
          const categorizedChecklist = getCategorizedChecklist(machine.preOperationChecklist);
          const categories = Object.keys(categorizedChecklist);
          
          return (
            <Card key={machine.id} style={styles.machineCard}>
              <Card.Content>
                <View style={styles.machineHeader}>
                  <View style={styles.machineInfo}>
                    <Text variant="titleLarge" style={styles.machineName}>
                      {machine.name}
                    </Text>
                    {machine.model && (
                      <Text variant="bodyMedium" style={styles.machineModel}>
                        مدل: {machine.model}
                      </Text>
                    )}
                    <Text variant="bodySmall" style={styles.engineerText}>
                      مهندس مسئول: {machine.engineer?.name}
                    </Text>
                    {machine.status && (
                      <Text variant="bodySmall" style={[
                        styles.statusText,
                        machine.status === 'operational' ? styles.statusOperational : 
                        machine.status === 'warning' ? styles.statusWarning : styles.statusError
                      ]}>
                        وضعیت: {machine.status === 'operational' ? '✅ عملیاتی' : 
                               machine.status === 'warning' ? '⚠️ نیاز به توجه' : '❌ خطا'}
                      </Text>
                    )}
                  </View>
                  <Chip 
                    mode={isReady ? "flat" : "outlined"}
                    style={[
                      styles.statusChip,
                      isReady ? styles.readyChip : styles.notReadyChip
                    ]}
                  >
                    {isReady ? '✅ آماده به کار' : '⚠️ نیاز به بررسی'}
                  </Chip>
                </View>

                <View style={styles.progressContainer}>
                  <View style={styles.progressHeader}>
                    <Text variant="bodySmall" style={styles.progressText}>
                      پیشرفت کلی: {Math.round(completionPercentage)}%
                    </Text>
                    <Text variant="bodySmall" style={styles.progressCount}>
                      {checklist.filter(item => item.isCompleted).length} از {checklist.length}
                    </Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { width: `${completionPercentage}%` }
                      ]} 
                    />
                  </View>
                </View>

                <View style={styles.checklistContainer}>
                  {selectedCategory === 'همه' ? (
                    categories.map(category => {
                      const items = categorizedChecklist[category] || [];
                      const categoryProgress = getCategoryCompletion(items);
                      const isExpanded = expandedCategories.has(category);
                      const criticalItems = items.filter(item => item.critical);
                      
                      return (
                        <View key={category} style={styles.categorySection}>
                          <List.Accordion
                            title={category}
                            description={`${categoryProgress.completed} از ${categoryProgress.total} تکمیل - ${criticalItems.length} اقدام حیاتی`}
                            expanded={isExpanded}
                            onPress={() => toggleCategory(category)}
                            style={styles.categoryHeader}
                            left={props => (
                              <List.Icon 
                                {...props} 
                                icon={isExpanded ? "folder-open" : "folder"} 
                                color="#2E86AB"
                              />
                            )}
                            right={props => (
                              <View style={styles.categoryProgress}>
                                <Text style={styles.categoryProgressText}>
                                  {Math.round(categoryProgress.percentage)}%
                                </Text>
                              </View>
                            )}
                          >
                            {items.map((item: ChecklistItem) => (
                              <List.Item
                                key={item.id}
                                title={item.title}
                                description={item.description}
                                left={props => (
                                  <List.Icon 
                                    {...props} 
                                    icon={item.isCompleted ? "check-circle" : item.critical ? "alert-circle" : "checkbox-blank-circle-outline"}
                                    color={item.isCompleted ? "#4CAF50" : item.critical ? "#F44336" : "#757575"}
                                  />
                                )}
                                right={props => (
                                  <View style={styles.itemRightSection}>
                                    {item.instructions && (
                                      <IconButton
                                        icon="information"
                                        size={20}
                                        onPress={() => {
                                          Alert.alert(
                                            '📋 راهنمایی اجرا',
                                            item.instructions!,
                                            [
                                              { text: 'متوجه شدم' },
                                              { 
                                                text: 'تماس با مهندس',
                                                onPress: () => handleContactEngineer(machine)
                                              }
                                            ]
                                          );
                                        }}
                                      />
                                    )}
                                    <Chip 
                                      mode="outlined"
                                      style={[
                                        styles.checklistChip,
                                        item.critical ? styles.criticalChip : styles.normalChip
                                      ]}
                                      textStyle={styles.chipText}
                                    >
                                      {item.critical ? '🛑 حیاتی' : '✅ عادی'}
                                    </Chip>
                                  </View>
                                )}
                                onPress={() => handleChecklistItemToggle(
                                  machine.id, 
                                  item.id, 
                                  !item.isCompleted
                                )}
                                style={[
                                  styles.checklistItem,
                                  item.isCompleted && styles.completedItem,
                                  item.critical && !item.isCompleted && styles.criticalItem
                                ]}
                              />
                            ))}
                          </List.Accordion>
                        </View>
                      );
                    })
                  ) : (
                    checklist.map((item: ChecklistItem) => (
                      <List.Item
                        key={item.id}
                        title={item.title}
                        description={item.description}
                        left={props => (
                          <List.Icon 
                            {...props} 
                            icon={item.isCompleted ? "check-circle" : item.critical ? "alert-circle" : "checkbox-blank-circle-outline"}
                            color={item.isCompleted ? "#4CAF50" : item.critical ? "#F44336" : "#757575"}
                          />
                        )}
                        right={props => (
                          <View style={styles.itemRightSection}>
                            {item.instructions && (
                              <IconButton
                                icon="information"
                                size={20}
                                onPress={() => {
                                  Alert.alert(
                                    '📋 راهنمایی اجرا',
                                    item.instructions!
                                  );
                                }}
                              />
                            )}
                            <Chip 
                              mode="outlined"
                              style={[
                                styles.checklistChip,
                                item.critical ? styles.criticalChip : styles.normalChip
                              ]}
                              textStyle={styles.chipText}
                            >
                              {item.critical ? '🛑 حیاتی' : '✅ عادی'}
                            </Chip>
                          </View>
                        )}
                        onPress={() => handleChecklistItemToggle(
                          machine.id, 
                          item.id, 
                          !item.isCompleted
                        )}
                        style={[
                          styles.checklistItem,
                          item.isCompleted && styles.completedItem,
                          item.critical && !item.isCompleted && styles.criticalItem
                        ]}
                      />
                    ))
                  )}
                </View>

                <View style={styles.actionButtons}>
                  <View style={styles.primaryActions}>
                    <Button 
                      mode="outlined" 
                      onPress={() => handleContactEngineer(machine)}
                      style={styles.contactButton}
                      icon="phone"
                    >
                      📞 تماس با مهندس
                    </Button>
                    
                    <Button 
                      mode="contained" 
                      onPress={() => handleStartMachine(machine)}
                      style={styles.startButton}
                      icon="power"
                      disabled={!isReady}
                    >
                      🚀 شروع کار دستگاه
                    </Button>
                  </View>
                  
                  <View style={styles.secondaryActions}>
                    <Button 
                      mode="text" 
                      onPress={() => handleResetChecklist(machine.id)}
                      style={styles.resetButton}
                      icon="refresh"
                      textColor="#F44336"
                    >
                      بازنشانی چک‌لیست
                    </Button>
                  </View>
                </View>

                {!isReady && (
                  <View style={styles.warningSection}>
                    <Text variant="bodySmall" style={styles.warningText}>
                      ⚠️ لطفاً تمام اقدامات حیاتی (علامت 🛑) را قبل از شروع کار تکمیل کنید
                    </Text>
                    <Text variant="bodySmall" style={styles.warningSubtext}>
                      در صورت نیاز به راهنمایی با مهندس مسئول تماس بگیرید
                    </Text>
                  </View>
                )}
              </Card.Content>
            </Card>
          );
        })}
      </ScrollView>

      <Portal>
        <Dialog 
          visible={showEngineerDialog} 
          onDismiss={() => setShowEngineerDialog(false)}
          style={styles.dialog}
        >
          <Dialog.Title>
            <View style={styles.dialogTitleContainer}>
              <Text style={styles.dialogTitleText}>📞 اطلاعات مهندس مسئول</Text>
              {selectedMachine?.engineer?.shift && (
                <Chip mode="outlined" style={styles.shiftChip}>
                  {selectedMachine.engineer.shift}
                </Chip>
              )}
            </View>
          </Dialog.Title>
          
          <Dialog.Content>
            {selectedMachine?.engineer ? (
              <View style={styles.engineerInfo}>
                <Text variant="titleMedium" style={styles.engineerName}>
                  {selectedMachine.engineer.name}
                </Text>
                <Text variant="bodyMedium" style={styles.engineerDetail}>
                  🎯 {selectedMachine.engineer.specialization}
                </Text>
                
                <Divider style={styles.divider} />
                
                <View style={styles.contactActions}>
                  <Button 
                    mode="contained" 
                    onPress={() => handleCallEngineer(selectedMachine.engineer!.phone)}
                    style={styles.contactActionButton}
                    icon="phone"
                  >
                    تماس
                  </Button>
                  
                  <Button 
                    mode="outlined" 
                    onPress={() => handleSMSEngineer(selectedMachine.engineer!.phone)}
                    style={styles.contactActionButton}
                    icon="message"
                  >
                    پیامک
                  </Button>
                  
                  <Button 
                    mode="outlined" 
                    onPress={() => handleEmailEngineer(selectedMachine.engineer!.email)}
                    style={styles.contactActionButton}
                    icon="email"
                  >
                    ایمیل
                  </Button>
                </View>

                <View style={styles.contactDetails}>
                  <Text style={styles.contactDetailItem}>
                    📱 {selectedMachine.engineer.phone}
                  </Text>
                  <Text style={styles.contactDetailItem}>
                    📧 {selectedMachine.engineer.email}
                  </Text>
                </View>

                <View style={styles.emergencyNote}>
                  <Text style={styles.emergencyNoteText}>
                    💡 در صورت بروز هرگونه مشکل فنی یا ایمنی فوراً با مهندس مسئول تماس بگیرید.
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.noEngineerInfo}>
                <Text variant="bodyMedium" style={styles.noEngineerText}>
                  مهندس اختصاص داده شده‌ای برای این دستگاه وجود ندارد.
                </Text>
                <Button 
                  mode="outlined" 
                  onPress={() => handleCallEngineer(DEFAULT_ENGINEER.phone)}
                  style={styles.supportButton}
                >
                  تماس با {DEFAULT_ENGINEER.name}
                </Button>
              </View>
            )}
          </Dialog.Content>
          
          <Dialog.Actions>
            <Button 
              onPress={() => setShowEngineerDialog(false)}
              style={styles.dialogButton}
            >
              بستن
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  headerCard: {
    marginBottom: 16,
    backgroundColor: '#2E86AB',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  subtitle: {
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 8,
  },
  safetyWarning: {
    marginTop: 12,
    padding: 8,
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  safetyText: {
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  globalFilterSection: {
    marginTop: 16,
  },
  filterLabel: {
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  filterScrollView: {
    maxHeight: 50,
  },
  filterChips: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  filterChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  selectedFilterChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderColor: 'white',
  },
  filterChipText: {
    color: 'white',
    fontSize: 12,
  },
  machineCard: {
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  machineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  machineInfo: {
    flex: 1,
  },
  machineName: {
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 4,
  },
  machineModel: {
    color: '#666',
    fontSize: 14,
    marginBottom: 4,
  },
  engineerText: {
    color: '#2E86AB',
    fontSize: 12,
    fontWeight: '500',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  statusOperational: {
    color: '#4CAF50',
  },
  statusWarning: {
    color: '#FF9800',
  },
  statusError: {
    color: '#F44336',
  },
  statusChip: {
    marginLeft: 8,
  },
  readyChip: {
    backgroundColor: '#E8F5E8',
  },
  notReadyChip: {
    borderColor: '#FF9800',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressText: {
    color: '#666',
    fontSize: 12,
  },
  progressCount: {
    color: '#666',
    fontSize: 12,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  checklistContainer: {
    marginBottom: 16,
  },
  categorySection: {
    marginBottom: 8,
  },
  categoryHeader: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  categoryProgress: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryProgressText: {
    fontSize: 12,
    color: '#2E86AB',
    fontWeight: 'bold',
  },
  checklistItem: {
    backgroundColor: '#FAFAFA',
    borderRadius: 8,
    marginBottom: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#E0E0E0',
    paddingVertical: 4,
  },
  completedItem: {
    backgroundColor: '#F1F8E9',
    borderLeftColor: '#4CAF50',
  },
  criticalItem: {
    backgroundColor: '#FFF3E0',
    borderLeftColor: '#FF9800',
  },
  itemRightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  checklistChip: {
    height: 24,
  },
  criticalChip: {
    borderColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  normalChip: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  chipText: {
    fontSize: 10,
  },
  actionButtons: {
    gap: 12,
  },
  primaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  secondaryActions: {
    alignItems: 'center',
  },
  contactButton: {
    flex: 1,
    borderColor: '#2196F3',
  },
  startButton: {
    flex: 2,
    backgroundColor: '#4CAF50',
  },
  resetButton: {
    minWidth: 120,
  },
  warningSection: {
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
    marginTop: 8,
  },
  warningText: {
    color: '#E65100',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 12,
  },
  warningSubtext: {
    color: '#E65100',
    textAlign: 'center',
    fontStyle: 'italic',
    fontSize: 11,
    marginTop: 4,
  },
  engineerInfo: {
    gap: 12,
  },
  engineerName: {
    fontWeight: 'bold',
    color: '#2E86AB',
    fontSize: 18,
  },
  engineerDetail: {
    color: '#4A5568',
    lineHeight: 20,
  },
  divider: {
    marginVertical: 8,
  },
  contactActions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  contactActionButton: {
    flex: 1,
  },
  contactDetails: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    gap: 6,
  },
  contactDetailItem: {
    color: '#666',
    fontSize: 14,
  },
  emergencyNote: {
    backgroundColor: '#E3F2FD',
    padding: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  emergencyNoteText: {
    color: '#1565C0',
    fontSize: 12,
    textAlign: 'center',
  },
  noMachineText: {
    color: 'white',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 16,
  },
  noMachineSubtext: {
    color: 'white',
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.8,
    fontSize: 12,
  },
  emergencyContact: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  emergencyText: {
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  emergencyButton: {
    backgroundColor: '#FF9800',
  },
  noEngineerInfo: {
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  noEngineerText: {
    textAlign: 'center',
    color: '#666',
  },
  supportButton: {
    marginTop: 8,
  },
  dialog: {
    backgroundColor: 'white',
    borderRadius: 12,
  },
  dialogTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  dialogTitleText: {
    color: '#2E86AB',
    fontWeight: 'bold',
    flex: 1,
  },
  shiftChip: {
    height: 28,
  },
  dialogButton: {
    marginRight: 8,
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
});

export default PreOperationScreen;