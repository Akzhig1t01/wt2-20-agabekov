const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");

const dataDirectory = path.join(__dirname, "..", "data");
const historyFile = path.join(dataDirectory, "history.json");

let writeQueue = Promise.resolve();

async function readHistoryFile() {
  try {
    const content = await fs.readFile(historyFile, "utf8");
    const history = JSON.parse(content);

    if (!Array.isArray(history)) {
      throw new Error("History file must contain a JSON array");
    }

    return history;
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function writeHistoryFile(history) {
  await fs.mkdir(dataDirectory, { recursive: true });
  const temporaryFile = `${historyFile}.tmp`;
  await fs.writeFile(temporaryFile, JSON.stringify(history, null, 2), "utf8");
  await fs.rename(temporaryFile, historyFile);
}

function queueWrite(operation) {
  const result = writeQueue.then(operation, operation);
  writeQueue = result.catch(() => {});
  return result;
}

async function initializeHistory() {
  await fs.mkdir(dataDirectory, { recursive: true });

  try {
    await fs.access(historyFile);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
    await writeHistoryFile([]);
  }
}

async function getHistory(limit = 20) {
  await writeQueue;
  const history = await readHistoryFile();
  return history.slice(-limit).reverse();
}

async function addHistory(input, result) {
  return queueWrite(async () => {
    const history = await readHistoryFile();
    const record = {
      id: randomUUID(),
      input,
      result,
      createdAt: new Date().toISOString()
    };
    history.push(record);
    await writeHistoryFile(history);
    return record;
  });
}

async function clearHistory() {
  return queueWrite(async () => {
    await writeHistoryFile([]);
  });
}

module.exports = {
  initializeHistory,
  getHistory,
  addHistory,
  clearHistory
};