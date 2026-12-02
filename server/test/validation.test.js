import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isPositiveId,
  isTicketStatus,
  normalizeTicketTitle,
  parseRouteId,
} from '../validation.js';

test('название очищается от пробелов по краям', () => {
  assert.equal(normalizeTicketTitle('  Нет сети  '), 'Нет сети');
});

test('короткое название, пустая строка и число отклоняются', () => {
  assert.equal(normalizeTicketTitle(' АБ '), null);
  assert.equal(normalizeTicketTitle('   '), null);
  assert.equal(normalizeTicketTitle(123), null);
});

test('название принимается на границах 3 и 100 символов', () => {
  assert.equal(normalizeTicketTitle('АБВ'), 'АБВ');
  assert.equal(normalizeTicketTitle('А'.repeat(100)), 'А'.repeat(100));
  assert.equal(normalizeTicketTitle('А'.repeat(101)), null);
});

test('статус ограничен значениями open и closed', () => {
  assert.equal(isTicketStatus('open'), true);
  assert.equal(isTicketStatus('closed'), true);
  assert.equal(isTicketStatus('pending'), false);
  assert.equal(isTicketStatus(undefined), false);
});

test('категория передаётся положительным целым числом', () => {
  assert.equal(isPositiveId(3), true);
  assert.equal(isPositiveId('3'), false);
  assert.equal(isPositiveId(0), false);
  assert.equal(isPositiveId(1.5), false);
});

test('ID из URL преобразуется в допустимое целое число', () => {
  assert.equal(parseRouteId('42'), 42);
  assert.equal(parseRouteId('0'), null);
  assert.equal(parseRouteId('1.5'), null);
  assert.equal(parseRouteId('2147483648'), null);
});
