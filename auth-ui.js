/* ═══════════════════════════════════════════════════
   CONVITE DIGITAL — AUTH UI CONTROLLER
   Gerencia o modal de login/cadastro e o estado
   de autenticação na barra de navegação.
═══════════════════════════════════════════════════ */

import {
  onAuthChange,
  registerWithEmail,
  loginWithEmail,
  loginWithGoogle,
  completePendingRedirectSignIn,
  resetPassword,
  logout,
  translateAuthError,
} from './firebase.js';

/* ══════════════════════════════════════
   ELEMENTOS DO DOM
══════════════════════════════════════ */
const authModal       = document.getElementById('authModal');
const authOverlay     = document.getElementById('authOverlay');
const authClose       = document.getElementById('authClose');
const authAlert       = document.getElementById('authAlert');
const authTabs        = document.getElementById('authTabs');

const panelLogin      = document.getElementById('panelLogin');
const panelRegister   = document.getElementById('panelRegister');
const panelForgot     = document.getElementById('panelForgot');

const loginEmail      = document.getElementById('loginEmail');
const loginPassword   = document.getElementById('loginPassword');
const loginSubmitBtn  = document.getElementById('loginSubmitBtn');
const googleLoginBtn  = document.getElementById('googleLoginBtn');
const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');

const registerName    = document.getElementById('registerName');
const registerEmail   = document.getElementById('registerEmail');
const registerPassword= document.getElementById('registerPassword');
const registerSubmitBtn = document.getElementById('registerSubmitBtn');
const googleRegisterBtn = document.getElementById('googleRegisterBtn');

const forgotEmail     = document.getElementById('forgotEmail');
const forgotSubmitBtn = document.getElementById('forgotSubmitBtn');
const forgotBackBtn   = document.getElementById('forgotBackBtn');

const navGuest        = document.getElementById('navGuest');
const navUser         = document.getElementById('navUser');
const navAvatar       = document.getElementById('navAvatar');
const navUserName     = document.getElementById('navUserName');
const navLogoutBtn    = document.getElementById('navLogoutBtn');
const navLoginBtn     = document.getElementById('navLoginBtn');
const navRegisterBtn  = document.getElementById('navRegisterBtn');

/* ══════════════════════════════════════
   HELPERS
══════════════════════════════════════ */
function showAlert(message, type = 'error') {
  if (!authAlert) return;
  authAlert.textContent = message;
  authAlert.className   = `auth-alert ${type}`;
}

function clearAlert() {
  if (!authAlert) return;
  authAlert.className = 'auth-alert';
  authAlert.textContent = '';
}

function setLoading(btn, loading) {
  if (!btn) return;
  btn.classList.toggle('loading', loading);
  btn.disabled = loading;
}

function setGoogleLoading(loading) {
  [googleLoginBtn, googleRegisterBtn].forEach(btn => setLoading(btn, loading));
}

function getInitials(name = '', email = '') {
  const source = String(name || '').trim() || String(email || '').trim();
  return source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase() || '?';
}

/* ══════════════════════════════════════
   ABRIR / FECHAR MODAL
══════════════════════════════════════ */
export function openAuthModal(tab = 'login') {
  clearAlert();
  switchTab(tab);
  authModal?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAuthModal() {
  authModal?.classList.remove('open');
  document.body.style.overflow = '';
  clearAlert();
}

/* ══════════════════════════════════════
   TROCA DE ABA
══════════════════════════════════════ */
function switchTab(tab) {
  clearAlert();

  // tabs
  document.querySelectorAll('.auth-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.tab === tab);
  });

  // panels
  [panelLogin, panelRegister, panelForgot].forEach(p => p?.classList.remove('active'));
  authTabs?.classList.remove('hidden');

  if (tab === 'login')    { panelLogin?.classList.add('active');    loginEmail?.focus(); }
  if (tab === 'register') { panelRegister?.classList.add('active'); registerName?.focus(); }
  if (tab === 'forgot')   {
    panelForgot?.classList.add('active');
    authTabs?.classList.add('hidden');
    forgotEmail?.focus();
  }
}

/* ══════════════════════════════════════
   ATUALIZAR NAV APÓS AUTH
══════════════════════════════════════ */
function updateNav(user) {
  if (user) {
    // logado
    navGuest?.classList.add('hidden');
    navUser?.classList.add('visible');

    const name     = user.displayName || '';
    const initials = getInitials(name, user.email);
    if (navAvatar)   navAvatar.textContent   = initials;
    if (navUserName) navUserName.textContent = name || user.email || 'Minha conta';

    // notifica script.js que o usuário está logado
    window.__authUser = user;
    document.dispatchEvent(new CustomEvent('authReady', { detail: user }));
  } else {
    // visitante
    navGuest?.classList.remove('hidden');
    navUser?.classList.remove('visible');
    window.__authUser = null;
    document.dispatchEvent(new CustomEvent('authReady', { detail: null }));
  }
}

/* ══════════════════════════════════════
   AÇÕES DE LOGIN
══════════════════════════════════════ */
async function handleLogin() {
  const email    = loginEmail?.value.trim();
  const password = loginPassword?.value;

  if (!email || !password) { showAlert('Preencha e-mail e senha.'); return; }

  setLoading(loginSubmitBtn, true);
  clearAlert();

  try {
    await loginWithEmail(email, password);
    closeAuthModal();
  } catch (err) {
    showAlert(translateAuthError(err.code));
  } finally {
    setLoading(loginSubmitBtn, false);
  }
}

async function handleRegister() {
  const name     = registerName?.value.trim();
  const email    = registerEmail?.value.trim();
  const password = registerPassword?.value;

  if (!name)     { showAlert('Informe seu nome.');      return; }
  if (!email)    { showAlert('Informe seu e-mail.');    return; }
  if (!password) { showAlert('Informe uma senha.');     return; }
  if (password.length < 6) { showAlert('Senha deve ter pelo menos 6 caracteres.'); return; }

  setLoading(registerSubmitBtn, true);
  clearAlert();

  try {
    await registerWithEmail(name, email, password);
    closeAuthModal();
  } catch (err) {
    showAlert(translateAuthError(err.code));
  } finally {
    setLoading(registerSubmitBtn, false);
  }
}

async function handleGoogle(btn) {
  setGoogleLoading(true);
  clearAlert();

  try {
    const user = await loginWithGoogle();

    if (user) {
      closeAuthModal();
    } else {
      showAlert('Redirecionando para o Google...', 'success');
    }
  } catch (err) {
    if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
      showAlert(translateAuthError(err.code));
    }
  } finally {
    setGoogleLoading(false);
  }
}

async function finishPendingGoogleRedirect() {
  try {
    const user = await completePendingRedirectSignIn();

    if (user) {
      closeAuthModal();
    }
  } catch (err) {
    openAuthModal('login');
    showAlert(translateAuthError(err.code));
  }
}

async function handleForgot() {
  const email = forgotEmail?.value.trim();
  if (!email) { showAlert('Informe seu e-mail.'); return; }

  setLoading(forgotSubmitBtn, true);
  clearAlert();

  try {
    await resetPassword(email);
    showAlert('Link enviado! Verifique sua caixa de entrada.', 'success');
    if (forgotEmail) forgotEmail.value = '';
  } catch (err) {
    showAlert(translateAuthError(err.code));
  } finally {
    setLoading(forgotSubmitBtn, false);
  }
}

/* ══════════════════════════════════════
   TOGGLE DE SENHA
══════════════════════════════════════ */
function initPasswordToggles() {
  document.querySelectorAll('.auth-eye').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type     = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? '🙈' : '👁';
    });
  });
}

/* ══════════════════════════════════════
   ENTER KEY NOS INPUTS
══════════════════════════════════════ */
function initEnterKeys() {
  loginPassword?.addEventListener('keydown',    e => { if (e.key === 'Enter') handleLogin(); });
  registerPassword?.addEventListener('keydown', e => { if (e.key === 'Enter') handleRegister(); });
  forgotEmail?.addEventListener('keydown',      e => { if (e.key === 'Enter') handleForgot(); });
}

/* ══════════════════════════════════════
   EVENTOS
══════════════════════════════════════ */
function initEvents() {
  // abrir modal pelos botões da nav
  navLoginBtn?.addEventListener('click',    () => openAuthModal('login'));
  navRegisterBtn?.addEventListener('click', () => openAuthModal('register'));

  // fechar
  authClose?.addEventListener('click',   closeAuthModal);
  authOverlay?.addEventListener('click', closeAuthModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAuthModal(); });

  // tabs
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });
  document.querySelectorAll('.auth-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // login
  loginSubmitBtn?.addEventListener('click', handleLogin);
  googleLoginBtn?.addEventListener('click', () => handleGoogle(googleLoginBtn));
  forgotPasswordBtn?.addEventListener('click', () => switchTab('forgot'));

  // cadastro
  registerSubmitBtn?.addEventListener('click', handleRegister);
  googleRegisterBtn?.addEventListener('click', () => handleGoogle(googleRegisterBtn));

  // forgot
  forgotSubmitBtn?.addEventListener('click', handleForgot);
  forgotBackBtn?.addEventListener('click', () => switchTab('login'));

  // logout
  navLogoutBtn?.addEventListener('click', async () => {
    await logout();
  });
}

/* ══════════════════════════════════════
   INIT
══════════════════════════════════════ */
function init() {
  initEvents();
  initPasswordToggles();
  initEnterKeys();

  // escuta mudanças de estado do Firebase
  onAuthChange(updateNav);
  finishPendingGoogleRedirect();
}

init();

// expõe openAuthModal para script.js usar no gate
window.openAuthModal = openAuthModal;
