import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { SITE_CONFIG, type DivisionId } from '../config/site';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGooglePopup,
  signOutFirebase,
} from '../firebase';
import {
  sanitizeCallbackPayload,
  sanitizeChatMessagePayload,
  sanitizeDeskStatusPayload,
  sanitizeTicketPayload,
  sanitizeUserProfilePayload,
  type CallbackStatus,
  type ChatSpeakerRole,
  type DeskStatusMode,
  type TicketStatus,
} from '../utils/blueprintValidators';

export interface PersistedTicket {
  id: string;
  userId: string;
  ticketCode: string;
  division: DivisionId;
  fullName: string;
  email: string;
  phone?: string;
  trackSummary: string;
  projectDetails: string;
  status: TicketStatus;
  createdAtMs: number;
}

export interface PersistedChatMessage {
  id: string;
  userId: string;
  role: ChatSpeakerRole;
  text: string;
  model?: string;
  divisionContext: DivisionId;
  createdAtMs: number;
}

export interface PersistedDeskStatus {
  mode: DeskStatusMode;
  statusNote: string;
  updatedAtMs: number | null;
}

export interface PersistedCallback {
  id: string;
  userId: string;
  callbackCode: string;
  division: DivisionId;
  fullName: string;
  phone: string;
  email?: string;
  preferredDate: string;
  preferredWindow: string;
  notes?: string;
  status: CallbackStatus;
  createdAtMs: number;
}

interface FirebaseContextValue {
  user: User | null;
  isAdmin: boolean;
  authReady: boolean;
  profileReady: boolean;
  authBusy: boolean;
  authError: string;
  deskStatus: PersistedDeskStatus;
  deskStatusSaving: boolean;
  tickets: PersistedTicket[];
  ticketsLoading: boolean;
  callbacks: PersistedCallback[];
  callbacksLoading: boolean;
  chatMessages: PersistedChatMessage[];
  chatLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  updateDeskStatus: (input: { mode: DeskStatusMode; statusNote?: string }) => Promise<boolean>;
  saveDispatchTicket: (input: {
    ticketCode: string;
    division: DivisionId;
    fullName: string;
    email: string;
    phone?: string;
    trackSummary: string;
    projectDetails: string;
  }) => Promise<string | null>;
  markTicketResolved: (ticketId: string) => Promise<void>;
  deleteTicket: (ticketId: string) => Promise<void>;
  saveScheduledCallback: (input: {
    callbackCode: string;
    division: DivisionId;
    fullName: string;
    phone: string;
    email?: string;
    preferredDate: string;
    preferredWindow: string;
    notes?: string;
  }) => Promise<string | null>;
  cancelScheduledCallback: (callbackId: string) => Promise<void>;
  deleteScheduledCallback: (callbackId: string) => Promise<void>;
  persistChatMessage: (input: {
    role: ChatSpeakerRole;
    text: string;
    model?: string;
    divisionContext: DivisionId;
  }) => Promise<void>;
  clearPersistedChat: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

function toMillis(value: unknown): number {
  if (value && typeof value === 'object' && 'toMillis' in value) {
    return (value as Timestamp).toMillis();
  }
  return Date.now();
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileReady, setProfileReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [deskStatus, setDeskStatus] = useState<PersistedDeskStatus>({
    mode: 'auto',
    statusNote: '',
    updatedAtMs: null,
  });
  const [deskStatusSaving, setDeskStatusSaving] = useState(false);
  const [tickets, setTickets] = useState<PersistedTicket[]>([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [callbacks, setCallbacks] = useState<PersistedCallback[]>([]);
  const [callbacksLoading, setCallbacksLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<PersistedChatMessage[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const isAdmin = Boolean(
    user?.email &&
      user.email.toLowerCase() === SITE_CONFIG.supportEmail.toLowerCase() &&
      user.emailVerified,
  );

  // Public non-PII live listener for /deskStatus/secretary so every visitor sees live/offline toggles
  useEffect(() => {
    const statusRef = doc(db, 'deskStatus', 'secretary');
    const unsubscribe = onSnapshot(
      statusRef,
      (snap) => {
        if (!snap.exists()) {
          setDeskStatus({ mode: 'auto', statusNote: '', updatedAtMs: null });
          return;
        }
        const data = snap.data();
        const mode: DeskStatusMode =
          data.mode === 'live' || data.mode === 'offline' ? data.mode : 'auto';
        setDeskStatus({
          mode,
          statusNote: typeof data.statusNote === 'string' ? data.statusNote : '',
          updatedAtMs: data.updatedAt ? toMillis(data.updatedAt) : null,
        });
      },
      (error) => {
        // Gracefully degrade to automatic Central Time business hours if unreachable
        console.warn('Secretary desk status listener fallback to CT schedule:', error.message);
      },
    );

    return () => unsubscribe();
  }, []);

  // Ensure /users/{uid} parent Master Gate document exists before subcollection writes
  const ensureUserProfile = useCallback(async (signedInUser: User) => {
    const profilePath = `users/${signedInUser.uid}`;
    const userRef = doc(db, 'users', signedInUser.uid);
    const sanitized = sanitizeUserProfilePayload({
      uid: signedInUser.uid,
      email: signedInUser.email ?? 'client@einsteinium.local',
      displayName: signedInUser.displayName ?? 'E=TC² Client',
      photoURL: signedInUser.photoURL,
    });

    try {
      const existingSnap = await getDoc(userRef);
      if (!existingSnap.exists()) {
        await setDoc(userRef, {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const updatePayload: Record<string, unknown> = {
          displayName: sanitized.displayName,
          email: sanitized.email,
          updatedAt: serverTimestamp(),
        };
        if (sanitized.photoURL) {
          updatePayload.photoURL = sanitized.photoURL;
        }
        await updateDoc(userRef, updatePayload);
      }
      setProfileReady(true);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, profilePath);
      } catch (wrapped) {
        setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError('');

      if (nextUser) {
        setProfileReady(false);
        void ensureUserProfile(nextUser);
      } else {
        setProfileReady(false);
        setTickets([]);
        setCallbacks([]);
        setChatMessages([]);
      }
    });

    return () => unsubscribe();
  }, [ensureUserProfile]);

  // Attach user-private Firestore real-time listeners ONLY when auth is ready and user is authenticated
  useEffect(() => {
    if (!authReady || !user) {
      setTicketsLoading(false);
      setCallbacksLoading(false);
      setChatLoading(false);
      return;
    }

    const ticketsPath = `users/${user.uid}/tickets`;
    const callbacksPath = `users/${user.uid}/callbacks`;
    const chatPath = `users/${user.uid}/chatMessages`;

    setTicketsLoading(true);
    setCallbacksLoading(true);
    setChatLoading(true);

    const ticketsQuery = query(
      collection(db, ticketsPath),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(30),
    );

    const unsubTickets = onSnapshot(
      ticketsQuery,
      (snapshot) => {
        const rows: PersistedTicket[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(data.userId ?? user.uid),
            ticketCode: String(data.ticketCode ?? ''),
            division: (data.division as DivisionId) ?? 'remote',
            fullName: String(data.fullName ?? ''),
            email: String(data.email ?? ''),
            phone: typeof data.phone === 'string' ? data.phone : undefined,
            trackSummary: String(data.trackSummary ?? ''),
            projectDetails: String(data.projectDetails ?? ''),
            status: (data.status as TicketStatus) ?? 'submitted',
            createdAtMs: toMillis(data.createdAt),
          };
        });
        setTickets(rows);
        setTicketsLoading(false);
      },
      (error) => {
        setTicketsLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, ticketsPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    const callbacksQuery = query(
      collection(db, callbacksPath),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(20),
    );

    const unsubCallbacks = onSnapshot(
      callbacksQuery,
      (snapshot) => {
        const rows: PersistedCallback[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(data.userId ?? user.uid),
            callbackCode: String(data.callbackCode ?? ''),
            division: (data.division as DivisionId) ?? 'remote',
            fullName: String(data.fullName ?? ''),
            phone: String(data.phone ?? ''),
            email: typeof data.email === 'string' ? data.email : undefined,
            preferredDate: String(data.preferredDate ?? ''),
            preferredWindow: String(data.preferredWindow ?? ''),
            notes: typeof data.notes === 'string' ? data.notes : undefined,
            status: (data.status as CallbackStatus) ?? 'scheduled',
            createdAtMs: toMillis(data.createdAt),
          };
        });
        setCallbacks(rows);
        setCallbacksLoading(false);
      },
      (error) => {
        setCallbacksLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, callbacksPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    const chatQuery = query(
      collection(db, chatPath),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'asc'),
      limit(60),
    );

    const unsubChat = onSnapshot(
      chatQuery,
      (snapshot) => {
        const rows: PersistedChatMessage[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(data.userId ?? user.uid),
            role: data.role === 'model' ? 'model' : 'user',
            text: String(data.text ?? ''),
            model: typeof data.model === 'string' ? data.model : undefined,
            divisionContext: (data.divisionContext as DivisionId) ?? 'remote',
            createdAtMs: toMillis(data.createdAt),
          };
        });
        setChatMessages(rows);
        setChatLoading(false);
      },
      (error) => {
        setChatLoading(false);
        try {
          handleFirestoreError(error, OperationType.LIST, chatPath);
        } catch (wrapped) {
          setFatalError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      },
    );

    return () => {
      unsubTickets();
      unsubCallbacks();
      unsubChat();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signInWithGooglePopup();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google Sign-In could not be completed. Allow popups and try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError('');
    try {
      await signOutFirebase();
    } catch {
      setAuthError('Unable to sign out right now.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updateDeskStatus = useCallback(
    async (input: { mode: DeskStatusMode; statusNote?: string }): Promise<boolean> => {
      if (!isAdmin) return false;
      setDeskStatusSaving(true);
      const statusPath = 'deskStatus/secretary';
      const sanitized = sanitizeDeskStatusPayload(input);
      try {
        await setDoc(doc(db, 'deskStatus', 'secretary'), {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, statusPath);
      } finally {
        setDeskStatusSaving(false);
      }
    },
    [isAdmin],
  );

  const saveDispatchTicket = useCallback(
    async (input: {
      ticketCode: string;
      division: DivisionId;
      fullName: string;
      email: string;
      phone?: string;
      trackSummary: string;
      projectDetails: string;
    }): Promise<string | null> => {
      if (!user) return null;
      if (!profileReady) {
        await ensureUserProfile(user);
      }

      const ticketsPath = `users/${user.uid}/tickets`;
      const payload = sanitizeTicketPayload({
        userId: user.uid,
        ...input,
      });

      try {
        const ref = await addDoc(collection(db, ticketsPath), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return ref.id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, ticketsPath);
      }
    },
    [ensureUserProfile, profileReady, user],
  );

  const markTicketResolved = useCallback(
    async (ticketId: string) => {
      if (!user) return;
      const docPath = `users/${user.uid}/tickets/${ticketId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'tickets', ticketId), {
          status: 'resolved',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    },
    [user],
  );

  const deleteTicket = useCallback(
    async (ticketId: string) => {
      if (!user) return;
      const docPath = `users/${user.uid}/tickets/${ticketId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'tickets', ticketId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, docPath);
      }
    },
    [user],
  );

  const saveScheduledCallback = useCallback(
    async (input: {
      callbackCode: string;
      division: DivisionId;
      fullName: string;
      phone: string;
      email?: string;
      preferredDate: string;
      preferredWindow: string;
      notes?: string;
    }): Promise<string | null> => {
      if (!user) return null;
      if (!profileReady) {
        await ensureUserProfile(user);
      }

      const callbacksPath = `users/${user.uid}/callbacks`;
      const payload = sanitizeCallbackPayload({
        userId: user.uid,
        ...input,
      });

      try {
        const ref = await addDoc(collection(db, callbacksPath), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return ref.id;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, callbacksPath);
      }
    },
    [ensureUserProfile, profileReady, user],
  );

  const cancelScheduledCallback = useCallback(
    async (callbackId: string) => {
      if (!user) return;
      const docPath = `users/${user.uid}/callbacks/${callbackId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'callbacks', callbackId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    },
    [user],
  );

  const deleteScheduledCallback = useCallback(
    async (callbackId: string) => {
      if (!user) return;
      const docPath = `users/${user.uid}/callbacks/${callbackId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'callbacks', callbackId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, docPath);
      }
    },
    [user],
  );

  const persistChatMessage = useCallback(
    async (input: {
      role: ChatSpeakerRole;
      text: string;
      model?: string;
      divisionContext: DivisionId;
    }) => {
      if (!user) return;
      if (!profileReady) {
        await ensureUserProfile(user);
      }
      const chatPath = `users/${user.uid}/chatMessages`;
      const payload = sanitizeChatMessagePayload({
        userId: user.uid,
        ...input,
      });

      try {
        await addDoc(collection(db, chatPath), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, chatPath);
      }
    },
    [ensureUserProfile, profileReady, user],
  );

  const clearPersistedChat = useCallback(async () => {
    if (!user || chatMessages.length === 0) return;
    const chatPath = `users/${user.uid}/chatMessages`;
    try {
      const batch = writeBatch(db);
      for (const msg of chatMessages) {
        batch.delete(doc(db, 'users', user.uid, 'chatMessages', msg.id));
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, chatPath);
    }
  }, [chatMessages, user]);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        isAdmin,
        authReady,
        profileReady,
        authBusy,
        authError,
        deskStatus,
        deskStatusSaving,
        tickets,
        ticketsLoading,
        callbacks,
        callbacksLoading,
        chatMessages,
        chatLoading,
        signInWithGoogle,
        signOutUser,
        updateDeskStatus,
        saveDispatchTicket,
        markTicketResolved,
        deleteTicket,
        saveScheduledCallback,
        cancelScheduledCallback,
        deleteScheduledCallback,
        persistChatMessage,
        clearPersistedChat,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside a FirebaseProvider');
  }
  return ctx;
}
