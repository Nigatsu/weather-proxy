import { describe, expect, it } from 'vitest';
import { createPropertySchema } from '@properties/dto/create-property.schema';

describe('createPropertySchema', () => {
  const valid = {
    city: 'Fountain Hills',
    street: '15528 E Golden Eagle Blvd',
    state: 'az',
    zipCode: '85268',
  };

  it('accepts valid input and upper-cases state', () => {
    const parsed = createPropertySchema.parse(valid);
    expect(parsed.state).toBe('AZ');
  });

  it('rejects non-5-digit zip', () => {
    const res = createPropertySchema.safeParse({ ...valid, zipCode: '1234' });
    expect(res.success).toBe(false);
  });

  it('rejects non-2-letter state', () => {
    const res = createPropertySchema.safeParse({ ...valid, state: 'Arizona' });
    expect(res.success).toBe(false);
  });

  it('rejects blank city', () => {
    const res = createPropertySchema.safeParse({ ...valid, city: '  ' });
    expect(res.success).toBe(false);
  });
});
