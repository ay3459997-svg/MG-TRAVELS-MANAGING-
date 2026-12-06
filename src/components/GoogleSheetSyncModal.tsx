import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileSpreadsheet,
  XCircle,
  CheckCircle2,
  ExternalLink,
  Download,
  AlertTriangle,
  HardDrive,
  RefreshCw,
} from 'lucide-react';

export const GoogleSheetSyncModal: React.FC = () => {
  const {
    excelSyncState,
    closeExcelSyncModal,
    confirmSaveExcelToGoogleDrive,
    downloadBookingsExcel,
    autoPreparedExcel,
    googleAccount,
    hasDriveAccessToken,
    connectGoogleDrive,
    bookings,
    settings,
  } = useApp();

  const [saveExcelFile, setSaveExcelFile] = useState(true);
  const [saveGoogleSheet, setSaveGoogleSheet] = useState(true);

  if (!excelSyncState.isModalOpen) return null;

  const isUpdatingExistingExcel = Boolean(googleAccount.driveExcelFileId);
  const isUpdatingExistingSheet = Boolean(googleAccount.googleSheetId);

  const handleConfirm = async () => {
    if (!saveExcelFile && !saveGoogleSheet) return;
    await confirmSaveExcelToGoogleDrive({ saveExcelFile, saveGoogleSheet });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#1D63ED] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-base truncate">Save Booking Excel Sheet to Google Drive</h3>
              <p className="text-xs text-blue-100 truncate">{excelSyncState.reason}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeExcelSyncModal}
            className="p-1.5 hover:bg-white/20 rounded-lg shrink-0"
            aria-label="Close"
          >
            <XCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Mandatory Clear Confirmation Notice */}
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/60 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">
                {isUpdatingExistingExcel || isUpdatingExistingSheet
                  ? 'Confirm updating your existing Google Drive spreadsheet files'
                  : 'Confirm creating new spreadsheet files in your Google Drive'}
              </div>
              <p className="text-amber-800/90 dark:text-amber-300/90 leading-relaxed">
                This will automatically fill <strong>{bookings.length} booking record(s)</strong> into{' '}
                <strong className="font-mono">{autoPreparedExcel.fileName}</strong>
                {isUpdatingExistingExcel ? ' (replacing the previous file contents in Google Drive)' : ' (new file in Google Drive)'}
                {saveGoogleSheet
                  ? isUpdatingExistingSheet
                    ? ' and overwrite the rows in your linked Google Sheet.'
                    : ' and create a live Google Sheet in your Google Drive.'
                  : '.'}
              </p>
            </div>
          </div>

          {/* Connection status / Sign in with Google */}
          {!hasDriveAccessToken ? (
            <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Google Drive Sign-In Required
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  Sign in with your Google account to save &amp; update the Excel sheet in Google Drive.
                </div>
              </div>
              <button
                type="button"
                onClick={connectGoogleDrive}
                className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 text-slate-800 dark:text-slate-100 text-xs font-semibold shadow-xs shrink-0"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>Sign in with Google</span>
              </button>
            </div>
          ) : (
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-center justify-between text-xs text-emerald-800 dark:text-emerald-300">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                <span>Connected to Google Drive ({googleAccount.email})</span>
              </div>
              {googleAccount.lastExcelSyncAt && (
                <span className="text-[11px] opacity-80">Last saved: {googleAccount.lastExcelSyncAt}</span>
              )}
            </div>
          )}

          {/* Save Target Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
              <input
                type="checkbox"
                checked={saveExcelFile}
                onChange={(e) => setSaveExcelFile(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#1D63ED]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Excel Workbook (.xlsx)
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUpdatingExistingExcel ? 'Update existing file in Google Drive' : 'Upload new .xlsx file to Google Drive'}
                </div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
              <input
                type="checkbox"
                checked={saveGoogleSheet}
                onChange={(e) => setSaveGoogleSheet(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-[#1D63ED]"
              />
              <div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  Live Google Sheet
                </div>
                <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUpdatingExistingSheet ? 'Update existing Google Sheet rows' : 'Create live Google Sheet in Drive'}
                </div>
              </div>
            </label>
          </div>

          {/* Live Auto-Filled Sheet Preview */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Auto-Filled Excel Preview ({autoPreparedExcel.rows.length} rows)
              </span>
              <span className="font-mono text-[11px] text-slate-500">{autoPreparedExcel.fileName}</span>
            </div>
            <div className="overflow-x-auto max-h-48">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 sticky top-0">
                  <tr>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Booking ID</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Date</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Car</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Route</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Amount</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Pay</th>
                    <th className="p-2 border-b border-slate-200 dark:border-slate-800">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {autoPreparedExcel.rows.map((row) => (
                    <tr key={String(row['Booking ID'])} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-2 font-mono font-bold text-[#1D63ED]">{row['Booking ID']}</td>
                      <td className="p-2 text-slate-600 dark:text-slate-300 tabular-nums">{row['Travel Date']}</td>
                      <td className="p-2 text-slate-800 dark:text-slate-200 truncate max-w-[130px]">
                        {row['Car Name']}
                      </td>
                      <td className="p-2 text-slate-600 dark:text-slate-400 truncate max-w-[150px]">
                        {row['Pickup Address']} → {row['Drop Address']}
                      </td>
                      <td className="p-2 font-bold tabular-nums text-slate-900 dark:text-slate-100">
                        {settings.currency}{Number(row['Booking Amount (INR)']).toLocaleString('en-IN')}
                      </td>
                      <td className="p-2 font-semibold">{row['Payment Status']}</td>
                      <td className="p-2">{row['Booking Status']}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Direct Links to Saved Files if available */}
          {(googleAccount.driveExcelWebLink || googleAccount.googleSheetUrl) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {googleAccount.driveExcelWebLink && (
                <a
                  href={googleAccount.driveExcelWebLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#1D63ED] font-semibold hover:bg-blue-50"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Last Excel in Drive</span>
                </a>
              )}
              {googleAccount.googleSheetUrl && (
                <a
                  href={googleAccount.googleSheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] font-semibold hover:bg-emerald-100"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Google Sheet</span>
                </a>
              )}
            </div>
          )}

          {excelSyncState.error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium">
              {excelSyncState.error}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={downloadBookingsExcel}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 text-xs font-semibold"
          >
            <Download className="w-4 h-4 text-[#16A34A]" />
            <span>Download .xlsx</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeExcelSyncModal}
              disabled={excelSyncState.isSyncing}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={excelSyncState.isSyncing || (!saveExcelFile && !saveGoogleSheet)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
            >
              {excelSyncState.isSyncing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <HardDrive className="w-4 h-4" />
              )}
              <span>
                {excelSyncState.isSyncing
                  ? 'Saving to Google Drive...'
                  : hasDriveAccessToken
                    ? 'Confirm & Save to Google Drive'
                    : 'Sign In & Save to Google Drive'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
