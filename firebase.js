/* ===================================================
   CONVITE DIGITAL - FIREBASE AUTH
   =================================================== */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  runTransaction,
  collection,
  getDocs,
  query,
  where,
  onSnapshot,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyBlB-ZTPyt9FZbLO_3GBnPV8Drk5PX09BA',
  authDomain: 'convitta-4df80.firebaseapp.com',
  projectId: 'convitta-4df80',
  storageBucket: 'convitta-4df80.firebasestorage.app',
  messagingSenderId: '950735206001',
  appId: '1:950735206001:web:683d3b5be7c7cde1560dd0',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
const MAX_FIRESTORE_IMAGE_LENGTH = 300000;
const GOOGLE_REDIRECT_FALLBACK_ERRORS = new Set([
  'auth/popup-blocked',
  'auth/operation-not-supported-in-this-environment',
]);

provider.addScope('email');
provider.addScope('profile');
provider.setCustomParameters({ prompt: 'select_account' });

const authPersistenceReady = setPersistence(auth, browserLocalPersistence).catch(error => {
  console.warn('Nao foi possivel configurar persistencia local do Firebase Auth:', error);
});

export let currentUser = null;

async function ensureAuthPersistence() {
  await authPersistenceReady;
}

function getUserProfilePayload(user, extras = {}) {
  const now = new Date().toISOString();
  const providerIds = Array.isArray(user.providerData)
    ? user.providerData.map(item => item.providerId).filter(Boolean)
    : [];

  return {
    uid: user.uid,
    email: user.email || '',
    displayName: extras.displayName || user.displayName || '',
    photoURL: user.photoURL || '',
    providerIds,
    createdAt: user.metadata?.creationTime || now,
    lastLoginAt: user.metadata?.lastSignInTime || now,
    updatedAt: now,
  };
}

export async function ensureUserProfile(user = currentUser, extras = {}) {
  if (!user?.uid) return null;

  const payload = getUserProfilePayload(user, extras);

  try {
    await setDoc(doc(db, 'users', user.uid), payload, { merge: true });
  } catch (error) {
    console.warn('Nao foi possivel sincronizar perfil do usuario no Firestore:', error);
  }

  return payload;
}

export function onAuthChange(callback) {
  onAuthStateChanged(auth, user => {
    currentUser = user;
    callback(user);

    if (user) {
      ensureUserProfile(user);
    }
  });
}

export async function registerWithEmail(name, email, password) {
  await ensureAuthPersistence();
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  currentUser = credential.user;
  await ensureUserProfile(credential.user, { displayName: name });
  return credential.user;
}

export async function loginWithEmail(email, password) {
  await ensureAuthPersistence();
  const credential = await signInWithEmailAndPassword(auth, email, password);
  currentUser = credential.user;
  await ensureUserProfile(credential.user);
  return credential.user;
}

export async function loginWithGoogle() {
  await ensureAuthPersistence();

  try {
    const credential = await signInWithPopup(auth, provider);
    currentUser = credential.user;
    await ensureUserProfile(credential.user);
    return credential.user;
  } catch (error) {
    if (GOOGLE_REDIRECT_FALLBACK_ERRORS.has(error.code)) {
      await signInWithRedirect(auth, provider);
      return null;
    }

    throw error;
  }
}

export async function completePendingRedirectSignIn() {
  await ensureAuthPersistence();
  const result = await getRedirectResult(auth);

  if (!result?.user) return null;

  currentUser = result.user;
  await ensureUserProfile(result.user);
  return result.user;
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function logout() {
  await signOut(auth);
  currentUser = null;
}

export function translateAuthError(code) {
  const map = {
    'auth/email-already-in-use': 'Este e-mail ja esta cadastrado.',
    'auth/invalid-email': 'E-mail invalido.',
    'auth/weak-password': 'Senha muito fraca. Use ao menos 6 caracteres.',
    'auth/user-not-found': 'Nenhuma conta encontrada com este e-mail.',
    'auth/wrong-password': 'Senha incorreta.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos.',
    'auth/network-request-failed': 'Sem conexao. Verifique sua internet.',
    'auth/popup-closed-by-user': 'Login cancelado.',
    'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Tente novamente ou libere pop-ups para este site.',
    'auth/cancelled-popup-request': 'Login cancelado.',
    'auth/operation-not-supported-in-this-environment': 'Este navegador bloqueou o login por popup. Vamos tentar por redirecionamento.',
    'auth/unauthorized-domain': 'Este dominio precisa estar autorizado no Firebase Authentication.',
    'auth/account-exists-with-different-credential': 'Ja existe uma conta com este e-mail usando outro metodo de login.',
    'auth/web-storage-unsupported': 'O navegador bloqueou o armazenamento local necessario para manter a sessao.',
    'auth/user-disabled': 'Esta conta foi desativada.',
  };

  return map[code] || 'Ocorreu um erro. Tente novamente.';
}

function sanitizeInvitePayload(record = {}) {
  const safeImageDataUrl =
    typeof record.imageDataUrl === 'string' &&
    record.imageDataUrl.length > 0 &&
    record.imageDataUrl.length <= MAX_FIRESTORE_IMAGE_LENGTH
      ? record.imageDataUrl
      : null;

  return {
    id: record.id || '',
    code: record.code || '',
    url: record.url || '',
    ownerKey: record.ownerKey || currentUser?.uid || '',
    ownerEmail: record.ownerEmail || currentUser?.email || '',
    ownerName: record.ownerName || currentUser?.displayName || '',
    nomeEvento: record.nomeEvento || '',
    tipo: record.tipo || '',
    tipoLabel: record.tipoLabel || '',
    modelMode: record.modelMode || 'free',
    modelName: record.modelName || '',
    theme: record.theme || 'champagne',
    premiumTemplate: record.premiumTemplate || '',
    requiresPayment: Boolean(record.requiresPayment),
    paid: Boolean(record.paid),
    priceLabel: record.priceLabel || '',
    createdAt: record.createdAt || new Date().toISOString(),
    updatedAt: record.updatedAt || new Date().toISOString(),
    imageDataUrl: safeImageDataUrl,
    dateParts: record.dateParts || { day: '', month: '', year: '' },
    shareMessage: typeof record.shareMessage === 'string' ? record.shareMessage : '',
    form: {
      tipo: record.form?.tipo || record.tipo || 'wed',
      tipoPersonalizado: record.form?.tipoPersonalizado || '',
      nomeEvento: record.form?.nomeEvento || record.nomeEvento || '',
      responsavel: record.form?.responsavel || '',
      dataRaw: record.form?.dataRaw || '',
      horarioRaw: record.form?.horarioRaw || '',
      data: record.form?.data || '',
      horario: record.form?.horario || '',
      local: record.form?.local || '',
      extras: record.form?.extras || '',
    },
    inv: {
      eyebrow: record.inv?.eyebrow || '',
      title: record.inv?.title || '',
      body: record.inv?.body || '',
      details: Array.isArray(record.inv?.details) ? record.inv.details : [],
      hostLabel: record.inv?.hostLabel || '',
    },
    guests: Array.isArray(record.guests) ? record.guests : [],
  };
}

export async function saveInviteRecord(record = {}) {
  if (!record.code) {
    throw new Error('Invite code ausente.');
  }

  const payload = sanitizeInvitePayload({
    ...record,
    ownerKey: record.ownerKey || currentUser?.uid || '',
    ownerEmail: record.ownerEmail || currentUser?.email || '',
    ownerName: record.ownerName || currentUser?.displayName || '',
  });

  if (!payload.ownerKey) {
    throw new Error('Entre na sua conta para salvar o convite.');
  }

  if (record.imageDataUrl && !payload.imageDataUrl) {
    console.warn('Imagem omitida do Firestore por exceder o limite seguro do documento.');
  }

  if (currentUser) {
    await ensureUserProfile(currentUser);
  }

  await setDoc(doc(db, 'invites', payload.code), payload, { merge: true });
  return payload;
}

export async function getInviteById(inviteId = '') {
  if (!inviteId) return null;

  try {
    const snapshot = await getDoc(doc(db, 'invites', inviteId));
    return snapshot.exists() ? snapshot.data() : null;
  } catch (error) {
    console.error('Erro ao buscar convite no Firestore:', error);
    return null;
  }
}

function mergeInviteRows(rows = []) {
  const merged = new Map();

  rows.forEach(record => {
    if (!record) return;
    const key = record.code || record.id || `${record.ownerKey || ''}:${record.nomeEvento || ''}:${record.createdAt || ''}`;
    if (!key) return;
    merged.set(key, record);
  });

  return Array.from(merged.values());
}

async function listInvitesByField(field, value) {
  if (!field || !value) return [];

  const invitesQuery = query(collection(db, 'invites'), where(field, '==', value));
  const snapshot = await getDocs(invitesQuery);
  return snapshot.docs.map(item => {
    const data = item.data();
    return {
      ...data,
      id: data.id || item.id,
      code: data.code || item.id,
    };
  });
}

export async function listInvitesByOwner(ownerKey = '') {
  const effectiveOwnerKey = ownerKey || currentUser?.uid || '';
  const ownerEmail = currentUser?.email || '';
  const lookups = [];

  if (effectiveOwnerKey) {
    lookups.push(['ownerKey', effectiveOwnerKey]);
  }

  if (ownerEmail) {
    lookups.push(['ownerEmail', ownerEmail]);

    if (ownerEmail !== effectiveOwnerKey) {
      lookups.push(['ownerKey', ownerEmail]);
    }
  }

  if (!lookups.length) return [];

  try {
    const settled = await Promise.allSettled(
      lookups.map(([field, value]) => listInvitesByField(field, value))
    );

    settled.forEach(result => {
      if (result.status === 'rejected') {
        console.error('Erro ao listar convites no Firestore:', result.reason);
      }
    });

    return mergeInviteRows(
      settled.flatMap(result => (result.status === 'fulfilled' ? result.value : []))
    );
  } catch (error) {
    console.error('Erro ao listar convites no Firestore:', error);
    return [];
  }
}

export async function saveRsvp(inviteId = '', guestName = '', status = 'accept', responderKey = '') {
  if (!inviteId || !guestName) {
    throw new Error('Parametros de RSVP invalidos.');
  }

  const inviteRef = doc(db, 'invites', inviteId);

  return runTransaction(db, async transaction => {
    const snapshot = await transaction.get(inviteRef);

    if (!snapshot.exists()) {
      throw new Error('Convite nao encontrado.');
    }

    const invite = snapshot.data();
    const guests = Array.isArray(invite.guests) ? [...invite.guests] : [];
    const responseLocks =
      invite.responseLocks && typeof invite.responseLocks === 'object' ? { ...invite.responseLocks } : {};

    if (responderKey && responseLocks[responderKey]) {
      throw new Error('Este dispositivo ja respondeu este convite.');
    }

    const normalizedName = guestName.trim().toLowerCase();
    const time = new Date().toISOString();
    const nextEntry = { name: guestName.trim(), status, time };
    const index = guests.findIndex(item => String(item.name || '').trim().toLowerCase() === normalizedName);

    if (index >= 0) {
      guests[index] = nextEntry;
    } else {
      guests.unshift(nextEntry);
    }

    const payload = {
      guests,
      updatedAt: time,
    };

    if (responderKey) {
      payload.responseLocks = {
        ...responseLocks,
        [responderKey]: nextEntry,
      };
    }

    transaction.set(inviteRef, payload, { merge: true });
    return guests;
  });
}

export function listenInvitePaid(inviteCode, onPaid) {
  if (!inviteCode || typeof onPaid !== 'function') return () => {};
  const ref = doc(db, 'invites', inviteCode);
  return onSnapshot(ref, (snap) => {
    if (snap.exists() && snap.data().paid === true) onPaid();
  }, (err) => console.warn('listenInvitePaid:', err));
}

if (typeof window !== 'undefined') {
  window.__convittaDb = {
    saveInviteRecord,
    getInviteById,
    listInvitesByOwner,
    saveRsvp,
    listenInvitePaid,
  };
  window.__convittaAuth = {
    ensureUserProfile,
  };
}
