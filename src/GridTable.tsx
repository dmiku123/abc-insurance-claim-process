import React, { memo } from 'react';
import {
  Trash2,
  CheckCircle,
  Edit2,
} from 'lucide-react';
import { UserRole, ClaimRecord } from './types';


interface TableHeaderCellProps {
  children: React.ReactNode;
  className?: string;
}

const TableHeaderCell = memo<TableHeaderCellProps>(({ children, className = '' }) => (
  <th className={`p-3 ${className}`}>{children}</th>
));

interface TableCellProps {
  children: React.ReactNode;
  className?: string;
  colSpan?: number;
}

const TableCell = memo<TableCellProps>(({ children, className = '', colSpan }) => (
  <td className={`p-3 ${className}`} colSpan={colSpan}>{children}</td>
));

interface GridTableProps {
  claims: Array<ClaimRecord | null>;
  startIndex: number;
  offsetY: number;
  rowHeight: number;
  role: UserRole;
  selectedClaimId: ClaimRecord['id'] | null;
  onSelectRow: (claim: ClaimRecord) => void;
  onEdit: (claim: ClaimRecord) => void;
  onDecision: (claim: ClaimRecord) => void;
  onDelete: (id: string, event: React.MouseEvent) => void;
}

export const GridTable = memo<GridTableProps>(({
  claims,
  startIndex,
  offsetY,
  rowHeight,
  role,
  selectedClaimId,
  onSelectRow,
  onEdit,
  onDecision,
  onDelete,
}) => (
  <table
    className="w-full text-left text-xs text-slate-300 absolute left-0 right-0"
    style={{ transform: `translateY(${offsetY}px)` }}
  >
    <thead className="bg-slate-950 text-slate-400 font-semibold sticky top-0 border-b border-slate-800 z-10">
      <tr>
        <TableHeaderCell className="w-12">#</TableHeaderCell>
        <TableHeaderCell>Claim No</TableHeaderCell>
        <TableHeaderCell>Policy Holder</TableHeaderCell>
        <TableHeaderCell>Amount</TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
        <TableHeaderCell>Doc Size</TableHeaderCell>
        <TableHeaderCell className="text-right">Actions</TableHeaderCell>
      </tr>
    </thead>
    <tbody className="divide-y divide-slate-800/60">
      {claims.map((claim, idx) => {
        const rowIndex = startIndex + idx;

        if (!claim) {
          return (
            <tr key={`skeleton-${rowIndex}`} style={{ height: `${rowHeight}px` }}>
              <TableCell colSpan={7} className="px-4 py-2 bg-slate-900/30 animate-pulse text-slate-600">
                Loading virtual row data...
              </TableCell>
            </tr>
          );
        }

        const isSelected = selectedClaimId === claim.id;

        return (
          <tr
            key={claim.id}
            onClick={() => onSelectRow(claim)}
            style={{ height: `${rowHeight}px` }}
            className={`cursor-pointer transition hover:bg-slate-800/70 ${
              isSelected ? 'bg-indigo-950/60 border-l-2 border-indigo-500' : 'bg-slate-900/40'
            }`}
          >
            <TableCell className="text-slate-500 font-mono">{claim.id}</TableCell>
            <TableCell className="font-semibold text-slate-200">{claim.claimNumber}</TableCell>
            <TableCell className="text-slate-300">{claim.policyHolder}</TableCell>
            <TableCell className="font-mono text-emerald-400">
              ${claim.claimAmount.toLocaleString()}
            </TableCell>
            <TableCell>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider ${
                claim.status === 'APPROVED'
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : claim.status === 'REJECTED'
                    ? 'bg-rose-950 text-rose-400 border border-rose-800'
                    : claim.status === 'SENT_BACK'
                      ? 'bg-amber-950 text-amber-400 border border-amber-800'
                      : 'bg-slate-800 text-slate-300'
              }`}>
                {claim.status}
              </span>
            </TableCell>
            <TableCell className="font-mono text-slate-400">{claim.documentSize}</TableCell>
            <TableCell className="text-right space-x-1" onClick={(event) => event.stopPropagation()}>
              {role === 'SUBMITTER' && (
                <button
                  type="button"
                  title="Edit Claim"
                  onClick={() => onEdit(claim)}
                  className="p-1 hover:bg-slate-700 rounded text-slate-300 hover:text-white"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              )}

              {role === 'APPROVER' && (
                <button
                  type="button"
                  title="Adjudicate Decision"
                  onClick={() => onDecision(claim)}
                  className="p-1 hover:bg-indigo-900/80 rounded text-indigo-400 hover:text-white"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                </button>
              )}

              {role === 'SYS_ADMIN' ? (
                <button
                  type="button"
                  title="SYS_ADMIN Exclusive: Delete Record"
                  onClick={(event) => onDelete(claim.id, event)}
                  className="p-1 hover:bg-rose-900/80 rounded text-rose-400 hover:text-white"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Delete disabled (Requires SYS_ADMIN role)"
                  className="p-1 text-slate-700 cursor-not-allowed opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </TableCell>
          </tr>
        );
      })}
    </tbody>
  </table>
));
