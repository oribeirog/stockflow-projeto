import type { AuthorizedIssuer } from '../../../shared/licensing';
export interface LicenseBuildProfile {
  readonly kind: 'development' | 'isolated-test' | 'commercial';
  readonly enforcement: 'preparation' | 'enforced';
  readonly issuers: readonly AuthorizedIssuer[];
  readonly provenance: readonly unknown[];
}
// Only the trusted BUILD step replaces this compiled module. No runtime switches.
export const LICENSE_BUILD_PROFILE: LicenseBuildProfile = Object.freeze({
  kind: 'development',
  enforcement: 'preparation',
  issuers: Object.freeze([]),
  provenance: Object.freeze([]),
});
