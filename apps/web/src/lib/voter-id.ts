const STORAGE_KEY = 'masahat-amal:voter-id';

/**
 * A random id for this browser, kept in localStorage.
 * The API stores only a salted hash of it: enough to count one "me too" per device,
 * never enough to know who someone is.
 */
export function getVoterId(): string {
  let id = localStorage.getItem(STORAGE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, id);
  }
  return id;
}

export const voterHeaders = () => ({ 'X-Voter-Id': getVoterId() });
