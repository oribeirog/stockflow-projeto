import type { AuthorizedIssuer } from '../../../shared/licensing';
import { LICENSE_BUILD_PROFILE } from './build-profile';

// D.3 must provision reviewed PUBLIC SPKI keys here. Empty means deny all issuers.
// Never load trust anchors from a license, writable profile, environment or renderer.
export const AUTHORIZED_LICENSE_ISSUERS: readonly AuthorizedIssuer[] =
  LICENSE_BUILD_PROFILE.issuers;
