/* eslint-disable react/no-unstable-nested-components */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import HomeScreen from './HomeScreen';
import CoursesScreen from './CoursesScreen';
import Notes from './Notes';
import Fees from './Fees';
import ProfileScreen from './ProfileScreen';
import { House, LibrarySquare, User2, BotMessageSquare, Notebook, Grid2X2, IndianRupee, UserCircle } from 'lucide-react-native';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  const { theme } = useTheme();

  const getTabBarIcon = (routeName, focused, color) => {
    const iconProps = {
      size: 26,
      color: focused ? theme.colors.primary : theme.colors.secondaryText,
      strokeWidth: focused ? 2.5 : 2,
    };

    switch (routeName) {
      case 'Home':
        return <House {...iconProps} />;
      case 'Courses':
        return <Grid2X2 {...iconProps} />;
      case 'Notes':
        return <Notebook {...iconProps} />;
      case 'Fees':
        return <IndianRupee {...iconProps} />;
      case 'Profile':
        return <UserCircle {...iconProps} />;
      default:
        return <House {...iconProps} />;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: [
            styles.tabBar,
            {
              backgroundColor: theme.colors.card || '#FFFFFF',
              borderTopColor: theme.colors.border || '#00000010',
            },
          ],
          tabBarActiveTintColor: theme.colors.primary || '#000000',
          tabBarInactiveTintColor: theme.colors.secondaryText || '#8E8E93',
          tabBarShowLabel: false,
          tabBarIcon: ({ focused, color }) => (
            <View
              style={[styles.iconContainer,]}
            >
              {getTabBarIcon(route.name, focused, color)}
            </View>
          ),
          tabBarHideOnKeyboard: true,
          tabBarAllowFontScaling: true,
        })}
        backBehavior="history"
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarAccessibilityLabel: 'Home Screen',
          }}
        />
        <Tab.Screen
          name="Courses"
          component={CoursesScreen}
          options={{
            tabBarAccessibilityLabel: 'MCA Course Screen',
          }}
        />
        <Tab.Screen
          name="Notes"
          component={Notes}
          options={{
            tabBarAccessibilityLabel: 'Notes Screen',
          }}
        />
        <Tab.Screen
          name="Fees"
          component={Fees}
          options={{
            tabBarAccessibilityLabel: 'Fees Screen',
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            tabBarAccessibilityLabel: 'Profile Screen',
          }}
        />
      </Tab.Navigator>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBar: {
    paddingTop: 5,
    borderTopWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  iconContainer: {
    borderRadius: 20,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default TabNavigator;