import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BENEFIT_MODULES,
  DEFAULT_PRODUCT_CONFIG,
  EDUCATIONAL_ARTICLES,
  FAQ_ITEMS,
  INGREDIENT_SLOTS,
  USAGE_STEPS,
  evaluateQuizAlignment,
  validateInquiryForm,
  validateNewsletterEmail,
} from './oralCare';

test('evaluateQuizAlignment maps preferences cleanly to AquaSalivacare without medical diagnosis', () => {
  const result = evaluateQuizAlignment(
    {
      priority: 'gentle',
      intensity: 'mild',
      sensitivity: 'alcohol-free',
      cadence: 'twice-daily',
    },
    DEFAULT_PRODUCT_CONFIG
  );

  assert.match(result.headline, /AquaSalivacare/);
  assert.equal(result.alignmentPoints.length, 3);
  assert.match(result.disclaimer, /does not diagnose/i);
});

test('oralCare copy contains zero editable/placeholder labels', () => {
  const serialized = JSON.stringify({
    DEFAULT_PRODUCT_CONFIG,
    BENEFIT_MODULES,
    INGREDIENT_SLOTS,
    USAGE_STEPS,
    FAQ_ITEMS,
  });
  assert.equal(/editable/i.test(serialized), false);
  assert.equal(/\[placeholder/i.test(serialized), false);
});

test('educational hub has all 10 articles and FAQ has all 15 questions', () => {
  assert.equal(EDUCATIONAL_ARTICLES.length, 10);
  assert.equal(FAQ_ITEMS.length, 15);
});

test('newsletter and inquiry validators enforce clean required inputs', () => {
  assert.equal(validateNewsletterEmail('').valid, false);
  assert.equal(validateNewsletterEmail('not-an-email').valid, false);
  assert.equal(validateNewsletterEmail('reader@example.com').valid, true);

  assert.equal(
    validateInquiryForm({
      name: '',
      email: 'reader@example.com',
      inquiryType: 'Retail',
      message: 'Where can I buy?',
    }).valid,
    false
  );
  assert.equal(
    validateInquiryForm({
      name: 'Alex',
      email: 'reader@example.com',
      inquiryType: 'Retail Availability',
      message: 'Checking local stockists.',
    }).valid,
    true
  );
});
