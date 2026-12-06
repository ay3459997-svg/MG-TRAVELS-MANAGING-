import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { AppLogo } from './AppLogo';
import {
  DriveFileResult,
  GmailSummaryMessage,
  getWorkspaceAccessToken,
  listDriveBookingFiles,
  listRecentGmailMessages,
  sendGmailMessage,
} from '../services/googleWorkspace';
import {
  CheckCircle2,
  RefreshCw,
  Mail,
  HardDrive,
  LogOut,
  Check,
  FileSpreadsheet,
  ExternalLink,
  Download,
  AlertTriangle,
  Inbox,
  Send,
  XCircle,
  Database,
} from 'lucide-react';

export const GoogleIntegrationView: React.FC = () => {
  const {
    googleAccount,
    updateGoogleAccount,
    hasDriveAccessToken,
    firebaseUid,
    firebaseSyncStatus,
    firebaseSyncError,
    syncWorkspaceToFirestore,
    connectGoogleDrive,
    disconnectGoogleDrive,
    openExcelSyncModal,
    downloadBookingsExcel,
    autoPreparedExcel,
    excelSyncState,
    bookings,
    vehicles,
    transactions,
    settings,
  } = useApp();

  const [driveFiles, setDriveFiles] = useState<DriveFileResult[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [driveError, setDriveError] = useState('');

  const [recipientEmail, setRecipientEmail] = useState(googleAccount.email || 'ayush897976y@gmail.com');
  const [emailSubject, setEmailSubject] = useState(
    `${settings.businessName} - Daily Booking & Fleet Summary (${new Date().toISOString().split('T')[0]})`
  );
  const [confirmEmailModalOpen, setConfirmEmailModalOpen] = useState(false);
  const [isSendingGmail, setIsSendingGmail] = useState(false);
  const [gmailSentMsg, setGmailSentMsg] = useState('');
  const [gmailError, setGmailError] = useState('');

  const [recentMessages, setRecentMessages] = useState<GmailSummaryMessage[]>([]);
  const [loadingInbox, setLoadingInbox] = useState(false);

  const totalIncome = transactions
    .filter((t) => t.type === 'Income')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'Expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const buildEmailSummaryBody = () => {
    const recentRows = bookings
      .slice(0, 8)
      .map((b) => {
        const car = vehicles.find((v) => v.id === b.vehicleId);
        return `• ${b.id} | ${b.travelDate} ${b.pickupTime} | ${car ? car.vehicleName : 'Car'} | ${b.pickupAddress} -> ${b.dropAddress} | ${settings.currency}${b.bookingAmount} (${b.bookingStatus})`;
      })
      .join('\n');

    return [
      `${settings.businessName} — Operations Summary`,
      `Generated on: ${new Date().toLocaleString()}`,
      '',
      `Total Bookings: ${bookings.length}`,
      `Total Fleet Cars: ${vehicles.length}`,
      `Total Income: ${settings.currency}${totalIncome.toLocaleString('en-IN')}`,
      `Total Expenses: ${settings.currency}${totalExpenses.toLocaleString('en-IN')}`,
      `Net Profit: ${settings.currency}${(totalIncome - totalExpenses).toLocaleString('en-IN')}`,
      googleAccount.googleSheetUrl ? `Live Google Sheet: ${googleAccount.googleSheetUrl}` : '',
      googleAccount.driveExcelWebLink ? `Excel File in Google Drive: ${googleAccount.driveExcelWebLink}` : '',
      '',
      'Recent Bookings:',
      recentRows || 'No bookings yet.',
      '',
      settings.receiptFooter,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const refreshDriveFiles = async () => {
    const token = getWorkspaceAccessToken();
    if (!token) return;
    setLoadingFiles(true);
    setDriveError('');
    try {
      const files = await listDriveBookingFiles(token);
      setDriveFiles(files);
    } catch (err: any) {
      setDriveError(err?.message || 'Unable to load Drive files.');
    } finally {
      setLoadingFiles(false);
    }
  };

  const refreshGmailInbox = async () => {
    const token = getWorkspaceAccessToken();
    if (!token) return;
    setLoadingInbox(true);
    setGmailError('');
    try {
      const msgs = await listRecentGmailMessages(token, 5);
      setRecentMessages(msgs);
    } catch (err: any) {
      setGmailError(err?.message || 'Unable to load Gmail messages.');
    } finally {
      setLoadingInbox(false);
    }
  };

  useEffect(() => {
    if (hasDriveAccessToken) {
      refreshDriveFiles();
      refreshGmailInbox();
    } else {
      setDriveFiles([]);
      setRecentMessages([]);
    }
  }, [hasDriveAccessToken]);

  const handleConfirmSendGmail = async () => {
    const token = getWorkspaceAccessToken();
    if (!token) {
      setConfirmEmailModalOpen(false);
      await connectGoogleDrive();
      return;
    }

    setIsSendingGmail(true);
    setGmailError('');
    setGmailSentMsg('');
    try {
      await sendGmailMessage(token, recipientEmail.trim(), emailSubject.trim(), buildEmailSummaryBody());
      setConfirmEmailModalOpen(false);
      setGmailSentMsg(`Email sent via Gmail to ${recipientEmail}!`);
      setTimeout(() => setGmailSentMsg(''), 4000);
      refreshGmailInbox();
    } catch (err: any) {
      setGmailError(err?.message || 'Failed to send email via Gmail.');
    } finally {
      setIsSendingGmail(false);
    }
  };

  const handleDownloadJsonBackup = () => {
    const snapshot = {
      app: settings.businessName,
      exportedAt: new Date().toISOString(),
      bookings,
      vehicles,
      transactions,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MG_TRAVELS_Backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    updateGoogleAccount({ lastBackupDate: new Date().toLocaleString() });
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F1F5FA] dark:bg-slate-950 p-4 md:p-7 space-y-6 pb-24">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
            Google Drive Excel &amp; Gmail Sync
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Auto-generate booking Excel sheets, save to Google Drive, and send reports with Gmail
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!hasDriveAccessToken ? (
            <button
              type="button"
              onClick={connectGoogleDrive}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 text-slate-800 dark:text-slate-100 text-xs font-semibold shadow-xs"
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              <span>Sign in with Google</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-xs font-semibold text-[#16A34A]">
              <CheckCircle2 className="w-4 h-4" />
              <span>{googleAccount.email}</span>
            </div>
          )}
          <AppLogo logo={settings.businessLogo} size="md" />
        </div>
      </div>

      {/* Firebase Cloud Firestore Persistence Strip */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Firebase Cloud Firestore ({firebaseUid ? 'Connected' : 'Sign In to Sync'})
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {firebaseSyncStatus === 'syncing'
                ? 'Syncing fleet bookings, cars, drivers & accounts to Firestore...'
                : firebaseSyncStatus === 'synced'
                  ? 'All changes are synced securely with Cloud Firestore (asia-south1).'
                  : 'Sign in with Google to persist bookings & fleet records across Windows & Android.'}
            </div>
            {firebaseSyncError && (
              <div className="text-[11px] text-rose-600 font-medium mt-0.5">{firebaseSyncError}</div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={syncWorkspaceToFirestore}
          disabled={firebaseSyncStatus === 'syncing'}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D63ED] hover:bg-[#1552CC] disabled:opacity-60 text-white text-xs font-bold shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${firebaseSyncStatus === 'syncing' ? 'animate-spin' : ''}`} />
          <span>{firebaseUid ? 'Sync Local Data to Firestore' : 'Sign In & Sync Firestore'}</span>
        </button>
      </div>

      {excelSyncState.lastSuccessMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-200 font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
            <span>{excelSyncState.lastSuccessMessage}</span>
          </div>
          {googleAccount.googleSheetUrl && (
            <a
              href={googleAccount.googleSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#1D63ED] underline shrink-0"
            >
              <span>Open Sheet</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Auto Booking Excel Sheet & Google Drive Storage */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                  Auto Booking Excel Sheet (Google Drive)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Automatically fills {bookings.length} booking rows into {autoPreparedExcel.fileName}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200 font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                <span>Auto-fill &amp; prompt save when bookings change</span>
              </div>
              <button
                type="button"
                onClick={() => updateGoogleAccount({ autoExcelSync: !(googleAccount.autoExcelSync ?? true) })}
                className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] ${
                  (googleAccount.autoExcelSync ?? true)
                    ? 'bg-emerald-100 text-[#16A34A]'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {(googleAccount.autoExcelSync ?? true) ? 'Enabled' : 'Paused'}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 font-medium">
              <span>Workbook Rows Ready</span>
              <span className="font-bold text-[#1D63ED] tabular-nums">{autoPreparedExcel.rows.length} bookings</span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 font-medium">
              <span>Last Saved to Google Drive</span>
              <span className="text-slate-500">{googleAccount.lastExcelSyncAt || 'Not saved yet'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => openExcelSyncModal('Save & Update Booking Excel Sheet in Google Drive')}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold rounded-xl shadow-sm text-xs transition-all"
            >
              <HardDrive className="w-4 h-4" />
              <span>Save Excel to Google Drive</span>
            </button>

            <button
              type="button"
              onClick={downloadBookingsExcel}
              className="flex items-center justify-center gap-2 py-3 px-4 bg-[#1D63ED] hover:bg-[#1552CC] text-white font-bold rounded-xl shadow-sm text-xs transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download .xlsx Locally</span>
            </button>
          </div>

          {(googleAccount.driveExcelWebLink || googleAccount.googleSheetUrl) && (
            <div className="flex flex-wrap gap-2">
              {googleAccount.driveExcelWebLink && (
                <a
                  href={googleAccount.driveExcelWebLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-[#1D63ED] text-xs font-semibold hover:bg-blue-100"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Excel in Google Drive</span>
                </a>
              )}
              {googleAccount.googleSheetUrl && (
                <a
                  href={googleAccount.googleSheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#16A34A] text-xs font-semibold hover:bg-emerald-100"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Google Sheet</span>
                </a>
              )}
            </div>
          )}

          {/* Drive Files Created by App */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Files Saved in Google Drive
              </span>
              <div className="flex items-center gap-2">
                {hasDriveAccessToken && (
                  <button
                    type="button"
                    onClick={refreshDriveFiles}
                    disabled={loadingFiles}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D63ED] hover:underline"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingFiles ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  Export JSON
                </button>
              </div>
            </div>

            {driveError && (
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs">{driveError}</div>
            )}

            {!hasDriveAccessToken ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 text-center space-y-2">
                <p>Sign in with Google above to view &amp; sync your Drive spreadsheets.</p>
              </div>
            ) : driveFiles.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 text-center">
                {loadingFiles ? 'Loading Drive files...' : 'No files uploaded yet. Click "Save Excel to Google Drive" to create your sheet.'}
              </div>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {driveFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">{file.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {file.modifiedTime ? new Date(file.modifiedTime).toLocaleString() : ''}
                      </div>
                    </div>
                    {file.webViewLink && (
                      <a
                        href={file.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#1D63ED] font-semibold shrink-0 inline-flex items-center gap-1"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}

            {hasDriveAccessToken && (
              <button
                type="button"
                onClick={disconnectGoogleDrive}
                className="w-full flex items-center justify-center gap-1.5 py-2 text-rose-600 hover:text-rose-700 font-semibold text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out Google Workspace Session</span>
              </button>
            )}
          </div>
        </div>

        {/* Card 2: Real Gmail Report Dispatch & Recent Inbox */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="w-11 h-11 rounded-2xl bg-rose-50 dark:bg-rose-900/30 text-rose-600 flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Gmail Dispatch &amp; Inbox</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Send booking summaries directly via Gmail &amp; check recent emails
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Recipient Email Address
              </label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                Subject
              </label>
              <input
                type="text"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-800 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setGmailError('');
                if (!hasDriveAccessToken) {
                  connectGoogleDrive();
                } else {
                  setConfirmEmailModalOpen(true);
                }
              }}
              className="w-full py-2.5 px-6 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{hasDriveAccessToken ? 'Review & Send via Gmail' : 'Sign in with Google to Send Gmail'}</span>
            </button>

            {gmailSentMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs text-center font-medium flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                <span>{gmailSentMsg}</span>
              </div>
            )}

            {gmailError && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-medium">
                {gmailError}
              </div>
            )}
          </div>

          {/* Recent Gmail Messages */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                <Inbox className="w-4 h-4 text-[#1D63ED]" />
                <span>Recent Gmail Messages</span>
              </div>
              {hasDriveAccessToken && (
                <button
                  type="button"
                  onClick={refreshGmailInbox}
                  disabled={loadingInbox}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D63ED] hover:underline"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingInbox ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
              )}
            </div>

            {!hasDriveAccessToken ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 text-center">
                Sign in with Google to view your recent Gmail messages.
              </div>
            ) : recentMessages.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 text-center">
                {loadingInbox ? 'Loading recent emails...' : 'No recent messages found.'}
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {recentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs space-y-1"
                  >
                    <div className="font-bold text-slate-900 dark:text-slate-100 truncate">{msg.subject}</div>
                    <div className="text-[11px] text-[#1D63ED] truncate">{msg.from}</div>
                    {msg.snippet && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{msg.snippet}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Explicit Confirmation Modal Before Sending Email via Gmail */}
      {confirmEmailModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-rose-600 text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Mail className="w-5 h-5" />
                <h3 className="font-bold text-base">Confirm Sending Email via Gmail</h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmEmailModalOpen(false)}
                className="p-1 hover:bg-white/20 rounded-lg"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Please confirm you want to send this email from your connected Gmail account to{' '}
                  <strong>{recipientEmail}</strong>.
                </span>
              </div>
              <div className="space-y-1">
                <div>
                  <span className="text-slate-400">To:</span> <strong>{recipientEmail}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Subject:</span> <strong>{emailSubject}</strong>
                </div>
              </div>
              <pre className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] whitespace-pre-wrap font-sans max-h-48 overflow-y-auto text-slate-700 dark:text-slate-200">
                {buildEmailSummaryBody()}
              </pre>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmEmailModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSendGmail}
                  disabled={isSendingGmail}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSendingGmail ? 'Sending...' : 'Confirm & Send Email'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
