import { StyleSheet, Text, View, Image, Dimensions } from 'react-native';
import React, { useEffect } from 'react';
import { NAVIGATION_ROUTES } from '../../constants/navigationRoutes';
import { useTheme } from '../../contexts/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import TypeWriter from 'react-native-typewriter'
import DeviceInfo from 'react-native-device-info';
import { useUser } from '../../contexts/UserContext';

const { width, height } = Dimensions.get('window')

const SplashScreen = ({ navigation }) => {
    const { theme } = useTheme();
    const { user, isAuthenticated, isLoading } = useUser();

    const versionCode = DeviceInfo.getVersion();

    useEffect(() => {
        const timer = setTimeout(() => {
            if (!isLoading && isAuthenticated && user?.userId) {
                navigation.reset({
                    index: 0,
                    routes: [{ name: NAVIGATION_ROUTES.MAIN_TAB_HOME }]
                });
            } else {
                navigation.reset({
                    index: 0,
                    routes: [{ name: NAVIGATION_ROUTES.ON_BOARDING_SCREEN }]
                })
            }
        }, 3000);

        return () => clearTimeout(timer);
    }, [isAuthenticated, isLoading, navigation, user?.userId]);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.header}>
                <Image style={styles.logo} source={require('../../assets/fubanner.png')} />
            </View>

            <View style={styles.imageContainer}>
                <View style={styles.shapeOutline} />
                <Image
                    source={require('../../assets/wbaabid.png')}
                    style={styles.image}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.titleContainer}>
                <Text style={[styles.title, { color: theme.colors.text }]}>
                    <TypeWriter typing={1}>
                        Future University
                    </TypeWriter>
                </Text>
                <Text style={[styles.subtitle, { color: theme.colors.text }]}>
                    <TypeWriter typing={1}>Learn - Assimilate - Transcend</TypeWriter>
                </Text>
            </View>

            <View style={styles.copyrightBox}>
                <Text style={[styles.copyrightText, { color: theme.colors.text }]}>Version {versionCode}</Text>
                <Text style={[styles.copyrightText, { color: theme.colors.text }]}>created by Aabid Husain</Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
    },
    header: {
        paddingTop: 15,
        alignItems: 'center'
    },
    logo: {
        width: width * 0.85,
        height: 'auto',
        aspectRatio: '11/4',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        borderRadius: 15,
        alignItems: 'center'
    },
    imageContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        // paddingHorizontal: 30
    },
    image: {
        width: 250,
        height: 300,
        borderRadius: 50,
    },
    shapeOutline: {
        position: 'absolute',
        width: 250,
        height: 250,
        backgroundColor: 'rgba(147, 51, 234, 0.2)',
        borderRadius: 125,
        top: 140,
        right: 100,
        transform: [{ rotateX: '60deg' }, { rotateZ: '20deg' }],
    },
    shapeOutline2: {
        position: 'absolute',
        width: 40,
        height: 40,
        backgroundColor: 'rgba(147, 51, 234, 0.4)',
        borderRadius: 100,
        top: 240,
        left: 50,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotateX: '40deg' }, { rotateZ: '-0.3rad' }],
    },
    shapeOutline3View: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderRadius: 20,
        top: 240,
        right: 50,
        alignItems: 'center',
        // justifyContent: 'center',
        // transform: [{ rotateX: '40deg' }, { rotateZ: '0.3rad' }],
    },
    shapeOutline3: {
        position: 'absolute',
        width: 40,
        height: 40,
        backgroundColor: 'rgba(147, 51, 234, 0.6)',
        borderRadius: 120,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotateX: '50deg' }, { rotateZ: '0.6rad' }],
    },
    shapeOutline4: {
        position: 'absolute',
        width: 40,
        height: 40,
        backgroundColor: 'rgba(147, 51, 234, 0.4)',
        borderRadius: 100,
        top: 180,
        alignSelf: 'center',
        transform: [{ rotateX: '60deg' }, { rotateZ: '0.585398rad' }],
    },
    titleContainer: {
        alignItems: 'center',
        paddingHorizontal: 40,
        marginTop: 20,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
        lineHeight: 38,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: '600',
        textAlign: 'center',
    },
    copyrightBox: {
        paddingVertical: 15
    },
    copyrightText: {
        fontSize: 12,
        textAlign: 'center'
    }
});


export default SplashScreen;