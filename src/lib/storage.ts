'use client';

import type { Folder, Entry } from './types';

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') {
    return defaultValue;
  }
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error reading localStorage key “${key}”:`, error);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') {
    console.warn(`Tried to save to localStorage on the server for key: “${key}”`);
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Error setting localStorage key “${key}”:`, error);
  }
}

// Folders
export const getFolders = (): Folder[] => getFromStorage('roadblogger_folders', []);
export const saveFolders = (folders: Folder[]) => saveToStorage('roadblogger_folders', folders);

// Entries
export const getEntries = (): Entry[] => getFromStorage('roadblogger_entries', []);
export const saveEntries = (entries: Entry[]) => saveToStorage('roadblogger_entries', entries);
