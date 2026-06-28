// Mock data standing in for a backend. Shape is designed so a real API
// response could drop in without changing consuming components.

export const DOMAINS = [
  { id: 'consumer', label: 'Consumer Complaint', statute: 'Consumer Protection Act, 2019' },
  { id: 'tenancy', label: 'Tenancy Dispute', statute: 'Model Tenancy Act / State Rent Acts' },
  { id: 'insurance', label: 'Insurance Claim', statute: 'IRDAI Regulations' },
  { id: 'challan', label: 'Traffic Challan', statute: 'Motor Vehicles Act, 1988' },
  { id: 'employment', label: 'Employment & Wages', statute: 'Industrial Relations Code, 2020' },
  { id: 'fir', label: 'FIR / Crime Report', statute: 'BNSS, 2023' },
  { id: 'dv', label: 'Domestic Violence', statute: 'PWDV Act, 2005' },
  { id: 'family', label: 'Family Law', statute: 'Hindu Marriage Act / eCourts' },
];

export const STATUS = {
  DRAFT: 'draft',
  REVIEW: 'in_review',
  SENT: 'sent',
  RESOLVED: 'resolved',
};

export const mockDocuments = [
  {
    id: 'NYA-2026-04471',
    title: 'Legal Notice — Defective Refrigerator',
    domain: 'consumer',
    status: STATUS.SENT,
    updatedAt: '2026-06-28T10:12:00',
    recipient: 'Skyline Retail Pvt. Ltd.',
    summary: 'Demand notice for replacement/refund of a refrigerator with a manufacturing defect, invoice #SR-88213, within warranty.',
    body: [
      'That my client purchased a refrigerator on 14.03.2026 bearing invoice #SR-88213,',
      'which developed a manufacturing defect within the warranty period of 12 months.',
      'Whereas repeated service requests have gone unanswered for 47 days.',
      'You are hereby called upon to replace the unit or refund the full amount within 15 days of receipt of this notice, failing which my client shall be constrained to approach the District Consumer Disputes Redressal Commission without further reference to you.',
    ],
  },
  {
    id: 'NYA-2026-04512',
    title: 'Security Deposit Recovery Notice',
    domain: 'tenancy',
    status: STATUS.REVIEW,
    updatedAt: '2026-06-27T16:40:00',
    recipient: 'Mr. R. Subramaniam (Landlord)',
    summary: 'Demand for return of ₹1,80,000 security deposit withheld after vacating premises on 30.05.2026.',
    body: [
      'That my client vacated the premises at Flat 4B, Lakeview Apartments on 30.05.2026, after giving the requisite notice.',
      'That the security deposit of ₹1,80,000 has not been refunded despite the premises being handed over in good condition, save for normal wear and tear.',
      'You are called upon to refund the said amount within 15 days, failing which appropriate proceedings shall be initiated before the jurisdictional Rent Authority / Consumer Forum.',
    ],
  },
  {
    id: 'NYA-2026-04498',
    title: 'Insurance Ombudsman Complaint Draft',
    domain: 'insurance',
    status: STATUS.DRAFT,
    updatedAt: '2026-06-26T09:05:00',
    recipient: 'Insurance Ombudsman, Bengaluru',
    summary: 'Health insurance claim repudiated citing non-disclosure; grievance with insurer unresolved after 34 days.',
    body: [
      'That the claimant\'s health insurance claim bearing claim no. HC-2026-77231 was repudiated on grounds of non-disclosure of a pre-existing condition the claimant believes is unrelated to the hospitalisation.',
      'That a grievance was raised with the insurer\'s Grievance Redressal Cell on 23.05.2026 and remains unresolved beyond the statutory 30-day period.',
    ],
  },
  {
    id: 'NYA-2026-04390',
    title: 'Traffic Challan Dispute — Wrong Vehicle',
    domain: 'challan',
    status: STATUS.RESOLVED,
    updatedAt: '2026-06-20T14:22:00',
    recipient: 'e-Challan Grievance Cell',
    summary: 'Challan #KA51-220601-9981 disputed on grounds of incorrect number-plate OCR match; resolved in favour of complainant.',
    body: [
      'That the challan in question shows a vehicle registration number differing from the complainant\'s vehicle by a single character, indicating an OCR misread.',
      'Evidence in the form of the original RC and a comparison image has been furnished herewith.',
    ],
  },
];

export const chatPresetIntents = [
  { id: 'i1', label: 'My landlord won\'t return my deposit' },
  { id: 'i2', label: 'I got a wrong traffic fine' },
  { id: 'i3', label: 'My insurance claim was rejected' },
  { id: 'i4', label: 'A company won\'t refund a defective product' },
];
