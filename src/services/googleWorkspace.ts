import {
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import * as XLSX from 'xlsx';
import { auth } from './firebaseDb';
import { Booking, BusinessSettings, Driver, Vehicle } from '../types';

export const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/spreadsheets',
  'https://mail.google.com/',
  'https://www.googleapis.com/auth/gmail.addons.current.action.compose',
  'https://www.googleapis.com/auth/gmail.addons.current.message.action',
  'https://www.googleapis.com/auth/gmail.addons.current.message.metadata',
  'https://www.googleapis.com/auth/gmail.addons.current.message.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.insert',
  'https://www.googleapis.com/auth/gmail.labels',
  'https://www.googleapis.com/auth/gmail.metadata',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.settings.basic',
  'https://www.googleapis.com/auth/gmail.settings.sharing',
];

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));
provider.setCustomParameters({ prompt: 'select_account' });

// Strict in-memory token cache (never stored in localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthSignedOut?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!user && !isSigningIn) {
      cachedAccessToken = null;
      onAuthSignedOut?.();
    }
  });
};

export const googleWorkspaceSignIn = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Drive access token. Please try again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getWorkspaceAccessToken = (): string | null => cachedAccessToken;

export const googleWorkspaceSignOut = async (): Promise<void> => {
  cachedAccessToken = null;
  await auth.signOut();
};

export interface ExcelWorkbookPayload {
  fileName: string;
  blob: Blob;
  rows: Record<string, string | number>[];
  headers: string[];
  valuesMatrix: (string | number)[][];
  summaryRows: (string | number)[][];
}

export const buildBookingsExcelWorkbook = (
  bookings: Booking[],
  vehicles: Vehicle[],
  drivers: Driver[],
  settings: BusinessSettings
): ExcelWorkbookPayload => {
  const headers = [
    'Booking ID',
    'Booking Date',
    'Travel Date',
    'Pickup Time',
    'Car Name',
    'Registration No',
    'Car Category',
    'Driver Name',
    'Driver Mobile',
    'Pickup Address',
    'Drop Address',
    'Multiple Stops',
    'Trip Type',
    'Total KM',
    'Booking Amount (INR)',
    'Advance Paid (INR)',
    'Remaining Balance (INR)',
    'Payment Status',
    'Booking Status',
    'Notes',
  ];

  const rows = bookings.map((b) => {
    const car = vehicles.find((v) => v.id === b.vehicleId);
    const driver = drivers.find((d) => d.id === b.driverId);
    const payStatus = b.paymentStatus ?? (b.remainingPayment === 0 ? 'Given' : 'Pending');

    return {
      'Booking ID': b.id,
      'Booking Date': b.bookingDate,
      'Travel Date': b.travelDate,
      'Pickup Time': b.pickupTime,
      'Car Name': car ? car.vehicleName : 'Unassigned',
      'Registration No': car ? car.registrationNumber : '-',
      'Car Category': car ? car.category : '-',
      'Driver Name': driver ? driver.driverName : 'Unassigned',
      'Driver Mobile': driver ? driver.mobileNumber : '-',
      'Pickup Address': b.pickupAddress,
      'Drop Address': b.dropAddress,
      'Multiple Stops': b.multipleStops || '-',
      'Trip Type': b.tripType,
      'Total KM': b.totalKilometres,
      'Booking Amount (INR)': b.bookingAmount,
      'Advance Paid (INR)': b.advancePayment,
      'Remaining Balance (INR)': b.remainingPayment,
      'Payment Status': payStatus,
      'Booking Status': b.bookingStatus,
      'Notes': b.notes || '',
    };
  });

  const valuesMatrix: (string | number)[][] = [
    headers,
    ...rows.map((r) => headers.map((h) => r[h as keyof typeof r] ?? '')),
  ];

  const totalAmount = bookings.reduce((s, b) => s + b.bookingAmount, 0);
  const totalAdvance = bookings.reduce((s, b) => s + b.advancePayment, 0);
  const totalPending = bookings.reduce((s, b) => s + b.remainingPayment, 0);
  const ongoingCount = bookings.filter(
    (b) => b.bookingStatus === 'Ongoing' || b.bookingStatus === 'Confirmed' || b.bookingStatus === 'Driver Assigned'
  ).length;
  const completedCount = bookings.filter((b) => b.bookingStatus === 'Completed').length;

  const summaryRows: (string | number)[][] = [
    ['Business Name', settings.businessName],
    ['Generated At', new Date().toLocaleString()],
    ['Total Bookings', bookings.length],
    ['Ongoing / Upcoming Trips', ongoingCount],
    ['Completed Trips', completedCount],
    ['Total Booking Fare (INR)', totalAmount],
    ['Total Received / Advance (INR)', totalAdvance],
    ['Total Pending Balance (INR)', totalPending],
  ];

  const workbook = XLSX.utils.book_new();
  const bookingsSheet = XLSX.utils.json_to_sheet(rows, { header: headers });
  bookingsSheet['!cols'] = [
    { wch: 15 },
    { wch: 13 },
    { wch: 13 },
    { wch: 12 },
    { wch: 22 },
    { wch: 16 },
    { wch: 14 },
    { wch: 18 },
    { wch: 16 },
    { wch: 26 },
    { wch: 26 },
    { wch: 18 },
    { wch: 18 },
    { wch: 10 },
    { wch: 18 },
    { wch: 16 },
    { wch: 20 },
    { wch: 14 },
    { wch: 16 },
    { wch: 28 },
  ];

  const summarySheet = XLSX.utils.aoa_to_sheet([
    ['Metric', 'Value'],
    ...summaryRows,
  ]);
  summarySheet['!cols'] = [{ wch: 30 }, { wch: 36 }];

  XLSX.utils.book_append_sheet(workbook, bookingsSheet, 'Bookings');
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  const arrayBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const safeBusiness = settings.businessName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'MG_TRAVELS';
  const fileName = `${safeBusiness}_Bookings_Sheet.xlsx`;

  return {
    fileName,
    blob,
    rows,
    headers,
    valuesMatrix,
    summaryRows,
  };
};

export const downloadExcelLocally = (payload: ExcelWorkbookPayload) => {
  const url = URL.createObjectURL(payload.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = payload.fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export interface DriveFileResult {
  id: string;
  name: string;
  webViewLink?: string;
  modifiedTime?: string;
}

export const saveExcelToGoogleDrive = async (
  accessToken: string,
  payload: ExcelWorkbookPayload,
  existingFileId?: string
): Promise<DriveFileResult> => {
  const metadata = existingFileId
    ? { name: payload.fileName }
    : {
        name: payload.fileName,
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        description: 'Auto-generated booking Excel sheet from MG TRAVELS Car Booking Manager',
      };

  const form = new FormData();
  form.append(
    'metadata',
    new Blob([JSON.stringify(metadata)], { type: 'application/json' })
  );
  form.append('file', payload.blob, payload.fileName);

  const endpoint = existingFileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFileId)}?uploadType=multipart&fields=id,name,webViewLink,modifiedTime`
    : `https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,modifiedTime`;

  const response = await fetch(endpoint, {
    method: existingFileId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  if (!response.ok) {
    // If file was deleted from Drive by user, fall back to creating a fresh one if this was an update attempt
    if (response.status === 404 && existingFileId) {
      return saveExcelToGoogleDrive(accessToken, payload, undefined);
    }
    const errText = await response.text();
    throw new Error(`Google Drive upload failed (${response.status}): ${errText}`);
  }

  return response.json();
};

export interface GoogleSheetSyncResult {
  spreadsheetId: string;
  spreadsheetUrl: string;
}

export const syncBookingsToGoogleSheet = async (
  accessToken: string,
  payload: ExcelWorkbookPayload,
  settings: BusinessSettings,
  existingSpreadsheetId?: string
): Promise<GoogleSheetSyncResult> => {
  let spreadsheetId = existingSpreadsheetId;
  let spreadsheetUrl = '';
  let targetTabName = 'Bookings';

  if (spreadsheetId) {
    // Inspect existing spreadsheet metadata first (never hardcode tab names)
    const metaRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=spreadsheetUrl,sheets.properties.title`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (metaRes.status === 404) {
      spreadsheetId = undefined;
    } else if (!metaRes.ok) {
      const errText = await metaRes.text();
      throw new Error(`Google Sheets lookup failed (${metaRes.status}): ${errText}`);
    } else {
      const meta = await metaRes.json();
      spreadsheetUrl = meta.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
      const existingTitles: string[] = (meta.sheets || []).map((s: any) => s.properties?.title).filter(Boolean);
      if (existingTitles.includes('Bookings')) {
        targetTabName = 'Bookings';
      } else if (existingTitles.length > 0) {
        targetTabName = existingTitles[0];
      }
    }
  }

  if (!spreadsheetId) {
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: `${settings.businessName || 'MG TRAVELS'} - Live Bookings Register`,
        },
        sheets: [
          { properties: { title: 'Bookings' } },
          { properties: { title: 'Summary' } },
        ],
      }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      throw new Error(`Could not create Google Sheet (${createRes.status}): ${errText}`);
    }

    const created = await createRes.json();
    spreadsheetId = created.spreadsheetId;
    spreadsheetUrl = created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
    targetTabName = created.sheets?.[0]?.properties?.title || 'Bookings';
  }

  // Clear existing range first so deleted rows don't linger
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId!)}/values/${encodeURIComponent(`${targetTabName}!A1:Z500`)}:clear`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  // Fill sheet with latest booking details
  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId!)}/values/${encodeURIComponent(`${targetTabName}!A1`)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: `${targetTabName}!A1`,
        majorDimension: 'ROWS',
        values: payload.valuesMatrix,
      }),
    }
  );

  if (!updateRes.ok) {
    const errText = await updateRes.text();
    throw new Error(`Failed to write rows to Google Sheet (${updateRes.status}): ${errText}`);
  }

  // Also update Summary tab if present
  const summaryRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId!)}?fields=sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (summaryRes.ok) {
    const meta = await summaryRes.json();
    const titles: string[] = (meta.sheets || []).map((s: any) => s.properties?.title).filter(Boolean);
    if (titles.includes('Summary')) {
      await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId!)}/values/${encodeURIComponent('Summary!A1')}?valueInputOption=USER_ENTERED`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            range: 'Summary!A1',
            majorDimension: 'ROWS',
            values: [['Metric', 'Value'], ...payload.summaryRows],
          }),
        }
      );
    }
  }

  return {
    spreadsheetId: spreadsheetId!,
    spreadsheetUrl,
  };
};

export const listDriveBookingFiles = async (
  accessToken: string
): Promise<DriveFileResult[]> => {
  const res = await fetch(
    'https://www.googleapis.com/drive/v3/files?q=trashed%3Dfalse&fields=files(id,name,mimeType,modifiedTime,webViewLink)&orderBy=modifiedTime%20desc&pageSize=10',
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to list Google Drive files (${res.status}): ${errText}`);
  }
  const data = await res.json();
  return data.files || [];
};

const toBase64Url = (str: string): string => {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

export interface GmailSummaryMessage {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

export const sendGmailMessage = async (
  accessToken: string,
  to: string,
  subject: string,
  bodyText: string
): Promise<{ id: string; threadId: string }> => {
  const rawEmail = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    bodyText,
  ].join('\r\n');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: toBase64Url(rawEmail),
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gmail send failed (${res.status}): ${errText}`);
  }

  return res.json();
};

export const listRecentGmailMessages = async (
  accessToken: string,
  maxResults = 5
): Promise<GmailSummaryMessage[]> => {
  const listRes = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${maxResults}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!listRes.ok) {
    const errText = await listRes.text();
    throw new Error(`Gmail list failed (${listRes.status}): ${errText}`);
  }
  const listData = await listRes.json();
  const messages: { id: string }[] = listData.messages || [];

  const details = await Promise.all(
    messages.map(async (m) => {
      const msgRes = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );
      if (!msgRes.ok) {
        return {
          id: m.id,
          subject: '(Message)',
          from: '',
          date: '',
          snippet: '',
        };
      }
      const msgData = await msgRes.json();
      const headers: { name: string; value: string }[] = msgData.payload?.headers || [];
      const getHeader = (name: string) =>
        headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

      return {
        id: m.id,
        subject: getHeader('Subject') || '(No subject)',
        from: getHeader('From'),
        date: getHeader('Date'),
        snippet: msgData.snippet || '',
      };
    })
  );

  return details;
};

