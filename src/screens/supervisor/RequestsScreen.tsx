import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button, Chip, List, Searchbar, Menu, Divider } from 'react-native-paper';
import { useStore } from '../../store/useStore';
import { useTranslation } from 'react-i18next';

const SupervisorRequests: React.FC = () => {
  const { t } = useTranslation();
  const { requests, machines, updateRequestStatus, currentUser } = useStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');
  const [menuVisible, setMenuVisible] = useState(false);
  const [priorityMenuVisible, setPriorityMenuVisible] = useState(false);

  // فیلتر کردن درخواست‌ها
  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return '#4CAF50';
      case 'medium': return '#FF9800';
      case 'high': return '#F44336';
      case 'critical': return '#D32F2F';
      default: return '#9E9E9E';
    }
  };

  const getMachineName = (machineId: string) => {
    const machine = machines.find(m => m.id === machineId);
    return machine ? machine.name : 'Unknown Machine';
  };

  const handleApprove = (requestId: string) => {
    Alert.alert(
      t('approveRequest'),
      t('areYouSureApprove'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('approve'), 
          onPress: () => {
            updateRequestStatus(requestId, 'approved');
            Alert.alert(t('requestApproved'), t('requestHasBeenApproved'));
          }
        }
      ]
    );
  };

  const handleReject = (requestId: string) => {
    Alert.alert(
      t('rejectRequest'),
      t('areYouSureReject'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('reject'), 
          onPress: () => {
            updateRequestStatus(requestId, 'rejected');
            Alert.alert(t('requestRejected'), t('requestHasBeenRejected'));
          }
        }
      ]
    );
  };

  const handleAssign = (requestId: string) => {
    Alert.alert(
      t('assignRequest'),
      t('assignRequestToTechnician'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('assign'), 
          onPress: () => {
            updateRequestStatus(requestId, 'in-progress');
            Alert.alert(t('requestAssigned'), t('requestHasBeenAssigned'));
          }
        }
      ]
    );
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return t('pending');
      case 'approved': return t('approved');
      case 'rejected': return t('rejected');
      case 'in-progress': return t('inProgress');
      case 'completed': return t('completed');
      default: return status;
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'low': return t('low');
      case 'medium': return t('medium');
      case 'high': return t('high');
      case 'critical': return t('critical');
      default: return priority;
    }
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedCount = requests.filter(r => r.status === 'approved').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* هدر و آمار */}
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineMedium" style={styles.title}>
              {t('requestsManagement')}
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              {t('reviewApproveRequests')}
            </Text>
            
            {/* آمار سریع */}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text variant="titleLarge" style={[styles.statNumber, { color: '#FF9800' }]}>
                  {pendingCount}
                </Text>
                <Text variant="bodyMedium">{t('pending')}</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="titleLarge" style={[styles.statNumber, { color: '#4CAF50' }]}>
                  {approvedCount}
                </Text>
                <Text variant="bodyMedium">{t('approved')}</Text>
              </View>
              <View style={styles.statItem}>
                <Text variant="titleLarge" style={[styles.statNumber, { color: '#F44336' }]}>
                  {rejectedCount}
                </Text>
                <Text variant="bodyMedium">{t('rejected')}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* فیلترها و جستجو */}
        <Card style={styles.filtersCard}>
          <Card.Content>
            <Searchbar
              placeholder={t('searchRequests')}
              onChangeText={setSearchQuery}
              value={searchQuery}
              style={styles.searchBar}
            />
            
            <View style={styles.filterRow}>
              <Menu
                visible={menuVisible}
                onDismiss={() => setMenuVisible(false)}
                anchor={
                  <Button 
                    mode="outlined" 
                    onPress={() => setMenuVisible(true)}
                    style={styles.filterButton}
                    icon="filter"
                  >
                    {statusFilter === 'all' ? t('allStatus') : getStatusText(statusFilter)}
                  </Button>
                }
              >
                <Menu.Item onPress={() => { setStatusFilter('all'); setMenuVisible(false); }} title={t('allStatus')} />
                <Menu.Item onPress={() => { setStatusFilter('pending'); setMenuVisible(false); }} title={t('pending')} />
                <Menu.Item onPress={() => { setStatusFilter('approved'); setMenuVisible(false); }} title={t('approved')} />
                <Menu.Item onPress={() => { setStatusFilter('rejected'); setMenuVisible(false); }} title={t('rejected')} />
              </Menu>

              <Menu
                visible={priorityMenuVisible}
                onDismiss={() => setPriorityMenuVisible(false)}
                anchor={
                  <Button 
                    mode="outlined" 
                    onPress={() => setPriorityMenuVisible(true)}
                    style={styles.filterButton}
                    icon="priority-high"
                  >
                    {priorityFilter === 'all' ? t('allPriority') : getPriorityText(priorityFilter)}
                  </Button>
                }
              >
                <Menu.Item onPress={() => { setPriorityFilter('all'); setPriorityMenuVisible(false); }} title={t('allPriority')} />
                <Menu.Item onPress={() => { setPriorityFilter('low'); setPriorityMenuVisible(false); }} title={t('low')} />
                <Menu.Item onPress={() => { setPriorityFilter('medium'); setPriorityMenuVisible(false); }} title={t('medium')} />
                <Menu.Item onPress={() => { setPriorityFilter('high'); setPriorityMenuVisible(false); }} title={t('high')} />
                <Menu.Item onPress={() => { setPriorityFilter('critical'); setPriorityMenuVisible(false); }} title={t('critical')} />
              </Menu>
            </View>
          </Card.Content>
        </Card>

        {/* لیست درخواست‌ها */}
        {filteredRequests.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text variant="bodyLarge" style={styles.emptyText}>
                {t('noRequestsFound')}
              </Text>
            </Card.Content>
          </Card>
        ) : (
          filteredRequests.map(request => (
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
                    {t('machine')}: {getMachineName(request.machineId)}
                  </Text>
                  <Text variant="bodySmall" style={styles.detailText}>
                    {t('createdAt')}: {new Date(request.createdAt).toLocaleDateString()}
                  </Text>
                </View>

                {request.actionsTaken && request.actionsTaken.length > 0 && (
                  <View style={styles.actionsSection}>
                    <Text variant="bodySmall" style={styles.sectionTitle}>
                      {t('actionsTaken')}:
                    </Text>
                    {request.actionsTaken.map((action, index) => (
                      <Text key={index} variant="bodySmall" style={styles.actionItem}>
                        • {action}
                      </Text>
                    ))}
                  </View>
                )}

                {request.spareParts && request.spareParts.length > 0 && (
                  <View style={styles.partsSection}>
                    <Text variant="bodySmall" style={styles.sectionTitle}>
                      {t('requiredParts')}:
                    </Text>
                    <View style={styles.partsContainer}>
                      {request.spareParts.map((part, index) => (
                        <Chip key={index} mode="outlined" compact style={styles.partChip}>
                          {part}
                        </Chip>
                      ))}
                    </View>
                  </View>
                )}

                {/* دکمه‌های اقدام */}
                {request.status === 'pending' && (
                  <View style={styles.actionButtons}>
                    <Button 
                      mode="outlined" 
                      onPress={() => handleReject(request.id)}
                      style={styles.rejectButton}
                      icon="close"
                    >
                      {t('reject')}
                    </Button>
                    <Button 
                      mode="contained" 
                      onPress={() => handleApprove(request.id)}
                      style={styles.approveButton}
                      icon="check"
                    >
                      {t('approve')}
                    </Button>
                    <Button 
                      mode="contained" 
                      onPress={() => handleAssign(request.id)}
                      style={styles.assignButton}
                      icon="account-wrench"
                    >
                      {t('assign')}
                    </Button>
                  </View>
                )}

                {request.status === 'approved' && (
                  <View style={styles.actionButtons}>
                    <Button 
                      mode="contained" 
                      onPress={() => handleAssign(request.id)}
                      style={styles.assignButton}
                      icon="account-wrench"
                    >
                      {t('assignToTechnician')}
                    </Button>
                  </View>
                )}

                {request.status === 'in-progress' && (
                  <View style={styles.actionButtons}>
                    <Button 
                      mode="contained" 
                      onPress={() => updateRequestStatus(request.id, 'completed')}
                      style={styles.completeButton}
                      icon="check-all"
                    >
                      {t('markCompleted')}
                    </Button>
                  </View>
                )}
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
  },
  filtersCard: {
    marginBottom: 16,
  },
  searchBar: {
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterButton: {
    flex: 1,
    marginHorizontal: 4,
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
  partsSection: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  actionItem: {
    marginLeft: 8,
    color: '#555',
  },
  partsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
  },
  partChip: {
    marginBottom: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
  },
  rejectButton: {
    borderColor: 'transparent',
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  assignButton: {
    backgroundColor: '#2196F3',
  },
  completeButton: {
    backgroundColor: '#4CAF50',
  },
});

export default SupervisorRequests;