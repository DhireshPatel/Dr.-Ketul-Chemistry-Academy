export const ENQUIRY_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'interested', label: 'Interested' },
  { value: 'payment_pending', label: 'Payment Pending' },
  { value: 'payment_verified', label: 'Payment Verified' },
  { value: 'enrolled', label: 'Enrolled' },
  { value: 'not_interested', label: 'Not Interested' },
];

export const STUDENT_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'completed', label: 'Completed' },
  { value: 'suspended', label: 'Suspended' },
];

export const PAYMENT_STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'partial', label: 'Partially Paid' },
  { value: 'paid', label: 'Paid' },
  { value: 'refunded', label: 'Refunded' },
];

export const COURSE_STATUSES = [
  { value: 'available', label: 'Available' },
  { value: 'coming_soon', label: 'Coming Soon' },
];

export const MATERIAL_VISIBILITY = [
  { value: 'enrolled', label: 'Enrolled Students Only' },
  { value: 'public', label: 'Public' },
];

export const CURRENCIES = ['AED', 'INR', 'USD', 'GBP', 'EUR', 'SAR', 'QAR', 'OMR', 'KWD', 'BHD', 'SGD', 'AUD', 'CAD'];

export const TIMEZONES = [
  { value: 'Asia/Dubai', label: 'Dubai / UAE (GST)' },
  { value: 'Asia/Kolkata', label: 'India (IST)' },
  { value: 'Asia/Riyadh', label: 'Saudi Arabia' },
  { value: 'Asia/Qatar', label: 'Qatar' },
  { value: 'Asia/Muscat', label: 'Oman' },
  { value: 'Asia/Kuwait', label: 'Kuwait' },
  { value: 'Asia/Bahrain', label: 'Bahrain' },
  { value: 'Asia/Singapore', label: 'Singapore' },
  { value: 'Europe/London', label: 'United Kingdom' },
  { value: 'America/New_York', label: 'US Eastern' },
  { value: 'America/Los_Angeles', label: 'US Pacific' },
  { value: 'Australia/Sydney', label: 'Sydney' },
  { value: 'UTC', label: 'UTC' },
];

export const ENQUIRY_STATUS_LABEL = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s.value, s.label]));
export const STUDENT_STATUS_LABEL = Object.fromEntries(STUDENT_STATUSES.map((s) => [s.value, s.label]));
export const PAYMENT_STATUS_LABEL = Object.fromEntries(PAYMENT_STATUSES.map((s) => [s.value, s.label]));

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/courses', label: 'Courses' },
  { href: '/live-classes', label: 'Live Classes' },
  { href: '/study-material', label: 'Study Material' },
  { href: '/contact', label: 'Contact' },
];
