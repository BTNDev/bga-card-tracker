import { parseLogEntry, type LogEntry } from "./log-parser";

/**
 * Log observer class to watch for new log entries
 */
export class LogObserver {
  private processedHashes: Set<string> = new Set();
  private observer: MutationObserver | null = null;
  private onNewLog: (log: LogEntry) => void;
  private loggedInPlayerName: string | null;

  constructor(
    onNewLog: (log: LogEntry) => void,
    loggedInPlayerName: string | null = null,
  ) {
    this.onNewLog = onNewLog;
    this.loggedInPlayerName = loggedInPlayerName;
  }

  /**
   * Starts observing the logs container
   */
  start(): void {
    const logsContainer = document.getElementById("logs");
    if (!logsContainer) {
      console.error("Logs container not found");
      return;
    }

    // Process existing logs
    this.processExistingLogs(logsContainer);

    // Watch for new logs
    this.observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "childList") {
          mutation.addedNodes.forEach((node) => {
            if (node instanceof Element && node.classList.contains("log")) {
              this.processLog(node);
            }
          });
        }
      }
    });

    this.observer.observe(logsContainer, {
      childList: true,
      subtree: false,
    });
  }

  /**
   * Stops observing
   */
  stop(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  /**
   * Processes existing logs in the container
   * Logs are processed in reverse order (oldest first) since newest logs appear first in DOM
   */
  private processExistingLogs(container: Element): void {
    const logElements = Array.from(container.querySelectorAll(".log"));
    // Reverse the array to process oldest logs first
    logElements.reverse().forEach((logEl) => this.processLog(logEl));
  }

  /**
   * Processes a single log element
   */
  private processLog(logElement: Element): void {
    const logEntry = parseLogEntry(logElement);
    if (!logEntry) return;

    // Skip if already processed
    if (this.processedHashes.has(logEntry.hash)) {
      return;
    }

    // Skip logs for the logged-in player (they know their own cards)
    if (
      this.loggedInPlayerName &&
      logEntry.playerName === this.loggedInPlayerName
    ) {
      return;
    }

    this.processedHashes.add(logEntry.hash);
    this.onNewLog(logEntry);
  }

  /**
   * Clears the processed logs cache
   */
  clearProcessedLogs(): void {
    this.processedHashes.clear();
  }
}
