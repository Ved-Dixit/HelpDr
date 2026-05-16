import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import QAScreen from '../screens/QAScreen';
import CaseListScreen from '../screens/CaseListScreen';
import CaseDetailScreen from '../screens/CaseDetailScreen';
import AddCaseScreen from '../screens/AddCaseScreen';
import i18n from '../services/i18n';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'HelpDr' }} />
        <Stack.Screen name="QA" component={QAScreen} options={{ title: i18n.t('remedy_search_title') }} />
        <Stack.Screen name="CaseList" component={CaseListScreen} options={{ title: i18n.t('case_management_title') }} />
        <Stack.Screen name="CaseDetail" component={CaseDetailScreen} options={{ title: 'Case Details' }} />
        <Stack.Screen name="AddCase" component={AddCaseScreen} options={{ title: i18n.t('add_case') }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}