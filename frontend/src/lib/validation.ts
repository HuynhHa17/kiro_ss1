export interface CheckoutForm {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
}

export type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const PHONE = /^\+?[0-9 .-]{8,15}$/

export function validateCheckout(f: CheckoutForm): CheckoutErrors {
  const e: CheckoutErrors = {}
  if (!f.customer_name.trim()) e.customer_name = 'Please enter your name.'
  if (!f.customer_phone.trim()) e.customer_phone = 'Please enter your phone number.'
  else if (!PHONE.test(f.customer_phone.trim())) e.customer_phone = 'Please enter a valid phone number.'
  if (!f.customer_email.trim()) e.customer_email = 'Please enter your email.'
  else if (!EMAIL.test(f.customer_email.trim())) e.customer_email = 'Please enter a valid email address.'
  if (!f.customer_address.trim()) e.customer_address = 'Please enter your delivery address.'
  return e
}

export interface ProductForm {
  name: string
  category: string
  grade: string
  battery: string
  price: string
  stock: string
  description: string
  photo: string
}

export type ProductErrors = Partial<Record<keyof ProductForm, string>>

const isInt = (s: string) => /^\d+$/.test(s.trim())

export function validateProduct(f: ProductForm): ProductErrors {
  const e: ProductErrors = {}
  if (!f.name.trim()) e.name = 'Name is required.'
  if (!f.category) e.category = 'Pick a category.'
  if (!f.grade) e.grade = 'Pick a grade.'
  if (!isInt(f.battery) || +f.battery > 100) e.battery = 'Battery must be a whole number from 0 to 100.'
  if (!isInt(f.price)) e.price = 'Price must be a whole number of VND, 0 or more.'
  if (!isInt(f.stock)) e.stock = 'Stock must be a whole number, 0 or more.'
  return e
}

export interface AccountForm {
  name: string
  email: string
  password: string
}

export type AccountErrors = Partial<Record<keyof AccountForm, string>>

export const MIN_PASSWORD = 8

/** `register` also checks the name and password length; sign-in only needs both fields filled. */
export function validateAccount(f: AccountForm, mode: 'login' | 'register'): AccountErrors {
  const e: AccountErrors = {}
  if (mode === 'register' && !f.name.trim()) e.name = 'Enter your name.'
  if (!f.email.trim()) e.email = 'Enter your email.'
  else if (!EMAIL.test(f.email.trim())) e.email = 'Enter a valid email address.'
  if (!f.password) e.password = 'Enter your password.'
  else if (mode === 'register' && f.password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters.`
  return e
}
