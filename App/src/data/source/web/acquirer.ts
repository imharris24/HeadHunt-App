/**
 * Wires the hidden WebView into the scan store's acquisition runner.
 */

import { beginFetch } from './webViewBridge';
import type { AcquisitionRunner } from '../../../store/scanStore';

export function makeWebViewAcquirer(): AcquisitionRunner {
  return (input) => beginFetch(input);
}