import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { Card, Text, Button, Chip, FAB, List, Dialog, Portal } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

const DashboardScreen: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser, machines = [], requests = [], logout, updateChecklistItem, resetMachineChecklist } = useStore();
  const navigation = useNavigation();
  
  const [selectedMachine, setSelectedMachine] = useState<any>(null);
  const [checklistDialogVisible, setChecklistDialogVisible] = useState(false);
  const [engineerDialogVisible, setEngineerDialogVisible] = useState(false);

  // حفاظت در برابر undefined
  const safeMachines = machines || [];
  const safeRequests = requests || [];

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
      case 'operational': return t('operational');
      case 'warning': return t('warning');
      case 'critical': return t('critical');
      case 'maintenance': return t('maintenance');
      default: return status;
    }
  };

  const assignedMachines = safeMachines.filter(machine => 
    currentUser?.assignedMachines?.includes(machine.id)
  );

  const myPendingRequests = safeRequests.filter(
    req => req.operatorId === currentUser?.id && req.status === 'pending'
  );

  const criticalMachines = assignedMachines.filter(m => m.status === 'critical');

  const handleChecklistItemToggle = (machineId: string, checklistId: string, completed: boolean) => {
    updateChecklistItem(machineId, checklistId, completed);
  };

  const handleStartMachine = (machine: any) => {
    const incompleteCriticalItems = (machine.preOperationChecklist || []).filter(
      (item: any) => item.critical && !item.isCompleted
    );

    if (incompleteCriticalItems.length > 0) {
      Alert.alert(
        'اقدامات حیاتی تکمیل نشده',
        'لطفاً قبل از شروع کار، تمام اقدامات حیاتی را تکمیل کنید.',
        [{ text: 'متوجه شدم' }]
      );
      return;
    }

    Alert.alert(
      'آماده‌سازی تکمیل شد',
      `دستگاه ${machine.name} آماده به کار است.`,
      [{ text: 'شروع کار' }]
    );
  };

  const handleContactEngineer = (engineer: any) => {
    setEngineerDialogVisible(true);
  };

  const makePhoneCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const sendEmail = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const showChecklist = (machine: any) => {
    setSelectedMachine(machine);
    setChecklistDialogVisible(true);
  };

  const handleLogout = () => {
    Alert.alert(
      'خروج از سیستم',
      'آیا مطمئن هستید که می‌خواهید خارج شوید؟',
      [
        { text: 'انصراف', style: 'cancel' },
        { text: 'خروج', onPress: logout }
      ]
    );
  };

  const isChecklistComplete = (machine: any) => {
    const checklist = machine.preOperationChecklist || [];
    return checklist.every((item: any) => 
      item.critical ? item.isCompleted : true
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Welcome Section با دکمه خروج */}
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <View style={styles.welcomeHeader}>
              <View>
                <Text variant="headlineSmall" style={styles.welcomeText}>
                  {t('welcome')}, {currentUser?.name || 'کاربر'} 👋
                </Text>
                <Text variant="bodyMedium" style={styles.roleText}>
                  {t(currentUser?.role || 'operator')}
                </Text>
              </View>
              <Button 
                mode="outlined" 
                onPress={handleLogout}
                textColor="white"
                style={styles.logoutButton}
                icon="logout"
              >
                {t('logout')}
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="titleLarge" style={styles.statNumber}>
                {assignedMachines.length}
              </Text>
              <Text variant="bodyMedium">{t('machines')}</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="titleLarge" style={[styles.statNumber, styles.warningText]}>
                {assignedMachines.filter(m => m.status !== 'operational').length}
              </Text>
              <Text variant="bodyMedium">Issues</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="titleLarge" style={styles.statNumber}>
                {myPendingRequests.length}
              </Text>
              <Text variant="bodyMedium">{t('requests')}</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Critical Alerts */}
        {criticalMachines.length > 0 && (
          <Card style={[styles.sectionCard, styles.criticalCard]}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.criticalTitle}>
                ⚠️ هشدارهای بحرانی
              </Text>
              {criticalMachines.map(machine => (
                <List.Item
                  key={machine.id}
                  title={machine.name}
                  description="نیاز به توجه فوری دارد - با مهندس مربوطه تماس بگیرید"
                  left={props => <List.Icon {...props} icon="alert" color="#F44336" />}
                  right={props => (
                    <Button 
                      mode="contained" 
                      compact
                      onPress={() => handleContactEngineer(machine.engineer)}
                      style={styles.contactButton}
                    >
                      تماس با مهندس
                    </Button>
                  )}
                />
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Machine Status با اقدامات قبل از کار */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              وضعیت دستگاه‌ها و اقدامات قبل از کار
            </Text>
            {assignedMachines.length === 0 ? (
              <Text variant="bodyMedium" style={styles.noDataText}>
                هیچ دستگاه‌ای به شما اختصاص داده نشده است.
              </Text>
            ) : (
              assignedMachines.map(machine => {
                const checklist = machine.preOperationChecklist || [];
                const completedChecks = checklist.filter((item: any) => item.isCompleted).length;
                const totalChecks = checklist.length;
                const isReady = isChecklistComplete(machine);
                
                return (
                  <Card key={machine.id} style={styles.machineCard}>
                    <Card.Content style={styles.machineContent}>
                      <View style={styles.machineHeader}>
                        <Text variant="bodyLarge" style={styles.machineName}>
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
                      
                      {totalChecks > 0 && (
                        <View style={styles.checklistProgress}>
                          <Text variant="bodySmall">
                            اقدامات تکمیل شده: {completedChecks}/{totalChecks}
                          </Text>
                          <View style={styles.progressBar}>
                            <View 
                              style={[
                                styles.progressFill, 
                                { width: `${(completedChecks / totalChecks) * 100}%` }
                              ]} 
                            />
                          </View>
                        </View>
                      )}

                      <View style={styles.machineMetrics}>
                        <Text variant="bodySmall">
                          OEE: <Text style={styles.metricValue}>{machine.oee}%</Text>
                        </Text>
                        <Text variant="bodySmall">
                          تعمیرات بعدی: {machine.nextMaintenance}
                        </Text>
                      </View>

                      <View style={styles.machineActions}>
                        <Button 
                          mode="outlined" 
                          compact
                          style={styles.actionButton}
                          icon="clipboard-list"
                          onPress={() => showChecklist(machine)}
                        >
                          چک لیست قبل از کار
                        </Button>
                        
                        {machine.engineer && (
                          <Button 
                            mode="outlined" 
                            compact
                            style={styles.actionButton}
                            icon="phone"
                            onPress={() => handleContactEngineer(machine.engineer)}
                          >
                            تماس با مهندس
                          </Button>
                        )}
                        
                        <Button 
                          mode="contained" 
                          compact
                          style={[styles.actionButton, !isReady && styles.disabledButton]}
                          icon="power"
                          onPress={() => handleStartMachine(machine)}
                          disabled={!isReady}
                        >
                          شروع کار
                        </Button>
                      </View>
                    </Card.Content>
                  </Card>
                );
              })
            )}
          </Card.Content>
        </Card>

        {/* Quick Actions */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              اقدامات سریع
            </Text>
            <View style={styles.actionsContainer}>
              <Button 
                mode="contained" 
                style={styles.quickAction}
                icon="robot-industrial"
                contentStyle={styles.quickActionContent}
                onPress={() => navigation.navigate('Troubleshooting' as never)}
              >
                {t('troubleshooting')}
              </Button>
              <Button 
                mode="outlined" 
                style={styles.quickAction}
                icon="history"
                contentStyle={styles.quickActionContent}
                onPress={() => navigation.navigate('History' as never)}
              >
                {t('history')}
              </Button>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>

      {/* Dialog برای نمایش چک لیست */}
      <Portal>
        <Dialog 
          visible={checklistDialogVisible} 
          onDismiss={() => setChecklistDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>چک لیست قبل از کار - {selectedMachine?.name}</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScroll}>
            <ScrollView>
              {(selectedMachine?.preOperationChecklist || []).map((item: any) => (
                <List.Item
                  key={item.id}
                  title={item.title}
                  description={item.description}
                  left={props => (
                    <List.Icon 
                      {...props} 
                      icon={item.isCompleted ? "check-circle" : "circle-outline"}
                      color={item.isCompleted ? "#4CAF50" : "#757575"}
                    />
                  )}
                  right={props => (
                    <Chip 
                      mode="outlined"
                      style={[
                        styles.checklistChip,
                        item.critical && styles.criticalChip
                      ]}
                    >
                      {item.critical ? 'حیاتی' : 'عادی'}
                    </Chip>
                  )}
                  onPress={() => handleChecklistItemToggle(
                    selectedMachine.id, 
                    item.id, 
                    !item.isCompleted
                  )}
                  style={[
                    styles.checklistItem,
                    item.isCompleted && styles.completedItem
                  ]}
                />
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => resetMachineChecklist(selectedMachine?.id)}>
              بازنشانی چک لیست
            </Button>
            <Button onPress={() => setChecklistDialogVisible(false)}>
              بستن
            </Button>
          </Dialog.Actions>
        </Dialog>

        {/* Dialog برای تماس با مهندس */}
        <Dialog 
          visible={engineerDialogVisible} 
          onDismiss={() => setEngineerDialogVisible(false)}
          style={styles.dialog}
        >
          <Dialog.Title>تماس با مهندس مسئول</Dialog.Title>
          <Dialog.Content>
            {selectedMachine?.engineer ? (
              <View style={styles.engineerInfo}>
                <Text variant="titleMedium">{selectedMachine.engineer.name}</Text>
                <Text variant="bodyMedium">تخصص: {selectedMachine.engineer.specialization}</Text>
                <Text variant="bodyMedium">تلفن: {selectedMachine.engineer.phone}</Text>
                <Text variant="bodyMedium">ایمیل: {selectedMachine.engineer.email}</Text>
              </View>
            ) : (
              <Text>اطلاعات مهندس در دسترس نیست</Text>
            )}
          </Dialog.Content>
          <Dialog.Actions>
            {selectedMachine?.engineer && (
              <>
                <Button 
                  onPress={() => makePhoneCall(selectedMachine.engineer.phone)}
                  icon="phone"
                >
                  تماس تلفنی
                </Button>
                <Button 
                  onPress={() => sendEmail(selectedMachine.engineer.email)}
                  icon="email"
                >
                  ارسال ایمیل
                </Button>
              </>
            )}
            <Button onPress={() => setEngineerDialogVisible(false)}>
              بستن
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('Troubleshooting' as never)}
      />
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
  welcomeCard: {
    marginBottom: 16,
    backgroundColor: '#2E86AB',
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  welcomeText: {
    color: 'white',
    fontWeight: 'bold',
  },
  roleText: {
    color: 'white',
    opacity: 0.8,
  },
  logoutButton: {
    borderColor: 'white',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
  },
  statContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  statNumber: {
    fontWeight: 'bold',
    marginVertical: 4,
  },
  warningText: {
    color: '#F44336',
  },
  sectionCard: {
    marginBottom: 16,
  },
  criticalCard: {
    backgroundColor: '#FFEBEE',
    borderColor: '#F44336',
  },
  criticalTitle: {
    color: '#F44336',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 12,
  },
  noDataText: {
    textAlign: 'center',
    color: 'gray',
    fontStyle: 'italic',
    marginVertical: 20,
  },
  machineCard: {
    marginBottom: 12,
  },
  machineContent: {
    paddingVertical: 8,
  },
  machineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  machineName: {
    fontWeight: 'bold',
    flex: 1,
  },
  statusChip: {
    backgroundColor: 'transparent',
  },
  checklistProgress: {
    marginBottom: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    marginTop: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  machineMetrics: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  metricValue: {
    fontWeight: 'bold',
  },
  machineActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  disabledButton: {
    opacity: 0.5,
  },
  contactButton: {
    backgroundColor: '#F44336',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    flex: 1,
    marginHorizontal: 4,
  },
  quickActionContent: {
    height: 44,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#2E86AB',
  },
  dialog: {
    backgroundColor: 'white',
  },
  dialogScroll: {
    maxHeight: 400,
  },
  checklistItem: {
    borderLeftWidth: 4,
    borderLeftColor: '#E0E0E0',
    marginVertical: 2,
  },
  completedItem: {
    borderLeftColor: '#4CAF50',
    backgroundColor: '#F1F8E9',
  },
  checklistChip: {
    height: 24,
  },
  criticalChip: {
    borderColor: '#F44336',
    backgroundColor: '#FFEBEE',
  },
  engineerInfo: {
    gap: 8,
  },
});

export default DashboardScreen;