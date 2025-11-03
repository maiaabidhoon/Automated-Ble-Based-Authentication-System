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
import {
    UserCircle,
    EyeIcon,
    EyeOff,
    Mail,
    CircleUserRound,
    CodeXml,
    HelpingHand,
    Info
} from 'lucide-react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { NAVIGATION_ROUTES } from '../../constants/navigationRoutes';
import { APIs } from '../../constants/apis';

const { width, height } = Dimensions.get('window');

// Responsive scaling
const scale = (size) => Math.min(width * size / 375, height * size / 812, size);
const verticalScale = (size) => height * size / 812;

const SignupScreen = ({ navigation }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const emailRef = useRef(null);
    const passwordRef = useRef(null);
    const confirmPasswordRef = useRef(null);

    const { theme } = useTheme();

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSignup = async () => {
        const { firstName, lastName, email, password, confirmPassword } = formData;

        if (!firstName || !lastName || !email || !password || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        try {
            const response = await fetch(`${APIs.BASE_URL}/api/teacher/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firstName, lastName, email, password })
            });

            const data = await response.json();
            console.log(response);

            if (response.ok) {
                Alert.alert('Success', `Account created! Your ID: ${data.userId}`);
                navigation.navigate(NAVIGATION_ROUTES.LOGIN_SCREEN);
            } else {
                Alert.alert('Error', data.message || 'Signup failed');

            }
        } catch (error) {
            Alert.alert('Error', 'Unable to connect to server' , error);
            console.error(error);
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
                    <Text style={[styles.welcomeText, { color: theme.colors.text }]}>Create Account</Text>
                    <Text style={[styles.subText, { color: theme.colors.secondaryText }]}>Fill in your details below</Text>

                    <View style={styles.form}>
                        {/* Name Row */}
                        <View style={styles.nameRow}>
                            <View style={styles.halfInputContainer}>
                                <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
                                    <CircleUserRound size={scale(20)} color={theme.colors.secondaryText} style={styles.inputIcon} />
                                    <TextInput
                                        style={[styles.input, { color: theme.colors.text }]}
                                        placeholder="First Name"
                                        placeholderTextColor={theme.colors.secondaryText}
                                        value={formData.firstName}
                                        onChangeText={(value) => handleInputChange('firstName', value)}
                                        returnKeyType="next"
                                        onSubmitEditing={() => emailRef.current?.focus()}
                                        blurOnSubmit={false}
                                    />
                                </View>
                            </View>

                            <View style={styles.halfInputContainer}>
                                <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
                                    <UserCircle size={scale(20)} color={theme.colors.secondaryText} style={styles.inputIcon} />
                                    <TextInput
                                        style={[styles.input, { color: theme.colors.text }]}
                                        placeholder="Last Name"
                                        placeholderTextColor={theme.colors.secondaryText}
                                        value={formData.lastName}
                                        onChangeText={(value) => handleInputChange('lastName', value)}
                                        returnKeyType="next"
                                        onSubmitEditing={() => emailRef.current?.focus()}
                                        blurOnSubmit={false}
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Email */}
                        <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
                            <Mail size={scale(20)} color={theme.colors.secondaryText} style={styles.inputIcon} />
                            <TextInput
                                ref={emailRef}
                                style={[styles.input, { color: theme.colors.text }]}
                                placeholder="Email Address"
                                placeholderTextColor={theme.colors.secondaryText}
                                value={formData.email}
                                onChangeText={(value) => handleInputChange('email', value)}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                returnKeyType="next"
                                onSubmitEditing={() => passwordRef.current?.focus()}
                                blurOnSubmit={false}
                            />
                        </View>

                        {/* Password */}
                        <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
                            <TextInput
                                ref={passwordRef}
                                style={[styles.input, { color: theme.colors.text }]}
                                placeholder="Password"
                                placeholderTextColor={theme.colors.secondaryText}
                                value={formData.password}
                                onChangeText={(value) => handleInputChange('password', value)}
                                secureTextEntry={!showPassword}
                                returnKeyType="next"
                                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                                blurOnSubmit={false}
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                style={styles.eyeButton}
                            >
                                {showPassword ? <EyeOff size={scale(20)} /> : <EyeIcon size={scale(20)} />}
                            </TouchableOpacity>
                        </View>

                        {/* Confirm Password */}
                        <View style={[styles.inputContainer, { backgroundColor: theme.colors.card }]}>
                            <TextInput
                                ref={confirmPasswordRef}
                                style={[styles.input, { color: theme.colors.text }]}
                                placeholder="Confirm Password"
                                placeholderTextColor={theme.colors.secondaryText}
                                value={formData.confirmPassword}
                                onChangeText={(value) => handleInputChange('confirmPassword', value)}
                                secureTextEntry={!showConfirmPassword}
                                returnKeyType="done"
                                onSubmitEditing={handleSignup}
                            />
                            <TouchableOpacity
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                style={styles.eyeButton}
                            >
                                {showConfirmPassword ? <EyeOff size={scale(20)} /> : <EyeIcon size={scale(20)} />}
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={[styles.loginButton, { backgroundColor: theme.colors.background }]} onPress={handleSignup}>
                            <Text style={[styles.loginButtonText, { color: theme.colors.secondaryText }]}>Sign Up</Text>
                        </TouchableOpacity>

                        <View style={styles.orContainer}>
                            <View style={styles.line} />
                            <Text style={[styles.orText, { color: theme.colors.secondaryText }]}>or</Text>
                            <View style={styles.line} />
                        </View>

                        <View style={styles.socialButtons}>
                            <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                                <UserCircle
                                    style={styles.socialIcon}
                                    color={theme.colors.secondaryText}
                                />
                                {/* <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>New Student</Text> */}
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                                <Info
                                    style={styles.socialIcon}
                                    color={theme.colors.secondaryText}
                                />
                                {/* <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>About Us</Text> */}
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                                <CodeXml
                                    style={styles.socialIcon}
                                    color={theme.colors.secondaryText}
                                />
                                {/* <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>Developers</Text> */}
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.socialButton, { backgroundColor: theme.colors.background, borderColor: theme.colors.card }]} onPress={() => ToastAndroid.show('coming soon....', ToastAndroid.SHORT)}>
                                <HelpingHand
                                    style={styles.socialIcon}
                                    color={theme.colors.secondaryText}
                                />
                                {/* <Text style={[styles.socialText, { color: theme.colors.secondaryText }]}>Contributors</Text> */}
                            </TouchableOpacity>
                        </View>

                        <View style={styles.footer}>
                            <Text style={[styles.footerText, { color: theme.colors.secondaryText }]}>Already have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate(NAVIGATION_ROUTES.LOGIN_SCREEN)}>
                                <Text style={[styles.loginLink, { color: theme.colors.background }]}>Login</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default SignupScreen;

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
        marginBottom: verticalScale(30),
    },
    form: {
        width: '100%',
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: verticalScale(4),
    },
    halfInputContainer: {
        width: '48%',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: scale(8),
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(2),
        marginBottom: verticalScale(8),
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    inputIcon: {
        marginRight: scale(8),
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
    loginButtonText: {
        color: '#fff',
        fontSize: scale(16),
        fontWeight: '600',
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
        alignItems: 'center',
        padding: scale(10),
        borderRadius: scale(8),
        borderWidth: 1,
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
    footer: {
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        paddingTop: verticalScale(20),
    },
    footerText: {
        fontSize: scale(14),
    },
    loginLink: {
        fontSize: scale(14),
        fontWeight: '600',
    },
});