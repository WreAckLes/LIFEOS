import test from 'node:test';
import assert from 'node:assert/strict';
import { filterOpportunities, matchScore, nextStepFor } from '../src/career.js';

const opportunities = [
  { t: 'Graduate Analyst', o: 'Civic Bank', lo: 'Johannesburg', ty: 'Graduate programme', s: ['SQL', 'Excel'] },
  { t: 'Cloud Intern', o: 'Nimbus', lo: 'Pretoria', ty: 'Internship', s: ['Linux'] },
];

test('match score is case-insensitive and rounded', () => {
  assert.equal(matchScore(['sql', 'Excel'], ['SQL', 'Excel', 'Python']), 67);
});

test('match score handles an empty requirement list', () => {
  assert.equal(matchScore(['SQL'], []), 0);
});

test('filters opportunities by type and searchable fields', () => {
  assert.deepEqual(filterOpportunities(opportunities, { query: 'johannesburg', type: 'Graduate programme' }), [opportunities[0]]);
  assert.deepEqual(filterOpportunities(opportunities, { query: 'not found' }), []);
});

test('application statuses have an actionable next step', () => {
  assert.match(nextStepFor('Applied'), /follow-up/i);
});
