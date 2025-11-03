import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnBoardingScreen, SplashScreen, WelcomeScreen } from './src/screens/WelcomeScreen/WelcomePaths'
import { LoginScreen, SignupScreen } from './src/screens/auth/AuthPaths'
import { NAVIGATION_ROUTES } from './src/constants/navigationRoutes'
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { NetworkProvider, useNetwork } from './src/contexts/NetworkContext'
import { StatusBar, useColorScheme } from 'react-native';
import { TabNavigator } from './src/screens/homepages/HomeExports'
import { UserProvider } from './src/contexts/UserContext';
import {
  initializeNotificationChannels,
  requestNotificationPermissions,
  setupNotificationHandlers,
} from './src/utils/notificationUtils';
import { NotificationsProvider } from './src/contexts/NotificationsContext';
import NotificationScreen from './src/screens/notification/NotificationScreen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AttendancePage from './src/screens/homepages/lecture/AttendancePage'
import LectureSchedule from './src/screens/homepages/lecture/LectureSchedule'
import LectureView from './src/screens/homepages/lecture/LectureView';
import AttenStudentView from './src/screens/homepages/lecture/AttenStudentView';

const Stack = createNativeStackNavigator();

function RootStack() {
  const { theme, themeMode } = useTheme();
  const { onNetwork, isConnected, isInternetReachable } = useNetwork();
  const colorScheme = useColorScheme();

  const getStatusBarColor = () => {
    if (!isConnected) {
      return '#FF5252';
    } else if (isConnected && !isInternetReachable) {
      return '#FF9800';
    } else if (onNetwork) {
      return theme.colors.background;
    } else {
      return '#FFC107';
    }
  };

  const statusBarColor = getStatusBarColor();

  React.useEffect(() => {
    const setupNotifications = async () => {
      await requestNotificationPermissions();
      await initializeNotificationChannels();
      setupNotificationHandlers();
    };
    setupNotifications();
  }, []);

  return (
    <NavigationContainer>
      <StatusBar
        backgroundColor={statusBarColor}
        barStyle={onNetwork ? (themeMode === 'system' ? (colorScheme === 'dark' ? 'light-content' : 'dark-content') : (themeMode === 'dark' ? 'light-content' : 'dark-content')) : 'light-content'}
        animated={true}
        translucent={false}
      />
      <Stack.Navigator initialRouteName={NAVIGATION_ROUTES.SPLASH_SCREEN}>
        <Stack.Screen name={NAVIGATION_ROUTES.SPLASH_SCREEN} component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.ON_BOARDING_SCREEN} component={OnBoardingScreen} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.WELCOME_SCREEN} component={WelcomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.LOGIN_SCREEN} component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.SIGNUP_SCREEN} component={SignupScreen} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.MAIN_TAB_HOME} component={TabNavigator} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.NOTIFICATIONS_SCREEN} component={NotificationScreen} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.ATTENDANCE_SCREEN} component={AttendancePage} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.LECTURE_SCHEDULE} component={LectureSchedule} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.LECTURE_VIEW} component={LectureView} options={{ headerShown: false }} />
        <Stack.Screen name={NAVIGATION_ROUTES.ATTENDANCE_STUDENTS_SCREEN} component={AttenStudentView} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <NetworkProvider>
          <UserProvider>
            <NotificationsProvider>
              <RootStack />
            </NotificationsProvider>
          </UserProvider>
        </NetworkProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}