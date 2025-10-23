import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, ProgressBar, DataTable, List } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../store/useStore';

const ManagerAnalytics: React.FC = () => {
  const { t } = useTranslation();
  const { machines, requests } = useStore();

  // Calculate analytics
  const totalMachines = machines.length;
  const operationalRate = (machines.filter(m => m.status === 'operational').length / totalMachines) * 100;
  const completionRate = (requests.filter(r => r.status === 'completed').length / requests.length) * 100;
  const avgOEE = machines.reduce((sum, machine) => sum + machine.oee, 0) / totalMachines;

  const costAnalysis = [
    { category: 'Preventive Maintenance', amount: 8500, percentage: 45 },
    { category: 'Corrective Maintenance', amount: 4200, percentage: 22 },
    { category: 'Spare Parts', amount: 3800, percentage: 20 },
    { category: 'Labor', amount: 2500, percentage: 13 },
  ];

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineMedium" style={styles.title}>
              {t('analytics')}
            </Text>
            <Text variant="bodyMedium">
              Advanced analytics and business intelligence
            </Text>
          </Card.Content>
        </Card>

        {/* Key Performance Indicators */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Performance Overview
            </Text>
            <View style={styles.kpiContainer}>
              <View style={styles.kpiItem}>
                <Text variant="titleLarge" style={styles.kpiValue}>
                  {avgOEE.toFixed(1)}%
                </Text>
                <Text variant="bodyMedium">Average OEE</Text>
                <ProgressBar progress={avgOEE / 100} color="#4CAF50" style={styles.progressBar} />
              </View>
              <View style={styles.kpiItem}>
                <Text variant="titleLarge" style={styles.kpiValue}>
                  {operationalRate.toFixed(1)}%
                </Text>
                <Text variant="bodyMedium">Operational Rate</Text>
                <ProgressBar progress={operationalRate / 100} color="#2196F3" style={styles.progressBar} />
              </View>
              <View style={styles.kpiItem}>
                <Text variant="titleLarge" style={styles.kpiValue}>
                  {completionRate.toFixed(1)}%
                </Text>
                <Text variant="bodyMedium">Completion Rate</Text>
                <ProgressBar progress={completionRate / 100} color="#FF9800" style={styles.progressBar} />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Cost Analysis */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Maintenance Cost Analysis
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>Category</DataTable.Title>
                <DataTable.Title numeric>Amount</DataTable.Title>
                <DataTable.Title numeric>%</DataTable.Title>
              </DataTable.Header>
              {costAnalysis.map((item, index) => (
                <DataTable.Row key={index}>
                  <DataTable.Cell>{item.category}</DataTable.Cell>
                  <DataTable.Cell numeric>${item.amount.toLocaleString()}</DataTable.Cell>
                  <DataTable.Cell numeric>{item.percentage}%</DataTable.Cell>
                </DataTable.Row>
              ))}
              <DataTable.Row>
                <DataTable.Cell>
                  <Text style={{ fontWeight: 'bold' }}>Total</Text>
                </DataTable.Cell>
                <DataTable.Cell numeric>
                  <Text style={{ fontWeight: 'bold' }}>
                    ${costAnalysis.reduce((sum, item) => sum + item.amount, 0).toLocaleString()}
                  </Text>
                </DataTable.Cell>
                <DataTable.Cell numeric>
                  <Text style={{ fontWeight: 'bold' }}>100%</Text>
                </DataTable.Cell>
              </DataTable.Row>
            </DataTable>
          </Card.Content>
        </Card>

        {/* Machine Performance Trends */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Performance Trends
            </Text>
            <List.Section>
              <List.Item
                title="OEE Improvement"
                description="+5.2% compared to last month"
                left={props => <List.Icon {...props} icon="trending-up" color="#4CAF50" />}
              />
              <List.Item
                title="Downtime Reduction"
                description="-12% reduction in unplanned downtime"
                left={props => <List.Icon {...props} icon="trending-down" color="#4CAF50" />}
              />
              <List.Item
                title="Maintenance Cost"
                description="+3.1% increase due to spare parts"
                left={props => <List.Icon {...props} icon="trending-up" color="#F44336" />}
              />
            </List.Section>
          </Card.Content>
        </Card>

        {/* Recommendations */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              AI Recommendations
            </Text>
            <List.Section>
              <List.Item
                title="Predictive Maintenance"
                description="Implement AI-based predictive maintenance for critical machines"
                left={props => <List.Icon {...props} icon="robot" color="#2196F3" />}
              />
              <List.Item
                title="Spare Parts Optimization"
                description="Optimize inventory based on usage patterns"
                left={props => <List.Icon {...props} icon="package-variant" color="#FF9800" />}
              />
              <List.Item
                title="Training Program"
                description="Enhance operator training for complex equipment"
                left={props => <List.Icon {...props} icon="school" color="#4CAF50" />}
              />
            </List.Section>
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
  sectionCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  kpiContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  kpiItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  kpiValue: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  progressBar: {
    height: 6,
    width: '100%',
    marginTop: 8,
  },
});

export default ManagerAnalytics;