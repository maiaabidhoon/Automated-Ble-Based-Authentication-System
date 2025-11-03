import { StyleSheet, Text, View, Dimensions, TouchableOpacity, StatusBar, Image } from 'react-native';
import React, { useRef, useState } from 'react';
import Swiper from 'react-native-swiper';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { NAVIGATION_ROUTES } from '../../constants/navigationRoutes';

const FEATURES = [
  {
    title: 'AI-Powered Learning Paths',
    description: 'Track and manage your daily expenses with smart categorization and detailed insights.',
    illustration: require('../../assets/illustrations/i1.png'),
  },
  {
    title: 'Neural Research Networks',
    description: 'Never miss important payments with intelligent notifications for fees, mess bills, and more.',
    illustration: require('../../assets/illustrations/i2.png'),
  },
  {
    title: 'Smart Campus Ecosystem',
    description: 'Effortlessly manage your laundry schedule and track washing machine availability.',
    illustration: require('../../assets/illustrations/i3.png'),
  },
  {
    title: 'Virtual AI Assistants',
    description: 'Stay connected with real-time announcements and important campus updates.',
    illustration: require('../../assets/illustrations/i4.png'),
  },
];

const { width, height } = Dimensions.get('window');

const OnBoardingScreen = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { theme } = useTheme();
  const swiperRef = useRef(null);
  const navigation = useNavigation();

  const handleNext = () => {
    if (activeIndex < FEATURES.length - 1) {
      swiperRef.current?.scrollBy(1);
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: NAVIGATION_ROUTES.WELCOME_SCREEN }],
      });
    }
  };

  const handlePrevious = () => {
    if (activeIndex > 0) {
      swiperRef.current?.scrollBy(-1);
    }
  };

  const currentFeature = FEATURES[activeIndex];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>

      <View style={styles.headerContainer}>
        <Image
          source={require('../../assets/fubanner.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <Swiper
        ref={swiperRef}
        loop={false}
        showsPagination={true}
        index={activeIndex}
        onIndexChanged={setActiveIndex}
        activeDotColor={theme.colors.primary}
        dotColor={theme.colors.border}
        dotStyle={{ width: 8, height: 8, borderRadius: 4 }}
        activeDotStyle={{ width: 20, height: 8, borderRadius: 4 }}
        paginationStyle={styles.pagination}
        style={{ height: height * 0.6 }}
        scrollEnabled={true}
      >
        {FEATURES.map((item, idx) => (
          <View key={idx} style={styles.slideContainer}>
            <Image
              source={item.illustration}
              style={styles.illustration}
              resizeMode="contain"
            />
            <Text style={[styles.featureTitle, { color: theme.colors.text }]}>{item.title}</Text>
            <Text style={[styles.featureDesc, { color: theme.colors.secondaryText }]}>{item.description}</Text>

          </View>
        ))}
      </Swiper>

      <View style={styles.buttonContainer}>
        {activeIndex > 0 && (
          <TouchableOpacity
            style={[styles.previousButton, { borderColor: theme.colors.border }]}
            onPress={handlePrevious}
            activeOpacity={0.8}
          >
            <Text style={[styles.previousButtonText, { color: theme.colors.secondaryText }]}>Previous</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.nextButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleNext}
          activeOpacity={0.8}
        >
          <Text style={[styles.nextButtonText, { color: theme.colors.card }]}>
            {activeIndex === FEATURES.length - 1 ? 'Start' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default OnBoardingScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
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
  slideContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  slide: {
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 280,
    width: width - 64,
    marginBottom: 20,
  },
  illustration: {
    width: width * 0.7,
    height: 'auto',
    aspectRatio: '1/1',
    marginBottom: 24,
  },
  featureTitle: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDesc: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
  pagination: {
    bottom: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 32,
    marginBottom: 40,
    gap: 16,
  },
  previousButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  previousButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});