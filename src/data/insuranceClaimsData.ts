// Insurance Claims Data Structure

export interface InsuranceClaim {
  id: string;
  claimNumber: string;
  employeeEmail: string;
  employeeName: string;
  claimType: 'medical' | 'dental' | 'vision' | 'life' | 'disability' | 'travel' | 'accident';
  policyType: string;
  claimAmount: number;
  claimDate: string;
  status: 'draft' | 'submitted' | 'hr-review' | 'insurance-processing' | 'approved' | 'rejected' | 'paid';
  documents: ClaimDocument[];
  description: string;
  hrReviewNotes?: string;
  insuranceReviewNotes?: string;
  approvedAmount?: number;
  rejectionReason?: string;
  paymentDate?: string;
  statusHistory: StatusHistory[];
}

export interface ClaimDocument {
  id: string;
  name: string;
  type: string;
  size: number;
  uploadDate: string;
  url?: string;
}

export interface StatusHistory {
  status: string;
  date: string;
  updatedBy: string;
  notes?: string;
}

export interface InsuranceCoverage {
  id: string;
  type: string;
  name: string;
  coverageAmount: number;
  deductible: number;
  copay: string;
  status: 'active' | 'inactive';
  startDate: string;
  endDate: string;
  description: string;
}

// Mock Insurance Coverage Data
export const insuranceCoverages: InsuranceCoverage[] = [
  {
    id: 'cov-1',
    type: 'medical',
    name: 'Health Insurance - Premium',
    coverageAmount: 500000,
    deductible: 5000,
    copay: '20%',
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    description: 'Comprehensive health coverage including hospitalization, surgery, and emergency care'
  },
  {
    id: 'cov-2',
    type: 'dental',
    name: 'Dental Insurance',
    coverageAmount: 50000,
    deductible: 1000,
    copay: '10%',
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    description: 'Dental care including preventive, restorative, and orthodontic services'
  },
  {
    id: 'cov-3',
    type: 'vision',
    name: 'Vision Insurance',
    coverageAmount: 25000,
    deductible: 500,
    copay: '15%',
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    description: 'Eye care including exams, glasses, and contact lenses'
  },
  {
    id: 'cov-4',
    type: 'life',
    name: 'Life Insurance',
    coverageAmount: 1000000,
    deductible: 0,
    copay: '0%',
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    description: 'Life insurance coverage for you and your family'
  },
  {
    id: 'cov-5',
    type: 'travel',
    name: 'Travel Insurance',
    coverageAmount: 100000,
    deductible: 2000,
    copay: '10%',
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    description: 'Travel insurance covering medical emergencies and trip cancellations'
  }
];

// Mock Claims Data
export let insuranceClaims: InsuranceClaim[] = [
  {
    id: 'claim-1',
    claimNumber: 'CLM-2024-0001',
    employeeEmail: 'john.anderson@company.com',
    employeeName: 'John Anderson',
    claimType: 'medical',
    policyType: 'Health Insurance - Premium',
    claimAmount: 25000,
    claimDate: '2024-01-10',
    status: 'paid',
    documents: [
      {
        id: 'doc-1',
        name: 'medical-bill.pdf',
        type: 'application/pdf',
        size: 245000,
        uploadDate: '2024-01-10'
      },
      {
        id: 'doc-2',
        name: 'prescription.pdf',
        type: 'application/pdf',
        size: 180000,
        uploadDate: '2024-01-10'
      }
    ],
    description: 'Medical expenses for emergency hospitalization',
    hrReviewNotes: 'Documents verified. All required documents are present.',
    insuranceReviewNotes: 'Claim approved. Amount covered under policy.',
    approvedAmount: 20000,
    paymentDate: '2024-01-20',
    statusHistory: [
      { status: 'submitted', date: '2024-01-10', updatedBy: 'John Anderson' },
      { status: 'hr-review', date: '2024-01-11', updatedBy: 'HR Team', notes: 'Under review' },
      { status: 'insurance-processing', date: '2024-01-12', updatedBy: 'Insurance Company' },
      { status: 'approved', date: '2024-01-15', updatedBy: 'Insurance Company', notes: 'Approved for Rs. 20,000' },
      { status: 'paid', date: '2024-01-20', updatedBy: 'Finance Team', notes: 'Payment processed' }
    ]
  },
  {
    id: 'claim-2',
    claimNumber: 'CLM-2024-0002',
    employeeEmail: 'sarah.johnson@company.com',
    employeeName: 'Sarah Johnson',
    claimType: 'dental',
    policyType: 'Dental Insurance',
    claimAmount: 8000,
    claimDate: '2024-01-15',
    status: 'insurance-processing',
    documents: [
      {
        id: 'doc-3',
        name: 'dental-invoice.pdf',
        type: 'application/pdf',
        size: 150000,
        uploadDate: '2024-01-15'
      }
    ],
    description: 'Dental treatment and root canal procedure',
    hrReviewNotes: 'Verified and forwarded to insurance company.',
    statusHistory: [
      { status: 'submitted', date: '2024-01-15', updatedBy: 'Sarah Johnson' },
      { status: 'hr-review', date: '2024-01-16', updatedBy: 'HR Team' },
      { status: 'insurance-processing', date: '2024-01-17', updatedBy: 'Insurance Company', notes: 'Under review' }
    ]
  },
  {
    id: 'claim-3',
    claimNumber: 'CLM-2024-0003',
    employeeEmail: 'michael.chen@company.com',
    employeeName: 'Michael Chen',
    claimType: 'vision',
    policyType: 'Vision Insurance',
    claimAmount: 5000,
    claimDate: '2024-01-18',
    status: 'hr-review',
    documents: [
      {
        id: 'doc-4',
        name: 'vision-prescription.pdf',
        type: 'application/pdf',
        size: 120000,
        uploadDate: '2024-01-18'
      },
      {
        id: 'doc-5',
        name: 'glasses-receipt.pdf',
        type: 'application/pdf',
        size: 95000,
        uploadDate: '2024-01-18'
      }
    ],
    description: 'Eye examination and prescription glasses',
    statusHistory: [
      { status: 'submitted', date: '2024-01-18', updatedBy: 'Michael Chen' },
      { status: 'hr-review', date: '2024-01-19', updatedBy: 'HR Team', notes: 'Reviewing documents' }
    ]
  },
  {
    id: 'claim-4',
    claimNumber: 'CLM-2024-0004',
    employeeEmail: 'john.anderson@company.com',
    employeeName: 'John Anderson',
    claimType: 'medical',
    policyType: 'Health Insurance - Premium',
    claimAmount: 3500,
    claimDate: '2024-01-20',
    status: 'submitted',
    documents: [
      {
        id: 'doc-6',
        name: 'lab-test-report.pdf',
        type: 'application/pdf',
        size: 200000,
        uploadDate: '2024-01-20'
      }
    ],
    description: 'Laboratory tests and diagnostic procedures',
    statusHistory: [
      { status: 'submitted', date: '2024-01-20', updatedBy: 'John Anderson' }
    ]
  },
  {
    id: 'claim-5',
    claimNumber: 'CLM-2024-0005',
    employeeEmail: 'emily.davis@company.com',
    employeeName: 'Emily Davis',
    claimType: 'medical',
    policyType: 'Health Insurance - Premium',
    claimAmount: 15000,
    claimDate: '2024-01-05',
    status: 'rejected',
    documents: [
      {
        id: 'doc-7',
        name: 'medical-bill.pdf',
        type: 'application/pdf',
        size: 175000,
        uploadDate: '2024-01-05'
      }
    ],
    description: 'Outpatient consultation and medication',
    hrReviewNotes: 'Documents reviewed and forwarded.',
    insuranceReviewNotes: 'Claim rejected - Pre-existing condition not covered under current policy.',
    rejectionReason: 'Pre-existing condition exclusion applies as per policy terms.',
    statusHistory: [
      { status: 'submitted', date: '2024-01-05', updatedBy: 'Emily Davis' },
      { status: 'hr-review', date: '2024-01-06', updatedBy: 'HR Team' },
      { status: 'insurance-processing', date: '2024-01-07', updatedBy: 'Insurance Company' },
      { status: 'rejected', date: '2024-01-08', updatedBy: 'Insurance Company', notes: 'Pre-existing condition' }
    ]
  }
];

// Helper Functions
export function getClaimsByUser(userEmail: string): InsuranceClaim[] {
  return insuranceClaims.filter(claim => 
    claim.employeeEmail.toLowerCase() === userEmail.toLowerCase()
  );
}

export function getClaimById(claimId: string): InsuranceClaim | undefined {
  return insuranceClaims.find(claim => claim.id === claimId);
}

export function getAllClaims(): InsuranceClaim[] {
  return insuranceClaims;
}

export function getClaimsByStatus(status: InsuranceClaim['status']): InsuranceClaim[] {
  return insuranceClaims.filter(claim => claim.status === status);
}

export function addClaim(claim: InsuranceClaim): void {
  insuranceClaims.push(claim);
}

export function updateClaim(claimId: string, updates: Partial<InsuranceClaim>): void {
  const index = insuranceClaims.findIndex(claim => claim.id === claimId);
  if (index !== -1) {
    insuranceClaims[index] = { ...insuranceClaims[index], ...updates };
  }
}

export function getCoverageByType(type: string): InsuranceCoverage | undefined {
  return insuranceCoverages.find(coverage => coverage.type === type);
}

export function getActiveCoverages(): InsuranceCoverage[] {
  return insuranceCoverages.filter(coverage => coverage.status === 'active');
}

// Generate claim number
export function generateClaimNumber(): string {
  const year = new Date().getFullYear();
  const count = insuranceClaims.length + 1;
  return `CLM-${year}-${String(count).padStart(4, '0')}`;
}

// Get claim statistics
export function getClaimStatistics(userEmail?: string) {
  const claims = userEmail ? getClaimsByUser(userEmail) : getAllClaims();
  
  return {
    total: claims.length,
    submitted: claims.filter(c => c.status === 'submitted').length,
    hrReview: claims.filter(c => c.status === 'hr-review').length,
    processing: claims.filter(c => c.status === 'insurance-processing').length,
    approved: claims.filter(c => c.status === 'approved').length,
    rejected: claims.filter(c => c.status === 'rejected').length,
    paid: claims.filter(c => c.status === 'paid').length,
    totalAmount: claims.reduce((sum, c) => sum + c.claimAmount, 0),
    approvedAmount: claims
      .filter(c => c.status === 'approved' || c.status === 'paid')
      .reduce((sum, c) => sum + (c.approvedAmount || 0), 0)
  };
}
