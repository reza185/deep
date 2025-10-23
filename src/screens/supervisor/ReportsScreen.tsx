import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, DataTable, List, Menu, ProgressBar, Chip } from 'react-native-paper';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

const SupervisorReports: React.FC = () => {
  const { t } = useTranslation();
  const { machines, requests } = useStore();
  
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('month');
  const [reportMenuVisible, setReportMenuVisible] = useState(false);

  // محاسبات آماری
  const totalMachines = machines.length;
  const operationalMachines = machines.filter(m => m.status === 'operational').length;
  const criticalMachines = machines.filter(m => m.status === 'critical').length;
  
  const totalRequests = requests.length;
  const completedRequests = requests.filter(r => r.status === 'completed').length;
  const pendingRequests = requests.filter(r => r.status === 'pending').length;
  
  const avgOEE = machines.reduce((sum, machine) => sum + machine.oee, 0) / totalMachines;
  const uptimePercentage = (operationalMachines / totalMachines) * 100;

  // داده‌های نمونه برای نمودارها
  const performanceData = {
    oee: avgOEE,
    uptime: uptimePercentage,
    maintenanceCost: 12500,
    downtimeHours: 24.5,
    completedMaintenance: completedRequests,
    pendingMaintenance: pendingRequests,
  };

  const machinePerformance = machines
    .sort((a, b) => b.oee - a.oee)
    .slice(0, 5);

  const generatePerformanceReport = () => {
    Alert.alert(
      t('reportGenerated'),
      t('performanceReportGenerated'),
      [{ text: t('ok') }]
    );
  };

  const generateMaintenanceReport = () => {
    Alert.alert(
      t('reportGenerated'),
      t('maintenanceReportGenerated'),
      [{ text: t('ok') }]
    );
  };

  const generateCostReport = () => {
    Alert.alert(
      t('reportGenerated'),
      t('costReportGenerated'),
      [{ text: t('ok') }]
    );
  };

  const getPeriodText = (period: string) => {
    switch (period) {
      case 'week': return t('lastWeek');
      case 'month': return t('lastMonth');
      case 'quarter': return t('lastQuarter');
      default: return period;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* هدر و انتخاب دوره */}
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineMedium" style={styles.title}>
              {t('reportsAnalytics')}
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              {t('performanceMaintenanceReports')}
            </Text>
            
            <View style={styles.periodSelector}>
              <Text variant="bodyMedium" style={styles.periodLabel}>
                {t('reportPeriod')}:
              </Text>
              <View style={styles.periodButtons}>
                {(['week', 'month'] as const).map(period => (
                  <Button
                    key={period}
                    mode={selectedPeriod === period ? 'contained' : 'outlined'}
                    onPress={() => setSelectedPeriod(period)}
                    compact
                    style={styles.periodButton}
                  >
                    {getPeriodText(period)}
                  </Button>
                ))}
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* آمار کلی */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('overview')} - {getPeriodText(selectedPeriod)}
            </Text>
            <View style={styles.overviewGrid}>
              <View style={styles.overviewItem}>
                <Text variant="headlineSmall" style={styles.overviewNumber}>
                  {performanceData.oee.toFixed(1)}%
                </Text>
                <Text variant="bodyMedium">{t('averageOEE')}</Text>
                <ProgressBar 
                  progress={performanceData.oee / 100} 
                  color={performanceData.oee > 80 ? '#4CAF50' : performanceData.oee > 60 ? '#FF9800' : '#F44336'}
                  style={styles.progressBar}
                />
              </View>
              
              <View style={styles.overviewItem}>
                <Text variant="headlineSmall" style={styles.overviewNumber}>
                  {performanceData.uptime.toFixed(1)}%
                </Text>
                <Text variant="bodyMedium">{t('uptime')}</Text>
                <ProgressBar 
                  progress={performanceData.uptime / 100} 
                  color={performanceData.uptime > 90 ? '#4CAF50' : performanceData.uptime > 75 ? '#FF9800' : '#F44336'}
                  style={styles.progressBar}
                />
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text variant="titleLarge" style={styles.statNumber}>
                  {totalMachines}
                </Text>
                <Text variant="bodySmall">{t('totalMachines')}</Text>
              </View>
              <View style={styles.statBox}>
                <Text variant="titleLarge" style={[styles.statNumber, { color: '#4CAF50' }]}>
                  {operationalMachines}
                </Text>
                <Text variant="bodySmall">{t('operational')}</Text>
              </View>
              <View style={styles.statBox}>
                <Text variant="titleLarge" style={[styles.statNumber, { color: '#F44336' }]}>
                  {criticalMachines}
                </Text>
                <Text variant="bodySmall">{t('critical')}</Text>
              </View>
              <View style={styles.statBox}>
                <Text variant="titleLarge" style={styles.statNumber}>
                  {totalRequests}
                </Text>
                <Text variant="bodySmall">{t('totalRequests')}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* گزارش‌های سریع */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('quickReports')}
            </Text>
            <List.Section>
              <List.Item
                title={t('performanceReport')}
                description={t('comprehensivePerformanceOverview')}
                left={props => <List.Icon {...props} icon="chart-line" />}
                right={props => (
                  <Button mode="contained" onPress={generatePerformanceReport}>
                    {t('generate')}
                  </Button>
                )}
              />
              <List.Item
                title={t('maintenanceReport')}
                description={t('maintenanceActivitiesSummary')}
                left={props => <List.Icon {...props} icon="wrench" />}
                right={props => (
                  <Button mode="contained" onPress={generateMaintenanceReport}>
                    {t('generate')}
                  </Button>
                )}
              />
              <List.Item
                title={t('costAnalysis')}
                description={t('maintenanceCostBreakdown')}
                left={props => <List.Icon {...props} icon="finance" />}
                right={props => (
                  <Button mode="contained" onPress={generateCostReport}>
                    {t('generate')}
                  </Button>
                )}
              />
            </List.Section>
          </Card.Content>
        </Card>

        {/* عملکرد دستگاه‌ها */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('topPerformingMachines')}
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>{t('machine')}</DataTable.Title>
                <DataTable.Title numeric>{t('oee')}</DataTable.Title>
                <DataTable.Title>{t('status')}</DataTable.Title>
              </DataTable.Header>
              {machinePerformance.map((machine, index) => (
                <DataTable.Row key={machine.id}>
                  <DataTable.Cell>
                    <Text>
                      {index + 1}. {machine.name}
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell numeric>
                    <Text style={{
                      color: machine.oee > 80 ? '#4CAF50' : machine.oee > 60 ? '#FF9800' : '#F44336',
                      fontWeight: 'bold'
                    }}>
                      {machine.oee}%
                    </Text>
                  </DataTable.Cell>
                  <DataTable.Cell>
                    <Chip 
                      mode="outlined"
                      style={[
                        styles.statusChip,
                        { 
                          borderColor: 
                            machine.status === 'operational' ? '#4CAF50' :
                            machine.status === 'warning' ? '#FF9800' : '#F44336'
                        }
                      ]}
                      textStyle={{ 
                        color: 
                          machine.status === 'operational' ? '#4CAF50' :
                          machine.status === 'warning' ? '#FF9800' : '#F44336'
                      }}
                    >
                      {t(machine.status)}
                    </Chip>
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>
          </Card.Content>
        </Card>

        {/* آمار درخواست‌ها */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('maintenanceRequests')}
            </Text>
            <View style={styles.requestStats}>
              <View style={styles.requestStatItem}>
                <Text variant="titleLarge" style={[styles.requestStatNumber, { color: '#4CAF50' }]}>
                  {completedRequests}
                </Text>
                <Text variant="bodySmall">{t('completed')}</Text>
              </View>
              <View style={styles.requestStatItem}>
                <Text variant="titleLarge" style={[styles.requestStatNumber, { color: '#FF9800' }]}>
                  {pendingRequests}
                </Text>
                <Text variant="bodySmall">{t('pending')}</Text>
              </View>
              <View style={styles.requestStatItem}>
                <Text variant="titleLarge" style={styles.requestStatNumber}>
                  {totalRequests}
                </Text>
                <Text variant="bodySmall">{t('total')}</Text>
              </View>
            </View>
            
            <View style={styles.completionRate}>
              <Text variant="bodyMedium">
                {t('completionRate')}: {totalRequests > 0 ? ((completedRequests / totalRequests) * 100).toFixed(1) : 0}%
              </Text>
              <ProgressBar 
                progress={totalRequests > 0 ? completedRequests / totalRequests : 0} 
                color="#4CAF50"
                style={styles.progressBar}
              />
            </View>
          </Card.Content>
        </Card>

        {/* گزارش‌های سفارشی */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('customReports')}
            </Text>
            <View style={styles.customReports}>
              <Button 
                mode="outlined" 
                icon="file-export" 
                style={styles.customReportButton}
                onPress={() => Alert.alert(t('exportReport'), t('reportExportedSuccessfully'))}
              >
                {t('exportToExcel')}
              </Button>
              <Button 
                mode="outlined" 
                icon="printer" 
                style={styles.customReportButton}
                onPress={() => Alert.alert(t('printReport'), t('reportSentToPrinter'))}
              >
                {t('printReport')}
              </Button>
              <Button 
                mode="contained" 
                icon="email" 
                style={styles.customReportButton}
                onPress={() => Alert.alert(t('emailReport'), t('reportSentByEmail'))}
              >
                {t('emailReport')}
              </Button>
            </View>
          </Card.Content>
        </Card>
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
  },
  subtitle: {
    color: 'white',
    opacity: 0.9,
    marginBottom: 16,
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  periodLabel: {
    color: 'white',
    fontWeight: 'bold',
  },
  periodButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  periodButton: {
    marginHorizontal: 2,borderColor : 'transparent',
    backgroundColor : '#95c2f5ff'
  },
  sectionCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  overviewGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  overviewItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  overviewNumber: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  progressBar: {
    height: 6,
    width: '100%',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
    padding: 6,
  },
  statNumber: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusChip: {
    backgroundColor: 'transparent',
    height: 32,
  },
  requestStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  requestStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  requestStatNumber: {
    fontWeight: 'bold',
  },
  completionRate: {
    marginTop: 8,
  },
  customReports: {
    gap: 8,
  },
  customReportButton: {
    marginVertical: 2,
    
  },
});

export default SupervisorReports;