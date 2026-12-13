import { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Cloud,
  Loader2,
  LogIn,
  Plus,
  Trash2,
} from 'lucide-react';
import { DIVISIONS, type DivisionId } from '../config/site';
import { useFirebase } from '../contexts/FirebaseContext';

interface SavedTicketsPanelProps {
  onCreateNewTicket: (division?: DivisionId) => void;
}

export function SavedTicketsPanel({ onCreateNewTicket }: SavedTicketsPanelProps) {
  const {
    user,
    authBusy,
    authError,
    tickets,
    ticketsLoading,
    callbacks,
    signInWithGoogle,
    markTicketResolved,
    deleteTicket,
    cancelScheduledCallback,
    deleteScheduledCallback,
  } = useFirebase();

  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleResolve(ticketId: string) {
    setBusyId(ticketId);
    try {
      await markTicketResolved(ticketId);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(ticketId: string) {
    setBusyId(ticketId);
    try {
      await deleteTicket(ticketId);
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancelCallback(callbackId: string) {
    setBusyId(callbackId);
    try {
      await cancelScheduledCallback(callbackId);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteCallback(callbackId: string) {
    setBusyId(callbackId);
    try {
      await deleteScheduledCallback(callbackId);
    } finally {
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <div className="space-y-3 rounded-lg border border-[#30363d] bg-[#0d1117] p-4">
        <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-wider text-[#388bfd] uppercase">
          <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
          Firebase Cloud Persistence
        </div>
        <h3 className="font-display text-lg font-bold tracking-wide text-[#e6edf3] uppercase">
          Save Dispatch Tickets, Callbacks &amp; AI Chat
        </h3>
        <p className="text-xs leading-relaxed text-[#8b949e]">
          Sign in with your Google account to securely persist your E=TC² support tickets, scheduled
          secretary callbacks, and Gemini diagnostic conversations across devices.
        </p>

        {authError && (
          <p role="alert" className="text-[11px] text-[#f78166]">
            {authError}
          </p>
        )}

        <button
          type="button"
          disabled={authBusy}
          onClick={() => void signInWithGoogle()}
          className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-display text-xs font-medium tracking-wider text-white uppercase transition-colors hover:bg-[#2ea043] disabled:opacity-60"
        >
          {authBusy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          Sign In With Google
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold tracking-wider text-[#3fb950] uppercase">
          Saved Cloud Tickets ({tickets.length})
        </p>
        <button
          type="button"
          onClick={() => onCreateNewTicket()}
          className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#30363d] bg-[#0d1117] px-2 py-1 font-mono text-[10px] text-[#e6edf3] transition-colors hover:border-[#238636]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          New Ticket
        </button>
      </div>

      {ticketsLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-lg border border-[#30363d] bg-[#0d1117] py-10 font-mono text-xs text-[#8b949e]">
          <Loader2 className="h-4 w-4 animate-spin text-[#3fb950]" aria-hidden="true" />
          Syncing Firestore tickets...
        </div>
      ) : tickets.length === 0 && callbacks.length === 0 ? (
        <div className="rounded-lg border border-[#30363d] bg-[#0d1117] p-4 text-center">
          <p className="font-display text-sm font-bold text-[#e6edf3] uppercase">
            No Saved Tickets or Callbacks Yet
          </p>
          <p className="mt-1 text-xs text-[#8b949e]">
            Submit any request in the Dispatch tab or schedule a secretary callback and it will sync
            here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 overflow-y-auto" style={{ maxHeight: '420px' }}>
          {tickets.map((ticket) => {
            const divMeta = DIVISIONS.find((d) => d.id === ticket.division) ?? DIVISIONS[0];
            const isResolved = ticket.status === 'resolved';
            const isBusy = busyId === ticket.id;

            return (
              <article
                key={ticket.id}
                className="rounded-lg border border-[#30363d] bg-[#0d1117] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] font-bold ${divMeta.tagClass}`}
                    >
                      {divMeta.code}
                    </span>
                    <span className="font-mono text-[10.5px] font-semibold text-[#e6edf3] tabular-nums">
                      {ticket.ticketCode}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[9.5px] uppercase ${
                      isResolved
                        ? 'border-[#238636] bg-[#238636]/15 text-[#3fb950]'
                        : 'border-[#388bfd]/60 bg-[#388bfd]/10 text-[#388bfd]'
                    }`}
                  >
                    {isResolved ? (
                      <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
                    ) : (
                      <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                    )}
                    {ticket.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="mt-2 font-mono text-[10.5px] text-[#8b949e]">
                  {ticket.trackSummary}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-snug text-[#e6edf3]/90">
                  {ticket.projectDetails}
                </p>

                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#30363d] pt-2">
                  <span className="font-mono text-[9.5px] text-[#8b949e]">
                    {new Date(ticket.createdAtMs).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {!isResolved && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleResolve(ticket.id)}
                        className="cursor-pointer rounded border border-[#238636]/70 bg-[#238636]/15 px-2 py-0.5 font-mono text-[10px] text-[#3fb950] transition-colors hover:bg-[#238636]/30 disabled:opacity-50"
                      >
                        Mark Resolved
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(ticket.id)}
                      aria-label={`Delete ticket ${ticket.ticketCode}`}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#30363d] text-[#8b949e] transition-colors hover:border-[#f78166] hover:text-[#f78166] disabled:opacity-50"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {callbacks.length > 0 && (
            <div className="space-y-2 pt-2">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#e3b341] uppercase">
                <CalendarClock className="h-3 w-3" aria-hidden="true" />
                Scheduled Callbacks ({callbacks.length})
              </p>
              {callbacks.map((cb) => {
                const isBusy = busyId === cb.id;
                const isScheduled = cb.status === 'scheduled';
                return (
                  <article
                    key={cb.id}
                    className="rounded-lg border border-[#30363d] bg-[#0d1117] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold text-[#e6edf3] tabular-nums">
                        {cb.callbackCode}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.5 font-mono text-[9.5px] uppercase ${
                          isScheduled
                            ? 'border-[#d29922]/70 bg-[#d29922]/15 text-[#e3b341]'
                            : 'border-[#30363d] text-[#8b949e]'
                        }`}
                      >
                        {cb.status}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-[10.5px] text-[#e6edf3]">
                      {cb.preferredDate} · {cb.preferredWindow}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#8b949e]">
                      Phone: {cb.phone}
                    </p>
                    {cb.notes && (
                      <p className="mt-1 line-clamp-2 text-xs text-[#e6edf3]/85">{cb.notes}</p>
                    )}
                    <div className="mt-2 flex items-center justify-end gap-1.5 border-t border-[#30363d] pt-2">
                      {isScheduled && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleCancelCallback(cb.id)}
                          className="cursor-pointer rounded border border-[#30363d] px-2 py-0.5 font-mono text-[10px] text-[#8b949e] hover:border-[#f78166] hover:text-[#f78166] disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDeleteCallback(cb.id)}
                        aria-label={`Delete callback ${cb.callbackCode}`}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#30363d] text-[#8b949e] hover:border-[#f78166] hover:text-[#f78166] disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
