import { Alert, Dimensions, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { useUser } from '../../contexts/UserContext'
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { NAVIGATION_ROUTES } from '../../constants/navigationRoutes';
import { BellIcon, BookOpen, FileText, Folder, Notebook } from 'lucide-react-native';
import { useNotifications } from '../../contexts/NotificationsContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNetwork } from '../../contexts/NetworkContext';
import Skeleton from '../../utils/Skeleton';

const { height, width } = Dimensions.get('window');

const Toolbar = () => {
  const { theme } = useTheme();
  const { user, socket, todayLectures } = useUser();
  const navigation = useNavigation();
  const { notifications } = useNotifications();
  const { isConnected } = useNetwork();

  const isSocketConnected = socket?.connected;

  return (
    <View style={[styles.toolbar, { backgroundColor: theme.colors.background }]}>
      <View style={styles.toolbarContent}>
        <View style={styles.profileRow}>
          <Image
            source={{ uri: user?.photo[user?.photo.length - 1]?.url }}
            style={[styles.profilePicture, { borderColor: isSocketConnected ? theme.colors.green : theme.colors.red }]}
          />
          <View style={styles.userInfo}>
            <Text style={[styles.userGretting, { color: theme.colors.secondaryText }]} numberOfLines={1}>
              Hello
            </Text>
            <Text style={[styles.userName, { color: theme.colors.text }]}>
              {`${user?.fullName} ( ${user?.role} )` || 'Guest User'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={{ position: 'relative' }} onPress={() => navigation.navigate(NAVIGATION_ROUTES.NOTIFICATIONS_SCREEN)}>
          <View style={styles.bellWrapper}>
            <BellIcon color={theme.colors.text} size={24} />
          </View>
          {notifications.length > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>{notifications.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.dailyDoBoxWrapper} onPress={() => navigation.navigate(NAVIGATION_ROUTES.LECTURE_VIEW)}>
        <Text style={{ color: theme.colors.text }}>Absent</Text>
      </TouchableOpacity>
    </View>
  )
};



const HomeScreen = () => {
  const { theme } = useTheme();
  const { user, socket, todayLectures } = useUser();
  const navigation = useNavigation();
  const { isConnected } = useNetwork();

  const badgeCounts = {
    lectures: todayLectures?.length || 0,
    assignments: 3,
    notes: 2,
    resources: 5,
  };

  const gridItems = [
    {
      id: '1',
      title: 'Lectures',
      icon: BookOpen,
      route: () => navigation.navigate(NAVIGATION_ROUTES.LECTURE_VIEW),
      badge: badgeCounts.lectures
    },
    {
      id: '2',
      title: 'Assignments',
      icon: FileText,
      route: () => Alert.alert('Coming soon..', 'Feature coming soon...'),
      badge: badgeCounts.assignments
    },
    {
      id: '3',
      title: 'Notes',
      icon: Notebook,
      route: () => Alert.alert('Coming soon..', 'Feature coming soon...'),
      badge: badgeCounts.notes
    },
    {
      id: '4',
      title: 'Resources',
      icon: Folder,
      route: () => Alert.alert('Coming soon..', 'Feature coming soon...'),
      badge: badgeCounts.resources
    },
  ];

  const renderGridItem = ({ item }) => isConnected ? <TouchableOpacity
    style={[styles.gridItem, { backgroundColor: theme.colors.background }]}
    onPress={item.route}
  >
    <View style={styles.gridItemContent}>
      <item.icon color={theme.colors.primary} size={32} />
      <Text style={[styles.gridItemText, { color: theme.colors.text }]}>{item.title}</Text>
      {item.badge > 0 && (
        <View style={styles.gridItemBadge}>
          <Text style={styles.gridItemBadgeText}>
            {item.badge > 99 ? '99+' : item.badge}
          </Text>
        </View>
      )}
    </View>
  </TouchableOpacity> : <Skeleton height={80} width={80} style={styles.gridItem} />

  return (
    <SafeAreaView>
      <Toolbar />
      <FlatList
        data={gridItems}
        renderItem={renderGridItem}
        keyExtractor={(item) => item.id}
        numColumns={4}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.columnWrapper}
      />
    </SafeAreaView>
  )
}

export default HomeScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    paddingHorizontal: 16,
    paddingTop: 22,
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  toolbarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profilePicture: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  userInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  bellWrapper: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  userGretting: {
    fontSize: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '800',
    marginStart: 12
  },
  dailyDoBoxWrapper: {
    padding: 10,
  },
  gridContainer: {
    paddingHorizontal: 10,
    paddingTop: 10,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  gridItem: {
    width: (width - 40) / 4,
    aspectRatio: 1,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden', // Ensures badge doesn't overflow rounded corners
  },
  gridItemContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  gridItemText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  gridItemBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 18,
    height: 18,
    borderBottomLeftRadius: 9,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    zIndex: 10,
  },
  gridItemBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 14,
  },
})