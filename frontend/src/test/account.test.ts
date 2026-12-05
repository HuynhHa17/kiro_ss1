import { describe, expect, it } from 'vitest'
import { validateAccount } from '../lib/validation'

describe('validateAccount', () => {
  it('sign-in only needs a valid email and a password', () => {
    expect(validateAccount({ name: '', email: 'a@b.co', password: 'x' }, 'login')).toEqual({})
    expect(validateAccount({ name: '', email: 'nope', password: '' }, 'login')).toEqual({
      email: 'Enter a valid email address.', password: 'Enter your password.',
    })
  })

  it('registration needs a name and an 8+ character password', () => {
    expect(validateAccount({ name: ' ', email: 'a@b.co', password: 'short' }, 'register')).toEqual({
      name: 'Enter your name.', password: 'Use at least 8 characters.',
    })
    expect(validateAccount({ name: 'An', email: 'a@b.co', password: 'longenough' }, 'register')).toEqual({})
  })
})
