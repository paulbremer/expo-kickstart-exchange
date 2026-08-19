import type { KickstartBannerAdProps } from './KickstartBannerAd.types';

/**
 * Kickstart Exchange is an Apple-platform service, so the banner renders nothing
 * on Android and web.
 */
const KickstartBannerAd = (_props: KickstartBannerAdProps) => null;

export default KickstartBannerAd;
