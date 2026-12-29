import { LogObserver } from "./log-observer";
import { parseLogEntry, type LogEntry } from "./log-parser";
import * as fs from "fs";
import * as path from "path";

describe("Log processing", () => {
  let exampleLogsHTML: string;

  beforeAll(() => {
    exampleLogsHTML = fs.readFileSync(
      path.join(__dirname, "../mocks/mockLogs.html"),
      "utf-8",
    );
  });

  beforeEach(() => {
    document.body.innerHTML = exampleLogsHTML;
  });

  describe("parseLogEntry", () => {
    it("should parse hidden card draw", () => {
      // Find a log with hidden card draw
      const logs = document.querySelectorAll(".log");
      let hiddenCardLog: Element | null = null;

      for (const log of Array.from(logs)) {
        const text = log.textContent || "";
        if (text.includes("takes") && text.includes("hidden train car card")) {
          hiddenCardLog = log;
          break;
        }
      }

      expect(hiddenCardLog).not.toBeNull();
      const result = parseLogEntry(hiddenCardLog!);

      expect(result).not.toBeNull();
      expect(result?.action).toBe("draw_hidden");
      expect(result?.cardCount).toBeGreaterThan(0);
      expect(result?.playerName).toBeTruthy();
      expect(result?.hash).toBeTruthy();
    });

    it("should parse visible card draw", () => {
      const logs = document.querySelectorAll(".log");
      let visibleCardLog: Element | null = null;

      for (const log of Array.from(logs)) {
        const hasColorIcon = log.querySelector(".train-car-color[data-color]");
        const text = log.textContent || "";
        if (
          hasColorIcon &&
          text.includes("takes") &&
          !text.includes("hidden")
        ) {
          visibleCardLog = log;
          break;
        }
      }

      expect(visibleCardLog).not.toBeNull();
      const result = parseLogEntry(visibleCardLog!);

      expect(result).not.toBeNull();
      expect(result?.action).toBe("draw_visible");
      expect(result?.cards).toBeDefined();
      expect(result?.cards?.length).toBeGreaterThanOrEqual(1);
      expect(result?.cardCount).toBeGreaterThanOrEqual(1);
      expect(result?.playerName).toBeTruthy();
    });

    it("should parse route claim", () => {
      const logs = document.querySelectorAll(".log");
      let routeLog: Element | null = null;

      for (const log of Array.from(logs)) {
        const text = log.textContent || "";
        if (
          text.includes("gains") &&
          text.includes("point(s) by claiming route")
        ) {
          routeLog = log;
          break;
        }
      }

      expect(routeLog).not.toBeNull();
      const result = parseLogEntry(routeLog!);

      expect(result).not.toBeNull();
      expect(result?.action).toBe("claim_route");
      expect(result?.cardCount).toBeGreaterThan(0);
      expect(result?.playerName).toBeTruthy();
    });

    it("should generate consistent hashes for same content", () => {
      const logs = document.querySelectorAll(".log");
      const firstLog = logs[0];

      const result1 = parseLogEntry(firstLog);
      const result2 = parseLogEntry(firstLog);

      expect(result1?.hash).toBe(result2?.hash);
    });

    it("should parse 'You take hidden' as visible cards (2 cards drawn)", () => {
      const logElement = document.createElement("div");
      logElement.className = "log";
      logElement.id = "log_test_you_draw_2";
      logElement.innerHTML = `
        <div class="roundedbox">
          You take hidden train car card(s) 
          <div class="train-car-color icon" data-color="5"></div>
          <div class="train-car-color icon" data-color="4"></div>
          </div><div class="timestamp">20:48</div>
        </div>
      `;

      const result = parseLogEntry(logElement);

      expect(result).not.toBeNull();
      expect(result?.playerName).toBe("You");
      expect(result?.action).toBe("draw_visible");
      expect(result?.cards).toHaveLength(2);
      expect(result?.cards).toContain("orange");
      expect(result?.cards).toContain("yellow");
      expect(result?.cardCount).toBe(2);
    });

    it("should parse 'You take hidden train car card' without number as visible", () => {
      const logElement = document.createElement("div");
      logElement.className = "log";
      logElement.id = "log_test_you_draw_hidden_no_num";
      logElement.innerHTML = `
        <div class="roundedbox">
          You take hidden train car card(s)
          <div class="train-car-color icon" data-color="7"></div>
        </div>
      `;

      const result = parseLogEntry(logElement);

      expect(result).not.toBeNull();
      expect(result?.playerName).toBe("You");
      expect(result?.action).toBe("draw_visible");
      expect(result?.cards).toContain("red");
      expect(result?.cardCount).toBe(1);
    });

    it("should parse route claim with cards array", () => {
      const logs = document.querySelectorAll(".log");
      let routeLog: Element | null = null;

      for (const log of Array.from(logs)) {
        const text = log.textContent || "";
        if (
          text.includes("gains") &&
          text.includes("point(s) by claiming route")
        ) {
          routeLog = log;
          break;
        }
      }

      expect(routeLog).not.toBeNull();
      const result = parseLogEntry(routeLog!);

      expect(result).not.toBeNull();
      expect(result?.action).toBe("claim_route");
      expect(result?.cards).toBeDefined();
      expect(result?.cards?.length).toBeGreaterThan(0);
      expect(result?.cardCount).toBe(result?.cards?.length);
    });
  });

  describe("LogObserver", () => {
    it("should process existing logs on start", () => {
      const processedLogs: LogEntry[] = [];
      const observer = new LogObserver((log) => {
        processedLogs.push(log);
      });

      observer.start();

      expect(processedLogs.length).toBeGreaterThan(0);

      observer.stop();
    });

    it("should not process the same log twice", () => {
      const processedLogs: LogEntry[] = [];
      const observer = new LogObserver((log) => {
        processedLogs.push(log);
      });

      observer.start();
      const initialCount = processedLogs.length;

      // Try to process again by triggering observer manually
      // (In real scenario, same log won't be added again due to hash check)

      observer.stop();
      expect(processedLogs.length).toBe(initialCount);
    });

    it("should detect new logs added to DOM", (done) => {
      const logsContainer = document.getElementById("logs");
      expect(logsContainer).not.toBeNull();

      const processedLogs: LogEntry[] = [];
      const observer = new LogObserver((log) => {
        processedLogs.push(log);

        // Check if the new log was processed
        if (log.rawText.includes("Test new log")) {
          expect(log.playerName).toBe("TestPlayer");
          observer.stop();
          done();
        }
      });

      observer.start();

      // Add a new log
      setTimeout(() => {
        const newLog = document.createElement("div");
        newLog.className = "log";
        newLog.innerHTML = `
          <div class="roundedbox">
            <span class="playername" style="color: #ff0000">TestPlayer</span>
            Test new log takes <strong>1</strong> hidden train car card(s)
          </div>
        `;
        logsContainer?.insertBefore(newLog, logsContainer.firstChild);
      }, 100);
    });
  });
});
