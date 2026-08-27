const { withProjectBuildGradle } = require('@expo/config-plugins');

module.exports = function withKotlinCompilerFlags(config) {
  return withProjectBuildGradle(config, (config) => {
    if (config.modResults.language === 'groovy') {
      const contents = config.modResults.contents;
      if (!contents.includes('-Xskip-metadata-version-check')) {
        config.modResults.contents += `\nsubprojects {\n  tasks.withType(org.jetbrains.kotlin.gradle.tasks.KotlinCompile).configureEach {\n    kotlinOptions {\n      freeCompilerArgs += ["-Xskip-metadata-version-check"]\n    }\n  }\n}\n`;
      }
    }
    return config;
  });
};
