import React from 'react'
import { Dimensions, Text, View } from 'react-native'
import { useTheme } from '../../contexts/ThemeContext'

import { TouchableOpacity, ScrollView, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NAVIGATION_ROUTES } from '../../constants/navigationRoutes';
import FastImage from '@d11/react-native-fast-image';

const image = "https://www.esa.int/var/esa/storage/images/esa_multimedia/images/2025/04/solar_orbiter_s_widest_high-res_view_of_the_sun/26672644-4-eng-GB/Solar_Orbiter_s_widest_high-res_view_of_the_Sun.jpg"

const contributors = [
    { name: 'Aabid Husain', position: 'Project Manager', img: image },
    { name: 'Alex', position: 'UI/UX Designer', img: image },
    { name: 'Sam', position: 'Backend Engineer', img: image },
    { name: 'Priya', position: 'QA Specialist', img: image },
    { name: 'Priya', position: 'QA Specialist', img: image },
    { name: 'Priya', position: 'QA Specialist', img: image },
    { name: 'Priya', position: 'QA Specialist', img: image },
    { name: 'Priya', position: 'QA Specialist', img: image },
    { name: 'Priya', position: 'QA Specialist', img: image },
    { name: 'Priya', position: 'QA Specialist', img: image },
];

const { height, width } = Dimensions.get('window');

const WelcomeScreen = () => {
    const { theme } = useTheme();
    const navigation = useNavigation();

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <View style={styles.headerContainer}>
                <Image
                    source={require('../../assets/fubanner.png')}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </View>

            <View style={styles.contributorsSection}>
                <View style={styles.leadRow}>
                    <View style={[styles.leadContainer, { backgroundColor: theme.colors.card, }]}>
                        <View style={styles.contributorImgWrapper}>
                            <FastImage source={require('../../assets/aabiddev.jpg')} style={styles.contributorImg} />
                        </View>
                        <View >
                            <Text style={[styles.contributorName, { color: theme.colors.primary }]}>{contributors[0].name}</Text>
                            <Text style={[styles.contributorPosition, { color: theme.colors.secondaryText }]}>{contributors[0].position}</Text>
                        </View>
                    </View>
                </View>
                <Text style={[styles.contributorsTitle, { color: theme.colors.text }]}>Contributors</Text>
                {/* Grid for other contributors */}
                <ScrollView>
                    <View style={styles.gridContainer}>
                        {contributors.slice(1).map((c, idx) => (
                            <View key={idx} style={styles.contributorImgWrapper}>
                                <FastImage source={{ uri: c.img }} style={styles.contributorImg} />
                            </View>
                        ))}
                    </View>
                </ScrollView>
            </View>
            <View style={styles.bottomSection}>
                <TouchableOpacity
                    style={[styles.button, { backgroundColor: theme.colors.primary }]}
                    onPress={() => navigation.navigate(NAVIGATION_ROUTES.LOGIN_SCREEN)}
                >
                    <Text style={styles.buttonText}>Login</Text>
                </TouchableOpacity>
                {/* <TouchableOpacity
                    style={[styles.button, { backgroundColor: theme.colors.green }]}
                    onPress={() => navigation.navigate(NAVIGATION_ROUTES.SIGNUP_SCREEN)}
                >
                    <Text style={styles.buttonText}>Register</Text>
                </TouchableOpacity> */}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 24,
        justifyContent: 'space-between',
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
    contributorsSection: {
        flex: 1,
    },
    contributorsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    leadRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        justifyContent: 'center',
    },
    leadContainer: {
        flexDirection: 'row',
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 12,
        alignItems: 'center',
        gap: 10
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignContent: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    contributorImgWrapper: {
        width: 60,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        alignItems: 'center',
    },
    contributorImg: {
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    contributorName: {
        fontSize: 15,
        fontWeight: '600',
        textAlign: 'center',
    },
    contributorPosition: {
        fontSize: 13,
        textAlign: 'center',
    },
    bottomSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 18,
        paddingHorizontal: 4,
        gap: 12,
    },
    button: {
        flex: 1,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        backgroundColor: '#4F8EF7',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.07)',
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
        color: '#FFFFFF',
        textTransform: 'uppercase',
    },
});

export default WelcomeScreen;