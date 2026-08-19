import type { StyleProp, ViewStyle } from 'react-native';

export type KickstartBannerAdProps = {
  /**
   * Exchange API key from https://exchange.kickstart.tools.
   * Pass 'preview' in a debug build or the simulator to render the sample advert
   * without an account (it shows nothing in release builds).
   *
   * May be undefined — for example when it comes from `process.env` or remote config —
   * in which case the banner renders nothing instead of asking Exchange for an advert.
   */
  apiKey: string | undefined;
  /** Card corners. The advertised app icon keeps its own rounding either way. */
  cornerStyle?: 'square' | 'rounded';
  /**
   * Appearance the card renders with. Defaults to 'system' (the device setting).
   * Pass 'dark' in an app that draws its own dark UI regardless of the device setting.
   */
  colorScheme?: 'system' | 'light' | 'dark';
  /** One point wide card border. Omit for no stroke. */
  strokeColor?: string;
  /** Text color of the App Store action button. */
  actionTextColor?: string;
  /** Background color of the ad disclosure button. */
  disclosureBackgroundColor?: string;
  style?: StyleProp<ViewStyle>;
};
