import { expect, test } from 'vitest';
import { sentenceCase } from '../src/lib/sentence-case';

test.each([
  [
    'our production crm files its own bugs now',
    'Our production CRM files its own bugs now',
  ],
  [
    'one $50 server. managed would cost more',
    'One $50 server. Managed would cost more',
  ],
  ['js recap', 'JS recap'],
  ['when i’m done, i write', 'When I’m done, I write'],
  ['keep mysql/mariadb rows', 'Keep MySQL/MariaDB rows'],
  ['me@brick.dev builds quickly', 'Me@brick.dev builds quickly'],
  ['the side effect was small', 'The side effect was small'],
  ['347 ms to 3 ms: what changed', '347 ms to 3 ms: what changed'],
])('%s', (input, output) => expect(sentenceCase(input)).toBe(output));
