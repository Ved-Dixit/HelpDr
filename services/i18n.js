import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from '../assets/i18n/en.json';
import hi from '../assets/i18n/hi.json';

const i18n = new I18n({
  en,
  hi,
});

// Initialize with device locale or stored preference
const initializeLocale = async () => {
  try {
    // Check for stored language preference
    const storedLocale = await AsyncStorage.getItem('userLanguage');
    
    if (storedLocale) {
      i18n.locale = storedLocale;
    } else {
      // Use device locale
      const locales = Localization.getLocales();
      if (locales && locales.length > 0 && locales[0].languageCode) {
        const deviceLang = locales[0].languageCode;
        i18n.locale = ['hi', 'en'].includes(deviceLang) ? deviceLang : 'en';
      } else {
        i18n.locale = 'en'; // default to English
      }
    }
  } catch (error) {
    console.error('Error initializing locale:', error);
    i18n.locale = 'en';
  }
};

// Set language and store preference
const setLanguage = async (language) => {
  try {
    i18n.locale = language;
    await AsyncStorage.setItem('userLanguage', language);
  } catch (error) {
    console.error('Error setting language:', error);
  }
};

// Get current language
const getCurrentLanguage = () => {
  return i18n.locale;
};

// Get available languages
const getAvailableLanguages = () => {
  return [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' }
  ];
};

i18n.enableFallback = true;

// Initialize locale on import
initializeLocale();

export default i18n;
export { setLanguage, getCurrentLanguage, getAvailableLanguages };