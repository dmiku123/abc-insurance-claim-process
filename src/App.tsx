import React, { useState, useEffect } from 'react';
import {
  FileText,
  Trash2,
  CheckCircle,
  XCircle,
  Edit2,
  Layers,
  Scissors,
  MessageSquare,
  Filter,
  Check,
} from 'lucide-react';
import { UserRole, ClaimRecord, ClaimStatus, DocumentAnnotation } from './types';
import { api } from './mockBackend';
import { Header } from './Header';
import { DecisionModal } from './DecisionModal';
import { EditModal } from './EditModal';
import { GridTable } from './GridTable';






export const App: React.FC = () => {
  // User Session & Role Context
  const [role, setRole] = useState<UserRole>('SUBMITTER');
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);

  // Data Grid States
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedClaim, setSelectedClaim] = useState<ClaimRecord | null>(null);

  // Virtualization Windowing State
  const [scrollTop, setScrollTop] = useState<number>(0);
  const rowHeight = 48; // Fixed Row Height (px)
  const viewportHeight = 480; // Grid Container Height (px)
  const visibleCount = Math.ceil(viewportHeight / rowHeight);
  const overscan = 10; // Extra buffer rows above/below

  // Document Workspace States
  const [docManifest, setDocManifest] = useState<any>(null);
  const [activePage, setActivePage] = useState<number>(1);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [annotations, setAnnotations] = useState<DocumentAnnotation[]>([]);
  const [commentText, setCommentText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [notification, setNotification] = useState<string>('');

  // Modals / Actions
  const [editModalClaim, setEditModalClaim] = useState<ClaimRecord | null>(null);
  const [decisionModal, setDecisionModal] = useState<{ claim: ClaimRecord; action: ClaimStatus } | null>(null);

  // Show Temporary Toast
  const triggerToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 2000);
  };

  // Fetch Claims Virtualized Data Chunk
  const loadGridData = async () => {
    const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const limit = visibleCount + overscan * 2;
    const res = await api.getClaims(startIndex, limit, statusFilter);
    setTotalRecords(res.totalCount);
    
    // Position virtualized items accurately in the DOM array
    setClaims((prev) => {
      const updated = [...prev];
      if (updated.length !== res.totalCount) {
        // Initialize placeholder array
        const newArr = new Array(res.totalCount).fill(null);
        res.records.forEach((rec, idx) => {
          newArr[startIndex + idx] = rec;
        });
        return newArr;
      }
      res.records.forEach((rec, idx) => {
        updated[startIndex + idx] = rec;
      });
      return updated;
    });
  };

  useEffect(() => {
    loadGridData();
  }, [scrollTop, statusFilter]);

  // Handle Scroll Window Update
  const handleGridScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  // Open Document Workspace
  const handleSelectRow = async (claim: ClaimRecord) => {
    setSelectedClaim(claim);
    setIsProcessing(true);
    const manifest = await api.getDocManifest(claim.id);
    setDocManifest(manifest);
    setAnnotations(manifest.annotations);
    setActivePage(1);
    setIsProcessing(false);
  };

  // Execute Workflow Decision (Claim Approver)
  const handleExecuteDecision = async (status: ClaimStatus) => {
    if (!decisionModal) return;
    setIsProcessing(true);
    const updated = await api.updateClaim(decisionModal.claim.id, { status });
    triggerToast(`Claim #${decisionModal.claim.claimNumber} updated to ${status}`);
    
    if (selectedClaim?.id === decisionModal.claim.id) {
      setSelectedClaim(updated || null);
    }
    setDecisionModal(null);
    setIsProcessing(false);
    loadGridData();
  };

  // Delete Record (Admin Exclusive)
  const handleDeleteRecord = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (role !== 'SYS_ADMIN') return;
    if (!confirm('SYS_ADMIN: Are you sure you want to permanently delete this claim record?')) return;

    await api.deleteClaim(id);
    if (selectedClaim?.id === id) setSelectedClaim(null);
    triggerToast('Record deleted successfully (SYS_ADMIN).');
    loadGridData();
  };

  // Add Comment/Annotation to Workspace Page
  const handleAddAnnotation = async () => {
    if (!commentText.trim() || !selectedClaim) return;

    const newAnn = {
      pageIndex: activePage - 1,
      type: 'COMMENT' as const,
      text: commentText,
      author: role,
      x: 25 + Math.random() * 50,
      y: 20 + Math.random() * 40,
    };

    if (!isOnline) {
      setOfflineQueueCount((prev) => prev + 1);
      setAnnotations((prev) => [...prev, { ...newAnn, id: `offline-${Date.now()}`, timestamp: 'Offline Pending' }]);
      setCommentText('');
      triggerToast('Offline mode: Annotation queued in IndexedDB.');
      return;
    }

    const saved = await api.addAnnotation(selectedClaim.id, newAnn);
    setAnnotations((prev) => [...prev, saved]);
    setCommentText('');
    triggerToast('Annotation saved to document.');
  };

  // Simulate Split/Merge Action
  const handleDocOperation = (actionName: string) => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      triggerToast(`${actionName} task executed server-side.`);
    }, 600);
  };

  // Virtualization Slice calculation
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const endIndex = Math.min(totalRecords, startIndex + visibleCount + overscan * 2);
  const visibleRows = claims.slice(startIndex, endIndex);
  const offsetY = startIndex * rowHeight;

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 font-sans">
      {/* Top Header & Role Switcher */}
      <Header
  notification={notification}
  offlineIndicator={{
    isOnline,
    setIsOnline,
    offlineQueueCount,
    setOfflineQueueCount,
    triggerToast,
  }}
  personaSwitcher={{
    role,
    setRole,
  }}
/>

      {/* Main Split Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Section: 20,000+ Records Grid */}
        <div className="w-1/2 flex flex-col border-r border-slate-800 bg-slate-900/50">
          {/* Grid Toolbar & Filtering */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-4 bg-slate-950/30">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-medium text-slate-300">Filter Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-xs rounded px-2 py-1 text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="ALL">All Statuses (20k+ Total)</option>
                <option value="DRAFT">DRAFT</option>
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="SENT_BACK">SENT_BACK</option>
              </select>
            </div>

            <div className="text-xs text-slate-400 font-mono">
              Virtual Rows Loaded: <span className="text-indigo-400 font-bold">{totalRecords.toLocaleString()}</span>
            </div>
          </div>

          {/* AG-Grid Style Virtualized Scrollable Container */}
          <div
            onScroll={handleGridScroll}
            className="flex-1 overflow-y-auto relative"
            style={{ height: `${viewportHeight}px` }}
          >
            {/* Total height spacer to simulate scroll bar for 20k rows */}
            <div style={{ height: `${totalRecords * rowHeight}px`, width: '100%', position: 'relative' }}>
              {/* Grid Table */}
              <GridTable
                claims={visibleRows}
                startIndex={startIndex}
                offsetY={offsetY}
                rowHeight={rowHeight}
                role={role}
                selectedClaimId={selectedClaim?.id ?? null}
                onSelectRow={handleSelectRow}
                onEdit={setEditModalClaim}
                onDecision={(claim) =>
                  setDecisionModal({ claim, action: 'APPROVED' })
                }
                onDelete={handleDeleteRecord}
              />
            </div>
          </div>
        </div>

        {/* Right Section: Large Document Workspace (100 MB–1 GB) */}
        <div className="w-1/2 flex flex-col bg-slate-950 border-l border-slate-800">
          {selectedClaim ? (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Workspace Controls Header */}
              <div className="p-3 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-sm text-slate-200 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    {selectedClaim.claimNumber} Package
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    File Size: <span className="text-amber-400">{selectedClaim.documentSize}</span> | Progressive Range
                    Streaming
                  </p>
                </div>

                {/* Document Action Toolbar */}
                <div className="flex items-center space-x-2">
                  <button
                    disabled={role === 'SYS_ADMIN'}
                    onClick={() => handleDocOperation('Split Page Ranges')}
                    className="flex items-center space-x-1 text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Scissors className="w-3 h-3" /> <span>Split</span>
                  </button>
                  <button
                    disabled={role === 'SYS_ADMIN'}
                    onClick={() => handleDocOperation('Merge Package')}
                    className="flex items-center space-x-1 text-xs px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Layers className="w-3 h-3" /> <span>Merge</span>
                  </button>

                  {/* Approver Action Triggers */}
                  {role === 'APPROVER' && (
                    <div className="flex items-center space-x-1 border-l border-slate-700 pl-2">
                      <button
                        onClick={() => setDecisionModal({ claim: selectedClaim, action: 'APPROVED' })}
                        className="text-xs px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium flex items-center gap-1 shadow"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                      <button
                        onClick={() => setDecisionModal({ claim: selectedClaim, action: 'REJECTED' })}
                        className="text-xs px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded font-medium flex items-center gap-1 shadow"
                      >
                        <XCircle className="w-3 h-3" /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Viewport Render Canvas Area */}
              <div className="flex-1 flex overflow-hidden">
                {/* PDF Page Viewport */}
                <div className="flex-1 bg-slate-900/90 p-4 flex flex-col items-center justify-between overflow-y-auto relative">
                  {isProcessing && (
                    <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
                      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-xs text-indigo-300 mt-2 font-mono">
                        Streaming Range Chunk (bytes=1048576-2097152)...
                      </span>
                    </div>
                  )}

                  {/* Render Mock Canvas Page */}
                  <div
                    className="bg-slate-800 border border-slate-700 rounded-lg shadow-2xl relative transition-transform duration-200 flex flex-col p-6"
                    style={{
                      width: `${380 * (zoomLevel / 100)}px`,
                      minHeight: `${500 * (zoomLevel / 100)}px`,
                    }}
                  >
                    <div className="flex justify-between items-center border-b border-slate-700 pb-3 mb-4">
                      <span className="text-xs font-mono text-indigo-400 font-bold">PAGE {activePage} OF {selectedClaim.pageCount}</span>
                      <span className="text-[10px] text-slate-500 font-mono">PDFium Vector Layer</span>
                    </div>

                    <div className="space-y-3 flex-1">
                      <div className="h-3 bg-slate-700/60 rounded w-3/4"></div>
                      <div className="h-3 bg-slate-700/60 rounded w-full"></div>
                      <div className="h-3 bg-slate-700/60 rounded w-5/6"></div>
                      <div className="h-20 bg-slate-900/40 rounded border border-slate-700/50 p-2 text-[10px] text-slate-400 font-mono">
                        [Ingested SFTP Unstructured Claim Data Stream]
                        <br />
                        Medical Assessment & Policy Terms Document Package...
                      </div>
                    </div>

                    {/* Overlay Vector Annotations */}
                    {annotations
                      .filter((a) => a.pageIndex === activePage - 1)
                      .map((ann) => (
                        <div
                          key={ann.id}
                          className="absolute bg-amber-500/20 border border-amber-400/80 p-1.5 rounded text-[10px] text-amber-200 shadow-md backdrop-blur-xs max-w-[180px]"
                          style={{ top: `${ann.y}%`, left: `${ann.x}%` }}
                        >
                          <span className="font-bold block text-[9px] text-amber-300">
                            {ann.author} ({ann.timestamp})
                          </span>
                          {ann.text}
                        </div>
                      ))}
                  </div>

                  {/* Viewport Pagination Controls */}
                  <div className="mt-4 flex items-center space-x-4 bg-slate-950 px-4 py-2 rounded-full border border-slate-800 shadow-md">
                    <button
                      disabled={activePage === 1}
                      onClick={() => setActivePage((p) => p - 1)}
                      className="text-xs font-medium hover:text-indigo-400 disabled:opacity-30"
                    >
                      Prev
                    </button>
                    <span className="text-xs text-slate-400 font-mono">
                      {activePage} / {selectedClaim.pageCount}
                    </span>
                    <button
                      disabled={activePage === selectedClaim.pageCount}
                      onClick={() => setActivePage((p) => p + 1)}
                      className="text-xs font-medium hover:text-indigo-400 disabled:opacity-30"
                    >
                      Next
                    </button>
                  </div>
                </div>

                {/* Right Panel: Annotations & Comments Drawer */}
                <div className="w-64 bg-slate-950 border-l border-slate-800 flex flex-col p-3">
                  <h3 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-3">
                    <MessageSquare className="w-3.5 h-3.5 text-indigo-400" /> Document Comments
                  </h3>

                  <div className="flex-1 overflow-y-auto space-y-2 mb-3 pr-1">
                    {annotations.length === 0 ? (
                      <div className="text-slate-600 text-xs text-center py-6">No annotations on this page.</div>
                    ) : (
                      annotations.map((ann) => (
                        <div key={ann.id} className="bg-slate-900 border border-slate-800 p-2 rounded text-xs">
                          <div className="flex justify-between text-[10px] text-slate-400 font-medium mb-1">
                            <span>{ann.author}</span>
                            <span>P.{ann.pageIndex + 1}</span>
                          </div>
                          <p className="text-slate-200 text-[11px] leading-tight">{ann.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Comment Input */}
                  <div className="space-y-2 border-t border-slate-800 pt-3">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder={`Add page note as ${role}...`}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 resize-none h-16"
                    />
                    <button
                      onClick={handleAddAnnotation}
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded transition shadow"
                    >
                      Post Page Comment
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
              <FileText className="w-12 h-12 mb-3 text-slate-700" />
              <p className="text-sm font-medium text-slate-400">No Document Package Selected</p>
              <p className="text-xs text-slate-600 max-w-xs mt-1">
                Select a claim row from the 20,000+ record grid on the left to initiate dynamic progressive page
                streaming.
              </p>
            </div>
          )}
        </div>
      </div>

      {decisionModal && (
        <DecisionModal
          claim={decisionModal.claim}
          action={decisionModal.action}
          onCancel={() => setDecisionModal(null)}
          onConfirm={handleExecuteDecision}
        />
      )}

      {editModalClaim && (
        <EditModal
          claim={editModalClaim}
          onCancel={() => setEditModalClaim(null)}
          onSave={async (updatedClaim) => {
            await api.updateClaim(updatedClaim.id, updatedClaim);
            triggerToast('Metadata updated.');
            setEditModalClaim(null);
            loadGridData();
          }}
        />
      )}
    </div>
  );
};