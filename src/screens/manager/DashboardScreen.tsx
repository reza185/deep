import React from 'react';
import { View, StyleSheet, ScrollView, Alert, Modal } from 'react-native';
import { Card, Text, Button, ProgressBar, DataTable, List, Appbar } from 'react-native-paper';

// داده‌های نمونه برای داشبورد
const sampleMachines = [
  { id: '1', name: 'دستگاه ۱', status: 'operational', oee: 85 },
  { id: '2', name: 'دستگاه ۲', status: 'warning', oee: 65 },
  { id: '3', name: 'دستگاه ۳', status: 'operational', oee: 92 },
  { id: '4', name: 'دستگاه ۴', status: 'down', oee: 45 },
  { id: '5', name: 'دستگاه ۵', status: 'operational', oee: 78 },
];

const sampleRequests = [
  { id: '1', status: 'completed', priority: 'low' },
  { id: '2', status: 'pending', priority: 'high' },
  { id: '3', status: 'completed', priority: 'medium' },
  { id: '4', status: 'pending', priority: 'critical' },
];

// ترجمه‌ها
const translations = {
  en: {
    logout: "Logout",
    areYouSureLogout: "Are you sure you want to logout?",
    cancel: "Cancel",
    managerDashboard: "Manager Dashboard",
    welcome: "Welcome",
    selectLanguage: "Select Language",
    executiveDashboard: "Executive Dashboard",
    overallPlantPerformance: "Overall Plant Performance",
    keyMetrics: "Key Performance Indicators",
    oee: "OEE",
    uptime: "Uptime",
    requestCompletion: "Request Completion",
    highPriorityIssues: "High Priority Issues",
    operationalMachines: "Operational Machines",
    mttr: "MTTR",
    mtbf: "MTBF",
    machinePerformanceRanking: "Machine Performance Ranking",
    machine: "Machine",
    status: "Status",
    viewAllMachines: "View All Machines",
    quickActions: "Quick Actions",
    changeLanguage: "Change Language",
    generateReport: "Generate Report",
    strategicActions: "Strategic Actions",
    maintenanceCostOptimization: "Maintenance Cost Optimization",
    reviewSparePartsInventory: "Review spare parts inventory and optimize maintenance schedules",
    trainingProgramEnhancement: "Training Program Enhancement",
    operatorTrainingNeeded: "Operator training needed for new equipment",
    predictiveMaintenance: "Predictive Maintenance",
    exploreAISolutions: "Explore AI-based predictive maintenance solutions",
    executiveReports: "Executive Reports",
    monthlyPerformance: "Monthly Performance",
    costAnalysis: "Cost Analysis",
    trendsForecast: "Trends & Forecast",
    operational: "Operational",
    warning: "Warning",
    down: "Down",
    reports: "Reports",
    dashboard: "Dashboard"
  },
  fa: {
    logout: "خروج",
    areYouSureLogout: "آیا مطمئن هستید که می‌خواهید خارج شوید؟",
    cancel: "لغو",
    managerDashboard: "داشبورد مدیر",
    welcome: "خوش آمدید",
    selectLanguage: "انتخاب زبان",
    executiveDashboard: "داشبورد اجرایی",
    overallPlantPerformance: "عملکرد کلی کارخانه",
    keyMetrics: "شاخص‌های کلیدی عملکرد",
    oee: "اثربخشی کلی تجهیزات",
    uptime: "زمان فعالیت",
    requestCompletion: "تکمیل درخواست‌ها",
    highPriorityIssues: "مسائل با اولویت بالا",
    operationalMachines: "دستگاه‌های عملیاتی",
    mttr: "میانگین زمان تعمیر",
    mtbf: "میانگین زمان بین خرابی",
    machinePerformanceRanking: "رتبه‌بندی عملکرد دستگاه‌ها",
    machine: "دستگاه",
    status: "وضعیت",
    viewAllMachines: "مشاهده همه دستگاه‌ها",
    quickActions: "عملیات سریع",
    changeLanguage: "تغییر زبان",
    generateReport: "تولید گزارش",
    strategicActions: "اقدامات استراتژیک",
    maintenanceCostOptimization: "بهینه‌سازی هزینه نگهداری",
    reviewSparePartsInventory: "بررسی موجودی قطعات یدکی و بهینه‌سازی برنامه‌های نگهداری",
    trainingProgramEnhancement: "ارتقای برنامه آموزشی",
    operatorTrainingNeeded: "آموزش اپراتور برای تجهیزات جدید مورد نیاز است",
    predictiveMaintenance: "نگهداری پیش‌بینانه",
    exploreAISolutions: "بررسی راه‌حل‌های پیش‌بینانه مبتنی بر هوش مصنوعی",
    executiveReports: "گزارش‌های اجرایی",
    monthlyPerformance: "عملکرد ماهانه",
    costAnalysis: "تجزیه و تحلیل هزینه",
    trendsForecast: "روندها و پیش‌بینی",
    operational: "عملیاتی",
    warning: "هشدار",
    down: "خراب",
    reports: "گزارش‌ها",
    dashboard: "داشبورد"
  }
};

const ManagerDashboard: React.FC = () => {
  const [language, setLanguage] = React.useState('fa');
  const [languageModalVisible, setLanguageModalVisible] = React.useState(false);
  const [currentView, setCurrentView] = React.useState('dashboard');
  
  const machines = sampleMachines;
  const requests = sampleRequests;
  const currentUser = { name: 'مدیر سیستم', role: 'manager' };

  // تابع ترجمه ساده
  const t = (key: string) => {
    return translations[language][key] || key;
  };

  // Calculate KPIs
  const totalMachines = machines.length;
  const operationalMachines = machines.filter(m => m.status === 'operational').length;
  const totalRequests = requests.length;
  const completedRequests = requests.filter(r => r.status === 'completed').length;
  
  const averageOEE = machines.length > 0 ? 
    machines.reduce((sum, machine) => sum + machine.oee, 0) / machines.length : 0;
  
  const uptimePercentage = totalMachines > 0 ? (operationalMachines / totalMachines) * 100 : 0;
  const highPriorityRequests = requests.filter(r => 
    r.priority === 'high' || r.priority === 'critical'
  ).length;

  // Handle logout
  const handleLogout = () => {
    Alert.alert(
      t('logout'),
      t('areYouSureLogout'),
      [
        { text: t('cancel'), style: 'cancel' },
        { 
          text: t('logout'), 
          style: 'destructive',
          onPress: () => console.log('Logout pressed')
        }
      ]
    );
  };

  // Handle language change
  const changeLanguage = (lng: string) => {
    setLanguage(lng);
    setLanguageModalVisible(false);
  };

  // Handle report generation
  const handleGenerateReport = () => {
    Alert.alert(
      language === 'fa' ? 'تولید گزارش' : 'Generate Report',
      language === 'fa' ? 'گزارش با موفقیت تولید شد' : 'Report generated successfully',
      [{ text: 'OK' }]
    );
  };

  // Handle view reports
  const handleViewReports = () => {
    setCurrentView('reports');
  };

  // Handle back to dashboard
  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
  };

  // Get current language name
  const getCurrentLanguageName = () => {
    return language === 'fa' ? 'فارسی' : 'English';
  };

  // Get current language flag
  const getCurrentLanguageFlag = () => {
    return language === 'fa' ? '🇮🇷' : '🇺🇸';
  };

  // استایل‌های داینامیک بر اساس زبان
  const isRTL = language === 'fa';
  const textStyle = {
    textAlign: isRTL ? 'right' as const : 'left' as const,
    writingDirection: isRTL ? 'rtl' as const : 'ltr' as const,
  };

  // اگر در حالت گزارشات هستیم، کامپوننت گزارشات را نمایش بده
  if (currentView === 'reports') {
    return <ManagerReports 
      t={t} 
      textStyle={textStyle} 
      onBack={handleBackToDashboard}
      language={language}
    />;
  }

  return (
    <View style={styles.container}>
      {/* App Bar */}
      <Appbar.Header style={styles.appBar}>
        <Appbar.Content 
          title={t('managerDashboard')} 
          subtitle={currentUser?.name ? `${t('welcome')} ${currentUser.name}` : t('welcome')}
          titleStyle={[styles.appbarTitle, textStyle]}
          subtitleStyle={[styles.appbarSubtitle, textStyle]}
        />
        
        <Appbar.Action 
          icon="translate" 
          color="white"
          onPress={() => setLanguageModalVisible(true)}
        />

        <Appbar.Action 
          icon="logout" 
          color="white"
          onPress={handleLogout}
        />
      </Appbar.Header>

      {/* Language Selection Modal */}
      <Modal
        visible={languageModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text variant="titleLarge" style={[styles.modalTitle, textStyle]}>
              {t('selectLanguage')}
            </Text>
            
            <Button
              mode={language === 'en' ? "contained" : "outlined"}
              onPress={() => changeLanguage('en')}
              style={styles.languageButton}
              icon="earth"
            >
              🇺🇸 English
            </Button>
            
            <Button
              mode={language === 'fa' ? "contained" : "outlined"}
              onPress={() => changeLanguage('fa')}
              style={styles.languageButton}
              icon="earth"
            >
              🇮🇷 فارسی
            </Button>
            
            <Button
              mode="outlined"
              onPress={() => setLanguageModalVisible(false)}
              style={styles.cancelButton}
            >
              {t('cancel')}
            </Button>
          </View>
        </View>
      </Modal>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Executive Summary */}
        <Card style={styles.executiveCard}>
          <Card.Content>
            <Text variant="headlineSmall" style={[styles.executiveTitle, textStyle]}>
              {t('executiveDashboard')}
            </Text>
            <Text variant="bodyMedium" style={[styles.executiveSubtitle, textStyle]}>
              {t('overallPlantPerformance')}
            </Text>
            
            {/* Language and User Info */}
            <View style={styles.userInfoContainer}>
              <View style={styles.languageBadge}>
                <Text variant="bodySmall" style={styles.languageText}>
                  {getCurrentLanguageFlag()} {getCurrentLanguageName()}
                </Text>
              </View>
              <View style={styles.userBadge}>
                <Text variant="bodySmall" style={styles.userText}>
                  👤 {currentUser?.role || t('manager')}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Key Performance Indicators */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.sectionTitle, textStyle]}>
              {t('keyMetrics')}
            </Text>
            <View style={styles.kpiContainer}>
              <View style={styles.kpiItem}>
                <Text variant="titleLarge" style={[styles.kpiValue, textStyle]}>
                  {averageOEE.toFixed(1)}%
                </Text>
                <Text variant="bodyMedium" style={[styles.kpiLabel, textStyle]}>
                  {t('oee')}
                </Text>
                <ProgressBar 
                  progress={averageOEE / 100} 
                  color={averageOEE > 80 ? '#4CAF50' : averageOEE > 60 ? '#FF9800' : '#F44336'}
                  style={styles.progressBar}
                />
              </View>
              
              <View style={styles.kpiItem}>
                <Text variant="titleLarge" style={[styles.kpiValue, textStyle]}>
                  {uptimePercentage.toFixed(1)}%
                </Text>
                <Text variant="bodyMedium" style={[styles.kpiLabel, textStyle]}>
                  {t('uptime')}
                </Text>
                <ProgressBar 
                  progress={uptimePercentage / 100} 
                  color={uptimePercentage > 90 ? '#4CAF50' : uptimePercentage > 75 ? '#FF9800' : '#F44336'}
                  style={styles.progressBar}
                />
              </View>
              
              <View style={styles.kpiItem}>
                <Text variant="titleLarge" style={[styles.kpiValue, textStyle]}>
                  {completedRequests}/{totalRequests}
                </Text>
                <Text variant="bodyMedium" style={[styles.kpiLabel, textStyle]}>
                  {t('requestCompletion')}
                </Text>
                <ProgressBar 
                  progress={totalRequests > 0 ? completedRequests / totalRequests : 0} 
                  color="#2196F3"
                  style={styles.progressBar}
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Financial & Operational Metrics */}
        <View style={styles.metricsRow}>
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <Text variant="headlineMedium" style={[styles.metricValue, styles.criticalMetric]}>
                {highPriorityRequests}
              </Text>
              <Text variant="bodyMedium" style={[styles.metricLabel, textStyle]}>
                {t('highPriorityIssues')}
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <Text variant="headlineMedium" style={[styles.metricValue, styles.goodMetric]}>
                {operationalMachines}
              </Text>
              <Text variant="bodyMedium" style={[styles.metricLabel, textStyle]}>
                {t('operationalMachines')}
              </Text>
            </Card.Content>
          </Card>
        </View>

        <View style={styles.metricsRow}>
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <Text variant="headlineMedium" style={[styles.metricValue, styles.warningMetric]}>
                24.5h
              </Text>
              <Text variant="bodyMedium" style={[styles.metricLabel, textStyle]}>
                {t('mttr')}
              </Text>
            </Card.Content>
          </Card>
          
          <Card style={styles.metricCard}>
            <Card.Content style={styles.metricContent}>
              <Text variant="headlineMedium" style={[styles.metricValue, styles.goodMetric]}>
                15.3d
              </Text>
              <Text variant="bodyMedium" style={[styles.metricLabel, textStyle]}>
                {t('mtbf')}
              </Text>
            </Card.Content>
          </Card>
        </View>

        {/* Machine Performance Ranking */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.sectionTitle, textStyle]}>
              {t('machinePerformanceRanking')}
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title textStyle={textStyle}>{t('machine')}</DataTable.Title>
                <DataTable.Title numeric>{t('oee')}</DataTable.Title>
                <DataTable.Title textStyle={textStyle}>{t('status')}</DataTable.Title>
              </DataTable.Header>
              {machines
                .sort((a, b) => b.oee - a.oee)
                .slice(0, 5)
                .map((machine, index) => (
                  <DataTable.Row key={machine.id}>
                    <DataTable.Cell>
                      <Text variant="bodyMedium" style={textStyle}>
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
                      <View style={[
                        styles.statusBadge,
                        machine.status === 'operational' && styles.operationalBadge,
                        machine.status === 'warning' && styles.warningBadge,
                        machine.status === 'down' && styles.downBadge,
                      ]}>
                        <Text style={styles.statusText}>
                          {t(machine.status)}
                        </Text>
                      </View>
                    </DataTable.Cell>
                  </DataTable.Row>
                ))}
            </DataTable>
            {machines.length > 5 && (
              <Button mode="text" style={styles.viewAllButton}>
                {t('viewAllMachines')} ({machines.length})
              </Button>
            )}
          </Card.Content>
        </Card>

        {/* Quick Actions Card */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.sectionTitle, textStyle]}>
              {t('quickActions')}
            </Text>
            <View style={styles.actionsContainer}>
              <Button 
                mode="contained" 
                icon="translate" 
                onPress={() => setLanguageModalVisible(true)}
                style={styles.actionButton}
              >
                {t('changeLanguage')}
              </Button>
              <Button 
                mode="outlined" 
                icon="chart-box" 
                onPress={handleViewReports}
                style={styles.actionButton}
              >
                {t('reports')}
              </Button>
              <Button 
                mode="outlined" 
                icon="file-document" 
                onPress={handleGenerateReport}
                style={styles.actionButton}
              >
                {t('generateReport')}
              </Button>
              <Button 
                mode="outlined" 
                icon="logout" 
                onPress={handleLogout}
                style={styles.actionButton}
              >
                {t('logout')}
              </Button>
            </View>
          </Card.Content>
        </Card>

        {/* Strategic Actions */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.sectionTitle, textStyle]}>
              {t('strategicActions')}
            </Text>
            <List.Item
              title={t('maintenanceCostOptimization')}
              description={t('reviewSparePartsInventory')}
              left={props => <List.Icon {...props} icon="trending-down" color="#FF9800" />}
              style={styles.listItem}
              titleStyle={textStyle}
              descriptionStyle={textStyle}
            />
            <List.Item
              title={t('trainingProgramEnhancement')}
              description={t('operatorTrainingNeeded')}
              left={props => <List.Icon {...props} icon="school" color="#2196F3" />}
              style={styles.listItem}
              titleStyle={textStyle}
              descriptionStyle={textStyle}
            />
            <List.Item
              title={t('predictiveMaintenance')}
              description={t('exploreAISolutions')}
              left={props => <List.Icon {...props} icon="robot" color="#4CAF50" />}
              style={styles.listItem}
              titleStyle={textStyle}
              descriptionStyle={textStyle}
            />
          </Card.Content>
        </Card>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
};

// کامپوننت ManagerReports
const ManagerReports: React.FC<{ 
  t: (key: string) => string; 
  textStyle: any;
  onBack: () => void;
  language: string;
}> = ({ t, textStyle, onBack, language }) => {
  const sampleMachines = [
    { id: '1', name: language === 'fa' ? 'دستگاه ۱' : 'Machine 1', status: 'operational', oee: 85 },
    { id: '2', name: language === 'fa' ? 'دستگاه ۲' : 'Machine 2', status: 'warning', oee: 65 },
  ];

  const executiveSummary = {
    totalAssets: sampleMachines.length,
    operationalAssets: sampleMachines.filter(m => m.status === 'operational').length,
    maintenanceCost: 18900,
    costSavings: 4200,
    roi: 22.5,
  };

  const handleDownloadReport = (reportType: string) => {
    Alert.alert(
      language === 'fa' ? 'دانلود' : 'Download',
      language === 'fa' ? `گزارش ${reportType} دانلود شد` : `${reportType} report downloaded`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={styles.appBar}>
        <Appbar.BackAction onPress={onBack} color="white" />
        <Appbar.Content 
          title={t('executiveReports')}
          titleStyle={[styles.appbarTitle, textStyle]}
        />
      </Appbar.Header>

      <ScrollView style={styles.scrollView}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Text variant="headlineMedium" style={[styles.title, textStyle]}>
              {t('executiveReports')}
            </Text>
            <Text variant="bodyMedium" style={textStyle}>
              {language === 'fa' ? 'گزارش‌های استراتژیک برای تصمیم‌گیری مدیریت' : 'Strategic reports for management decision making'}
            </Text>
          </Card.Content>
        </Card>

        {/* Executive Summary */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.sectionTitle, textStyle]}>
              {language === 'fa' ? 'خلاصه اجرایی' : 'Executive Summary'}
            </Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {executiveSummary.totalAssets}
                </Text>
                <Text variant="bodyMedium" style={textStyle}>
                  {language === 'fa' ? 'کل دارایی‌ها' : 'Total Assets'}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {executiveSummary.operationalAssets}
                </Text>
                <Text variant="bodyMedium" style={textStyle}>
                  {language === 'fa' ? 'عملیاتی' : 'Operational'}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  ${(executiveSummary.maintenanceCost / 1000).toFixed(0)}K
                </Text>
                <Text variant="bodyMedium" style={textStyle}>
                  {language === 'fa' ? 'هزینه نگهداری' : 'Maintenance Cost'}
                </Text>
              </View>
              <View style={styles.summaryItem}>
                <Text variant="headlineSmall" style={styles.summaryNumber}>
                  {executiveSummary.roi}%
                </Text>
                <Text variant="bodyMedium" style={textStyle}>
                  ROI
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Report Types */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.sectionTitle, textStyle]}>
              {language === 'fa' ? 'گزارش‌های موجود' : 'Available Reports'}
            </Text>
            <List.Section>
              <List.Item
                title={language === 'fa' ? "گزارش عملکرد ماهانه" : "Monthly Performance Report"}
                description={language === 'fa' ? "مرور جامع کلیه عملیات و شاخص‌های کلیدی" : "Comprehensive overview of all operations and KPIs"}
                left={props => <List.Icon {...props} icon="file-document" />}
                right={props => (
                  <Button 
                    mode="contained" 
                    onPress={() => handleDownloadReport('monthly')}
                  >
                    {language === 'fa' ? 'دانلود' : 'Download'}
                  </Button>
                )}
                titleStyle={textStyle}
                descriptionStyle={textStyle}
              />
              <List.Item
                title={language === 'fa' ? "تحلیل مالی" : "Financial Analysis"}
                description={language === 'fa' ? "تجزیه هزینه، تحلیل ROI و برنامه‌ریزی بودجه" : "Cost breakdown, ROI analysis, and budget planning"}
                left={props => <List.Icon {...props} icon="finance" />}
                right={props => (
                  <Button 
                    mode="contained" 
                    onPress={() => handleDownloadReport('financial')}
                  >
                    {language === 'fa' ? 'دانلود' : 'Download'}
                  </Button>
                )}
                titleStyle={textStyle}
                descriptionStyle={textStyle}
              />
              <List.Item
                title={language === 'fa' ? "برنامه‌ریزی استراتژیک" : "Strategic Planning"}
                description={language === 'fa' ? "استراتژی نگهداری بلندمدت و توصیه‌های سرمایه‌گذاری" : "Long-term maintenance strategy and investment recommendations"}
                left={props => <List.Icon {...props} icon="chart-line" />}
                right={props => (
                  <Button 
                    mode="contained" 
                    onPress={() => handleDownloadReport('strategic')}
                  >
                    {language === 'fa' ? 'دانلود' : 'Download'}
                  </Button>
                )}
                titleStyle={textStyle}
                descriptionStyle={textStyle}
              />
            </List.Section>
          </Card.Content>
        </Card>

        {/* Action Items */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={[styles.sectionTitle, textStyle]}>
              {language === 'fa' ? 'موارد اقدام اجرایی' : 'Executive Action Items'}
            </Text>
            <List.Section>
              <List.Item
                title={language === 'fa' ? "تأیید بودجه" : "Budget Approval"}
                description={language === 'fa' ? "تصویب ۵۰ هزار دلار برای پیاده‌سازی نگهداری پیش‌بینانه" : "Approve $50K for predictive maintenance implementation"}
                left={props => <List.Icon {...props} icon="cash-check" color="#4CAF50" />}
                titleStyle={textStyle}
                descriptionStyle={textStyle}
              />
              <List.Item
                title={language === 'fa' ? "آموزش پرسنل" : "Staff Training"}
                description={language === 'fa' ? "تصویب برنامه آموزشی برای فناوری‌های جدید نگهداری" : "Approve training program for new maintenance technologies"}
                left={props => <List.Icon {...props} icon="school" color="#2196F3" />}
                titleStyle={textStyle}
                descriptionStyle={textStyle}
              />
              <List.Item
                title={language === 'fa' ? "ارتقاء تجهیزات" : "Equipment Upgrade"}
                description={language === 'fa' ? "بررسی پیشنهاد برای ارتقاء دستگاه‌های CNC" : "Review proposal for CNC machine upgrades"}
                left={props => <List.Icon {...props} icon="update" color="#FF9800" />}
                titleStyle={textStyle}
                descriptionStyle={textStyle}
              />
            </List.Section>
          </Card.Content>
        </Card>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  appBar: {
    backgroundColor: '#2E86AB',
    elevation: 4,
  },
  appbarTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  appbarSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  executiveCard: {
    marginBottom: 16,
    backgroundColor: '#2E86AB',
    elevation: 4,
  },
  executiveTitle: {
    color: 'white',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  executiveSubtitle: {
    color: 'white',
    opacity: 0.9,
    marginBottom: 12,
  },
  userInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 8,
    gap: 8,
  },
  languageBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  userBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  languageText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  userText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  sectionCard: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#2E86AB',
  },
  kpiContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  kpiItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  kpiValue: {
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#2D3748',
  },
  kpiLabel: {
    textAlign: 'center',
    marginBottom: 8,
    color: '#718096',
  },
  progressBar: {
    height: 6,
    width: '100%',
    borderRadius: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  metricCard: {
    flex: 1,
    elevation: 2,
  },
  metricContent: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  metricValue: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  metricLabel: {
    textAlign: 'center',
    color: '#718096',
    fontSize: 12,
  },
  goodMetric: {
    color: '#4CAF50',
  },
  warningMetric: {
    color: '#FF9800',
  },
  criticalMetric: {
    color: '#F44336',
  },
  actionsContainer: {
    gap: 8,
  },
  actionButton: {
    marginVertical: 2,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    elevation: 8,
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
    color: '#2E86AB',
  },
  languageButton: {
    marginVertical: 6,
    borderWidth: 2,
  },
  cancelButton: {
    marginTop: 12,
    borderWidth: 1,
  },
  // Status Badges
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  operationalBadge: {
    backgroundColor: '#E8F5E8',
  },
  warningBadge: {
    backgroundColor: '#FFF3E0',
  },
  downBadge: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#2D3748',
  },
  // List Item
  listItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F1F1',
  },
  // View All Button
  viewAllButton: {
    marginTop: 8,
  },
  // Bottom Spacing
  bottomSpacing: {
    height: 20,
  },
  // Reports Styles
  headerCard: {
    marginBottom: 16,
    backgroundColor: '#2E86AB',
  },
  title: {
    color: 'white',
    fontWeight: 'bold',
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

export default ManagerDashboard;