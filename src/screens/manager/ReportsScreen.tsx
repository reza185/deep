import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, Button, List, DataTable } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useStore } from '../../store/useStore';

const ManagerReports: React.FC = () => {
  const { t } = useTranslation();
  const { machines, requests } = useStore();

  const executiveSummary = {
    totalAssets: machines.length,
    operationalAssets: machines.filter(m => m.status === 'operational').length,
    maintenanceCost: 18900,
    costSavings: 4200,
    roi: 22.5,
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineMedium" style={styles.title}>
              Executive Reports
            </Text>
            <Text variant="bodyMedium">
              Strategic reports for management decision making
            </Text>
          </Card.Content>
        </Card>

        {/* Executive Summary */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Executive Summary
            </Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {executiveSummary.totalAssets}
                </Text>
                <Text variant="bodyMedium">Total Assets</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {executiveSummary.operationalAssets}
                </Text>
                <Text variant="bodyMedium">Operational</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  ${(executiveSummary.maintenanceCost / 1000).toFixed(0)}K
                </Text>
                <Text variant="bodyMedium">Maintenance Cost</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {executiveSummary.roi}%
                </Text>
                <Text variant="bodyMedium">ROI</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Report Types */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Available Reports
            </Text>
            <List.Section>
              <List.Item
                title="Monthly Performance Report"
                description="Comprehensive overview of all operations and KPIs"
                left={props => <List.Icon {...props} icon="file-document" />}
                right={props => <Button mode="contained">Download</Button>}
              />
              <List.Item
                title="Financial Analysis"
                description="Cost breakdown, ROI analysis, and budget planning"
                left={props => <List.Icon {...props} icon="finance" />}
                right={props => <Button mode="contained">Download</Button>}
              />
              <List.Item
                title="Strategic Planning"
                description="Long-term maintenance strategy and investment recommendations"
                left={props => <List.Icon {...props} icon="chart-line" />}
                right={props => <Button mode="contained">Download</Button>}
              />
              <List.Item
                title="Risk Assessment"
                description="Risk analysis and mitigation strategies"
                left={props => <List.Icon {...props} icon="shield-check" />}
                right={props => <Button mode="contained">Download</Button>}
              />
            </List.Section>
          </Card.Content>
        </Card>

        {/* Key Metrics */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Key Performance Metrics
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>Metric</DataTable.Title>
                <DataTable.Title numeric>Current</DataTable.Title>
                <DataTable.Title numeric>Target</DataTable.Title>
                <DataTable.Title numeric>Variance</DataTable.Title>
              </DataTable.Header>
              <DataTable.Row>
                <DataTable.Cell>Overall OEE</DataTable.Cell>
                <DataTable.Cell numeric>78.5%</DataTable.Cell>
                <DataTable.Cell numeric>85%</DataTable.Cell>
                <DataTable.Cell numeric textStyle={styles.negativeVariance}>-6.5%</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Maintenance Cost/Asset</DataTable.Cell>
                <DataTable.Cell numeric>$1,250</DataTable.Cell>
                <DataTable.Cell numeric>$1,100</DataTable.Cell>
                <DataTable.Cell numeric textStyle={styles.negativeVariance}>+$150</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Planned Maintenance %</DataTable.Cell>
                <DataTable.Cell numeric>72%</DataTable.Cell>
                <DataTable.Cell numeric>80%</DataTable.Cell>
                <DataTable.Cell numeric textStyle={styles.negativeVariance}>-8%</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>Emergency Repairs</DataTable.Cell>
                <DataTable.Cell numeric>8</DataTable.Cell>
                <DataTable.Cell numeric>5</DataTable.Cell>
                <DataTable.Cell numeric textStyle={styles.negativeVariance}>+3</DataTable.Cell>
              </DataTable.Row>
            </DataTable>
          </Card.Content>
        </Card>

        {/* Action Items */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Executive Action Items
            </Text>
            <List.Section>
              <List.Item
                title="Budget Approval"
                description="Approve $50K for predictive maintenance implementation"
                left={props => <List.Icon {...props} icon="cash-check" color="#4CAF50" />}
              />
              <List.Item
                title="Staff Training"
                description="Approve training program for new maintenance technologies"
                left={props => <List.Icon {...props} icon="school" color="#2196F3" />}
              />
              <List.Item
                title="Equipment Upgrade"
                description="Review proposal for CNC machine upgrades"
                left={props => <List.Icon {...props} icon="update" color="#FF9800" />}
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
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  summaryNumber: {
    fontWeight: 'bold',
    color: '#2E86AB',
  },
  negativeVariance: {
    color: '#F44336',
  },
});

export default ManagerReports;