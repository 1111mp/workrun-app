import { envValidationSchema } from './env.validation';

const production = {
  NODE_ENV: 'production',
  MONGODB_URI: 'mongodb://localhost/test',
};
const exampleSecret = 'example-only-secret-do-not-use-in-production-32';

it.each([
  undefined,
  '',
  ' '.repeat(40),
  'a'.repeat(31),
  ` ${'a'.repeat(31)} `,
  exampleSecret,
  ` ${exampleSecret} `,
])('rejects an unsafe production authentication secret (%j)', (secret) => {
  const result = envValidationSchema.safeParse({
    ...production,
    BETTER_AUTH_SECRET: secret,
  });
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ path: ['BETTER_AUTH_SECRET'] }),
      ]),
    );
  }
});

it('accepts a private production secret without changing its value', () => {
  const secret = 'fixture-private-secret-0123456789abcdef';
  const result = envValidationSchema.parse({
    ...production,
    BETTER_AUTH_SECRET: secret,
  });
  expect(result.BETTER_AUTH_SECRET).toBe(secret);
});

it.each(['development', 'test'])(
  'preserves the local default secret in %s',
  (environment) => {
    const result = envValidationSchema.parse({
      ...production,
      NODE_ENV: environment,
    });
    expect(result.BETTER_AUTH_SECRET).toBe(exampleSecret);
  },
);
