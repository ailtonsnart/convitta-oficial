import { getInviteById, saveRsvp } from './firebase.js';

const THEMES = new Set(['champagne', 'sapphire', 'garden', 'ruby', 'midnight']);
const INLINE_SHARE_PARAM = 'data';
const RSVP_DEVICE_KEY_STORAGE = 'convitta-rsvp-device-key';
const RSVP_LOCK_STORAGE_PREFIX = 'convitta-rsvp-lock';

const FREE_TEMPLATE = {
  accent: 'midnight',
  styleClass: 'free-style-essential',
  lead: 'Um modelo simples e direto para compartilhar sem complicação.',
};

const PREMIUM_TEMPLATES = {
  'noir-celebration': {
    accent: 'champagne',
    styleClass: 'premium-style-noir-celebration',
    lead: 'Um layout luxuoso para eventos memoráveis.',
  },
  'blush-floral': {
    accent: 'ruby',
    styleClass: 'premium-style-blush-floral',
    lead: 'Flores, delicadeza e um clima romântico.',
  },
  'baby-dream': {
    accent: 'sapphire',
    styleClass: 'premium-style-baby-dream',
    lead: 'Suavidade e ternura para momentos especiais.',
  },
  'classic-vows': {
    accent: 'champagne',
    styleClass: 'premium-style-classic-vows',
    lead: 'Um convite clássico com presença elegante.',
  },
  'emerald-garden': {
    accent: 'garden',
    styleClass: 'premium-style-emerald-garden',
    lead: 'Folhagens nobres e clima sofisticado.',
  },
  'sunset-coast': {
    accent: 'champagne',
    styleClass: 'premium-style-sunset-coast',
    lead: 'Pôr do sol, leveza e um visual litorâneo.',
  },
  'hero-party': {
    accent: 'sapphire',
    styleClass: 'premium-style-hero-party',
    lead: 'Vibrante, divertido e perfeito para festa infantil.',
  },
  'midnight-halloween': {
    accent: 'ruby',
    styleClass: 'premium-style-midnight-halloween',
    lead: 'Temático, dramático e cheio de personalidade.',
  },
};

const pageLoading = document.getElementById('pageLoading');
const pageError = document.getElementById('pageError');
const pageMain = document.getElementById('pageMain');
const invPageUrlBar = document.getElementById('invPageUrlBar');
const invPageCard = document.getElementById('invPageCard');
const invPageContent = document.getElementById('invPageContent');
const invPageParticles = document.getElementById('invPageParticles');
const invPageShimmer = document.getElementById('invPageShimmer');
const cursor = document.getElementById('cursor');
const cursorFollow = document.getElementById('cursorFollower');

const rsvpBox = document.getElementById('rsvpBox');
const guestNameInput = document.getElementById('guestNameInput');
const nameError = document.getElementById('nameError');
const acceptBtn = document.getElementById('acceptBtn');
const declineBtn = document.getElementById('declineBtn');

const respAccept = document.getElementById('respAccept');
const respDecline = document.getElementById('respDecline');
const acceptNameEl = document.getElementById('acceptNameEl');
const declineNameEl = document.getElementById('declineNameEl');

let currentInviteId = '';
let submitting = false;
let mouseX = 0;
let mouseY = 0;
let followX = 0;
let followY = 0;

const particleStyle = document.createElement('style');
particleStyle.textContent = `
  @keyframes particleFloat {
    0%   { transform: translateY(0) scale(0); opacity: 0; }
    10%  { opacity: 0.8; }
    90%  { opacity: 0.4; }
    100% { transform: translateY(-160px) scale(1.3); opacity: 0; }
  }
`;
document.head.appendChild(particleStyle);

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function base64ToBytes(value = '') {
  const normalized = String(value)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4);
  const binary = window.atob(padded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function decodeBase64Url(value = '') {
  const bytes = base64ToBytes(value);
  return new TextDecoder().decode(bytes);
}

function getDisplayUrl(url = window.location.href) {
  return String(url).replace(/^https?:\/\//, '');
}

function getDirectInviteUrl(inviteId = '') {
  const inviteUrl = new URL('invite.html', window.location.href);
  inviteUrl.searchParams.set('id', inviteId || '---');
  return inviteUrl.toString();
}

function updateInviteUrlBar(inviteId = '', hasInlinePayload = false) {
  if (!invPageUrlBar) return;

  if (inviteId) {
    const inviteUrl = hasInlinePayload
      ? window.location.href
      : getDirectInviteUrl(inviteId);
    invPageUrlBar.textContent = getDisplayUrl(inviteUrl);
    return;
  }

  invPageUrlBar.textContent = getDisplayUrl(window.location.href);
}

function getRsvpLockStorageKey(inviteId = '') {
  return inviteId ? `${RSVP_LOCK_STORAGE_PREFIX}:${inviteId}` : '';
}

function getResponderDeviceKey() {
  try {
    let deviceKey = localStorage.getItem(RSVP_DEVICE_KEY_STORAGE);

    if (!deviceKey) {
      deviceKey = `rsp${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(RSVP_DEVICE_KEY_STORAGE, deviceKey);
    }

    return deviceKey;
  } catch (error) {
    console.error('Erro ao acessar identificador local do dispositivo:', error);
    return '';
  }
}

function readStoredRsvpLock(inviteId = currentInviteId) {
  const storageKey = getRsvpLockStorageKey(inviteId);
  if (!storageKey) return null;

  try {
    const rawValue = localStorage.getItem(storageKey);
    return rawValue ? JSON.parse(rawValue) : null;
  } catch (error) {
    console.error('Erro ao ler bloqueio local de RSVP:', error);
    return null;
  }
}

function writeStoredRsvpLock(inviteId = currentInviteId, entry = null) {
  const storageKey = getRsvpLockStorageKey(inviteId);
  if (!storageKey || !entry) return;

  try {
    localStorage.setItem(storageKey, JSON.stringify(entry));
  } catch (error) {
    console.error('Erro ao salvar bloqueio local de RSVP:', error);
  }
}

function getInviteResponseLock(invite = {}, responderKey = '') {
  if (!responderKey) return null;

  const responseLocks =
    invite?.responseLocks && typeof invite.responseLocks === 'object' ? invite.responseLocks : null;

  if (!responseLocks) return null;

  const entry = responseLocks[responderKey];
  return entry && typeof entry === 'object' ? entry : null;
}

function hideResponseStates() {
  respAccept?.classList.remove('show');
  respDecline?.classList.remove('show');
}

function applyRsvpLock(entry = null) {
  if (!entry) return;

  hide(rsvpBox);
  hideResponseStates();

  if (entry.status === 'accept') {
    if (acceptNameEl) acceptNameEl.textContent = entry.name || '';
    respAccept?.classList.add('show');
    return;
  }

  if (declineNameEl) declineNameEl.textContent = entry.name || '';
  respDecline?.classList.add('show');
}

function getThemeName(theme = '') {
  return THEMES.has(theme) ? theme : 'champagne';
}

function getPremiumTemplate(templateId = '') {
  return PREMIUM_TEMPLATES[templateId] || PREMIUM_TEMPLATES['noir-celebration'];
}

function getModelMode(record = {}) {
  if (record.modelMode === 'free' || record.modelMode === 'premium' || record.modelMode === 'standard') {
    return record.modelMode;
  }

  if (record.premiumTemplate) return 'premium';
  if (record.theme || record.fundo) return 'standard';
  return 'free';
}

function normalizeInviteRecord(record = {}) {
  const invite = record.inv || {};
  const premiumTemplate = Object.prototype.hasOwnProperty.call(PREMIUM_TEMPLATES, record.premiumTemplate)
    ? record.premiumTemplate
    : 'noir-celebration';

  return {
    id: record.id || record.code || '',
    code: record.code || record.id || '',
    nomeEvento: record.nomeEvento || invite.title || '',
    tipoLabel: record.tipoLabel || '',
    modelMode: getModelMode(record),
    theme: getThemeName(record.theme || record.fundo),
    premiumTemplate,
    imageDataUrl: record.imageDataUrl || null,
    dateParts: record.dateParts || { day: '', month: '', year: '' },
    form: {
      data: record.form?.data || '',
      horario: record.form?.horario || '',
      local: record.form?.local || '',
    },
    inv: {
      eyebrow: invite.eyebrow || record.eyebrow || '',
      title: invite.title || record.title || record.nomeEvento || '',
      body: invite.body || record.body || '',
      details: Array.isArray(invite.details)
        ? invite.details.filter(Boolean)
        : Array.isArray(record.details)
          ? record.details.filter(Boolean)
          : [],
      hostLabel: invite.hostLabel || record.hostLabel || '',
    },
  };
}

function makeParticles(container, colorClass, count = 22) {
  if (!container) return;

  container.innerHTML = '';

  for (let index = 0; index < count; index += 1) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: absolute;
      border-radius: 50%;
      width: ${1.5 + Math.random() * 3.5}px;
      height: ${1.5 + Math.random() * 3.5}px;
      left: ${Math.random() * 100}%;
      bottom: ${Math.random() * 10}%;
      animation: particleFloat ${3 + Math.random() * 5}s linear infinite ${Math.random() * 5}s;
      opacity: 0;
    `;
    particle.classList.add(`${colorClass}-particle`);
    container.appendChild(particle);
  }
}

function applyCardVisual({ accentTheme, premiumClass = '', freeClass = '' }) {
  if (!invPageCard) return;

  invPageCard.className = invPageCard.className
    .replace(/\btheme-[\w-]+\b/g, '')
    .replace(/\bpremium-style-[\w-]+\b/g, '')
    .replace(/\bfree-style-[\w-]+\b/g, '')
    .replace(/\bpremium-card\b/g, '')
    .replace(/\bfree-card\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  invPageCard.classList.add(`theme-${accentTheme}`);

  if (premiumClass) {
    invPageCard.classList.add('premium-card', premiumClass);
  }

  if (freeClass) {
    invPageCard.classList.add('free-card', freeClass);
  }

  if (invPageShimmer) {
    invPageShimmer.className = `inv-page-shimmer ${accentTheme}-line`;
  }

  [
    { id: 'invCTL', pos: 'tl' },
    { id: 'invCTR', pos: 'tr' },
    { id: 'invCBL', pos: 'bl' },
    { id: 'invCBR', pos: 'br' },
  ].forEach(({ id, pos }) => {
    const element = document.getElementById(id);
    if (element) {
      element.className = `inv-corner ${pos} ${accentTheme}-border`;
    }
  });

  makeParticles(invPageParticles, accentTheme, 22);
}

function buildStandardInviteHTML(record) {
  const invite = record.inv;
  const theme = getThemeName(record.theme);
  const sections = [];

  if (record.imageDataUrl) {
    sections.push(
      `<div class="inv-image-wrap"><img class="inv-image" src="${record.imageDataUrl}" alt="Imagem do convite"></div>`
    );
  }

  if (invite.eyebrow) {
    sections.push(`<p class="ic-eyebrow">${escapeHtml(invite.eyebrow)}</p>`);
  }

  if (invite.title) {
    sections.push(`<h3 class="ic-title">${escapeHtml(invite.title)}</h3>`);
  }

  const hasSecondaryInfo = Boolean(invite.body || invite.details.length || invite.hostLabel);

  if (hasSecondaryInfo) {
    sections.push(`<div class="ic-divider ${theme}-line"></div>`);
  }

  if (invite.body) {
    sections.push(`<p class="ic-body">${escapeHtml(invite.body)}</p>`);
  }

  if (invite.details.length) {
    sections.push(
      `<div class="ic-details">${invite.details
        .map(detail => `<span class="ic-det ${theme}-accent">${escapeHtml(detail)}</span>`)
        .join('')}</div>`
    );
  }

  if (invite.hostLabel) {
    sections.push(`<p class="ic-host">${escapeHtml(invite.hostLabel)}</p>`);
  }

  return sections.join('');
}

function buildFreeInviteHTML(record) {
  const invite = record.inv;
  const detailItems = [];

  if (record.form.data) detailItems.push(`<span>${escapeHtml(record.form.data)}</span>`);
  if (record.form.horario) detailItems.push(`<span>${escapeHtml(record.form.horario)}</span>`);
  if (record.form.local) detailItems.push(`<span>${escapeHtml(record.form.local)}</span>`);

  return `
    <div class="free-invite-shell ${FREE_TEMPLATE.styleClass}">
      <div class="free-invite-inner">
        <p class="free-invite-kicker">${escapeHtml(invite.eyebrow || record.tipoLabel)}</p>
        <h3 class="free-invite-title">${escapeHtml(invite.title)}</h3>
        <p class="free-invite-lead">${escapeHtml(FREE_TEMPLATE.lead)}</p>
        ${record.imageDataUrl ? `<div class="free-image-wrap"><img class="free-image" src="${record.imageDataUrl}" alt="Imagem do convite"></div>` : ''}
        ${invite.body ? `<p class="free-invite-body">${escapeHtml(invite.body)}</p>` : ''}
        ${detailItems.length ? `<div class="free-invite-details">${detailItems.join('')}</div>` : ''}
        ${invite.hostLabel ? `<p class="free-invite-host">${escapeHtml(invite.hostLabel)}</p>` : ''}
      </div>
    </div>
  `;
}

function buildPremiumInviteHTML(record) {
  const template = getPremiumTemplate(record.premiumTemplate);
  const invite = record.inv;
  const dateMarkup = record.dateParts.day
    ? `
      <div class="premium-date-block">
        <span class="premium-date-day">${escapeHtml(record.dateParts.day)}</span>
        <span class="premium-date-month">${escapeHtml(record.dateParts.month)}</span>
        <span class="premium-date-year">${escapeHtml(record.dateParts.year)}</span>
      </div>
    `
    : '';

  const details = [];

  if (record.form.horario) details.push(`<span>${escapeHtml(record.form.horario)}</span>`);
  if (record.form.local) details.push(`<span>${escapeHtml(record.form.local)}</span>`);

  return `
    <div class="premium-invite-shell ${template.styleClass}">
      <div class="premium-invite-badge">Premium</div>
      <div class="premium-invite-backdrop"></div>
      <div class="premium-invite-ornament premium-ornament-a"></div>
      <div class="premium-invite-ornament premium-ornament-b"></div>
      <div class="premium-invite-inner">
        ${record.imageDataUrl ? `<div class="premium-image-wrap"><img class="premium-image" src="${record.imageDataUrl}" alt="Imagem do convite"></div>` : ''}
        <p class="premium-invite-eyebrow">${escapeHtml(invite.eyebrow || record.tipoLabel)}</p>
        <h3 class="premium-invite-title">${escapeHtml(invite.title)}</h3>
        <p class="premium-invite-lead">${escapeHtml(template.lead)}</p>
        ${dateMarkup}
        ${invite.body ? `<p class="premium-invite-body">${escapeHtml(invite.body)}</p>` : ''}
        ${details.length ? `<div class="premium-invite-details">${details.join('')}</div>` : ''}
        ${invite.hostLabel ? `<p class="premium-invite-host">${escapeHtml(invite.hostLabel)}</p>` : ''}
      </div>
    </div>
  `;
}

function renderInvite(record) {
  if (!invPageContent) return;

  if (record.modelMode === 'free') {
    applyCardVisual({
      accentTheme: FREE_TEMPLATE.accent,
      freeClass: FREE_TEMPLATE.styleClass,
    });
    invPageContent.innerHTML = buildFreeInviteHTML(record);
    return;
  }

  if (record.modelMode === 'premium') {
    const template = getPremiumTemplate(record.premiumTemplate);

    applyCardVisual({
      accentTheme: template.accent,
      premiumClass: template.styleClass,
    });
    invPageContent.innerHTML = buildPremiumInviteHTML(record);
    return;
  }

  applyCardVisual({
    accentTheme: getThemeName(record.theme),
  });
  invPageContent.innerHTML = buildStandardInviteHTML(record);
}

function show(element) {
  if (element) element.style.display = '';
}

function hide(element) {
  if (element) element.style.display = 'none';
}

function showState(state) {
  hide(pageLoading);
  hide(pageError);
  hide(pageMain);

  if (state === 'loading') show(pageLoading);
  if (state === 'error') show(pageError);
  if (state === 'main' && pageMain) {
    pageMain.style.display = 'flex';
  }
}

function clearNameError() {
  if (nameError) {
    nameError.textContent = '';
    nameError.style.color = '';
  }

  guestNameInput?.classList.remove('invalid');
}

function setSubmittingState(isSubmitting) {
  submitting = isSubmitting;

  if (acceptBtn) acceptBtn.disabled = isSubmitting;
  if (declineBtn) declineBtn.disabled = isSubmitting;
}

async function handleRsvp(status) {
  if (submitting || !currentInviteId) return;

  if (readStoredRsvpLock(currentInviteId)) {
    applyRsvpLock(readStoredRsvpLock(currentInviteId));
    return;
  }

  const name = guestNameInput?.value.trim() || '';
  if (!name) {
    if (nameError) {
      nameError.textContent = 'Informe seu nome para responder.';
    }
    guestNameInput?.classList.add('invalid');
    guestNameInput?.focus();
    return;
  }

  clearNameError();
  setSubmittingState(true);

  try {
    const responseEntry = {
      name,
      status,
      time: new Date().toISOString(),
    };

    await saveRsvp(currentInviteId, name, status, getResponderDeviceKey());
    writeStoredRsvpLock(currentInviteId, responseEntry);
    applyRsvpLock(responseEntry);
  } catch (error) {
    console.error('Erro ao salvar RSVP:', error);
    if (nameError) {
      nameError.textContent = error?.message === 'Este dispositivo ja respondeu este convite.'
        ? 'Este dispositivo ja respondeu este convite.'
        : 'Erro ao registrar resposta. Tente novamente.';
      nameError.style.color = '#e05a5a';
    }

    if (error?.message === 'Este dispositivo ja respondeu este convite.') {
      const existingLock = readStoredRsvpLock(currentInviteId);
      if (existingLock) {
        applyRsvpLock(existingLock);
      }
    }
  } finally {
    setSubmittingState(false);
  }
}

function getInviteIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const directId = params.get('id') || params.get('invite');
  if (directId) return directId.trim();

  const pathMatch = window.location.pathname.match(/\/c\/([^/?#]+)/i);
  if (pathMatch?.[1]) {
    return decodeURIComponent(pathMatch[1]);
  }

  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return hashParams.get('id')?.trim() || '';
}

function getInlineInvitePayloadFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const directPayload = params.get(INLINE_SHARE_PARAM);
  if (directPayload) return directPayload.trim();

  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return hashParams.get(INLINE_SHARE_PARAM)?.trim() || '';
}

function decodeInlineInvitePayload(encodedPayload = '') {
  if (!encodedPayload) return null;

  try {
    const parsed = JSON.parse(decodeBase64Url(encodedPayload));
    return normalizeInviteRecord(parsed);
  } catch (error) {
    console.error('Erro ao decodificar convite compartilhado:', error);
    return null;
  }
}

function applyInvitePageTitle(record) {
  const pageTitle = record?.nomeEvento || record?.inv?.title || '';
  if (pageTitle) {
    document.title = `${pageTitle} | Convite Digital`;
  }
}

function initCursor() {
  if (!cursor || !cursorFollow || window.matchMedia('(pointer: coarse)').matches) {
    return;
  }

  document.addEventListener('mousemove', event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
    cursor.style.opacity = '1';
    cursorFollow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    cursorFollow.style.opacity = '0';
  });

  const animateFollower = () => {
    followX += (mouseX - followX) * 0.12;
    followY += (mouseY - followY) * 0.12;
    cursorFollow.style.left = `${followX}px`;
    cursorFollow.style.top = `${followY}px`;
    window.requestAnimationFrame(animateFollower);
  };

  animateFollower();
}

function bindEvents() {
  acceptBtn?.addEventListener('click', () => handleRsvp('accept'));
  declineBtn?.addEventListener('click', () => handleRsvp('decline'));

  guestNameInput?.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      handleRsvp('accept');
    }
  });

  guestNameInput?.addEventListener('input', () => {
    if (guestNameInput.value.trim()) {
      clearNameError();
    }
  });
}

async function init() {
  showState('loading');

  let inlineInvite = null;
  const responderKey = getResponderDeviceKey();

  try {
    const inlinePayload = getInlineInvitePayloadFromUrl();
    if (inlinePayload) {
      inlineInvite = decodeInlineInvitePayload(inlinePayload);
      if (!inlineInvite && !getInviteIdFromUrl()) {
        showState('error');
        return;
      }
    }

    const inviteId = getInviteIdFromUrl();
    updateInviteUrlBar(inviteId, Boolean(inlinePayload));

    if (inlineInvite) {
      currentInviteId = inviteId || inlineInvite.code || '';
      updateInviteUrlBar(currentInviteId, Boolean(inlinePayload));
      hide(rsvpBox);
      const localLock = readStoredRsvpLock(currentInviteId);
      if (localLock) {
        applyRsvpLock(localLock);
      }
      renderInvite(inlineInvite);
      applyInvitePageTitle(inlineInvite);
      showState('main');
    }

    if (!inviteId) {
      if (!inlineInvite) {
        showState('error');
      }
      return;
    }

    currentInviteId = inviteId;

    const rawInvite = await getInviteById(inviteId);
    if (!rawInvite) {
      if (!inlineInvite) {
        showState('error');
      }
      return;
    }

    const invite = normalizeInviteRecord(rawInvite);
    const localLock = readStoredRsvpLock(inviteId);
    const remoteLock = getInviteResponseLock(rawInvite, responderKey);

    if (!localLock && remoteLock) {
      writeStoredRsvpLock(inviteId, remoteLock);
    }

    renderInvite(invite);
    applyInvitePageTitle(invite);
    updateInviteUrlBar(inviteId, false);

    if (localLock || remoteLock) {
      applyRsvpLock(localLock || remoteLock);
    } else {
      hideResponseStates();
      show(rsvpBox);
    }

    showState('main');
  } catch (error) {
    console.error('Erro ao carregar convite:', error);
    if (inlineInvite) {
      hide(rsvpBox);
      showState('main');
      return;
    }

    showState('error');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  bindEvents();
  init();
});
