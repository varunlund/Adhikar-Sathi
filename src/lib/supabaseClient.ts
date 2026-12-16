import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { AppUser, CitizenProfile, LanguageCode } from '../types';
import {
  auth,
  isFirebaseUserVerified,
  mapFirebaseUser,
  signOutFirebase,
  fetchCloudCitizenState,
  syncCitizenAccountDoc,
  setCloudSavedScheme
} from '../firebase';

// Local Storage Keys
const STORAGE_KEYS = {
  SAVED_SCHEMES: 'adhikaar_saved_schemes',
  PROFILE: 'adhikaar_profile',
  LANGUAGE: 'adhikaar_language'
};

function getPreferredLanguage(): LanguageCode {
  try {
    const lang = localStorage.getItem(STORAGE_KEYS.LANGUAGE) as LanguageCode | null;
    if (lang) return lang;
  } catch {
    // ignore
  }
  return 'hi';
}

export function subscribeToAuthState(
  onUserChange: (user: AppUser | null, isVerified: boolean) => void
): () => void {
  return onAuthStateChanged(auth, (fbUser: FirebaseUser | null) => {
    if (!fbUser) {
      onUserChange(null, false);
      return;
    }
    const verified = isFirebaseUserVerified(fbUser);
    if (verified) {
      onUserChange(mapFirebaseUser(fbUser), true);
    } else {
      onUserChange(null, false);
    }
  });
}

export async function getCurrentUser(): Promise<AppUser | null> {
  const fbUser = auth.currentUser;
  if (fbUser && isFirebaseUserVerified(fbUser)) {
    return mapFirebaseUser(fbUser);
  }
  return null;
}

export async function logoutUser(): Promise<void> {
  try {
    await signOutFirebase();
  } catch (e) {
    console.error('Sign out error:', e);
  }
}

export async function getSavedSchemeIds(): Promise<string[]> {
  const fbUser = auth.currentUser;
  if (fbUser && isFirebaseUserVerified(fbUser)) {
    try {
      const { savedSchemeIds } = await fetchCloudCitizenState(fbUser.uid);
      localStorage.setItem(STORAGE_KEYS.SAVED_SCHEMES, JSON.stringify(savedSchemeIds));
      return savedSchemeIds;
    } catch (err) {
      console.warn('Could not load saved schemes from cloud:', err);
    }
  }

  const raw = localStorage.getItem(STORAGE_KEYS.SAVED_SCHEMES);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
  return [];
}

export async function toggleSaveScheme(schemeId: string): Promise<boolean> {
  const currentSaved = await getSavedSchemeIds();
  const exists = currentSaved.includes(schemeId);
  const updated = exists
    ? currentSaved.filter((id) => id !== schemeId)
    : [...currentSaved, schemeId];

  localStorage.setItem(STORAGE_KEYS.SAVED_SCHEMES, JSON.stringify(updated));

  const fbUser = auth.currentUser;
  if (fbUser && isFirebaseUserVerified(fbUser)) {
    await setCloudSavedScheme(fbUser, schemeId, !exists, getPreferredLanguage());
  }

  return !exists;
}

export function saveLocalProfile(profile: CitizenProfile): void {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  const fbUser = auth.currentUser;
  if (fbUser && isFirebaseUserVerified(fbUser)) {
    void syncCitizenAccountDoc(fbUser, getPreferredLanguage(), profile).catch((err) => {
      console.warn('Cloud profile sync error:', err);
    });
  }
}

export function getLocalProfile(): CitizenProfile | null {
  const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  return null;
}

export async function hydrateCloudCitizenData(): Promise<{
  savedSchemeIds: string[];
  profile: CitizenProfile | null;
}> {
  const fbUser = auth.currentUser;
  if (!fbUser || !isFirebaseUserVerified(fbUser)) {
    return {
      savedSchemeIds: await getSavedSchemeIds(),
      profile: getLocalProfile()
    };
  }

  const localProfile = getLocalProfile();
  await syncCitizenAccountDoc(
    fbUser,
    getPreferredLanguage(),
    localProfile || undefined
  );

  const cloud = await fetchCloudCitizenState(fbUser.uid);
  const mergedProfile = cloud.profile || localProfile;
  if (cloud.profile) {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(cloud.profile));
  }
  if (cloud.savedSchemeIds.length > 0) {
    localStorage.setItem(STORAGE_KEYS.SAVED_SCHEMES, JSON.stringify(cloud.savedSchemeIds));
  }
  return {
    savedSchemeIds: cloud.savedSchemeIds,
    profile: mergedProfile
  };
}
