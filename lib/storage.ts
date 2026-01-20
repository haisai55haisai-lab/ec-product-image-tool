import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'default-key-change-in-production';

/**
 * ローカルストレージに暗号化してデータを保存
 */
export function setEncryptedItem(key: string, value: any): void {
  if (typeof window === 'undefined') return;

  try {
    const jsonString = JSON.stringify(value);
    const encrypted = CryptoJS.AES.encrypt(jsonString, ENCRYPTION_KEY).toString();
    localStorage.setItem(key, encrypted);
  } catch (error) {
    console.error('Failed to encrypt and save data:', error);
  }
}

/**
 * ローカルストレージから暗号化されたデータを取得・復号化
 */
export function getEncryptedItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;

  try {
    const encrypted = localStorage.getItem(key);
    if (!encrypted) return null;

    const decrypted = CryptoJS.AES.decrypt(encrypted, ENCRYPTION_KEY);
    const jsonString = decrypted.toString(CryptoJS.enc.Utf8);

    if (!jsonString) return null;

    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.error('Failed to decrypt data:', error);
    return null;
  }
}

/**
 * ローカルストレージから暗号化されたデータを削除
 */
export function removeEncryptedItem(key: string): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Failed to remove data:', error);
  }
}

/**
 * ローカルストレージをクリア
 */
export function clearEncryptedStorage(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.clear();
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
}
