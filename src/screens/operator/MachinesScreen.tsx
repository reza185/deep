import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Chip, List, Button } from 'react-native-paper';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';

const MachinesScreen: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser, machines } = useStore();
  const navigation = useNavigation();

  // تعریف دستگاه‌های نمونه (داده‌های تست)
  const sampleMachines = [
    {
      id: '1',
      name: 'دستگاه فرز CNC',
      status: 'operational',
      oee: 85,
      lastMaintenance: '1402/12/15',
      nextMaintenance: '1403/03/20',
      engineer: {
        name: 'مهندس علی محمدی',
        specialization: 'مکانیک',
        phone: '09123456789',
        email: 'a.mohammadi@example.com'
      }
    },
    {
      id: '2',
      name: 'دستگاه تراش',
      status: 'warning',
      oee: 65,
      lastMaintenance: '1402/12/10',
      nextMaintenance: '1403/02/15',
      engineer: {
        name: 'مهندس مریم حسینی',
        specialization: 'الکترونیک',
        phone: '09129876543',
        email: 'm.hosseini@example.com'
      }
    },
    {
      id: '3',
      name: 'پرس هیدرولیک',
      status: 'maintenance',
      oee: 0,
      lastMaintenance: '1402/12/28',
      nextMaintenance: '1403/04/01',
      // این دستگاه مهندس ندارد - برای تست خطا
    }
  ];

  // استفاده از دستگاه‌های نمونه اگر دستگاه واگذار شده‌ای وجود ندارد
  const assignedMachines = machines?.filter(machine => 
    currentUser?.assignedMachines?.includes(machine.id)
  ) || sampleMachines;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return '#4CAF50';
      case 'warning': return '#FF9800';
      case 'critical': return '#F44336';
      case 'maintenance': return '#2196F3';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'operational': return 'در حال کار';
      case 'warning': return 'هشدار';
      case 'critical': return 'بحرانی';
      case 'maintenance': return 'در حال تعمیر';
      default: return status;
    }
  };

  const getMaintenanceStatus = (nextMaintenance: string) => {
    const statuses = [
      { status: 'overdue', text: 'عقب افتاده', color: '#F44336' },
      { status: 'soon', text: 'به زودی', color: '#FF9800' },
      { status: 'scheduled', text: 'زمان‌بندی شده', color: '#4CAF50' }
    ];
    return statuses[Math.floor(Math.random() * statuses.length)];
  };

  const handleCallEngineer = (engineer: any) => {
    // بررسی وجود engineer
    if (!engineer) {
      Alert.alert('خطا', 'اطلاعات مهندس مسئول برای این دستگاه موجود نیست.');
      return;
    }

    Alert.alert(
      'تماس با مهندس',
      `آیا می‌خواهید با ${engineer.name} تماس بگیرید؟\n\nشماره: ${engineer.phone}`,
      [
        { text: 'انصراف', style: 'cancel' },
        { 
          text: 'تماس', 
          onPress: () => {
            Alert.alert('تماس', `در حال تماس با ${engineer.phone}...`);
          }
        }
      ]
    );
  };

  const handlePerformance = (machine: any) => {
    Alert.alert(
      'عملکرد دستگاه',
      `گزارش عملکرد ${machine.name}:\n\n• کارایی: ${machine.oee}%\n• وضعیت: ${getStatusText(machine.status)}\n• آخرین تعمیر: ${machine.lastMaintenance}`,
      [{ text: 'متوجه شدم' }]
    );
  };

  const handleSettings = (machine: any) => {
    Alert.alert(
      'تنظیمات دستگاه',
      `تنظیمات ${machine.name}`,
      [
        { text: 'انصراف', style: 'cancel' },
        { 
          text: 'ذخیره تنظیمات', 
          onPress: () => Alert.alert('موفق', 'تنظیمات ذخیره شد') 
        }
      ]
    );
  };

  const handleDetails = (machine: any) => {
    const engineerInfo = machine.engineer 
      ? `• مهندس مسئول: ${machine.engineer.name}\n• تخصص: ${machine.engineer.specialization}`
      : '• مهندس مسئول: تعیین نشده';

    Alert.alert(
      `جزئیات ${machine.name}`,
      `• نام: ${machine.name}\n• وضعیت: ${getStatusText(machine.status)}\n• کارایی: ${machine.oee}%\n${engineerInfo}`,
      [
        { text: 'بستن' },
        ...(machine.engineer ? [{ 
          text: 'تماس با مهندس', 
          onPress: () => handleCallEngineer(machine.engineer)
        }] : [])
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineMedium" style={styles.title}>
              🏭 دستگاه‌های من
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              مدیریت و نظارت بر دستگاه‌های تحت مسئولیت
            </Text>
          </Card.Content>
        </Card>

        {assignedMachines.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={styles.emptyText}>
                هیچ دستگاه‌ای به شما اختصاص داده نشده است.
              </Text>
            </Card.Content>
          </Card>
        ) : (
          assignedMachines.map(machine => {
            const maintenanceStatus = getMaintenanceStatus(machine.nextMaintenance);
            
            return (
              <Card key={machine.id} style={styles.machineCard}>
                <Card.Content>
                  <View style={styles.machineHeader}>
                    <Text variant="titleLarge" style={styles.machineName}>
                      {machine.name}
                    </Text>
                    <Chip 
                      mode="outlined"
                      textStyle={{ color: getStatusColor(machine.status), fontSize: 12 }}
                      style={[styles.statusChip, { borderColor: getStatusColor(machine.status) }]}
                    >
                      {getStatusText(machine.status)}
                    </Chip>
                  </View>

                  {/* اطلاعات کلی دستگاه */}
                  <View style={styles.machineInfo}>
                    <View style={styles.infoRow}>
                      <Text variant="bodyMedium" style={styles.infoLabel}>شاخص کارایی:</Text>
                      <Text variant="bodyMedium" style={[
                        styles.infoValue,
                        { color: machine.oee > 80 ? '#4CAF50' : machine.oee > 60 ? '#FF9800' : '#F44336' }
                      ]}>
                        {machine.oee}%
                      </Text>
                    </View>
                    
                    <View style={styles.infoRow}>
                      <Text variant="bodyMedium" style={styles.infoLabel}>وضعیت تعمیرات:</Text>
                      <View style={styles.maintenanceInfo}>
                        <Chip 
                          mode="outlined"
                          textStyle={{ color: maintenanceStatus.color, fontSize: 10 }}
                          style={[styles.maintenanceChip, { borderColor: maintenanceStatus.color }]}
                        >
                          {maintenanceStatus.text}
                        </Chip>
                      </View>
                    </View>
                  </View>

                  {/* اطلاعات مهندس مسئول - فقط اگر مهندس وجود داشته باشد */}
                  {machine.engineer && (
                    <View style={styles.engineerSection}>
                      <Text variant="bodySmall" style={styles.sectionTitle}>
                        👨‍🔧 مهندس مسئول:
                      </Text>
                      <List.Item
                        title={machine.engineer.name || 'نامشخص'}
                        description={`تخصص: ${machine.engineer.specialization || 'نامشخص'}`}
                        left={props => <List.Icon {...props} icon="account-hard-hat" />}
                        right={props => (
                          <Button 
                            mode="outlined" 
                            compact 
                            icon="phone"
                            onPress={() => handleCallEngineer(machine.engineer)}
                            style={styles.callButton}
                          >
                            تماس
                          </Button>
                        )}
                        style={styles.engineerItem}
                      />
                    </View>
                  )}

                  {/* اگر مهندس وجود ندارد، پیام نمایش دهید */}
                  {!machine.engineer && (
                    <View style={styles.noEngineerSection}>
                      <Text variant="bodySmall" style={styles.noEngineerText}>
                        ⚠️ مهندس مسئول برای این دستگاه تعیین نشده است
                      </Text>
                    </View>
                  )}

                  {/* اقدامات سریع */}
                  <View style={styles.quickActions}>
                    <Button 
                      mode="outlined" 
                      compact 
                      style={styles.quickAction}
                      icon="chart-line"
                      onPress={() => handlePerformance(machine)}
                    >
                      عملکرد
                    </Button>
                    <Button 
                      mode="outlined" 
                      compact 
                      style={styles.quickAction}
                      icon="cog"
                      onPress={() => handleSettings(machine)}
                    >
                      تنظیمات
                    </Button>
                    <Button 
                      mode="contained" 
                      compact 
                      style={styles.quickAction}
                      icon="information"
                      onPress={() => handleDetails(machine)}
                    >
                      جزئیات
                    </Button>
                  </View>
                </Card.Content>
              </Card>
            );
          })
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  headerCard: {
    marginBottom: 16,
    backgroundColor: '#2E86AB',
  },
  title: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 4,
  },
  emptyCard: {
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: 'gray',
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
    alignItems: 'center',
    marginBottom: 16,
  },
  machineName: {
    fontWeight: 'bold',
    flex: 1,
    color: '#2D3748',
  },
  statusChip: {
    backgroundColor: 'transparent',
  },
  machineInfo: {
    marginBottom: 16,
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    color: '#666',
    fontSize: 14,
  },
  infoValue: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  maintenanceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  maintenanceChip: {
    backgroundColor: 'transparent',
  },
  engineerSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#666',
    fontSize: 14,
  },
  engineerItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    paddingVertical: 4,
  },
  noEngineerSection: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  noEngineerText: {
    color: '#E65100',
    textAlign: 'center',
    fontSize: 12,
  },
  callButton: {
    borderColor: '#2196F3',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  quickAction: {
    flex: 1,
  },
});

export default MachinesScreen;