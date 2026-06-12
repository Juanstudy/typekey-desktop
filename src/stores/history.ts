import type { StoredSession } from "$lib/types";

export class HistoryStore {
  sessions: StoredSession[] = [];
  page: number = 1;
  totalPages: number = 0;
  selectedId: number | null = null;

  private sessionsPerPage: number = 10;

  setSessions(sessions: StoredSession[]): void {
    this.sessions = sessions;
    this.page = 1;
    this.totalPages = Math.ceil(sessions.length / this.sessionsPerPage);
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
    }
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
    }
  }

  selectSession(id: number): void {
    this.selectedId = id;
  }
}
