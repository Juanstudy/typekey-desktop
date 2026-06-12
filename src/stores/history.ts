import type { StoredSession, SessionAggregates } from "$lib/types";

type Subscriber = () => void;

export class HistoryStore {
  sessions: StoredSession[] = [];
  page: number = 1;
  totalPages: number = 0;
  selectedId: number | null = null;
  selectedIndex: number = 0;
  aggregates: SessionAggregates | null = null;
  selectedSession: StoredSession | null = null;

  private sessionsPerPage: number = 10;
  private subscribers: Set<Subscriber> = new Set();

  subscribe(fn: Subscriber): () => void {
    this.subscribers.add(fn);
    fn();
    return () => { this.subscribers.delete(fn); };
  }

  setSessions(sessions: StoredSession[]): void {
    this.sessions = sessions;
    this.page = 1;
    this.totalPages = Math.max(1, Math.ceil(sessions.length / this.sessionsPerPage));
    this.selectedIndex = 0;
    this.notify();
  }

  setAggregates(aggregates: SessionAggregates): void {
    this.aggregates = aggregates;
    this.totalPages = Math.max(
      1,
      Math.ceil(aggregates.totalSessions / this.sessionsPerPage)
    );
    this.notify();
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
      this.selectedIndex = 0;
      this.notify();
    }
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
      this.selectedIndex = 0;
      this.notify();
    }
  }

  selectIndex(index: number): void {
    if (index >= 0 && index < this.sessions.length) {
      this.selectedIndex = index;
      const session = this.sessions[index] ?? null;
      this.selectedId = session?.id ?? null;
      this.notify();
    }
  }

  selectSession(id: number): void {
    this.selectedId = id;
    this.notify();
  }

  setSelectedSession(session: StoredSession | null): void {
    this.selectedSession = session;
    this.notify();
  }

  reset(): void {
    this.sessions = [];
    this.page = 1;
    this.totalPages = 0;
    this.selectedId = null;
    this.selectedIndex = 0;
    this.aggregates = null;
    this.selectedSession = null;
    this.notify();
  }

  private notify(): void {
    for (const fn of this.subscribers) {
      fn();
    }
  }
}
