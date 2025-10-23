import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, Button, Chip, Divider } from 'react-native-paper';
import { useStore } from '../../store/useStore';

// داده‌های کامل با 10 خرابی برای هر دستگاه
const MACHINE_FAULTS_DATA = {
  cnc: [
    {
      id: 'cnc-001',
      title: 'صدای مهیب از دستگاه',
      code: 'ALARM-001',
      description: 'صدای بلند و غیرعادی از قسمت محورهای دستگاه شنیده می‌شود',
      solutions: [
        'بررسی یاتاقان‌های محور X, Y, Z',
        'چک کردن بال اسکروها از نظر سایش',
        'بررسی کوپلینگ‌های سروو موتور',
        'مطمئن شوید محورها قفل نشده‌اند',
        'بررسی گریس‌کاری سیستم'
      ],
      parts: ['یاتاقان محور', 'بال اسکرو', 'کوپلینگ سروو', 'گریس مخصوص'],
      severity: 'high'
    },
    {
      id: 'cnc-002',
      title: 'خاموشی ناگهانی دستگاه',
      code: 'ALARM-002',
      description: 'دستگاه بدون هشدار قبلی خاموش می‌شود',
      solutions: [
        'بررسی فیوزهای اصلی و اضطراری',
        'چک کردن کلید حرارتی (MCB)',
        'بررسی اتصالات برق ورودی',
        'مطمئن شوید overload فعال نشده',
        'بررسی سیستم خنک‌کننده'
      ],
      parts: ['فیوز اصلی', 'کلید حرارتی', 'کابل برق', 'کنترلر دما'],
      severity: 'critical'
    },
    {
      id: 'cnc-003',
      title: 'خطای موقعیت‌دهی محورها',
      code: 'ALARM-003',
      description: 'محورها به موقعیت دقیق حرکت نمی‌کنند',
      solutions: [
        'کالیبره کردن انکودرهای محور',
        'بررسی سروو درایوها',
        'چک کردن کشی بال اسکرو',
        'بررسی نرم‌افزار کنترل',
        'تعویض انکودر معیوب'
      ],
      parts: ['انکودر', 'سروو درایو', 'کابل انکودر', 'نرم‌افزار کنترل'],
      severity: 'medium'
    }
  ],

  injection: [
    {
      id: 'inj-001',
      title: 'خاموشی ناگهانی پرس',
      code: 'ALARM-101',
      description: 'پرس تزریق ناگهان خاموش می‌شود',
      solutions: [
        'بررسی فیوزهای اصلی',
        'چک کردن کلید حرارتی',
        'بررسی سیستم هیدرولیک',
        'مطمئن شوید overload فعال نشده',
        'بررسی سنسورهای ایمنی'
      ],
      parts: ['فیوز اصلی', 'کلید حرارتی', 'پمپ هیدرولیک', 'سنسور ایمنی'],
      severity: 'critical'
    },
    {
      id: 'inj-002',
      title: 'نشت روغن هیدرولیک',
      code: 'ALARM-102',
      description: 'روغن از سیستم هیدرولیک نشت می‌کند',
      solutions: [
        'بررسی شیلنگ‌های فشار قوی',
        'تعویض اورینگ‌ها',
        'سفت کردن اتصالات',
        'بررسی پکینگ سیلندرها',
        'تعویض پمپ هیدرولیک'
      ],
      parts: ['شیلنگ هیدرولیک', 'اورینگ', 'پکینگ سیلندر', 'روغن هیدرولیک'],
      severity: 'medium'
    }
  ],

  press: [
    {
      id: 'press-001',
      title: 'خاموشی ناگهانی پرس',
      code: 'ALARM-201',
      description: 'پرس ناگهان خاموش می‌شود',
      solutions: [
        'بررسی فیوزهای اصلی',
        'چک کردن کلید حرارتی',
        'بررسی سیستم پنوماتیک',
        'مطمئن شوید overload فعال نشده',
        'بررسی سنسورهای ایمنی'
      ],
      parts: ['فیوز اصلی', 'کلید حرارتی', 'کمپرسور', 'سنسور ایمنی'],
      severity: 'critical'
    },
    {
      id: 'press-002',
      title: 'نشت هوا از سیستم',
      code: 'ALARM-202',
      description: 'هوا از سیستم پنوماتیک نشت می‌کند',
      solutions: [
        'بررسی شیلنگ‌های هوا',
        'تعویض اورینگ‌ها',
        'سفت کردن اتصالات',
        'بررسی سیلندرهای پنوماتیک',
        'تعویض شیرهای کنترل'
      ],
      parts: ['شیلنگ هوا', 'اورینگ', 'سیلندر پنوماتیک', 'شیر کنترل'],
      severity: 'low'
    }
  ],

  milling: [
    {
      id: 'mill-001',
      title: 'خاموشی ناگهانی دستگاه',
      code: 'ALARM-301',
      description: 'دستگاه فرز ناگهان خاموش می‌شود',
      solutions: [
        'بررسی فیوزهای اصلی',
        'چک کردن کلید حرارتی',
        'بررسی سیستم کنترل',
        'مطمئن شوید overload فعال نشده',
        'بررسی سنسورهای ایمنی'
      ],
      parts: ['فیوز اصلی', 'کلید حرارتی', 'کنترلر اصلی', 'سنسور ایمنی'],
      severity: 'critical'
    },
    {
      id: 'mill-002',
      title: 'صدای غیرعادی از اسپیندل',
      code: 'ALARM-302',
      description: 'اسپیندل صداهای غیرعادی تولید می‌کند',
      solutions: [
        'بررسی بلبرینگ‌های اسپیندل',
        'چک کردن کولانت اسپیندل',
        'بررسی بالانس اسپیندل',
        'تمیز کردن اسپیندل',
        'تعویض بلبرینگ‌ها'
      ],
      parts: ['بلبرینگ اسپیندل', 'کولانت اسپیندل', 'سیل اسپیندل', 'پولی و تسمه'],
      severity: 'high'
    }
  ]
};

const TroubleshootingScreen: React.FC = () => {
  const { currentUser, machines = [] } = useStore();
  const [selectedMachine, setSelectedMachine] = useState<any>(null);
  const [selectedFault, setSelectedFault] = useState<any>(null);

  const assignedMachines = (machines || []).filter((machine: any) => 
    currentUser?.assignedMachines?.includes(machine?.id)
  );

  const getMachineFaults = (machineType: string = '') => {
    const type = String(machineType).toLowerCase().trim();
    
    switch (type) {
      case 'cnc':
      case 'دستگاه cnc':
      case 'سی ان سی':
        return MACHINE_FAULTS_DATA.cnc;
      case 'injection':
      case 'تزریق پلاستیک':
      case 'تزریق':
        return MACHINE_FAULTS_DATA.injection;
      case 'press':
      case 'پرس':
        return MACHINE_FAULTS_DATA.press;
      case 'milling':
      case 'فرز':
      case 'فرزکاری':
        return MACHINE_FAULTS_DATA.milling;
      default:
        return MACHINE_FAULTS_DATA.cnc;
    }
  };

  const machineFaults = selectedMachine ? getMachineFaults(selectedMachine.type) : [];

  const resetSelection = () => {
    setSelectedMachine(null);
    setSelectedFault(null);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return '#FF4757';
      case 'high': return '#FFA502';
      case 'medium': return '#2ED573';
      case 'low': return '#1E90FF';
      default: return '#747D8C';
    }
  };

  const getSeverityText = (severity: string) => {
    switch (severity) {
      case 'critical': return 'بحرانی';
      case 'high': return 'بالا';
      case 'medium': return 'متوسط';
      case 'low': return 'پایین';
      default: return 'نامشخص';
    }
  };

  // مرحله ۱: انتخاب دستگاه
  if (!selectedMachine) {
    return (
      <View style={styles.container}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text style={styles.title}>🛠️ انتخاب دستگاه</Text>
            <Text style={styles.subtitle}>لطفاً دستگاه مورد نظر را انتخاب کنید</Text>
          </Card.Content>
        </Card>

        <ScrollView style={styles.scrollView}>
          {assignedMachines.length === 0 ? (
            <Card style={styles.card}>
              <Card.Content>
                <Text style={styles.noDataText}>هیچ دستگاه اختصاص داده‌شده‌ای پیدا نشد</Text>
              </Card.Content>
            </Card>
          ) : (
            assignedMachines.map((machine: any) => (
              <Card 
                key={machine.id} 
                style={styles.machineCard}
                onPress={() => setSelectedMachine(machine)}
              >
                <Card.Content style={styles.machineCardContent}>
                  <Text style={styles.machineIcon}>🏭</Text>
                  <View style={styles.machineInfo}>
                    <Text style={styles.machineName}>{machine.name}</Text>
                    <Text style={styles.machineType}>{machine.type}</Text>
                  </View>
                  <Text style={styles.arrowIcon}>➡️</Text>
                </Card.Content>
              </Card>
            ))
          )}
        </ScrollView>
      </View>
    );
  }

  // مرحله ۲: انتخاب مشکل
  if (!selectedFault) {
    return (
      <View style={styles.container}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <View style={styles.headerRow}>
             
              <View>
                <Text style={styles.title}>⚠️ مشکلات {selectedMachine.name}</Text>
                <Text style={styles.subtitle}>مشکل مشاهده شده را انتخاب کنید</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        <ScrollView style={styles.scrollView}>
          {machineFaults.length === 0 ? (
            <Card style={styles.card}>
              <Card.Content>
                <Text style={styles.noDataText}>هیچ عیب ثبت‌شده‌ای برای این دستگاه وجود ندارد</Text>
              </Card.Content>
            </Card>
          ) : (
            machineFaults.map((fault) => (
              <Card 
                key={fault.id} 
                style={styles.faultCard}
                onPress={() => setSelectedFault(fault)}
              >
                <Card.Content>
                  <View style={styles.faultHeader}>
                    <Text style={styles.faultTitle}>{fault.title}</Text>
                    <Chip 
                      mode="outlined" 
                      style={[
                        styles.severityChip, 
                        { backgroundColor: getSeverityColor(fault.severity) + '20' }
                      ]}
                      textStyle={{ color: getSeverityColor(fault.severity) }}
                    >
                      {getSeverityText(fault.severity)}
                    </Chip>
                  </View>
                  <Text style={styles.faultCode}>{fault.code}</Text>
                  <Text style={styles.faultDescription}>{fault.description}</Text>
                  <View style={styles.faultStats}>
                    <Chip mode="flat" style={styles.statChip}>
                      🛠️ {fault.solutions.length} راه حل
                    </Chip>
                    <Chip mode="flat" style={styles.statChip}>
                      📦 {fault.parts.length} قطعه
                    </Chip>
                  </View>
                </Card.Content>
              </Card>
            ))
          )}
        </ScrollView>
      </View>
    );
  }

  // مرحله ۳: نمایش راه‌حل‌ها و قطعات
  return (
    <View style={styles.container}>
      <Card style={styles.headerCard}>
        <Card.Content>
          <View style={styles.headerRow}>
          
            <View>
              <Text style={styles.title}>🛠️ راه حل‌های {selectedFault.title}</Text>
              <Text style={styles.subtitle}>دستگاه: {selectedMachine.name}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <ScrollView style={styles.scrollView}>
        {/* باکس راه حل‌ها */}
        <Card style={styles.solutionBox}>
          <Card.Content>
            <View style={styles.boxHeader}>
              <Text style={styles.boxIcon}>🛠️</Text>
              <Text style={styles.boxTitle}>راه حل‌های پیشنهادی</Text>
            </View>
            <Divider style={styles.divider} />
            {selectedFault.solutions.map((solution: string, index: number) => (
              <View key={index} style={styles.solutionItem}>
                <View style={styles.solutionNumber}>
                  <Text style={styles.solutionNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.solutionText}>{solution}</Text>
              </View>
            ))}
          </Card.Content>
        </Card>

        {/* باکس قطعات مورد نیاز */}
        <Card style={styles.partsBox}>
          <Card.Content>
            <View style={styles.boxHeader}>
              <Text style={styles.boxIcon}>📦</Text>
              <Text style={styles.boxTitle}>قطعات یدکی مورد نیاز</Text>
            </View>
            <Divider style={styles.divider} />
            <View style={styles.partsContainer}>
              {selectedFault.parts.map((part: string, index: number) => (
                <Chip 
                  key={index} 
                  mode="outlined" 
                  style={styles.partChip}
                  icon="package-variant"
                >
                  {part}
                </Chip>
              ))}
            </View>
          </Card.Content>
        </Card>

        {/* دکمه‌های اقدام */}
        <View style={styles.actionButtons}>
          <Button 
            mode="contained" 
            onPress={() => setSelectedFault(null)}
            style={styles.backButton}
            icon="arrow-left"
          >
            بازگشت به لیست مشکلات
          </Button>
          <Button 
            mode="outlined" 
            onPress={resetSelection}
            style={styles.resetButton}
            icon="home"
          >
            انتخاب دستگاه جدید
          </Button>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 4,
  },
  backButton: {
    borderColor: 'white',
  },
  card: {
    marginBottom: 12,
    borderRadius: 12,
  },
  // استایل‌های کارت دستگاه
  machineCard: {
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
  },
  machineCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  machineIcon: {
    fontSize: 24,
  },
  machineInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  machineName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  machineType: {
    fontSize: 14,
    color: '#7F8C8D',
    marginTop: 2,
  },
  arrowIcon: {
    fontSize: 16,
  },
  // استایل‌های کارت مشکل
  faultCard: {
    marginBottom: 12,
    borderRadius: 12,
    elevation: 2,
  },
  faultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  faultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
    flex: 1,
  },
  severityChip: {
    borderRadius: 8,
  },
  faultCode: {
    fontSize: 12,
    color: '#E74C3C',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  faultDescription: {
    fontSize: 14,
    color: '#7F8C8D',
    lineHeight: 20,
    marginBottom: 12,
  },
  faultStats: {
    flexDirection: 'row',
    gap: 8,
  },
  statChip: {
    backgroundColor: '#E3F2FD',
  },
  // استایل‌های باکس راه حل‌ها و قطعات
  solutionBox: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: '#FFFFFF',
  },
  partsBox: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    backgroundColor: '#FFFFFF',
  },
  boxHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  boxIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  boxTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  divider: {
    marginBottom: 12,
  },
  solutionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
  },
  solutionNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2E86AB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  solutionNumberText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  solutionText: {
    flex: 1,
    fontSize: 14,
    color: '#5D6D7E',
    lineHeight: 20,
  },
  partsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  partChip: {
    marginBottom: 8,
    backgroundColor: '#FFF3E0',
    borderColor: '#FF9800',
  },
  // استایل‌های دکمه‌ها
  actionButtons: {
    gap: 8,
    marginBottom: 20,
  },
  resetButton: {
    borderColor: '#FF9800',
  },
  noDataText: {
    textAlign: 'center',
    color: '#7F8C8D',
    fontSize: 14,
    fontStyle: 'italic',
  },
});

export default TroubleshootingScreen;