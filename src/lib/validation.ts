export const isEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim());
export const isIndianPhone = (v: string): boolean => /^(\+91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/\s|-/g, ''));
export const isPincode = (v: string): boolean => /^[1-9][0-9]{5}$/.test(v.trim());
export const isStrongEnough = (v: string): boolean => v.length >= 8;
export const required = (v: string): boolean => v.trim().length > 0;

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Jammu & Kashmir', 'Ladakh',
  'Puducherry', 'Chandigarh', 'Andaman & Nicobar Islands', 'Dadra & Nagar Haveli and Daman & Diu', 'Lakshadweep',
];

/** Lightweight, non-cryptographic hash. Demo mode only - real auth uses Supabase/bcrypt server side. */
export const demoHash = (value: string): string => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) { h ^= value.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `demo$${(h >>> 0).toString(36)}$${value.length}`;
};
