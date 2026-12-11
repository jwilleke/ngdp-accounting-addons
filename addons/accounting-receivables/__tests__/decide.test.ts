/**
 * The permission decision when ngdpbase has no decision point (#92): a refusal that names no policy.
 * ngdpbase-types 5.54.0 requires `policyIds` on every Decision; an empty list says no policy decided,
 * as ngdpbase's own no-decision-point refusal does (contactAccess.ts), and the refusal itself is unchanged.
 */
import { describe, expect, test } from 'vitest';
import { decideWith } from '../index.js';

describe('decideWith', () => {
  test('refuses, names no policy, and keeps its reason when there is no decision point', async () => {
    for (const none of [null, undefined]) {
      expect(await decideWith(none)(null, { action: 'account-read' })).toEqual({ permit: false, applicable: false, reason: 'no_decision_point', policyIds: [] });
    }
  });

  test("returns the decision point's own decision untouched when there is one", async () => {
    const decision = { permit: true, applicable: true, reason: 'policy_allow', policyIds: ['p1'] };
    const asked: unknown[] = [];
    const pdp = { decide: async (subject: unknown, request: { action: string }) => { asked.push([subject, request]); return decision; } };
    expect(await decideWith(pdp)('who', { action: 'account-read' })).toBe(decision);
    expect(asked).toEqual([['who', { action: 'account-read' }]]);
  });
});
