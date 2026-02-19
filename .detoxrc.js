/** @type {import('detox').DetoxConfig} */
module.exports = {
  testRunner: {
    args: {
      '$0': 'jest',
      config: 'e2e/jest.config.js',
    },
    jest: {
      setupTimeout: 120000,
    },
  },
  
  apps: {
    // iOS Debug
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/SeuApp.app',
      build: 'xcodebuild -workspace ios/SeuApp.xcworkspace -scheme SeuApp -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
    // iOS Release
    'ios.release': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Release-iphonesimulator/SeuApp.app',
      build: 'xcodebuild -workspace ios/SeuApp.xcworkspace -scheme SeuApp -configuration Release -sdk iphonesimulator -derivedDataPath ios/build',
    },
    // Android Debug
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
      reversePorts: [8081],
    },
    // Android Release
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      build: 'cd android && ./gradlew assembleRelease assembleAndroidTest -DtestBuildType=release',
    },
  },
  
  devices: {
    // iOS Simulators
    simulator: {
      type: 'ios.simulator',
      device: {
        type: 'iPhone 15',
      },
    },
    'simulator.iphone14': {
      type: 'ios.simulator',
      device: {
        type: 'iPhone 14',
      },
    },
    'simulator.ipad': {
      type: 'ios.simulator',
      device: {
        type: 'iPad Pro (12.9-inch) (6th generation)',
      },
    },
    // Android Emulators
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'Pixel_6_API_33',
      },
    },
    // Dispositivos físicos Android conectados
    attached: {
      type: 'android.attached',
      device: {
        adbName: '.*',
      },
    },
  },
  
  configurations: {
    // iOS
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug',
    },
    'ios.sim.release': {
      device: 'simulator',
      app: 'ios.release',
    },
    'ios.ipad.debug': {
      device: 'simulator.ipad',
      app: 'ios.debug',
    },
    // Android
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug',
    },
    'android.emu.release': {
      device: 'emulator',
      app: 'android.release',
    },
    'android.att.debug': {
      device: 'attached',
      app: 'android.debug',
    },
  },
  
  // Configurações de comportamento
  behavior: {
    init: {
      exposeGlobals: true,
    },
  },
  
  // Configurações de artifacts (screenshots, logs, videos)
  artifacts: {
    rootDir: './e2e/artifacts',
    plugins: {
      screenshot: {
        enabled: true,
        shouldTakeAutomaticSnapshots: true,
        keepOnlyFailedTestsArtifacts: true,
        takeWhen: {
          testStart: false,
          testDone: true,
        },
      },
      video: {
        enabled: true,
        keepOnlyFailedTestsArtifacts: true,
      },
      log: {
        enabled: true,
        keepOnlyFailedTestsArtifacts: false,
      },
      uiHierarchy: 'enabled',
    },
  },
};
