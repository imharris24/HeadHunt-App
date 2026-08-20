const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Ensures android:usesCleartextTraffic="true" on the <application> element.
 *
 * HeadHunt audits arbitrary pages over HTTP(S) in an on-device WebView, so the
 * Android manifest must permit cleartext traffic. The app.json schema no longer
 * accepts the `android.usesCleartextTraffic` field directly (SDK 57), so we set
 * the manifest attribute via a config plugin instead.
 */
module.exports = function withCleartextTraffic(config) {
  return withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (application) {
      application.$['android:usesCleartextTraffic'] = 'true';
    }
    return config;
  });
};