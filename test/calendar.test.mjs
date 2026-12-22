import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCalendar, compareWithPrevious } from '../src/calendar.mjs';

// Shaped like GitHub's markup: each day cell has a date, an id and a shade level; its tooltip carries the count.
const cell = (date, id, level) =>
  `<td tabindex="0" data-ix="1" style="width: 11px" data-date="${date}" id="${id}" data-level="${level}" role="gridcell" class="ContributionCalendar-day"></td>`;
const tip = (id, text) =>
  `<tool-tip style="pointer-events: none;" id="tooltip-${id}" for="${id}" popover="manual" class="sr-only position-absolute">${text}</tool-tip>`;

test('parseCalendar reads counts, including singular and zero days', () => {
  const html =
    cell('2026-10-04', 'd0', 1) + cell('2026-10-05', 'd1', 0) + cell('2026-10-06', 'd2', 3) +
    tip('d0', '1 contribution on October 4th.') + tip('d1', 'No contributions on October 5th.') + tip('d2', '12 contributions on October 6th.');
  assert.deepEqual(parseCalendar(html), [['2026-10-04', 1], ['2026-10-05', 0], ['2026-10-06', 12]]);
});

test('parseCalendar ignores legend cells, which have no date', () => {
  const html = cell('2026-10-04', 'd0', 2) + tip('d0', '5 contributions on October 4th.') +
    '<td class="ContributionCalendar-day" data-level="4"></td>';
  assert.deepEqual(parseCalendar(html), [['2026-10-04', 5]]);
});

test('parseCalendar refuses a day whose count is missing instead of calling it zero', () => {
  const html = cell('2026-10-04', 'd0', 2) + cell('2026-10-05', 'd1', 0) + tip('d1', 'No contributions on October 5th.');
  assert.throws(() => parseCalendar(html), /no readable count for 2026-10-04/);
});

test('parseCalendar refuses tooltip text it does not recognise', () => {
  const html = cell('2026-10-04', 'd0', 1) + tip('d0', 'Loading activity…');
  assert.throws(() => parseCalendar(html), /no readable count for 2026-10-04/);
});

test('parseCalendar refuses a shaded day that reads as zero, and the reverse', () => {
  assert.throws(() => parseCalendar(cell('2026-10-04', 'd0', 2) + tip('d0', 'No contributions on October 4th.')), /2026-10-04 is shaded/);
  assert.throws(() => parseCalendar(cell('2026-10-04', 'd0', 0) + tip('d0', '3 contributions on October 4th.')), /2026-10-04 is shaded/);
});

test('compareWithPrevious accepts growth and small corrections', () => {
  const before = [['2026-12-20', 10], ['2026-12-21', 5], ['2026-12-22', 1]];
  assert.equal(compareWithPrevious(before, [['2026-12-20', 10], ['2026-12-21', 5], ['2026-12-22', 9]]).ok, true);
  assert.equal(compareWithPrevious(before, [['2026-12-20', 9], ['2026-12-21', 5], ['2026-12-22', 1]]).ok, true);
});

test('compareWithPrevious flags a calendar that suddenly reads empty or far lower', () => {
  const before = [['2026-12-20', 10], ['2026-12-21', 5], ['2026-12-22', 1]];
  const empty = compareWithPrevious(before, [['2026-12-20', 0], ['2026-12-21', 0], ['2026-12-22', 0]]);
  assert.equal(empty.ok, false);
  assert.match(empty.reason, /from 16 to 0/);
  assert.equal(compareWithPrevious(before, [['2026-12-20', 4], ['2026-12-21', 2], ['2026-12-22', 1]]).ok, false);
});

test('compareWithPrevious accepts anything when there is no earlier data', () => {
  assert.equal(compareWithPrevious([], [['2026-12-22', 0]]).ok, true);
  assert.equal(compareWithPrevious([['2026-12-22', 0]], [['2026-12-22', 0]]).ok, true);
});
