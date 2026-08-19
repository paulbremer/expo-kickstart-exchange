require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

# `spm_dependency` is defined by React Native's CocoaPods scripts. An app's Podfile already
# loads them, but requiring the file here keeps this podspec self-sufficient.
react_native_path = File.dirname(`node --print "require.resolve('react-native/package.json')"`.strip)
require File.join(react_native_path, 'scripts/react_native_pods')

Pod::Spec.new do |s|
  s.name           = 'ExpoKickstartExchange'
  s.version        = package['version']
  s.summary        = package['description']
  s.description    = package['description']
  s.license        = package['license']
  s.author         = package['author']
  s.homepage       = package['homepage']
  # KickstartSDK is iOS 18+ only, so this pod is too. CocoaPods fails installation if the
  # app's own deployment target is lower than this — the bundled config plugin raises it.
  s.platforms      = { :ios => '18.0' }
  s.swift_version  = '5.9'
  s.source         = { git: 'https://github.com/paulbremer/expo-kickstart-exchange.git', tag: "v#{s.version}" }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  spm_dependency(s,
    url: 'https://github.com/twostraws/KickstartSDK.git',
    requirement: { kind: 'upToNextMajorVersion', minimumVersion: '0.5.0' },
    products: ['KickstartExchange']
  )

  s.source_files = '**/*.swift'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }
end
