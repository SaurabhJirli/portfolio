/**
 * Global site constants.
 *
 * These values are intentionally public — they end up in metadata, the sitemap
 * and the RSS feed — so they are plain constants rather than environment
 * variables. Every URL and contact address that appears in more than one place
 * lives here so it can be changed in a single edit.
 *
 * All values were moved verbatim from existing repository content. Nothing here
 * is new information.
 */

/** Canonical origin. No trailing slash. */
export const SITE_URL = "https://saurabhjirli.dev";

/** Site name, used in metadata and structured data. */
export const SITE_NAME = "Saurabh Jirli";

/** Default document locale for metadata. */
export const SITE_LOCALE = "en_US";

/** Default document title. Shared by `metadata` and `openGraph`. */
export const SITE_TITLE = "Saurabh Jirli — Software Engineer";

/** Default meta description. Shared by `metadata` and `openGraph`. */
export const SITE_DESCRIPTION =
  "Portfolio of Saurabh Jirli — a software engineer building backend services, data pipelines, and IoT systems at Touchcore Systems, Pune.";

/** Open Graph image, resolved against the canonical origin. */
export const SITE_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

/** Contact address, without the `mailto:` scheme. */
export const SITE_EMAIL = "csaurabhrj2001@gmail.com";

/** Contact address as a link target. */
export const SITE_EMAIL_HREF = `mailto:${SITE_EMAIL}`;

/** GitHub profile. */
export const SITE_GITHUB_URL = "https://github.com/SaurabhJirli";

/** LinkedIn profile. */
export const SITE_LINKEDIN_URL = "https://www.linkedin.com/in/saurabhrjirli/";

/** X / Twitter handle, including the leading `@`. */
export const SITE_X_HANDLE = "@saurabhjirli";

/** WhatsApp deep link with a pre-filled opening message. */
export const SITE_WHATSAPP_HREF =
  "https://wa.me/919482072443?text=Hi%20Saurabh%2C%20I%20came%20across%20your%20portfolio%20and%20wanted%20to%20connect.";
