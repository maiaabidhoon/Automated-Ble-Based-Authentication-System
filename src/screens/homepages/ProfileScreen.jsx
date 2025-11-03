import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator, Modal, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useUser } from '../../contexts/UserContext';
import ImageCropPicker from 'react-native-image-crop-picker';
import { CheckCheck, LogOut, Pencil, Settings, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NAVIGATION_ROUTES } from '../../constants/navigationRoutes';
import FastImage from '@d11/react-native-fast-image';
import axios from 'axios';
import { APIs } from '../../constants/apis';

const Toolbar = ({ handleSelectImage, setShowDpModal }) => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const { user, logout , socket } = useUser();

  const isSocketConnected = socket?.connected;

  const logoutUser = () => {
    logout();
    navigation.reset({
      index: 0,
      routes: [{ name: NAVIGATION_ROUTES.SPLASH_SCREEN }]
    })
  }

  return (
    <View style={[styles.toolbar, { backgroundColor: theme.colors.card }]}>
      <View style={styles.toolbarContent}>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: theme.colors.text }]}>
            {user?.userId || 'Guest User'}
          </Text>
        </View>
        <View style={styles.actionContainer}>
          {/* <TouchableOpacity
            onPress={() => navigation.navigate(NAVIGATION_ROUTES.SETTINGS_SCREEN)}
            style={[styles.actionButton, { backgroundColor: theme.colors.background }]}
          >
            <Settings color={theme.colors.text} size={18} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate(NAVIGATION_ROUTES.CHANGE_USERNAME_SCREEN)}
            style={[styles.actionButton, { backgroundColor: theme.colors.background }]}
          >
            <Pencil color={theme.colors.text} size={18} />
          </TouchableOpacity> */}
          <TouchableOpacity
            onPress={logoutUser}
            style={[styles.actionButton, { backgroundColor: theme.colors.background }]}
          >
            <LogOut color={theme.colors.text} size={18} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={[styles.profileCard, { backgroundColor: theme.colors.card }]}>
        <View style={styles.profileContainer}>
          <View style={styles.profileImageContainer}>
            <TouchableOpacity
              onPress={() => setShowDpModal(true)}
              onLongPress={handleSelectImage}
            >
              <FastImage
                source={{ uri: user?.photo[user?.photo.length - 1]?.url }}
                style={[styles.profileImage, {
                  borderColor: isSocketConnected ? theme.colors.green : theme.colors.red
                }]}
              />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.profileInfoContainer}>
          <Text style={[styles.name, { color: theme.colors.text }]}>
            {'Mr. '+user?.fullName || 'Guest User'}
          </Text>
          <Text style={[styles.bio, { color: theme.colors.secondaryText }]}>
            {user?.bio || 'No bio available'}
          </Text>
        </View>
      </View>
    </View>
  );
};

const ProfileScreen = () => {
  const { theme } = useTheme();
  const { user, retryFetchUserData } = useUser();
  const [uploading, setUploading] = useState(false);
  const [showDpModal, setShowDpModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await retryFetchUserData();
    } finally {
      setRefreshing(false);
    }
  };

  const handleSelectImage = async () => {
    try {
      const image = await ImageCropPicker.openPicker({
        width: 300,
        height: 300,
        cropping: true,
        cropperCircleOverlay: true,
        compressImageQuality: 0.7,
        mediaType: 'photo',
      });
      if (image && image.path) {
        setPendingImage({
          uri: image.path,
          mime: image.mime,
          fileName: image.filename || image.path.split('/').pop(),
        });
        setShowUploadModal(true);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleUploadPendingImage = async () => {
    if (!pendingImage || !user?.userId) {
      Alert.alert('Missing image or user ID');
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append('photo', {
      uri: pendingImage.uri,
      type: pendingImage.mime,
      name: pendingImage.fileName,
    });

    try {
      const response = await axios.post(
        `${APIs.BASE_URL}/api/teacher/uploadPhoto/${user.userId}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 60000, // 1 minute
        }
      );

      // console.log('✅ UPLOAD SUCCESS:', response.data);
      await retryFetchUserData();
      setShowUploadModal(false);
      setPendingImage(null);

    } catch (error) {
      // console.log('❌ FULL ERROR:', error);
      // console.log('❌ Error Code:', error.code);
      // console.log('❌ Error Message:', error.message);

      Alert.alert('Upload failed' , 'Oh ho! Got some error , please try again');
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Toolbar
        handleSelectImage={handleSelectImage}
        setShowDpModal={setShowDpModal}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        <Modal visible={showDpModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
              <FastImage
                source={{ uri: user?.photo[user?.photo.length - 1]?.url, priority: FastImage.priority.high }}
                style={styles.modalImage}
                resizeMode={FastImage.resizeMode.contain}
              />
              <TouchableOpacity
                style={[styles.closeButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => setShowDpModal(false)}
              >
                <X color="white" size={24} />
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal
          statusBarTranslucent
          visible={showUploadModal}
          transparent
          animationType="fade"
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
              <View style={styles.actionIconContainer}>
                <TouchableOpacity
                  style={[styles.closeIcon, { backgroundColor: theme.colors.background }]}
                  onPress={() => {
                    setShowUploadModal(false);
                    setPendingImage(null);
                  }}
                >
                  <X color={theme.colors.text} size={24} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.closeIcon, { backgroundColor: theme.colors.green }]}
                  onPress={handleUploadPendingImage}
                >
                  <CheckCheck color={theme.colors.text} size={24} />
                </TouchableOpacity>
              </View>
              {pendingImage && (
                <Image
                  source={{ uri: pendingImage.uri }}
                  style={styles.modalImage}
                  resizeMode="contain"
                />
              )}
              {uploading && (
                <ActivityIndicator
                  size="large"
                  color={theme.colors.primary}
                  style={styles.uploadingIndicator}
                />
              )}
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    paddingHorizontal: 16,
    marginHorizontal: 8,
    paddingVertical: 12,
    gap: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderRadius: 20
  },
  toolbarContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionButton: {
    borderRadius: 9,
    padding: 8,
    elevation: 1,
  },
  scrollContent: {
    padding: 12,
  },
  profileCard: {
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 12,
  },
  profileContainer: {
    alignItems: 'center',
  },
  profileImageContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 40,
    borderWidth: 2
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
  },
  bio: {
    fontSize: 12,
    lineHeight: 20,
    opacity: 0.8,
  },
  profileInfoContainer: {
    paddingHorizontal: 16,
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    borderRadius: 16,
    width: '85%',
    maxHeight: '80%',
    alignItems: 'center',
    padding: 20,
  },
  actionIconContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
    flexDirection: 'row',
    gap: 8,
  },
  modalImage: {
    width: '100%',
    height: 'auto',
    aspectRatio: 1,
    borderRadius: 12,
    marginTop: 20,
  },
  closeButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    borderRadius: 20,
    elevation: 2,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeIcon: {
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  uploadingIndicator: {
    marginVertical: 16,
  },
});

export default ProfileScreen;