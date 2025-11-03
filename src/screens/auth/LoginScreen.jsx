import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
  KeyboardAvoidingView,
  ScrollView,
  Animated,
  Alert,
  ToastAndroid
} from 'react-native';
import React, { useState, useRef } from 'react';
import { CodeXml, EyeIcon, EyeOff, HelpingHand, Info, UserCircle } from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { APIs } from '../../constants/apis';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ASYNC_STORAGE_KEYS } from '../../constants/asyncStorageKeys'
import { NAVIGATION_ROUTES } from '../../constants/navigationRoutes';
import { useUser } from '../../contexts/UserContext';
import { showNotification, NOTIFICATION_CHANNELS } from '../../utils/notificationUtils';
import { useNotifications } from '../../contexts/NotificationsContext';

const { width, height } = Dimensions.get('window');

const scale = (size) => Math.min(width * size / 375, height * size / 812, size);
const verticalScale = (size) => height * size / 812;

const LoginScreen = ({ navigation }) => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const passwordInputRef = useRef(null);
  const { theme } = useTheme();
  const { setToken, setUserId: setContextUserId, setIsAuthenticated } = useUser();
  const { addNotification } = useNotifications();

  const handleShowNotification = () => {
    addNotification({
      id: Date.now().toString(),
      title: 'Welcome Back! 🎉',
      body: 'Aa Gaye! Chalo daily ka attendance aur study maintain karo.',
      created_at: Date.now().toString()
    });
    showNotification({
      title: 'Welcome Back',
      body: 'Aa Gaye! Chalo daily ka attendance aur study maintain karo',
      channelId: NOTIFICATION_CHANNELS.DEFAULT.id,
    });
  };

  const handleLogin = async () => {
    if (!userId || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setIsLoggingIn(true);
    try {
      const response = await fetch(`${APIs.BASE_URL}/api/teacher/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, password }),
      });

      const data = await response.json();
      console.log(data);

      if (data.success) {
        const { userId: newUserId, email, login } = data.user;

        await AsyncStorage.multiSet([
          [ASYNC_STORAGE_KEYS.USER_EMAIL, email],
          [ASYNC_STORAGE_KEYS.USER_ID, newUserId],
          [ASYNC_STORAGE_KEYS.USER_TOKEN, login[login.length - 1].token]
        ]);

        handleShowNotification();

        console.log(login[login.length - 1].token);

        setToken(login[login.length - 1].token);
        setContextUserId(newUserId);
        setIsAuthenticated(true);

        ToastAndroid.show('Login Successful!', ToastAndroid.SHORT);
        navigation.reset({
          index: 0,
          routes: [{ name: NAVIGATION_ROUTES.MAIN_TAB_HOME }]
        });
      } else {
        Alert.alert('Login Failed', data.msg || 'Invalid credentials');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Unable to connect to server');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[styles.headerView, { backgroundColor: theme.colors.background }]}
        >
          <View style={styles.headerContainer}>
            <Image
              source={require('../../assets/fubanner.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </View>

        <Animated.View style={[styles.content, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.welcomeText, { color: theme.colors.text }]}>Welcome Back</Text>
          <Text style={[styles.subText, { color: theme.colors.secondaryText }]}>Enter your details below</Text>

          <View style={styles.form}>
            <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
              <TextInput
                style={[styles.input, { color: theme.colors.text, backgroundColor: theme.colors.card }]}
                placeholder="Enter UserId"
                placeholderTextColor={theme.colors.secondaryText}
                value={userId}
                onChangeText={setUserId}
                autoCapitalize="characters"
                returnKeyType="next"
                onSubmitEditing={() => passwordInputRef.current?.focus()}
                blurOnSubmit={false}
                editable={!isLoggingIn}
              />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
              <TextInput
                ref={passwordInputRef}
                style={[styles.input, { color: theme.colors.text, backgroundColor: theme.colors.card }]}
                placeholder="Password"
                placeholderTextColor={theme.colors.secondaryText}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                editable={!isLoggingIn}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                disabled={isLoggingIn}
              >
                {showPassword ? <EyeOff size={scale(20)} /> : <EyeIcon size={scale(20)} />}
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.loginButton, { backgroundColor: theme.colors.background }]}
              onPress={handleLogin}
              disabled={isLoggingIn}
            >
              <Text style={[styles.loginButtonText, { color: theme.colors.secondaryText }]}>
                {isLoggingIn ? 'Signing in...' : 'Sign in'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.forgotButton}>
              <Text style={styles.forgotText}>Forgot your password?</Text>
            </TouchableOpacity>

            <View style={styles.orContainer}>
              <View style={styles.line} />
              <Text style={styles.orText}>other things</Text>
              <View style={styles.line} />
            </View>

            <View style={styles.socialButtons}>
              <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                <UserCircle
                  style={styles.socialIcon}
                  color={theme.colors.secondaryText}
                />
                <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>New Student</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                <Info
                  style={styles.socialIcon}
                  color={theme.colors.secondaryText}
                />
                <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>About Us</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.socialButtons}>
              <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                <CodeXml
                  style={styles.socialIcon}
                  color={theme.colors.secondaryText}
                />
                <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>Developers</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                <HelpingHand
                  style={styles.socialIcon}
                  color={theme.colors.secondaryText}
                />
                <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>Contributors</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  headerView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(5),
  },
  headerContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000'
  },
  logo: {
    width: width * 0.85,
    height: 'auto',
    aspectRatio: '11/4',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 15,
    alignItems: 'center'
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(20),
    borderTopLeftRadius: scale(30),
    borderTopRightRadius: scale(30),
    marginTop: -verticalScale(30),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  welcomeText: {
    fontSize: scale(28),
    fontWeight: '600',
    color: '#1a1a1a',
  },
  subText: {
    fontSize: scale(14),
    color: '#666',
    marginBottom: verticalScale(40),
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: scale(8),
    marginBottom: verticalScale(16),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(6),
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  input: {
    flex: 1,
    fontSize: scale(16),
    color: '#333',
  },
  eyeButton: {
    padding: scale(8),
  },
  loginButton: {
    marginVertical: verticalScale(16),
    paddingVertical: verticalScale(16),
    borderRadius: scale(10),
    alignItems: 'center'
  },
  gradientButton: {
    paddingVertical: verticalScale(14),
    borderRadius: scale(8),
    alignItems: 'center',
    width: '100%',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: scale(16),
    fontWeight: '600',
  },
  forgotButton: {
    alignSelf: 'center',
    marginBottom: verticalScale(16),
  },
  forgotText: {
    color: '#007bff',
    fontSize: scale(14),
  },
  orContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: verticalScale(16),
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#e9ecef',
  },
  orText: {
    marginHorizontal: scale(8),
    fontSize: scale(14),
    color: '#666',
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: scale(12),
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(10),
    borderRadius: scale(8),
    borderWidth: 1,
    width: '48%',
  },
  socialIcon: {
    width: scale(20),
    height: scale(20),
    marginRight: scale(8),
  },
  socialText: {
    fontSize: scale(14),
    fontWeight: '700'
  },
});