/**
 * Google Workspace Service
 * Handles Gmail, Google Tasks, Google Sheets, Google Forms, and Google Picker APIs
 */

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  snippet?: string;
  from?: string;
  subject?: string;
  date?: string;
}

export interface GoogleTaskList {
  id: string;
  title: string;
  updated?: string;
}

export interface GoogleTaskItem {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
  updated?: string;
}

export interface DriveSpreadsheetSummary {
  id: string;
  name: string;
  modifiedTime?: string;
}

export interface DriveFormSummary {
  id: string;
  name: string;
  modifiedTime?: string;
}

export interface FormResponseItem {
  responseId: string;
  createTime: string;
  lastSubmittedTime: string;
  answers?: Record<string, { textAnswers?: { answers?: { value?: string }[] } }>;
}

export interface PickedFileResult {
  id: string;
  name: string;
  url: string;
  mimeType: string;
}

// -------------------------------------------------------------
// GMAIL API
// -------------------------------------------------------------

export async function listGmailMessages(accessToken: string, query = '', maxResults = 15): Promise<GmailMessageSummary[]> {
  const params = new URLSearchParams({ maxResults: String(maxResults) });
  if (query.trim()) params.set('q', query.trim());

  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Gmail API Error: ${res.status}`);
  }

  const data = await res.json();
  const rawList: { id: string; threadId: string }[] = data.messages || [];

  // Fetch headers for top messages to display subject and sender
  const detailed = await Promise.all(
    rawList.slice(0, 10).map(async (msg) => {
      try {
        const detailRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (!detailRes.ok) return { id: msg.id, threadId: msg.threadId };
        const detailData = await detailRes.json();
        const headers = detailData.payload?.headers || [];
        const subject = headers.find((h: any) => h.name.toLowerCase() === 'subject')?.value || '(No Subject)';
        const from = headers.find((h: any) => h.name.toLowerCase() === 'from')?.value || 'Unknown';
        const date = headers.find((h: any) => h.name.toLowerCase() === 'date')?.value || '';
        return {
          id: msg.id,
          threadId: msg.threadId,
          snippet: detailData.snippet || '',
          subject,
          from,
          date,
        };
      } catch {
        return { id: msg.id, threadId: msg.threadId };
      }
    })
  );

  return detailed;
}

export async function sendGmailMessage(
  accessToken: string,
  to: string,
  subject: string,
  body: string
): Promise<{ id: string }> {
  // Construct RFC 2822 email
  const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
  const emailLines = [
    `To: ${to}`,
    'Content-Type: text/plain; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: ${utf8Subject}`,
    '',
    body,
  ];
  const emailRaw = emailLines.join('\r\n');
  const base64EncodedEmail = btoa(unescape(encodeURIComponent(emailRaw)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw: base64EncodedEmail }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Failed to send email: ${res.status}`);
  }

  return await res.json();
}

export async function deleteGmailMessage(accessToken: string, messageId: string): Promise<boolean> {
  const safeId = encodeURIComponent(messageId.trim());
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${safeId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok && res.status !== 204) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Failed to delete message: ${res.status}`);
  }

  return true;
}

// -------------------------------------------------------------
// GOOGLE TASKS API
// -------------------------------------------------------------

export async function listTaskLists(accessToken: string): Promise<GoogleTaskList[]> {
  const res = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Tasks API Error: ${res.status}`);
  }

  const data = await res.json();
  return data.items || [];
}

export async function listTasks(accessToken: string, taskListId: string): Promise<GoogleTaskItem[]> {
  const safeListId = encodeURIComponent(taskListId.trim());
  const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${safeListId}/tasks?showCompleted=true&showHidden=true`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Tasks API Error: ${res.status}`);
  }

  const data = await res.json();
  return data.items || [];
}

export async function createGoogleTask(
  accessToken: string,
  taskListId: string,
  task: { title: string; notes?: string; due?: string }
): Promise<GoogleTaskItem> {
  const safeListId = encodeURIComponent(taskListId.trim());
  const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${safeListId}/tasks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(task),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Failed to create task: ${res.status}`);
  }

  return await res.json();
}

export async function updateGoogleTaskStatus(
  accessToken: string,
  taskListId: string,
  taskId: string,
  completed: boolean
): Promise<GoogleTaskItem> {
  const safeListId = encodeURIComponent(taskListId.trim());
  const safeTaskId = encodeURIComponent(taskId.trim());
  const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${safeListId}/tasks/${safeTaskId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      status: completed ? 'completed' : 'needsAction',
    }),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Failed to update task: ${res.status}`);
  }

  return await res.json();
}

export async function deleteGoogleTask(accessToken: string, taskListId: string, taskId: string): Promise<boolean> {
  const safeListId = encodeURIComponent(taskListId.trim());
  const safeTaskId = encodeURIComponent(taskId.trim());
  const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${safeListId}/tasks/${safeTaskId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok && res.status !== 204) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Failed to delete task: ${res.status}`);
  }

  return true;
}

// -------------------------------------------------------------
// GOOGLE SHEETS API (via Drive Files & Sheets v4)
// -------------------------------------------------------------

export async function listSpreadsheets(accessToken: string): Promise<DriveSpreadsheetSummary[]> {
  const query = "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false";
  const params = new URLSearchParams({
    q: query,
    fields: 'files(id, name, modifiedTime)',
    pageSize: '20',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Drive/Sheets API Error: ${res.status}`);
  }

  const data = await res.json();
  return data.files || [];
}

export async function getSpreadsheetDetails(accessToken: string, spreadsheetId: string): Promise<any> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${safeId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Sheets API Error: ${res.status}`);
  }

  return await res.json();
}

export async function getSheetValues(accessToken: string, spreadsheetId: string, range = 'A1:Z50'): Promise<string[][]> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const safeRange = encodeURIComponent(range.trim());
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${safeId}/values/${safeRange}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Sheets API Error: ${res.status}`);
  }

  const data = await res.json();
  return data.values || [];
}

export async function appendSheetRow(
  accessToken: string,
  spreadsheetId: string,
  range = 'A1',
  values: (string | number)[]
): Promise<any> {
  const safeId = encodeURIComponent(spreadsheetId.trim());
  const safeRange = encodeURIComponent(range.trim());
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${safeId}/values/${safeRange}:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [values],
      }),
    }
  );

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Sheets Append Error: ${res.status}`);
  }

  return await res.json();
}

// -------------------------------------------------------------
// GOOGLE FORMS API
// -------------------------------------------------------------

export async function listForms(accessToken: string): Promise<DriveFormSummary[]> {
  const query = "mimeType='application/vnd.google-apps.form' and trashed=false";
  const params = new URLSearchParams({
    q: query,
    fields: 'files(id, name, modifiedTime)',
    pageSize: '20',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Drive/Forms API Error: ${res.status}`);
  }

  const data = await res.json();
  return data.files || [];
}

export async function getFormDetails(accessToken: string, formId: string): Promise<any> {
  const safeFormId = encodeURIComponent(formId.trim());
  const res = await fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Forms API Error: ${res.status}`);
  }

  return await res.json();
}

export async function getFormResponses(accessToken: string, formId: string): Promise<FormResponseItem[]> {
  const safeFormId = encodeURIComponent(formId.trim());
  const res = await fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}/responses`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Forms API Error: ${res.status}`);
  }

  const data = await res.json();
  return data.responses || [];
}

// -------------------------------------------------------------
// GOOGLE PICKER API
// -------------------------------------------------------------

let isGapiLoaded = false;
let isPickerLoaded = false;

function loadGapiScript(): Promise<void> {
  if (isGapiLoaded && (window as any).gapi) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.getElementById('google-api-script');
    if (existing) {
      if ((window as any).gapi) {
        isGapiLoaded = true;
        resolve();
      } else {
        existing.addEventListener('load', () => {
          isGapiLoaded = true;
          resolve();
        });
      }
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-api-script';
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.defer = true;
    script.onload = () => {
      isGapiLoaded = true;
      resolve();
    };
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

export async function openGooglePicker(options: {
  accessToken: string;
  onPicked: (file: PickedFileResult) => void;
  onCancel?: () => void;
}): Promise<void> {
  await loadGapiScript();

  const gapi = (window as any).gapi;
  if (!gapi) {
    throw new Error('Google API client failed to load');
  }

  if (!isPickerLoaded) {
    await new Promise<void>((resolve) => {
      gapi.load('picker', () => {
        isPickerLoaded = true;
        resolve();
      });
    });
  }

  const google = (window as any).google;
  if (!google?.picker) {
    throw new Error('Google Picker library is unavailable');
  }

  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  const docsView = new google.picker.DocsView(google.picker.ViewId.DOCS);
  docsView.setIncludeFolders(true);

  const picker = new google.picker.PickerBuilder()
    .addView(docsView)
    .addView(new google.picker.DocsView(google.picker.ViewId.SPREADSHEETS))
    .addView(new google.picker.DocsView(google.picker.ViewId.FORMS))
    .setOAuthToken(options.accessToken)
    .setOrigin(pickerOrigin)
    .setCallback((data: any) => {
      if (data.action === google.picker.Action.PICKED) {
        const doc = data.docs?.[0];
        if (doc) {
          options.onPicked({
            id: doc.id,
            name: doc.name,
            url: doc.url || `https://drive.google.com/open?id=${doc.id}`,
            mimeType: doc.mimeType || '',
          });
        }
      } else if (data.action === google.picker.Action.CANCEL) {
        if (options.onCancel) options.onCancel();
      }
    })
    .build();

  picker.setVisible(true);
}

// -------------------------------------------------------------
// GOOGLE MEET API
// -------------------------------------------------------------

export interface GoogleMeetSpace {
  name: string;
  meetingUri: string;
  meetingCode: string;
  config?: {
    accessType?: string;
  };
}

export async function createGoogleMeetSpace(
  accessToken: string,
  config?: { accessType?: string }
): Promise<GoogleMeetSpace> {
  const res = await fetch('https://meet.googleapis.com/v2/spaces', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config ? { config } : {}),
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Google Meet API Error: ${res.status}`);
  }

  return await res.json();
}

export async function getGoogleMeetSpace(
  accessToken: string,
  spaceName: string
): Promise<GoogleMeetSpace> {
  const safeName = spaceName.startsWith('spaces/') ? spaceName : `spaces/${spaceName}`;
  const res = await fetch(`https://meet.googleapis.com/v2/${encodeURIComponent(safeName)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(errorBody?.error?.message || `Google Meet API Error: ${res.status}`);
  }

  return await res.json();
}

// -------------------------------------------------------------
// GOOGLE KEEP & NOTES
// -------------------------------------------------------------

export interface KeepNoteItem {
  id: string;
  title: string;
  textBody: string;
  labels?: string[];
  color?: string;
  isPinned?: boolean;
  updatedAt: string;
}

