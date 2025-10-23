import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import PreOperationScreen from '../screens/operator/PreOperationScreen';
// Import Screens
import LoginScreen from '../screens/auth/LoginScreen';

// Operator Screens

import DashboardScreen from '../screens/operator/DashboardScreen';
import TroubleshootingScreen from '../screens/operator/TroubleshootingScreen'; 
import MachinesScreen from '../screens/operator/MachinesScreen';
import HistoryScreen from '../screens/operator/HistoryScreen';

// Supervisor Screens - مطمئن شو این import ها درست باشند
import SupervisorDashboard from '../screens/supervisor/DashboardScreen';
import SupervisorRequests from '../screens/supervisor/RequestsScreen';
import SupervisorReports from '../screens/supervisor/ReportsScreen';

// Manager Screens
import ManagerDashboard from '../screens/manager/DashboardScreen';
import ManagerAnalytics from '../screens/manager/AnalyticsScreen';
import ManagerReports from '../screens/manager/ReportsScreen';

import { useStore } from '../store/useStore';
import { useTranslation } from 'react-i18next';
const FormData = require('form-data');
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// صفحات موقت برای دیباگ
const DebugScreen = ({ title }: { title: string }) => {
  return (
    <div style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      <h2>{title}</h2>
      <p>This page is working!</p>
    </div>
  );
};

// Operator Navigation
const OperatorTabs = () => {
  const { t } = useTranslation();
  
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2E86AB',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tab.Screen 
        name="PreOperation" 
        component={PreOperationScreen}
        options={{
          title: 'اقدامات اولیه',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="clipboard-check" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Troubleshooting" 
        component={TroubleshootingScreen}
        options={{
          title: 'عیب‌یابی',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="robot" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Machines" 
        component={MachinesScreen}
        options={{
          title: 'دستگاه‌ها',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="factory" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen}
        options={{
          title: 'تاریخچه',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="history" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
// Supervisor Navigation - مطمئن شو کامپوننت‌ها درست باشند
const SupervisorTabs = () => {
  const { t } = useTranslation();
  
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2E86AB',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tab.Screen 
        name="SupervisorDashboard" 
        component={SupervisorDashboard}
        options={{
          title: t('dashboard'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Requests" 
        component={SupervisorRequests}
        options={{
          title: t('requests'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="clipboard-list" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Reports" 
        component={SupervisorReports}
        options={{
          title: t('reports'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="chart-bar" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Manager Navigation
const ManagerTabs = () => {
  const { t } = useTranslation();
  
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2E86AB',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tab.Screen 
        name="ManagerDashboard" 
        component={ManagerDashboard}
        options={{
          title: t('dashboard'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard" size={size} color={color} />
          ),
        }}
      />
      
      
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { currentUser } = useStore();

  if (!currentUser) {
    return (
      <Stack.Navigator>
        <Stack.Screen 
          name="Login" 
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    );
  }

  const renderRoleBasedTabs = () => {
    switch (currentUser.role) {
      case 'operator':
        return <OperatorTabs />;
      case 'supervisor':
        return <SupervisorTabs />;
      case 'manager':
        return <ManagerTabs />;
      default:
        return <OperatorTabs />;
    }
  };

  return renderRoleBasedTabs();
};

export default AppNavigator;