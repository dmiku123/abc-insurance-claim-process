import { ClaimRecord, ClaimStatus, DocumentAnnotation } from './types';

// Generate 20,000 Mock Records 
export const generateMockClaims = (
  // total: number = 20000
  total: number = 20 // keep low for testing
): ClaimRecord[] => {
  const statuses: ClaimStatus[] = ['DRAFT', 'PENDING', 'APPROVED', 'REJECTED', 'SENT_BACK'];
  const names = ['User 1', 'User 2', 'User 3', 'User 4', 'User 5'];
  const adjusters = ['Assignee Queue', 'Sarah Jenkins', 'David Patel', 'Unassigned'];

  return Array.from({ length: total }, (_, i) => {
    const id = (i + 1).toString();
    // const sizeMb = Math.floor(100 + (i * 37) % 900); // 100 MB to 1000 MB (1 GB)
    // const sizeMb = Math.floor(100 + (i * 37) % 900); // 100 MB to 1000 MB (1 GB)
    const sizeMb = Math.floor(10); // keep low for testing
    return {
      id,
      claimNumber: `CLM-2026-${(100000 + i).toString()}`,
      policyHolder: names[i % names.length] + ` (#${i + 1})`,
      claimAmount: Math.floor(1500 + (i * 123) % 48500),
      status: statuses[i % statuses.length],
      dateCreated: new Date(2026, 3, (i % 28) + 1).toISOString().split('T')[0],
      documentSize: `${sizeMb} MB`,
      pageCount: Math.floor(sizeMb / 15) + 5,
      assignedTo: adjusters[i % adjusters.length],
    };
  });
};

// Simulated In-Memory Database State
// let claimsDb = generateMockClaims(20000);
let claimsDb = generateMockClaims(20); // keep low for testing
let annotationsDb: Record<string, DocumentAnnotation[]> = {
  '1': [
    {
      id: 'ann-1',
      pageIndex: 0,
      type: 'HIGHLIGHT',
      text: 'Verify medical expense coverage limit ($25,000).',
      author: 'Claim Submitter',
      timestamp: '2026-08-09 10:15',
      x: 20,
      y: 35,
    },
  ],
};

// Simulated Network Request wrapper with latency & rate limiting simulation
export const api = {
  // Keyset Virtualized Fetch (Simulating Cursor DB Query)
  getClaims: async (startIndex: number, limit: number, statusFilter?: string) => {
    await new Promise((r) => setTimeout(r, 60)); // Fast DB index lookup (~60ms)
    let filtered = claimsDb;
    if (statusFilter && statusFilter !== 'ALL') {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }
    return {
      records: filtered.slice(startIndex, startIndex + limit),
      totalCount: filtered.length,
    };
  },

  // Update Metadata / Assign
  updateClaim: async (id: string, updates: Partial<ClaimRecord>) => {
    await new Promise((r) => setTimeout(r, 100));
    claimsDb = claimsDb.map((c) => (c.id === id ? { ...c, ...updates } : c));
    return claimsDb.find((c) => c.id === id);
  },

  // Delete Record (Admin Exclusive)
  deleteClaim: async (id: string) => {
    await new Promise((r) => setTimeout(r, 150));
    claimsDb = claimsDb.filter((c) => c.id !== id);
    return { success: true, id };
  },

  // Range Byte Progressive Page Manifest for 1 GB Docs
  getDocManifest: async (claimId: string) => {
    await new Promise((r) => setTimeout(r, 80)); // Fast manifest fetch (~80ms)
    const claim = claimsDb.find((c) => c.id === claimId);
    return {
      claimId,
      documentSize: claim?.documentSize || '500 MB',
      pageCount: claim?.pageCount || 40,
      byteRangeChunkSize: '2.5 MB/page',
      annotations: annotationsDb[claimId] || [],
    };
  },

  // Add Vector Annotation
  addAnnotation: async (claimId: string, annotation: Omit<DocumentAnnotation, 'id' | 'timestamp'>) => {
    await new Promise((r) => setTimeout(r, 90));
    const newAnn: DocumentAnnotation = {
      ...annotation,
      id: `ann-${Date.now()}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    if (!annotationsDb[claimId]) annotationsDb[claimId] = [];
    annotationsDb[claimId].push(newAnn);
    return newAnn;
  },
};