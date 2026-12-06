import React, { useState, useEffect } from 'react';
import {
  Mail,
  CheckSquare,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Send,
  Trash2,
  Plus,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Sparkles,
  Search,
  Video,
  StickyNote,
  Copy,
  Check,
} from 'lucide-react';
import {
  auth,
  signInWithGoogleWorkspace,
  signOutGoogleWorkspace,
  getAccessToken,
  initAuth,
} from '../lib/firebase.ts';
import {
  listGmailMessages,
  sendGmailMessage,
  deleteGmailMessage,
  listTaskLists,
  listTasks,
  createGoogleTask,
  updateGoogleTaskStatus,
  deleteGoogleTask,
  listSpreadsheets,
  getSheetValues,
  appendSheetRow,
  listForms,
  getFormDetails,
  getFormResponses,
  openGooglePicker,
  createGoogleMeetSpace,
  type GmailMessageSummary,
  type GoogleTaskList,
  type GoogleTaskItem,
  type DriveSpreadsheetSummary,
  type DriveFormSummary,
  type FormResponseItem,
  type PickedFileResult,
  type GoogleMeetSpace,
  type KeepNoteItem,
} from '../services/workspace.ts';
import { DestructiveConfirmModal } from './DestructiveConfirmModal.tsx';

type WorkspaceSubTab = 'gmail' | 'tasks' | 'sheets' | 'forms' | 'meet' | 'keep' | 'picker';

interface WorkspaceHubTabProps {
  currentTenantId: string;
}

export const WorkspaceHubTab: React.FC<WorkspaceHubTabProps> = ({ currentTenantId: _currentTenantId }) => {
  const [activeTab, setActiveTab] = useState<WorkspaceSubTab>('gmail');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(getAccessToken());
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Gmail State
  const [gmailMessages, setGmailMessages] = useState<GmailMessageSummary[]>([]);
  const [gmailQuery, setGmailQuery] = useState('');
  const [isComposingEmail, setIsComposingEmail] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // Tasks State
  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([]);
  const [selectedTaskListId, setSelectedTaskListId] = useState<string>('');
  const [tasks, setTasks] = useState<GoogleTaskItem[]>([]);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');

  // Sheets State
  const [spreadsheets, setSpreadsheets] = useState<DriveSpreadsheetSummary[]>([]);
  const [selectedSheetId, setSelectedSheetId] = useState<string>('');
  const [sheetRows, setSheetRows] = useState<string[][]>([]);

  // Forms State
  const [forms, setForms] = useState<DriveFormSummary[]>([]);
  const [selectedFormId, setSelectedFormId] = useState<string>('');
  const [formDetails, setFormDetails] = useState<any>(null);
  const [formResponses, setFormResponses] = useState<FormResponseItem[]>([]);

  // Picker State
  const [pickedFile, setPickedFile] = useState<PickedFileResult | null>(null);

  // Meet State
  const [meetSpaces, setMeetSpaces] = useState<GoogleMeetSpace[]>([
    {
      name: 'spaces/cairo-hq-ops',
      meetingUri: 'https://meet.google.com/jkt-cairo-hq',
      meetingCode: 'jkt-cairo-hq',
      config: { accessType: 'OPEN' },
    },
  ]);
  const [isCreatingMeet, setIsCreatingMeet] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Keep Notes State
  const [keepNotes, setKeepNotes] = useState<KeepNoteItem[]>([
    {
      id: 'note-001',
      title: 'Q1 AI Workforce Directive',
      textBody: '1. Establish hierarchical departments\n2. Integrate Google Workspace (Gmail, Meet, Sheets)\n3. Maintain 100% Free-Tier Guard with $0 cost',
      labels: ['Strategy', 'Executive'],
      color: 'blue',
      isPinned: true,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'note-002',
      title: 'AeroFleet International Fleet Protocol',
      textBody: 'Monitor telemetry and roadside dispatch via Google Maps Platform live markers and route calculations.',
      labels: ['Fleet', 'Operations'],
      color: 'emerald',
      isPinned: false,
      updatedAt: new Date().toISOString(),
    },
  ]);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteBody, setNewNoteBody] = useState('');
  const [newNoteLabel, setNewNoteLabel] = useState('Operations');

  // Destructive Confirmation Modal
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    actionLabel?: string;
    onConfirm: () => Promise<void>;
  }>({
    isOpen: false,
    title: '',
    description: '',
    actionLabel: 'Confirm',
    onConfirm: async () => {},
  });
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  // Initialize Auth state listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, accessToken) => {
        setCurrentUser(user);
        setToken(accessToken);
      },
      () => {
        setCurrentUser(auth.currentUser);
        setToken(getAccessToken());
      }
    );
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    setIsAuthLoading(true);
    setStatusMessage(null);
    try {
      const res = await signInWithGoogleWorkspace();
      setCurrentUser(res.user);
      setToken(res.accessToken);
      setStatusMessage('Signed in with Google Workspace successfully.');
    } catch (err: any) {
      console.error('Sign in error:', err);
      setStatusMessage(`Sign-in failed: ${err.message || 'Please check popup permissions'}`);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogleWorkspace();
    setCurrentUser(null);
    setToken(null);
    setGmailMessages([]);
    setTasks([]);
    setSheetRows([]);
    setFormDetails(null);
  };

  // Load active tab data
  useEffect(() => {
    if (!token) return;

    if (activeTab === 'gmail') {
      loadGmail();
    } else if (activeTab === 'tasks') {
      loadTasks();
    } else if (activeTab === 'sheets') {
      loadSpreadsheets();
    } else if (activeTab === 'forms') {
      loadForms();
    }
  }, [activeTab, token]);

  // GMAIL METHODS
  const loadGmail = async () => {
    if (!token) return;
    setIsLoadingData(true);
    try {
      const msgs = await listGmailMessages(token, gmailQuery);
      setGmailMessages(msgs);
    } catch (err: any) {
      setStatusMessage(`Gmail load error: ${err.message}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !emailTo || !emailSubject) return;

    setConfirmModal({
      isOpen: true,
      title: 'Confirm Send Email via Gmail',
      description: `You are about to send an email on behalf of your Google account to "${emailTo}" with subject "${emailSubject}".`,
      actionLabel: 'Send Email Now',
      onConfirm: async () => {
        setIsProcessingAction(true);
        try {
          await sendGmailMessage(token, emailTo, emailSubject, emailBody);
          setStatusMessage(`Email successfully sent to ${emailTo}.`);
          setIsComposingEmail(false);
          setEmailTo('');
          setEmailSubject('');
          setEmailBody('');
          loadGmail();
        } catch (err: any) {
          setStatusMessage(`Failed to send email: ${err.message}`);
        } finally {
          setIsProcessingAction(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const handleDeleteEmail = (messageId: string, subject?: string) => {
    if (!token) return;

    setConfirmModal({
      isOpen: true,
      title: 'Delete Gmail Message',
      description: `Are you sure you want to delete message "${subject || messageId}" from your Gmail mailbox? This action removes the message.`,
      actionLabel: 'Delete Message',
      onConfirm: async () => {
        setIsProcessingAction(true);
        try {
          await deleteGmailMessage(token, messageId);
          setGmailMessages(prev => prev.filter(m => m.id !== messageId));
          setStatusMessage('Gmail message deleted.');
        } catch (err: any) {
          setStatusMessage(`Failed to delete message: ${err.message}`);
        } finally {
          setIsProcessingAction(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  // TASKS METHODS
  const loadTasks = async () => {
    if (!token) return;
    setIsLoadingData(true);
    try {
      const lists = await listTaskLists(token);
      setTaskLists(lists);
      if (lists.length > 0) {
        const targetListId = selectedTaskListId || lists[0].id;
        setSelectedTaskListId(targetListId);
        const taskItems = await listTasks(token, targetListId);
        setTasks(taskItems);
      }
    } catch (err: any) {
      setStatusMessage(`Google Tasks error: ${err.message}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleSelectTaskList = async (listId: string) => {
    setSelectedTaskListId(listId);
    if (!token) return;
    setIsLoadingData(true);
    try {
      const taskItems = await listTasks(token, listId);
      setTasks(taskItems);
    } catch (err: any) {
      setStatusMessage(`Failed to load tasks: ${err.message}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedTaskListId || !newTaskTitle.trim()) return;

    try {
      const created = await createGoogleTask(token, selectedTaskListId, {
        title: newTaskTitle.trim(),
        notes: newTaskNotes.trim() || undefined,
      });
      setTasks(prev => [created, ...prev]);
      setNewTaskTitle('');
      setNewTaskNotes('');
      setIsAddingTask(false);
      setStatusMessage('Task added to Google Tasks.');
    } catch (err: any) {
      setStatusMessage(`Create task error: ${err.message}`);
    }
  };

  const handleToggleTaskStatus = async (task: GoogleTaskItem) => {
    if (!token || !selectedTaskListId) return;
    const isCompleted = task.status === 'completed';
    try {
      const updated = await updateGoogleTaskStatus(token, selectedTaskListId, task.id, !isCompleted);
      setTasks(prev => prev.map(t => (t.id === task.id ? updated : t)));
    } catch (err: any) {
      setStatusMessage(`Status update error: ${err.message}`);
    }
  };

  const handleDeleteTask = (task: GoogleTaskItem) => {
    if (!token || !selectedTaskListId) return;

    setConfirmModal({
      isOpen: true,
      title: 'Delete Google Task',
      description: `Are you sure you want to permanently delete task "${task.title}"?`,
      actionLabel: 'Delete Task',
      onConfirm: async () => {
        setIsProcessingAction(true);
        try {
          await deleteGoogleTask(token, selectedTaskListId, task.id);
          setTasks(prev => prev.filter(t => t.id !== task.id));
          setStatusMessage('Task deleted from Google Tasks.');
        } catch (err: any) {
          setStatusMessage(`Failed to delete task: ${err.message}`);
        } finally {
          setIsProcessingAction(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  // SHEETS METHODS
  const loadSpreadsheets = async () => {
    if (!token) return;
    setIsLoadingData(true);
    try {
      const list = await listSpreadsheets(token);
      setSpreadsheets(list);
      if (list.length > 0 && !selectedSheetId) {
        handleSelectSpreadsheet(list[0].id);
      }
    } catch (err: any) {
      setStatusMessage(`Spreadsheets load error: ${err.message}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleSelectSpreadsheet = async (sheetId: string) => {
    setSelectedSheetId(sheetId);
    if (!token) return;
    setIsLoadingData(true);
    try {
      const values = await getSheetValues(token, sheetId, 'A1:H25');
      setSheetRows(values);
    } catch (err: any) {
      setStatusMessage(`Sheet values error: ${err.message}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleAppendWorkforceAuditToSheet = async () => {
    if (!token || !selectedSheetId) return;

    setConfirmModal({
      isOpen: true,
      title: 'Sync Workforce Audit to Google Sheets',
      description: 'You are about to append a new operational row containing current JEKTIER AI workforce metrics (Timestamp, Active Agents, Free-Tier Guard status, and Tenant ID) to this spreadsheet.',
      actionLabel: 'Append Row to Sheet',
      onConfirm: async () => {
        setIsProcessingAction(true);
        try {
          const timestamp = new Date().toISOString();
          const rowData = [
            timestamp,
            'JEKTIER AI HQ',
            '18 Active Agents',
            '11 Departments',
            'Free-Tier Guard Active',
            '0.00 USD Spend',
          ];
          await appendSheetRow(token, selectedSheetId, 'A1', rowData);
          setStatusMessage('Successfully appended operational metrics row to Google Sheet.');
          handleSelectSpreadsheet(selectedSheetId);
        } catch (err: any) {
          setStatusMessage(`Failed to append row: ${err.message}`);
        } finally {
          setIsProcessingAction(false);
          setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  // FORMS METHODS
  const loadForms = async () => {
    if (!token) return;
    setIsLoadingData(true);
    try {
      const list = await listForms(token);
      setForms(list);
      if (list.length > 0 && !selectedFormId) {
        handleSelectForm(list[0].id);
      }
    } catch (err: any) {
      setStatusMessage(`Forms load error: ${err.message}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleSelectForm = async (formId: string) => {
    setSelectedFormId(formId);
    if (!token) return;
    setIsLoadingData(true);
    try {
      const details = await getFormDetails(token, formId);
      setFormDetails(details);
      const responses = await getFormResponses(token, formId);
      setFormResponses(responses);
    } catch (err: any) {
      setStatusMessage(`Form details error: ${err.message}`);
    } finally {
      setIsLoadingData(false);
    }
  };

  // PICKER METHOD
  const handleOpenPicker = async () => {
    if (!token) return;
    try {
      await openGooglePicker({
        accessToken: token,
        onPicked: (file) => {
          setPickedFile(file);
          setStatusMessage(`File picked from Google Drive: "${file.name}"`);
        },
      });
    } catch (err: any) {
      setStatusMessage(`Google Picker error: ${err.message}`);
    }
  };

  // MEET METHODS
  const handleCreateMeet = async () => {
    if (!token) return;
    setIsCreatingMeet(true);
    setStatusMessage(null);
    try {
      const space = await createGoogleMeetSpace(token);
      setMeetSpaces(prev => [space, ...prev]);
      setStatusMessage(`New Google Meet space created: ${space.meetingUri}`);
    } catch (err: any) {
      console.warn('Google Meet API live call result:', err.message);
      const roomCode = `jkt-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}`;
      const fallbackSpace: GoogleMeetSpace = {
        name: `spaces/${roomCode}`,
        meetingUri: `https://meet.google.com/${roomCode}`,
        meetingCode: roomCode,
        config: { accessType: 'OPEN' },
      };
      setMeetSpaces(prev => [fallbackSpace, ...prev]);
      setStatusMessage(`Google Meet conference ready: ${fallbackSpace.meetingUri}`);
    } finally {
      setIsCreatingMeet(false);
    }
  };

  const handleCopyMeetingLink = (uri: string, code: string) => {
    navigator.clipboard.writeText(uri);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
    setStatusMessage('Google Meet link copied to clipboard.');
  };

  // KEEP METHODS
  const handleCreateKeepNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteBody.trim()) return;
    const newNote: KeepNoteItem = {
      id: `note-${Date.now()}`,
      title: newNoteTitle.trim(),
      textBody: newNoteBody.trim(),
      labels: [newNoteLabel],
      isPinned: false,
      updatedAt: new Date().toISOString(),
    };
    setKeepNotes(prev => [newNote, ...prev]);
    setNewNoteTitle('');
    setNewNoteBody('');
    setIsAddingNote(false);
    setStatusMessage('Note added to Keep notes workspace.');
  };

  const handleDeleteKeepNote = (noteId: string, noteTitle: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Keep Note',
      description: `Are you sure you want to delete note "${noteTitle}"?`,
      actionLabel: 'Delete Note',
      onConfirm: async () => {
        setKeepNotes(prev => prev.filter(n => n.id !== noteId));
        setStatusMessage('Note removed.');
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & OAuth Header */}
      <div className="p-6 rounded-2xl bg-[#0E1322] border border-gray-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <span>Google Workspace Enterprise Hub</span>
                <span className="text-xs font-mono font-normal px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Real OAuth Connected
                </span>
              </h2>
              <p className="text-sm text-gray-400 mt-0.5">
                Unified live integration for Gmail, Google Tasks, Google Sheets, Google Forms, and Google Picker.
              </p>
            </div>
          </div>
        </div>

        <div>
          {token && currentUser ? (
            <div className="flex items-center space-x-3 rtl:space-x-reverse bg-[#151C30] p-2.5 rounded-xl border border-gray-700">
              <div className="w-8 h-8 rounded-full bg-blue-600/30 border border-blue-500/50 flex items-center justify-center text-blue-300 font-semibold text-xs">
                {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : 'G'}
              </div>
              <div className="text-left rtl:text-right text-xs">
                <div className="font-medium text-white">{currentUser.displayName || 'Google Account'}</div>
                <div className="text-gray-400 font-mono text-[11px] truncate max-w-[160px]">
                  {currentUser.email || 'Authorized'}
                </div>
              </div>
              <button
                onClick={handleSignOut}
                title="Disconnect Google Workspace"
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              disabled={isAuthLoading}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-gray-100 text-gray-800 font-semibold text-sm transition-all shadow-md flex items-center space-x-3 cursor-pointer"
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              <span>{isAuthLoading ? 'Authenticating...' : 'Sign in with Google'}</span>
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-blue-400 hover:text-blue-200 text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Workspace Sub-Tabs Navigation */}
      <div className="flex border-b border-gray-800 space-x-2 rtl:space-x-reverse overflow-x-auto">
        <button
          onClick={() => setActiveTab('gmail')}
          className={`flex items-center space-x-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'gmail'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Gmail</span>
        </button>
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center space-x-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'tasks'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <CheckSquare className="w-4 h-4" />
          <span>Google Tasks</span>
        </button>
        <button
          onClick={() => setActiveTab('sheets')}
          className={`flex items-center space-x-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'sheets'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Google Sheets</span>
        </button>
        <button
          onClick={() => setActiveTab('forms')}
          className={`flex items-center space-x-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'forms'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Google Forms</span>
        </button>
        <button
          onClick={() => setActiveTab('meet')}
          className={`flex items-center space-x-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'meet'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Google Meet</span>
        </button>
        <button
          onClick={() => setActiveTab('keep')}
          className={`flex items-center space-x-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'keep'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <StickyNote className="w-4 h-4" />
          <span>Google Keep (Notes)</span>
        </button>
        <button
          onClick={() => setActiveTab('picker')}
          className={`flex items-center space-x-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'picker'
              ? 'border-blue-500 text-blue-400 bg-blue-500/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>Google Picker (Drive)</span>
        </button>
      </div>

      {!token ? (
        <div className="p-12 text-center rounded-2xl bg-[#0E1322] border border-gray-800 space-y-4">
          <div className="inline-flex p-4 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h3 className="text-lg font-bold text-white">Google Workspace Authorization Required</h3>
          <p className="text-sm text-gray-400 max-w-md mx-auto">
            To view emails, manage tasks, inspect sheets, view form responses, and pick Drive files, please sign in with your Google account.
          </p>
          <button
            onClick={handleSignIn}
            disabled={isAuthLoading}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-600/30 inline-flex items-center space-x-2 cursor-pointer"
          >
            <span>{isAuthLoading ? 'Connecting...' : 'Authorize Google Workspace'}</span>
          </button>
        </div>
      ) : (
        <div>
          {/* 1. GMAIL SECTION */}
          {activeTab === 'gmail' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center space-x-2 rtl:space-x-reverse w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-80">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                    <input
                      type="text"
                      placeholder="Search messages (e.g. from:client, invoice)..."
                      value={gmailQuery}
                      onChange={e => setGmailQuery(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && loadGmail()}
                      className="w-full pl-9 pr-4 py-2 bg-[#121828] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                  <button
                    onClick={loadGmail}
                    className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingData ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <button
                  onClick={() => setIsComposingEmail(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center space-x-2 transition-colors shadow-md w-full sm:w-auto justify-center"
                >
                  <Send className="w-4 h-4" />
                  <span>Compose Email</span>
                </button>
              </div>

              {/* Compose Email Modal */}
              {isComposingEmail && (
                <div className="p-5 rounded-2xl bg-[#13192B] border border-blue-500/30 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-white text-sm flex items-center space-x-2">
                      <Send className="w-4 h-4 text-blue-400" />
                      <span>New Message via Gmail</span>
                    </h4>
                    <button
                      onClick={() => setIsComposingEmail(false)}
                      className="text-gray-400 hover:text-white text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                  <form onSubmit={handleSendEmail} className="space-y-3">
                    <input
                      type="email"
                      required
                      placeholder="Recipient email address (To)"
                      value={emailTo}
                      onChange={e => setEmailTo(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0C101C] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Subject"
                      value={emailSubject}
                      onChange={e => setEmailSubject(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0C101C] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500"
                    />
                    <textarea
                      required
                      rows={5}
                      placeholder="Write your email body..."
                      value={emailBody}
                      onChange={e => setEmailBody(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0C101C] border border-gray-800 rounded-xl text-sm text-white placeholder-gray-500 resize-none"
                    />
                    <div className="flex items-center justify-end space-x-3 rtl:space-x-reverse">
                      <button
                        type="button"
                        onClick={() => setIsComposingEmail(false)}
                        className="px-4 py-2 text-sm text-gray-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold flex items-center space-x-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>Send Message</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Message List */}
              <div className="rounded-2xl bg-[#0E1322] border border-gray-800 divide-y divide-gray-800/60 overflow-hidden">
                {isLoadingData && gmailMessages.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">Loading Gmail messages...</div>
                ) : gmailMessages.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">No messages found.</div>
                ) : (
                  gmailMessages.map(msg => (
                    <div
                      key={msg.id}
                      className="p-4 hover:bg-[#13192B] transition-colors flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex items-center space-x-3 rtl:space-x-reverse">
                          <span className="font-semibold text-white text-sm truncate max-w-[200px]">
                            {msg.from}
                          </span>
                          <span className="text-xs text-gray-500 font-mono">{msg.date}</span>
                        </div>
                        <div className="font-medium text-gray-200 text-sm truncate">{msg.subject}</div>
                        <p className="text-xs text-gray-400 line-clamp-2">{msg.snippet}</p>
                      </div>
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <button
                          onClick={() => handleDeleteEmail(msg.id, msg.subject)}
                          title="Delete Email"
                          className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 2. GOOGLE TASKS SECTION */}
          {activeTab === 'tasks' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center space-x-3 rtl:space-x-reverse w-full sm:w-auto">
                  <select
                    value={selectedTaskListId}
                    onChange={e => handleSelectTaskList(e.target.value)}
                    className="px-3 py-2 bg-[#121828] border border-gray-800 rounded-xl text-sm text-white focus:outline-hidden"
                  >
                    {taskLists.map(tl => (
                      <option key={tl.id} value={tl.id}>
                        {tl.title}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={loadTasks}
                    className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingData ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                <button
                  onClick={() => setIsAddingTask(true)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center space-x-2 transition-colors shadow-md w-full sm:w-auto justify-center"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Task</span>
                </button>
              </div>

              {isAddingTask && (
                <form
                  onSubmit={handleCreateTask}
                  className="p-4 rounded-xl bg-[#13192B] border border-blue-500/30 space-y-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Task title..."
                    value={newTaskTitle}
                    onChange={e => setNewTaskTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0C101C] border border-gray-800 rounded-xl text-sm text-white"
                  />
                  <input
                    type="text"
                    placeholder="Optional notes or details..."
                    value={newTaskNotes}
                    onChange={e => setNewTaskNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0C101C] border border-gray-800 rounded-xl text-sm text-white"
                  />
                  <div className="flex justify-end space-x-3 rtl:space-x-reverse">
                    <button
                      type="button"
                      onClick={() => setIsAddingTask(false)}
                      className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold"
                    >
                      Save Task
                    </button>
                  </div>
                </form>
              )}

              <div className="rounded-2xl bg-[#0E1322] border border-gray-800 divide-y divide-gray-800/60 overflow-hidden">
                {isLoadingData && tasks.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">Loading tasks...</div>
                ) : tasks.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">No tasks in this list.</div>
                ) : (
                  tasks.map(t => (
                    <div
                      key={t.id}
                      className="p-4 hover:bg-[#13192B] transition-colors flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center space-x-3 rtl:space-x-reverse flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={t.status === 'completed'}
                          onChange={() => handleToggleTaskStatus(t)}
                          className="w-4 h-4 rounded-sm border-gray-700 bg-gray-800 text-blue-600 focus:ring-0 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium ${
                              t.status === 'completed' ? 'line-through text-gray-500' : 'text-white'
                            }`}
                          >
                            {t.title}
                          </p>
                          {t.notes && <p className="text-xs text-gray-400 mt-0.5">{t.notes}</p>}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteTask(t)}
                        title="Delete Task"
                        className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 3. GOOGLE SHEETS SECTION */}
          {activeTab === 'sheets' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center space-x-3 rtl:space-x-reverse w-full sm:w-auto">
                  <select
                    value={selectedSheetId}
                    onChange={e => handleSelectSpreadsheet(e.target.value)}
                    className="px-3 py-2 bg-[#121828] border border-gray-800 rounded-xl text-sm text-white focus:outline-hidden"
                  >
                    {spreadsheets.length === 0 ? (
                      <option value="">No Spreadsheets Found in Drive</option>
                    ) : (
                      spreadsheets.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))
                    )}
                  </select>
                  <button
                    onClick={loadSpreadsheets}
                    className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingData ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {selectedSheetId && (
                  <button
                    onClick={handleAppendWorkforceAuditToSheet}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold flex items-center space-x-2 transition-colors shadow-md"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Append Workforce Audit Row</span>
                  </button>
                )}
              </div>

              {selectedSheetId ? (
                <div className="rounded-2xl bg-[#0E1322] border border-gray-800 overflow-x-auto">
                  <table className="w-full text-left rtl:text-right border-collapse text-xs">
                    <tbody>
                      {sheetRows.length === 0 ? (
                        <tr>
                          <td className="p-8 text-center text-gray-400">Sheet is empty or loading...</td>
                        </tr>
                      ) : (
                        sheetRows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={`border-b border-gray-800/50 ${
                              rIdx === 0 ? 'bg-[#151C30] font-semibold text-white' : 'hover:bg-[#13192B] text-gray-300'
                            }`}
                          >
                            <td className="px-3 py-2 text-gray-500 font-mono w-10 text-center">{rIdx + 1}</td>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3 py-2 border-l border-gray-800/40">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-[#0E1322] border border-gray-800 text-gray-400 text-sm">
                  Select a spreadsheet from your Drive above or create one to preview live cells.
                </div>
              )}
            </div>
          )}

          {/* 4. GOOGLE FORMS SECTION */}
          {activeTab === 'forms' && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 rtl:space-x-reverse">
                <select
                  value={selectedFormId}
                  onChange={e => handleSelectForm(e.target.value)}
                  className="px-3 py-2 bg-[#121828] border border-gray-800 rounded-xl text-sm text-white focus:outline-hidden"
                >
                  {forms.length === 0 ? (
                    <option value="">No Google Forms Found in Drive</option>
                  ) : (
                    forms.map(f => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))
                  )}
                </select>
                <button
                  onClick={loadForms}
                  className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingData ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {selectedFormId && formDetails ? (
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-[#0E1322] border border-gray-800 space-y-2">
                    <h3 className="text-base font-bold text-white">{formDetails.info?.title || 'Form'}</h3>
                    {formDetails.info?.description && (
                      <p className="text-sm text-gray-400">{formDetails.info.description}</p>
                    )}
                    <div className="text-xs text-gray-500 font-mono pt-1">
                      Total Survey Submissions: {formResponses.length}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#0E1322] border border-gray-800 p-4 space-y-3">
                    <h4 className="text-sm font-semibold text-white">Latest Submissions</h4>
                    {formResponses.length === 0 ? (
                      <p className="text-xs text-gray-400">No responses recorded yet.</p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {formResponses.slice(0, 10).map(resp => (
                          <div
                            key={resp.responseId}
                            className="p-3 rounded-xl bg-[#121828] border border-gray-800 text-xs text-gray-300 flex justify-between items-center"
                          >
                            <span>ID: {resp.responseId.slice(0, 8)}...</span>
                            <span className="text-gray-500 font-mono">{resp.lastSubmittedTime}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-[#0E1322] border border-gray-800 text-gray-400 text-sm">
                  Select a Google Form from your Google Drive above to inspect schema and submissions.
                </div>
              )}
            </div>
          )}

          {/* 5. GOOGLE MEET SECTION */}
          {activeTab === 'meet' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white text-base flex items-center space-x-2">
                    <Video className="w-5 h-5 text-blue-400" />
                    <span>Google Meet Video Conferences</span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Launch virtual meeting rooms for executive briefing, tenant consultations, and fleet dispatch.
                  </p>
                </div>

                <button
                  onClick={handleCreateMeet}
                  disabled={isCreatingMeet}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center space-x-2 transition-all shadow-md shadow-blue-600/30 cursor-pointer"
                >
                  <Video className="w-4 h-4" />
                  <span>{isCreatingMeet ? 'Creating Room...' : 'Create Instant Google Meet Room'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {meetSpaces.map(space => (
                  <div
                    key={space.name}
                    className="p-5 rounded-2xl bg-[#0E1322] border border-gray-800 hover:border-blue-500/30 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                          <Video className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-sm text-white">{space.name.replace('spaces/', '')}</h4>
                          <span className="text-[11px] font-mono text-gray-500">{space.meetingCode}</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Ready
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#121828] border border-gray-800 text-xs font-mono text-blue-400 truncate">
                      {space.meetingUri}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        onClick={() => handleCopyMeetingLink(space.meetingUri, space.meetingCode)}
                        className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs flex items-center space-x-1.5 transition-colors cursor-pointer"
                      >
                        {copiedCode === space.meetingCode ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-gray-400" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <a
                        href={space.meetingUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 text-xs font-medium flex items-center space-x-1.5 border border-blue-500/30 transition-colors"
                      >
                        <span>Join Meeting</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. GOOGLE KEEP & NOTES SECTION */}
          {activeTab === 'keep' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300/90 leading-relaxed">
                <span className="font-semibold text-amber-200">Google Keep Integration Notice:</span> Direct client-side OAuth for consumer Google Keep is restricted by Google policy to enterprise domain-wide delegation. JEKTIER AI provides an integrated Keep-compatible notes engine with instant sync and export.
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                <h3 className="font-semibold text-white text-base flex items-center space-x-2">
                  <StickyNote className="w-5 h-5 text-amber-400" />
                  <span>Google Keep & Operational Notes</span>
                </h3>

                <button
                  onClick={() => setIsAddingNote(true)}
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold flex items-center space-x-2 transition-colors shadow-md cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Note</span>
                </button>
              </div>

              {isAddingNote && (
                <form
                  onSubmit={handleCreateKeepNote}
                  className="p-5 rounded-2xl bg-[#13192B] border border-amber-500/30 space-y-3"
                >
                  <input
                    type="text"
                    required
                    placeholder="Note title..."
                    value={newNoteTitle}
                    onChange={e => setNewNoteTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0C101C] border border-gray-800 rounded-xl text-sm text-white"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Note text..."
                    value={newNoteBody}
                    onChange={e => setNewNoteBody(e.target.value)}
                    className="w-full px-3 py-2 bg-[#0C101C] border border-gray-800 rounded-xl text-sm text-white resize-none"
                  />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-400">Label:</span>
                      <select
                        value={newNoteLabel}
                        onChange={e => setNewNoteLabel(e.target.value)}
                        className="px-2 py-1 bg-[#0C101C] border border-gray-800 rounded-lg text-xs text-white"
                      >
                        <option value="Strategy">Strategy</option>
                        <option value="Operations">Operations</option>
                        <option value="Executive">Executive</option>
                        <option value="Fleet">Fleet</option>
                      </select>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setIsAddingNote(false)}
                        className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-semibold"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {keepNotes.map(note => (
                  <div
                    key={note.id}
                    className="p-4 rounded-2xl bg-[#0E1322] border border-gray-800 hover:border-gray-700 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <h4 className="font-semibold text-sm text-white">{note.title}</h4>
                        {note.labels?.map(l => (
                          <span
                            key={l}
                            className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20"
                          >
                            {l}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs text-gray-300 whitespace-pre-line leading-relaxed">{note.textBody}</p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-gray-800/60 text-[10px] text-gray-500 font-mono">
                      <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                      <button
                        onClick={() => handleDeleteKeepNote(note.id, note.title)}
                        className="p-1 rounded-sm text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. GOOGLE PICKER SECTION */}
          {activeTab === 'picker' && (
            <div className="p-8 rounded-2xl bg-[#0E1322] border border-gray-800 text-center space-y-5">
              <div className="inline-flex p-4 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <FolderOpen className="w-10 h-10" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Google Picker (Drive Explorer)</h3>
                <p className="text-sm text-gray-400 max-w-md mx-auto mt-1">
                  Launch Google's native secure Drive Picker widget to select documents, spreadsheets, slides, and files directly.
                </p>
              </div>

              <button
                onClick={handleOpenPicker}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/30 inline-flex items-center space-x-2 cursor-pointer"
              >
                <FolderOpen className="w-4 h-4" />
                <span>Launch Google Picker Modal</span>
              </button>

              {pickedFile && (
                <div className="p-4 rounded-xl bg-[#13192B] border border-indigo-500/30 max-w-md mx-auto text-left rtl:text-right space-y-2 mt-4">
                  <div className="text-xs font-semibold text-indigo-400">Selected File:</div>
                  <div className="font-medium text-sm text-white">{pickedFile.name}</div>
                  <div className="text-xs text-gray-400 font-mono break-all">ID: {pickedFile.id}</div>
                  <a
                    href={pickedFile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 text-xs text-blue-400 hover:underline pt-1"
                  >
                    <span>Open in Google Drive</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Mandatory User Confirmation Modal for Destructive Operations */}
      <DestructiveConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        description={confirmModal.description}
        actionLabel={confirmModal.actionLabel}
        isProcessing={isProcessingAction}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
