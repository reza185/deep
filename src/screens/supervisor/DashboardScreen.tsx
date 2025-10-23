import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, Chip, List, DataTable, Switch } from 'react-native-paper';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

const SupervisorDashboard: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { machines, requests, logout, language, setLanguage } = useStore();

  const pendingRequests = requests.filter(req => req.status === 'pending');
  const criticalMachines = machines.filter(m => m.status === 'critical');

  const getStatusCount = (status: string) => {
    return machines.filter(m => m.status === status).length;
  };
const alertByReza = () => {
  Alert.alert(
    t('گزارش / report'),
    t('کزارشی از سمت کاربر ارسال نشده / dont sent report by employee')
  );
};
  const handleLogout = () => {
    Alert.alert(
      t('logoutConfirmation'),
      t('areYouSureLogout'),
      [
        { text: t('cancel'), style: 'cancel' },
        { text: t('logout'), onPress: logout }
      ]
    );
  };

  const toggleLanguage = () => {
    const newLang = language === 'fa' ? 'en' : 'fa';
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header با دکمه‌های خروج و تغییر زبان */}
        <Card style={styles.headerCard}>
          <Card.Content>
            <View style={styles.headerTop}>
              <View>
                <Text variant="headlineSmall" style={styles.headerTitle}>
                  {t('supervisorDashboard')}
                </Text>
                <Text variant="bodyMedium" style={styles.headerSubtitle}>
                  {t('overviewAllOperations')}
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
            
            {/* تغییر زبان */}
            <View style={styles.languageSection}>
              <Text variant="bodyMedium" style={styles.languageText}>
                {language === 'fa' ? 'فارسی' : 'English'}
              </Text>
              <Switch
                value={language === 'fa'}
                onValueChange={toggleLanguage}
                color="#4CAF50"
              />
            </View>
          </Card.Content>
        </Card>

        {/* Overall Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="titleLarge" style={styles.statNumber}>
                {machines.length}
              </Text>
              <Text variant="bodyMedium">{t('totalMachines')}</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="titleLarge" style={[styles.statNumber, styles.warningText]}>
                {pendingRequests.length}
              </Text>
              <Text variant="bodyMedium">{t('pendingRequests')}</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content style={styles.statContent}>
              <Text variant="titleLarge" style={[styles.statNumber, styles.criticalText]}>
                {criticalMachines.length}
              </Text>
              <Text variant="bodyMedium">{t('criticalIssues')}</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Machine Status Overview */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('machineStatusOverview')}
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>{t('status')}</DataTable.Title>
                <DataTable.Title numeric>{t('count')}</DataTable.Title>
                <DataTable.Title numeric>{t('percentage')}</DataTable.Title>
              </DataTable.Header>
              <DataTable.Row>
                <DataTable.Cell>
                  <Chip mode="outlined" style={[styles.statusChip, { borderColor: '#4CAF50' }]}>
                    {t('operational')}
                  </Chip>
                </DataTable.Cell>
                <DataTable.Cell numeric>{getStatusCount('operational')}</DataTable.Cell>
                <DataTable.Cell numeric>
                  {((getStatusCount('operational') / machines.length) * 100).toFixed(1)}%
                </DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>
                  <Chip mode="outlined" style={[styles.statusChip, { borderColor: '#FF9800' }]}>
                    {t('warning')}
                  </Chip>
                </DataTable.Cell>
                <DataTable.Cell numeric>{getStatusCount('warning')}</DataTable.Cell>
                <DataTable.Cell numeric>
                  {((getStatusCount('warning') / machines.length) * 100).toFixed(1)}%
                </DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>
                  <Chip mode="outlined" style={[styles.statusChip, { borderColor: '#F44336' }]}>
                    {t('critical')}
                  </Chip>
                </DataTable.Cell>
                <DataTable.Cell numeric>{getStatusCount('critical')}</DataTable.Cell>
                <DataTable.Cell numeric>
                  {((getStatusCount('critical') / machines.length) * 100).toFixed(1)}%
                </DataTable.Cell>
              </DataTable.Row>
            </DataTable>
          </Card.Content>
        </Card>

        {/* Pending Requests */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                {t('pendingApproval')}
              </Text>
              <Button mode="contained" compact onPress={() => {}}>
                {t('viewAll')}
              </Button>
            </View>
            {pendingRequests.length === 0 ? (
              <Text variant="bodyMedium" style={styles.noDataText}>
                {t('noPendingRequests')}
              </Text>
            ) : (
              pendingRequests.slice(0, 3).map(request => (
                <List.Item
                  key={request.id}
                  title={request.title}
                  description={request.description}
                  left={props => <List.Icon {...props} icon="clipboard-alert" />}
                  right={props => (
                    <View style={styles.requestActions}>
                      <Chip mode="outlined" compact style={styles.priorityChip}>
                        {t('high')}
                      </Chip>
                      <Button mode="contained" compact style={styles.approveButton}>
                        {t('review')}
                      </Button>
                    </View>
                  )}
                />
              ))
            )}
          </Card.Content>
        </Card>

        {/* Critical Machines */}
        {criticalMachines.length > 0 && (
          <Card style={[styles.sectionCard, styles.criticalCard]}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.criticalTitle}>
                🚨 {t('criticalMachinesRequiringAttention')}
              </Text>
              {criticalMachines.map(machine => (
                <List.Item
                  key={machine.id}
                  title={machine.name}
                  description={`${t('oee')}: ${machine.oee}% | ${t('lastMaintenance')}: ${machine.lastMaintenance}`}
                  left={props => <List.Icon {...props} icon="alert" color="#F44336" />}
                  right={props => (
                    <Button mode="contained" compact style={styles.actionButton}>
                      {t('assign')}
                    </Button>
                  )}
                />
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Quick Reports */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('quickReports')}
            </Text>
            <View style={styles.reportActions}>
              <Button mode="outlined" icon="file-document" style={styles.reportButton} onPress={() => {
  Alert.alert(
    t('گزارش / report'),
    t('"گزارشی از سمت کاربر ارسال نشده / No report by employee')
  );
}}>
                {t('dailyReport')}
              </Button>
              <Button mode="outlined" icon="chart-bar" style={styles.reportButton} onPress={() => {
  Alert.alert(
    t('گزارش / report'),
    t('گزارشی از سمت کاربر ارسال نشده / dont sent report by employee')
  );
}}>
                {t('performance')}
              </Button>
              <Button mode="contained" icon="download" style={styles.reportButton} onPress={() => {
  Alert.alert(
    t('گزارش / report'),
    t('گزارشی از سمت کاربر ارسال نشده / dont sent report by employee')
  );
}}>
                {t('exportMonthly')}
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  headerTitle: {
    color: 'white',
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'white',
    opacity: 0.9,
  },
  logoutButton: {
    borderColor: 'transparent',
  },
  languageSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 8,
  },
  languageText: {
    color: 'white',
    fontWeight: 'bold',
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
    color: '#FF9800',
  },
  criticalText: {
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusChip: {
    backgroundColor: 'transparent',
    height: 32,
  },
  requestActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityChip: {
    height: 40,
    width : 55,
    borderRadius :99,
    textAlign:'center',
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  actionButton: {
    backgroundColor: '#2E86AB',
  },
  reportActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reportButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  noDataText: {
    textAlign: 'center',
    color: 'gray',
    fontStyle: 'italic',
    marginVertical: 16,
  },
});

export default SupervisorDashboard;