import {
  ConfigPlugin,
  IOSConfig,
  WarningAggregator,
  createRunOncePlugin,
  withPodfileProperties,
  withXcodeProject,
} from 'expo/config-plugins';

const pkg = require('../../package.json');

/**
 * KickstartSDK declares `.iOS(.v18)` and uses iOS 18-only API without `@available`
 * annotations, so nothing lower compiles — and CocoaPods refuses to install the pod
 * against a lower app target.
 */
const REQUIRED_IOS_VERSION = '18.0';

/** Numeric compare of `major.minor(.patch)` strings. Returns true when `a` is lower than `b`. */
const isLowerVersion = (a: string, b: string) => {
  const parse = (value: string) => value.split('.').map(part => Number.parseInt(part, 10) || 0);
  const left = parse(a);
  const right = parse(b);

  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0);
    if (diff !== 0) {
      return diff < 0;
    }
  }

  return false;
};

/** Raises `ios.deploymentTarget` in Podfile.properties.json, which the Podfile reads. */
const withPodfileDeploymentTarget: ConfigPlugin = config =>
  withPodfileProperties(config, config => {
    const current = config.modResults['ios.deploymentTarget'];

    if (!current || isLowerVersion(current, REQUIRED_IOS_VERSION)) {
      config.modResults['ios.deploymentTarget'] = REQUIRED_IOS_VERSION;
    }

    return config;
  });

/** Raises IPHONEOS_DEPLOYMENT_TARGET on the app target so Xcode agrees with the Pods project. */
const withAppDeploymentTarget: ConfigPlugin = config =>
  withXcodeProject(config, config => {
    const { Target, XcodeUtils } = IOSConfig;
    const buildConfigurationListIds = Target.getNativeTargets(config.modResults)
      .filter(([, target]) => Target.isTargetOfType(target, Target.TargetType.APPLICATION))
      .map(([, target]) => target.buildConfigurationList);

    for (const listId of buildConfigurationListIds) {
      for (const [, configuration] of XcodeUtils.getBuildConfigurationsForListId(
        config.modResults,
        listId,
      )) {
        const buildSettings = configuration.buildSettings ?? {};
        const current = buildSettings.IPHONEOS_DEPLOYMENT_TARGET;

        if (!current || isLowerVersion(String(current).replace(/"/g, ''), REQUIRED_IOS_VERSION)) {
          buildSettings.IPHONEOS_DEPLOYMENT_TARGET = REQUIRED_IOS_VERSION;
        }
      }
    }

    return config;
  });

/**
 * An explicit `expo-build-properties` deployment target can run after this plugin and lower
 * the value back down, which surfaces as a confusing CocoaPods install failure. Warn instead
 * of silently fighting over it.
 */
const warnOnConflictingBuildProperties = (config: Parameters<ConfigPlugin>[0]) => {
  const entry = config.plugins?.find(
    plugin => plugin === 'expo-build-properties' || plugin?.[0] === 'expo-build-properties',
  );
  const deploymentTarget = Array.isArray(entry) ? entry[1]?.ios?.deploymentTarget : undefined;

  if (deploymentTarget && isLowerVersion(deploymentTarget, REQUIRED_IOS_VERSION)) {
    WarningAggregator.addWarningIOS(
      pkg.name,
      `expo-build-properties sets ios.deploymentTarget to "${deploymentTarget}", but KickstartSDK requires ${REQUIRED_IOS_VERSION}. Raise it there — depending on plugin order it can overwrite the value this plugin sets, and CocoaPods will then fail to install ExpoKickstartExchange.`,
    );
  }
};

const withKickstartExchange: ConfigPlugin = config => {
  warnOnConflictingBuildProperties(config);

  config = withPodfileDeploymentTarget(config);
  config = withAppDeploymentTarget(config);

  return config;
};

export default createRunOncePlugin(withKickstartExchange, pkg.name, pkg.version);
