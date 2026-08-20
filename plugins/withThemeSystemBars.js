const { withAndroidStyles, AndroidConfig } = require('@expo/config-plugins');

/**
 * Fixes the Android 3-button navigation bar overlaying the UI.
 *
 * Expo sets `android:navigationBarColor` to transparent and, on Android 15+,
 * edge-to-edge is enforced, so the system nav buttons render on top of app
 * content. Here we:
 *
 *  - paint the navigation bar with the theme background color (the
 *    `splashscreen_background` color already flips #FBFBF3 / #121206 per mode),
 *  - opt out of Android 15 edge-to-edge so the nav bar becomes a solid,
 *    non-overlapping strip (classic behavior) instead of an overlay.
 */

const { getAppThemeGroup } = AndroidConfig.Styles;

function setNavigationBarStyles(config) {
  return withAndroidStyles(config, (config) => {
    let styles = config.modResults;
    styles = AndroidConfig.Styles.assignStylesValue(styles, {
      add: true,
      name: 'android:navigationBarColor',
      value: '@color/splashscreen_background',
      parent: getAppThemeGroup(),
    });
    styles = AndroidConfig.Styles.assignStylesValue(styles, {
      add: true,
      name: 'android:windowOptOutEdgeToEdgeEnforcement',
      value: 'true',
      parent: getAppThemeGroup(),
    });
    config.modResults = styles;
    return config;
  });
}

module.exports = function withThemeSystemBars(config) {
  return setNavigationBarStyles(config);
};