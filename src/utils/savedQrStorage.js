const STORAGE_KEY = "qlyro:saved-qr-codes";
const DATABASE_NAME = "qlyro-saved-qr-codes";
const DATABASE_VERSION = 1;
const LOGO_STORE = "logos";

export function toStoredQrRecord(record) {
  const { logo, ...settings } = record.settings;
  return {
    ...record,
    settings,
    logoKey: logo ? record.id : null,
  };
}

function readStoredRecords() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const records = JSON.parse(raw);
  if (!Array.isArray(records)) throw new Error("Saved QR code history is not valid.");
  return records;
}

function openLogoDatabase() {
  if (!window.indexedDB) throw new Error("This browser does not support saved logo storage.");
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(LOGO_STORE)) {
        request.result.createObjectStore(LOGO_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error("Could not open saved logo storage."));
    request.onblocked = () => reject(new Error("Saved logo storage is busy in another tab."));
  });
}

async function putLogo(id, blob) {
  const database = await openLogoDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(LOGO_STORE, "readwrite");
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(new Error("Could not save the QR logo image."));
    };
    transaction.onabort = () => {
      database.close();
      reject(new Error("Could not save the QR logo image."));
    };
    transaction.objectStore(LOGO_STORE).put(blob, id);
  });
}

async function getLogo(id) {
  const database = await openLogoDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(LOGO_STORE, "readonly");
    const request = transaction.objectStore(LOGO_STORE).get(id);
    transaction.oncomplete = () => {
      database.close();
      resolve(request.result);
    };
    transaction.onerror = () => {
      database.close();
      reject(new Error("Could not load a saved QR logo image."));
    };
  });
}

async function deleteLogo(id) {
  const database = await openLogoDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(LOGO_STORE, "readwrite");
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(new Error("Could not remove the saved QR logo image."));
    };
    transaction.onabort = () => {
      database.close();
      reject(new Error("Could not remove the saved QR logo image."));
    };
    transaction.objectStore(LOGO_STORE).delete(id);
  });
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not restore a saved QR logo image."));
    };
    reader.onerror = () => reject(new Error("Could not restore a saved QR logo image."));
    reader.readAsDataURL(blob);
  });
}

export async function loadSavedQrCodes() {
  const records = readStoredRecords();
  return Promise.all(
    records.map(async (record) => {
      let logo = "";
      let logoError = "";
      if (record.logoKey) {
        try {
          const blob = await getLogo(record.logoKey);
          if (!blob) throw new Error("Saved logo image is missing.");
          logo = await blobToDataUrl(blob);
        } catch {
          logoError = "This code's saved logo could not be loaded. Delete and recreate it to restore downloads.";
        }
      }
      return {
        ...record,
        settings: { ...record.settings, logo },
        logoError,
      };
    }),
  );
}

export async function persistSavedQrCode(record) {
  const storedRecords = readStoredRecords();
  const storedRecord = toStoredQrRecord(record);

  if (record.settings.logo) {
    const response = await fetch(record.settings.logo);
    if (!response.ok) throw new Error("Could not prepare the QR logo for saving.");
    await putLogo(record.id, await response.blob());
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([storedRecord, ...storedRecords]));
  } catch {
    if (storedRecord.logoKey) {
      try {
        await deleteLogo(storedRecord.logoKey);
      } catch {
        throw new Error("Could not save this QR code or clean up its stored logo.");
      }
    }
    throw new Error("Could not save this QR code. Browser storage may be full or unavailable.");
  }
}

export async function deleteSavedQrCode(id) {
  const records = readStoredRecords();
  const recordToDelete = records.find((record) => record.id === id);
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(records.filter((record) => record.id !== id)),
  );

  if (recordToDelete?.logoKey) {
    try {
      await deleteLogo(recordToDelete.logoKey);
      return "";
    } catch {
      return "QR code deleted, but its logo file could not be removed from browser storage.";
    }
  }
  return "";
}
