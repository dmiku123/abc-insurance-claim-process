import React from 'react';
import { ClaimRecord, ClaimStatus } from './types';

interface DecisionModalProps {
  claim: ClaimRecord;
  action: ClaimStatus;
  onCancel: () => void;
  onConfirm: (status: ClaimStatus) => void;
}

export const DecisionModal: React.FC<DecisionModalProps> = ({
  claim,
  action,
  onCancel,
  onConfirm,
}) => (
  <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50">
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 max-w-md w-full shadow-2xl space-y-4">
      <h3 className="font-semibold text-sm text-slate-100">
        Confirm Adjudication Decision: {action}
      </h3>
      <p className="text-xs text-slate-400">
        Updating status for Claim{' '}
        <span className="font-mono text-indigo-400">{claim.claimNumber}</span>{' '}
        (${claim.claimAmount.toLocaleString()}).
      </p>
      <div className="flex justify-end space-x-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 rounded"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onConfirm(action)}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white rounded shadow"
        >
          Confirm Decision
        </button>
      </div>
    </div>
  </div>
);