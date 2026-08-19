import { requireNativeView } from 'expo';

import type { KickstartBannerAdProps } from './KickstartBannerAd.types';

const NativeView = requireNativeView<KickstartBannerAdProps>('ExpoKickstartExchange');

/**
 * Kickstart Exchange banner advert. The card measures its own height, so give it
 * a width (or let it stretch) and leave the height alone.
 */
// An empty key makes the native view render nothing, which is what we want while the key
// is still missing rather than a failed advert request.
const KickstartBannerAd = ({ apiKey, ...props }: KickstartBannerAdProps) => (
  <NativeView apiKey={apiKey ?? ''} {...props} />
);

export default KickstartBannerAd;
