import { setData, getData } from './dataStore';
import fs from 'fs';
const DATA_FILE = 'data.json';

// while with cocurrency writing in file when calling writeFileSync, we assume only one request happen as a time
/**
 * Synchronously serializes the current state of the data store and writes it to a JSON file.
 * * @returns {void}
 */
export function saveData(): void {
  const currentData = getData();
  const jsonString = JSON.stringify(currentData, null, 2);
  fs.writeFileSync(DATA_FILE, jsonString, 'utf8');
}
/**
 * Synchronously reads the data file from disk and populates the data store if the file exists.
 * * @returns {void}
 */
export function loadData(): void {
  if (!fs.existsSync(DATA_FILE)) {
    return;
  }

  const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
  const parsedData = JSON.parse(fileContent);
  setData(parsedData);
}
