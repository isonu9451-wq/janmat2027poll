import test from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICTS, findDistrict } from '../config/districts.ts';
import {
  MIN_DISTRICT_SAMPLE,
  allocatePercentagesTenths,
  buildDistrictDetail,
  buildDistrictSummary,
  computeLeaderboard,
  computePartyLeadCounts,
  buildVoteShareData,
  getTopDistrictsByVotes,
} from './pollMath.ts';

test('all 75 UP districts are present with unique slugs and valid regions', () => {
  assert.equal(DISTRICTS.length, 75);
  const slugs = new Set(DISTRICTS.map((d) => d.slug));
  assert.equal(slugs.size, 75);
  assert.ok(findDistrict('Lucknow'));
  assert.ok(findDistrict('Gautam Buddha Nagar'));
  assert.ok(findDistrict('Prayagraj'));
  assert.ok(findDistrict('Sant Kabir Nagar'));
});

test('allocatePercentagesTenths always sums to exactly 100.0%', () => {
  const cases = [
    [10, 10, 10, 10, 10, 10],
    [112, 98, 34, 22, 18, 12],
    [1, 1, 1, 0, 0, 0],
    [49, 1, 0, 0, 0, 0],
  ];
  for (const counts of cases) {
    const pcts = allocatePercentagesTenths(counts);
    const total = Number(pcts.reduce((a, b) => a + b, 0).toFixed(1));
    assert.equal(total, 100.0);
  }
});

test('computeLeaderboard ranks dynamically by verified + baseline total', () => {
  const verified = {
    'akhilesh-yadav': 100,
    'yogi-adityanath': 500,
  };
  const baseline = {
    'akhilesh-yadav': 100,
    'yogi-adityanath': 200,
  };
  const board = computeLeaderboard(verified, baseline);
  assert.equal(board[0].candidate.id, 'yogi-adityanath');
  assert.equal(board[0].rank, 1);
  assert.equal(board[0].totalVotes, 700);
  assert.equal(board[1].candidate.id, 'akhilesh-yadav');
  assert.equal(board[1].rank, 2);
});

test('small-sample rule hides leader and percentages when district votes < 50', () => {
  const ayodhya = findDistrict('Ayodhya')!;
  const underThreshold = buildDistrictSummary(ayodhya, {
    'akhilesh-yadav': 20,
    'yogi-adityanath': MIN_DISTRICT_SAMPLE - 21,
  });
  assert.equal(underThreshold.total, 49);
  assert.equal(underThreshold.hasEnoughData, false);
  assert.equal(underThreshold.leader, null);

  const detailUnder = buildDistrictDetail(ayodhya, {
    'akhilesh-yadav': 20,
    'yogi-adityanath': 29,
  });
  assert.equal(detailUnder.hasEnoughData, false);
  assert.ok(detailUnder.breakdown.every((b) => b.percentage === 0));

  const atThreshold = buildDistrictSummary(ayodhya, {
    'akhilesh-yadav': 20,
    'yogi-adityanath': 30,
  });
  assert.equal(atThreshold.total, 50);
  assert.equal(atThreshold.hasEnoughData, true);
  assert.equal(atThreshold.leader?.candidateId, 'yogi-adityanath');
  assert.equal(atThreshold.leader?.percentage, 60);

  const detailAt = buildDistrictDetail(ayodhya, {
    'akhilesh-yadav': 20,
    'yogi-adityanath': 30,
  });
  assert.equal(detailAt.hasEnoughData, true);
  const pctSum = Number(detailAt.breakdown.reduce((acc, b) => acc + b.percentage, 0).toFixed(1));
  assert.equal(pctSum, 100.0);

  const leads = computePartyLeadCounts([underThreshold, atThreshold]);
  assert.equal(leads.length, 1);
  assert.equal(leads[0].party, 'BJP');
  assert.equal(leads[0].count, 1);
});

test('getTopDistrictsByVotes returns top N districts sorted by total votes descending', () => {
  const lucknow = buildDistrictSummary(findDistrict('Lucknow')!, { 'akhilesh-yadav': 300 });
  const varanasi = buildDistrictSummary(findDistrict('Varanasi')!, { 'yogi-adityanath': 450 });
  const agra = buildDistrictSummary(findDistrict('Agra')!, { mayawati: 120 });
  const kanpur = buildDistrictSummary(findDistrict('Kanpur Nagar')!, { 'akhilesh-yadav': 250 });

  const top3 = getTopDistrictsByVotes([lucknow, agra, varanasi, kanpur], 3);
  assert.deepEqual(
    top3.map((d) => d.district),
    ['Varanasi', 'Lucknow', 'Kanpur Nagar']
  );
});

test('buildVoteShareData returns Janmat share copy without candidate or personal details', () => {
  const enShare = buildVoteShareData('en', 'https://janmat.example/');
  assert.equal(enShare.title, 'Janmat');
  assert.equal(enShare.url, 'https://janmat.example/');
  assert.ok(enShare.text.includes('Janmat'));
  assert.ok(!enShare.text.includes('Akhilesh'));
  assert.ok(!enShare.text.includes('Yogi'));

  const hiShare = buildVoteShareData('hi', 'https://janmat.example/');
  assert.equal(hiShare.title, 'Janmat');
  assert.ok(hiShare.text.includes('जनमत'));
  assert.ok(!hiShare.text.includes('अखिलेश'));
});

