import { showSample } from '../../../../utils/sampleMode.js';

/*
 * The note while the parent home loads. Figma names its two sample wards; a signed-in parent never reads those names, whatever the
 * URL says (`?state=loading` included): only showSample() may draw them (`?demo=1`, Site copy preview, a signed-out demo session).
 */
export const parentLoadingText = (search) =>
  showSample(search) ? 'Getting Abena and Elliot’s updates' : 'Getting your wards’ updates';
