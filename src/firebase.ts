import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  getDocs,
  collection,
  query,
  where,
  limit,
  getDocFromServer,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { AppUser, CitizenProfile, LanguageCode } from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate Firestore connection on initial startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function getAuthProviderType(
  fbUser: FirebaseUser
): 'google' | 'email' | 'phone' {
  const pid = fbUser.providerData?.[0]?.providerId;
  if (pid === 'google.com') return 'google';
  if (pid === 'phone' || fbUser.phoneNumber) return 'phone';
  return 'email';
}

export function isFirebaseUserVerified(fbUser: FirebaseUser | null): boolean {
  if (!fbUser) return false;
  const provider = getAuthProviderType(fbUser);
  if (provider === 'phone' && Boolean(fbUser.phoneNumber)) return true;
  if (provider === 'google' && fbUser.emailVerified) return true;
  return Boolean(fbUser.emailVerified);
}

export function mapFirebaseUser(fbUser: FirebaseUser): AppUser {
  const provider = getAuthProviderType(fbUser);
  return {
    id: fbUser.uid,
    email: fbUser.email || fbUser.phoneNumber || '',
    phoneNumber: fbUser.phoneNumber || undefined,
    name:
      fbUser.displayName ||
      fbUser.email?.split('@')[0] ||
      fbUser.phoneNumber ||
      undefined,
    authProvider: provider,
    emailVerified: isFirebaseUserVerified(fbUser),
    isDemo: false
  };
}

export async function signInWithGooglePopup(): Promise<FirebaseUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function registerWithEmailVerification(
  fullName: string,
  email: string,
  password: string
): Promise<FirebaseUser> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (fullName.trim()) {
    await updateProfile(cred.user, { displayName: fullName.trim().slice(0, 100) });
  }
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<FirebaseUser> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function resendCurrentEmailVerification(): Promise<void> {
  if (auth.currentUser && !auth.currentUser.emailVerified) {
    await sendEmailVerification(auth.currentUser);
  }
}

export async function sendResetPasswordEmail(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export function createInvisibleRecaptcha(containerId: string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible'
  });
}

export async function sendPhoneOtpCode(
  phoneE164: string,
  verifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  return signInWithPhoneNumber(auth, phoneE164, verifier);
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

const VALID_LANGS: LanguageCode[] = ['en', 'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'kn', 'pa', 'ml'];

function sanitizeStr(val: unknown, maxLen: number): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

export async function syncCitizenAccountDoc(
  fbUser: FirebaseUser,
  preferredLanguage: LanguageCode,
  profile?: CitizenProfile
): Promise<void> {
  if (!isFirebaseUserVerified(fbUser)) return;
  const uid = fbUser.uid;
  const docPath = `users/${uid}`;
  const docRef = doc(db, 'users', uid);

  try {
    const existingSnap = await getDoc(docRef);
    const safeLang: LanguageCode = VALID_LANGS.includes(preferredLanguage)
      ? preferredLanguage
      : 'hi';

    const payload: Record<string, unknown> = {
      ownerUid: uid,
      authProvider: getAuthProviderType(fbUser),
      preferredLanguage: safeLang,
      updatedAt: serverTimestamp()
    };

    const name = sanitizeStr(fbUser.displayName, 100);
    if (name) payload.displayName = name;

    const email = sanitizeStr(fbUser.email, 160);
    if (email) payload.email = email;

    const phone = sanitizeStr(fbUser.phoneNumber, 24);
    if (phone) payload.phoneNumber = phone;

    if (profile) {
      const st = sanitizeStr(profile.state, 64);
      if (st) payload.profileState = st;
      const occ = sanitizeStr(profile.occupation, 64);
      if (occ) payload.profileOccupation = occ;
      if (typeof profile.age === 'number' && Number.isFinite(profile.age)) {
        const clampedAge = Math.max(0, Math.min(120, Math.round(profile.age)));
        payload.profileAge = clampedAge;
      }
      if (
        typeof profile.annualFamilyIncome === 'number' &&
        Number.isFinite(profile.annualFamilyIncome)
      ) {
        payload.profileIncome = Math.max(
          0,
          Math.min(100000000, profile.annualFamilyIncome)
        );
      }
      const cat = sanitizeStr(profile.casteCategory, 32);
      if (cat) payload.profileCategory = cat;
      const gen = sanitizeStr(profile.gender, 24);
      if (gen) payload.profileGender = gen;
      const crs = sanitizeStr(profile.currentCourse, 100);
      if (crs) payload.profileCourse = crs;
    }

    if (!existingSnap.exists()) {
      payload.createdAt = serverTimestamp();
      await setDoc(docRef, payload);
    } else {
      await setDoc(docRef, payload, { merge: true });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function fetchCloudCitizenState(uid: string): Promise<{
  savedSchemeIds: string[];
  profile: CitizenProfile | null;
}> {
  const userDocPath = `users/${uid}`;
  const savedColPath = `users/${uid}/savedSchemes`;
  let profile: CitizenProfile | null = null;
  let savedSchemeIds: string[] = [];

  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      const restored: CitizenProfile = {};
      if (typeof data.profileState === 'string') restored.state = data.profileState;
      if (typeof data.profileOccupation === 'string')
        restored.occupation = data.profileOccupation as CitizenProfile['occupation'];
      if (typeof data.profileAge === 'number') restored.age = data.profileAge;
      if (typeof data.profileIncome === 'number')
        restored.annualFamilyIncome = data.profileIncome;
      if (typeof data.profileCategory === 'string')
        restored.casteCategory = data.profileCategory as CitizenProfile['casteCategory'];
      if (typeof data.profileGender === 'string')
        restored.gender = data.profileGender as CitizenProfile['gender'];
      if (typeof data.profileCourse === 'string')
        restored.currentCourse = data.profileCourse;
      if (Object.keys(restored).length > 0) profile = restored;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userDocPath);
  }

  try {
    const q = query(
      collection(db, savedColPath),
      where('ownerUid', '==', uid),
      limit(50)
    );
    const listSnap = await getDocs(q);
    savedSchemeIds = listSnap.docs
      .map((d) => d.data()?.schemeId)
      .filter((id): id is string => typeof id === 'string');
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, savedColPath);
  }

  return { savedSchemeIds, profile };
}

export async function setCloudSavedScheme(
  fbUser: FirebaseUser,
  schemeId: string,
  save: boolean,
  preferredLanguage: LanguageCode
): Promise<void> {
  if (!isFirebaseUserVerified(fbUser)) return;
  const uid = fbUser.uid;
  const schemePath = `users/${uid}/savedSchemes/${schemeId}`;

  if (save) {
    // Ensure parent account document exists per Master Gate rule
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await syncCitizenAccountDoc(fbUser, preferredLanguage);
    }

    try {
      await setDoc(doc(db, 'users', uid, 'savedSchemes', schemeId), {
        ownerUid: uid,
        schemeId,
        savedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, schemePath);
    }
  } else {
    try {
      await deleteDoc(doc(db, 'users', uid, 'savedSchemes', schemeId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, schemePath);
    }
  }
}
