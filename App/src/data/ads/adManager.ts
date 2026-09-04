import { InterstitialAd, AdEventType } from 'react-native-google-mobile-ads';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const INTERSTITIAL_AD_UNIT_ID = __DEV__
  ? 'ca-app-pub-3940256099942544/1033173712'
  : 'ca-app-pub-4954868264164761/3790936691';

const FREQ_CAP_KEY = '@headhunt_ad_freq';

const MAX_HOURLY = 6;
const MAX_DAILY = 40;

let interstitialAd: InterstitialAd | null = null;
let isAdLoaded = false;
let isAdShowing = false;
let loadAttempts = 0;
const MAX_LOAD_ATTEMPTS = 3;

interface FreqCap {
  hourlyCount: number;
  dailyCount: number;
  hourlyResetAt: number;
  dailyResetAt: number;
}

function nowMs(): number {
  return Date.now();
}

function resetWindow(resetAt: number, windowMs: number): number {
  return Math.ceil(nowMs() / windowMs) * windowMs;
}

async function loadFreqCap(): Promise<FreqCap> {
  try {
    const raw = await AsyncStorage.getItem(FREQ_CAP_KEY);
    if (!raw) return makeFreshCap();
    const parsed = JSON.parse(raw) as FreqCap;
    if (nowMs() >= parsed.dailyResetAt) return makeFreshCap();
    if (nowMs() >= parsed.hourlyResetAt) {
      return { ...parsed, hourlyCount: 0, hourlyResetAt: resetWindow(nowMs(), 3_600_000) };
    }
    return parsed;
  } catch {
    return makeFreshCap();
  }
}

function makeFreshCap(): FreqCap {
  return {
    hourlyCount: 0,
    dailyCount: 0,
    hourlyResetAt: resetWindow(nowMs(), 3_600_000),
    dailyResetAt: resetWindow(nowMs(), 86_400_000),
  };
}

async function saveFreqCap(cap: FreqCap): Promise<void> {
  try {
    await AsyncStorage.setItem(FREQ_CAP_KEY, JSON.stringify(cap));
  } catch {
    // Storage failure is non-critical; skip persisting.
  }
}

async function isFreqCapped(): Promise<boolean> {
  const cap = await loadFreqCap();
  return cap.hourlyCount >= MAX_HOURLY || cap.dailyCount >= MAX_DAILY;
}

async function incrementFreqCap(): Promise<void> {
  const cap = await loadFreqCap();
  cap.hourlyCount += 1;
  cap.dailyCount += 1;
  await saveFreqCap(cap);
}

export const initializeAds = () => {
  if (Platform.OS !== 'android') return;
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
      resolve();
      return;
    }

    loadAttempts++;

    interstitialAd = InterstitialAd.createForAdRequest(INTERSTITIAL_AD_UNIT_ID, {
      requestNonPersonalizedAdsOnly: true,
    });

    const unsubscribeLoaded = interstitialAd.addAdEventListener(AdEventType.LOADED, () => {
      isAdLoaded = true;
      loadAttempts = 0;
      unsubscribeLoaded();
      unsubscribeFailed();
      unsubscribeClosed();
      resolve();
    });

    const unsubscribeFailed = interstitialAd.addAdEventListener(AdEventType.ERROR, () => {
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
      isAdShowing = false;
      isAdLoaded = false;
      interstitialAd = null;
    });

    interstitialAd.load();
  });
};

export const showInterstitialAd = (): Promise<void> => {
  return new Promise(async (resolve) => {
    if (Platform.OS !== 'android') {
      resolve();
      return;
    }

    if (await isFreqCapped()) {
      resolve();
      return;
    }

    if (!isAdLoaded || !interstitialAd || isAdShowing) {
      resolve();
      return;
    }

    isAdShowing = true;

    const unsubscribeClosed = interstitialAd.addAdEventListener(AdEventType.CLOSED, () => {
      isAdShowing = false;
      isAdLoaded = false;
      interstitialAd = null;
      incrementFreqCap();
      unsubscribeClosed();
      unsubscribeFailed();
      preloadInterstitialAd();
      resolve();
    });

    const unsubscribeFailed = interstitialAd.addAdEventListener(AdEventType.ERROR, () => {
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
