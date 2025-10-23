import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, List, Chip, Divider } from 'react-native-paper';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

const HistoryScreen: React.FC = () => {
  const { t } = useTranslation();
  const { currentUser, requests, machines } = useStore();

  const myRequests = requests
    .filter(request => request.operatorId === currentUser?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#FF9800';
      case 'approved': return '#4CAF50';
      case 'rejected': return '#F44336';
      case 'in-progress': return '#2196F3';
      case 'completed': return '#4CAF50';
      default: return '#9E9E9E';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'در انتظار';
      case 'approved': return 'تأیید شده';
      case 'rejected': return 'رد شده';
      case 'in-progress': return 'در حال انجام';
      case 'completed': return 'تکمیل شده';
      default: return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#D32F2F';
      default: return '#9E9E9E';
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'low': return 'کم';
      case 'medium': return 'متوسط';
      case 'high': return 'بالا';
      case 'critical': return 'بحرانی';
      default: return priority;
    }
  };

  const getMachineName = (machineId: string) => {
    const machine = machines.find(m => m.id === machineId);
    return machine ? machine.name : 'دستگاه ناشناس';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fa-IR');
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineMedium" style={styles.title}>
              تاریخچه فعالیت‌ها
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              سابقه درخواست‌ها و فعالیت‌های شما
            </Text>
            
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text variant="titleLarge" style={styles.statNumber}>
                  {myRequests.length}
                </Text>
                <Text variant="bodyMedium">کل درخواست‌ها</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="titleLarge" style={[styles.statNumber, { color: '#4CAF50' }]}>
                  {myRequests.filter(r => r.status === 'completed').length}
                </Text>
                <Text variant="bodyMedium">تکمیل شده</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="titleLarge" style={[styles.statNumber, { color: '#FF9800' }]}>
                  {myRequests.filter(r => r.status === 'pending').length}
                </Text>
                <Text variant="bodyMedium">در انتظار</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {myRequests.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={styles.emptyText}>
                هیچ درخواستی ثبت نکرده‌اید.
              </Text>
            </Card.Content>
          </Card>
        ) : (
          myRequests.map((request, index) => (
            <Card key={request.id} style={styles.requestCard}>
              <Card.Content>
                <View style={styles.requestHeader}>
                  <Text variant="titleMedium" style={styles.requestTitle}>
                    {request.title}
                  </Text>
                  <View style={styles.statusContainer}>
                    <Chip 
                      mode="outlined"
                      style={[styles.statusChip, { borderColor: getStatusColor(request.status) }]}
                      textStyle={{ color: getStatusColor(request.status) }}
                    >
                      {getStatusText(request.status)}
                    </Chip>
                    <Chip 
                      mode="outlined"
                      style={[styles.priorityChip, { borderColor: getPriorityColor(request.priority) }]}
                      textStyle={{ color: getPriorityColor(request.priority) }}
                    >
                      {getPriorityText(request.priority)}
                    </Chip>
                  </View>
                </View>

                <Text variant="bodyMedium" style={styles.description}>
                  {request.description}
                </Text>

                <View style={styles.requestDetails}>
                  <Text variant="bodySmall" style={styles.detailText}>
                    دستگاه: {getMachineName(request.machineId)}
                  </Text>
                  <Text variant="bodySmall" style={styles.detailText}>
                    تاریخ: {formatDate(request.createdAt)}
                  </Text>
                </View>

                {request.actionsTaken && request.actionsTaken.length > 0 && (
                  <View style={styles.actionsSection}>
                    <Text variant="bodySmall" style={styles.sectionTitle}>
                      اقدامات انجام شده:
                    </Text>
                    {request.actionsTaken.map((action, actionIndex) => (
                      <Text key={actionIndex} variant="bodySmall" style={styles.actionItem}>
                        • {action}
                      </Text>
                    ))}
                  </View>
                )}

                {index < myRequests.length - 1 && <Divider style={styles.divider} />}
              </Card.Content>
            </Card>
          ))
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
  },
  subtitle: {
    color: 'white',
    opacity: 0.9,
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontWeight: 'bold',
    color: 'white',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: 'gray',
  },
  requestCard: {
    marginBottom: 12,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  requestTitle: {
    flex: 1,
    fontWeight: 'bold',
  },
  statusContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusChip: {
    backgroundColor: 'transparent',
  },
  priorityChip: {
    backgroundColor: 'transparent',
  },
  description: {
    marginBottom: 8,
    color: '#555',
  },
  requestDetails: {
    marginBottom: 8,
  },
  detailText: {
    color: '#777',
    marginBottom: 2,
  },
  actionsSection: {
    marginBottom: 8,
    padding: 8,
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  actionItem: {
    marginLeft: 8,
    color: '#555',
  },
  divider: {
    marginTop: 12,
  },
});

export default HistoryScreen;