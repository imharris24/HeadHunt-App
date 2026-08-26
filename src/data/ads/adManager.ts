import { InterstitialAd, AdEventType, TestIds, MaxAdContentRating } from 'react-native-google-mobile-ads';
import { Platform } from 'react-native';

const isDev = __DEV__;

export const INTERSTITIAL_AD_UNIT_ID = isDev
  ? TestIds.INTERSTITIAL
  : 'ca-app-pub-4954868264164761/3790936691';

let interstitialAd: InterstitialAd | null = null;
let isAdLoaded = false;
let isAdShowing = false;
let loadAttempts = 0;
const MAX_LOAD_ATTEMPTS = 3;

export const initializeAds = () => {
  if (Platform.OS !== 'android') return;
  
  if (isDev) {
    console.log('[AdManager] Initializing with test ads');
  }
};

export const preloadInterstitialAd = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (Platform.OS !== 'android') {
      resolve();
      return;
    }

    if (isAdLoaded || isAdShowing) {
      resolve();
      return;
    }

    if (loadAttempts >= MAX_LOAD_ATTEMPTS) {
      console.warn('[AdManager] Max load attempts reached');
      resolve();
      return;
    }

    loadAttempts++;
    console.log(`[AdManager] Loading interstitial ad (attempt ${loadAttempts})`);

    interstitialAd = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT_ID, {
      requestNonPersonalizedAdsOnly: true,
    });

    const unsubscribeLoaded = interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
      console.log('[AdManager] Interstitial ad loaded');
      isAdLoaded = true;
      loadAttempts = 0;
      unsubscribeLoaded();
      unsubscribeFailed();
      unsubscribeClosed();
      resolve();
    });

    const unsubscribeFailed = interstitialAd.addAdEventListener(AdEventType.ERROR, (error) => {
      console.warn('[AdManager] Interstitial ad failed to load:', error);
      isAdLoaded = false;
      unsubscribeLoaded();
      unsubscribeFailed();
      unsubscribeClosed();
      
      if (loadAttempts < MAX_LOAD_ATTEMPTS) {
        setTimeout(() => {
          preloadInterstitialAd().then(resolve).catch(reject);
        }, 1000 * loadAttempts);
      } else {
        resolve();
      }
    });

    const unsubscribeClosed = interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
      console.log('[AdManager] Interstitial ad closed');
      isAdShowing = false;
      isAdLoaded = false;
      interstitialAd = null;
    });

    interstitialAd.load();
  });
};

export const showInterstitialAd = (): Promise<void> => {
  return new Promise((resolve) => {
    if (Platform.OS !== 'android') {
      resolve();
      return;
    }

    if (!isAdLoaded || !interstitialAd || isAdShowing) {
      console.log('[AdManager] Ad not ready, skipping');
      resolve();
      return;
    }

    isAdShowing = true;
    console.log('[AdManager] Showing interstitial ad');

    const unsubscribeClosed = interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
      console.log('[AdManager] Interstitial ad closed after show');
      isAdShowing = false;
      isAdLoaded = false;
      interstitialAd = null;
      unsubscribeClosed();
      unsubscribeFailed();
      preloadInterstitialAd();
      resolve();
    });

    const unsubscribeFailed = interstitialAd.addAdEventListener(AdEventType.ERROR, (error) => {
      console.warn('[AdManager] Interstitial ad error during show:', error);
      isAdShowing = false;
      isAdLoaded = false;
      interstitialAd = null;
      unsubscribeClosed();
      unsubscribeFailed();
      preloadInterstitialAd();
      resolve();
    });

    interstitialAd.show();
  });
};

export const isInterstitialReady = (): boolean => {
  return isAdLoaded && !isAdShowing && interstitialAd !== null;
};