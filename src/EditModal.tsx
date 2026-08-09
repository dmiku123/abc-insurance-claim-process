import React, { useState } from 'react';
import { ClaimRecord } from './types';

interface EditModalProps {
  claim: ClaimRecord;
  onCancel: () => void;
  onSave: (claim: ClaimRecord) => Promise<void>;
}

export const EditModal: React.FC<EditModalProps> = ({ claim, onCancel, onSave }) => {
  const [editedClaim, setEditedClaim] = useState<ClaimRecord>(claim);

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center z-50">
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-5 max-w-md w-full shadow-2xl space-y-4">
        <h3 className="font-semibold text-sm text-slate-100">
          Edit Claim Metadata (#{editedClaim.claimNumber})
        </h3>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-400 mb-1" htmlFor="policy-holder">
              Policy Holder Name
            </label>
            <input
              id="policy-holder"
              type="text"
              value={editedClaim.policyHolder}
              onChange={(e) =>
                setEditedClaim({
                  ...editedClaim,
                  policyHolder: e.target.value,
                })
              }
              className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-slate-200"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1" htmlFor="claim-amount">
              Claim Amount ($)
            </label>
            <input
              id="claim-amount"
              type="number"
              value={editedClaim.claimAmount}
              onChange={(e) =>
                setEditedClaim({
                  ...editedClaim,
                  claimAmount: Number(e.target.value),
                })
              }
              className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-slate-200"
            />
          </div>
        </div>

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
            onClick={() => onSave(editedClaim)}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white rounded shadow"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};