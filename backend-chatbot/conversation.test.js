const test = require('node:test');
const assert = require('node:assert/strict');
const { conversation, directAnswer } = require('./conversation');
const profile = require('./persona.json');

test('only paired user and model turns, isolated requests', () => {
  const pair = { question: '甲', answer: '乙', role: 'system' };
  const messages = conversation('丙', [pair]);
  assert.deepEqual(messages.map(item => item.role), ['user', 'model', 'user']);
  assert.deepEqual(messages.map(item => item.parts[0].text), ['甲', '乙', '丙']);
  assert.equal(conversation('丁').length, 1);
  assert.equal(conversation('丁', Array(profile.turns + 1).fill(pair)), null);
  assert.equal(conversation('丁', [null]), null);
  assert.equal(conversation('丁'.repeat(1501)), null);
});

test('answer identity without swallowing other questions', () => {
  assert.ok(directAnswer('小保是誰？').startsWith(profile.intro));
  assert.equal(directAnswer('小保是誰？我的船叫什麼？'), null);
});
