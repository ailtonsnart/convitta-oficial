'use strict';

const FALLBACK_SHARE_ORIGIN = 'https://convitedigital.app';
const HISTORY_STORAGE_PREFIX = 'convitta-history';
const FREE_PRICE_LABEL = 'Grátis';
const STANDARD_PRICE_LABEL = 'Grátis';
const PREMIUM_PRICE_LABEL = 'Grátis';
const PREMIUM_PIX_KEY    = 'snartdev2001@gmail.com';
const PIX_MERCHANT_NAME  = 'AILTON PIMENTEL SILVA';
const PIX_MERCHANT_CITY  = 'PIO XII';
const MAX_STORED_IMAGE_LENGTH = 450000;
const MAX_INLINE_SHARE_IMAGE_LENGTH = 8000;
const INLINE_SHARE_PARAM = 'data';

const EVENT_TYPES = {
  wed: { label: 'Casamento', emoji: '💍' },
  bday: { label: 'Aniversário', emoji: '🎂' },
  cha: { label: 'Chá Revelação', emoji: '👶' },
  grad: { label: 'Formatura', emoji: '🎓' },
  corp: { label: 'Corporativo', emoji: '💼' },
  baby: { label: 'Chá de Bebê', emoji: '🍼' },
  relig: { label: 'Cerimônia', emoji: '✨' },
  party: { label: 'Festa / Outro', emoji: '🎉' },
  custom: { label: 'Outro tipo', emoji: '✦' },
};

const THEME_LABELS = {
  champagne: 'Champanhe',
  sapphire: 'Safira',
  garden: 'Jardim',
  ruby: 'Rubi',
  midnight: 'Noite',
};

const THEMES = new Set(Object.keys(THEME_LABELS));

const FREE_TEMPLATE = {
  id: 'essential-free',
  name: 'Convite Essencial',
  accent: 'midnight',
  styleClass: 'free-style-essential',
  lead: 'Um modelo simples e direto para compartilhar sem complicação.',
};

const PREMIUM_TEMPLATES = {
  'noir-celebration': {
    id: 'noir-celebration',
    name: 'Noir Celebration',
    accent: 'champagne',
    styleClass: 'premium-style-noir-celebration',
    lead: 'Um layout luxuoso para eventos memoráveis.',
  },
  'blush-floral': {
    id: 'blush-floral',
    name: 'Blush Floral',
    accent: 'ruby',
    styleClass: 'premium-style-blush-floral',
    lead: 'Flores, delicadeza e um clima romântico.',
  },
  'baby-dream': {
    id: 'baby-dream',
    name: 'Baby Dream',
    accent: 'sapphire',
    styleClass: 'premium-style-baby-dream',
    lead: 'Suavidade e ternura para momentos especiais.',
  },
  'classic-vows': {
    id: 'classic-vows',
    name: 'Classic Vows',
    accent: 'champagne',
    styleClass: 'premium-style-classic-vows',
    lead: 'Um convite clássico com presença elegante.',
  },
  'emerald-garden': {
    id: 'emerald-garden',
    name: 'Emerald Garden',
    accent: 'garden',
    styleClass: 'premium-style-emerald-garden',
    lead: 'Folhagens nobres e clima sofisticado.',
  },
  'sunset-coast': {
    id: 'sunset-coast',
    name: 'Sunset Coast',
    accent: 'champagne',
    styleClass: 'premium-style-sunset-coast',
    lead: 'Pôr do sol, leveza e um visual litorâneo.',
  },
  'hero-party': {
    id: 'hero-party',
    name: 'Hero Party',
    accent: 'sapphire',
    styleClass: 'premium-style-hero-party',
    lead: 'Vibrante, divertido e perfeito para festa infantil.',
  },
  'midnight-halloween': {
    id: 'midnight-halloween',
    name: 'Midnight Halloween',
    accent: 'ruby',
    styleClass: 'premium-style-midnight-halloween',
    lead: 'Temático, dramático e cheio de personalidade.',
  },
  'velvet-gala': {
    id: 'velvet-gala',
    name: 'Velvet Gala',
    accent: 'ruby',
    styleClass: 'premium-style-velvet-gala',
    lead: 'Veludo, vinho profundo e brilho de gala.',
  },
  'pearl-minimal': {
    id: 'pearl-minimal',
    name: 'Pearl Minimal',
    accent: 'champagne',
    styleClass: 'premium-style-pearl-minimal',
    lead: 'Minimalista, editorial e extremamente elegante.',
  },
  'tropical-luxe': {
    id: 'tropical-luxe',
    name: 'Tropical Luxe',
    accent: 'garden',
    styleClass: 'premium-style-tropical-luxe',
    lead: 'Folhagens tropicais com acabamento sofisticado.',
  },
  'celestial-night': {
    id: 'celestial-night',
    name: 'Celestial Night',
    accent: 'sapphire',
    styleClass: 'premium-style-celestial-night',
    lead: 'Ceu estrelado para noites memoraveis.',
  },
  'boho-terracotta': {
    id: 'boho-terracotta',
    name: 'Boho Terracotta',
    accent: 'champagne',
    styleClass: 'premium-style-boho-terracotta',
    lead: 'Texturas quentes, organicas e contemporaneas.',
  },
  'crystal-soiree': {
    id: 'crystal-soiree',
    name: 'Crystal Soiree',
    accent: 'sapphire',
    styleClass: 'premium-style-crystal-soiree',
    lead: 'Brilho de cristal para recepcoes sofisticadas.',
  },
  'neon-lounge': {
    id: 'neon-lounge',
    name: 'Neon Lounge',
    accent: 'ruby',
    styleClass: 'premium-style-neon-lounge',
    lead: 'Luzes urbanas para festas modernas e marcantes.',
  },
  'atelier-bloom': {
    id: 'atelier-bloom',
    name: 'Atelier Bloom',
    accent: 'garden',
    styleClass: 'premium-style-atelier-bloom',
    lead: 'Flores autorais com clima artistico e refinado.',
  },
};

const state = {
  tipo: 'wed',
  customTipo: '',
  modelMode: 'free',
  fundo: 'champagne',
  premiumTemplate: 'noir-celebration',
  inviteData: null,
  imageDataUrl: null,
  inviteCode: null,
  inviteUrl: null,
  guests: [],
  history: [],
};

const cursor = document.getElementById('cursor');
const cursorFollow = document.getElementById('cursorFollower');
const nav = document.getElementById('nav');
const mobileToggle = document.getElementById('mobileToggle');
const mobileMenu = document.getElementById('mobileMenu');
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fImagem');
const uploadPlaceholder = document.getElementById('uploadPlaceholder');
const uploadPreview = document.getElementById('uploadPreview');
const uploadPreviewImg = document.getElementById('uploadPreviewImg');
const uploadRemove = document.getElementById('uploadRemove');
const previewEmpty = document.getElementById('previewEmpty');
const previewLoading = document.getElementById('previewLoading');
const previewInvite = document.getElementById('previewInvite');
const invContent = document.getElementById('invContent');
const linkBox = document.getElementById('linkBox');
const linkUrl = document.getElementById('linkUrl');
const linkCopy = document.getElementById('linkCopy');
const shareMessageInput = document.getElementById('shareMessageInput');
const shareMessageCopy = document.getElementById('shareMessageCopy');
const shareMessageHint = document.getElementById('shareMessageHint');
const linkStatusBadge = document.getElementById('linkStatusBadge');
const shareBtn = document.getElementById('shareBtn');
const saveInviteBtn = document.getElementById('saveInviteBtn');
const previewBtn = document.getElementById('previewBtn');
const panelBtn = document.getElementById('panelBtn');
const premiumPaymentBox = document.getElementById('premiumPaymentBox');
const premiumQrImage = document.getElementById('premiumQrImage');
const paymentPriceLabel = document.getElementById('paymentPriceLabel');
const premiumPaymentModelName = document.getElementById('premiumPaymentModelName');
const premiumPixKey = document.getElementById('premiumPixKey');
const premiumPixCode = document.getElementById('premiumPixCode');
const premiumPaymentNote = document.getElementById('premiumPaymentNote');
const copyPixBtn = document.getElementById('copyPixBtn');
const simulatePaymentBtn = document.getElementById('simulatePaymentBtn');
const guestModal = document.getElementById('guestModal');
const guestOverlay = document.getElementById('guestOverlay');
const guestClose = document.getElementById('guestClose');
const guestView = document.getElementById('guestView');
const guestName = document.getElementById('guestName');
const guestError = document.getElementById('guestError');
const respAccept = document.getElementById('respAccept');
const respDecline = document.getElementById('respDecline');
const acceptName = document.getElementById('acceptName');
const declineName = document.getElementById('declineName');
const guestUrlBar = document.getElementById('guestUrlBar');
const gInvContent = document.getElementById('gInvContent');
const panelModal = document.getElementById('panelModal');
const panelOverlay = document.getElementById('panelOverlay');
const panelClose = document.getElementById('panelClose');
const panelEventName = document.getElementById('panelEventName');
const panelLinkUrl = document.getElementById('panelLinkUrl');
const panelLinkCopy = document.getElementById('panelLinkCopy');
const panelWhatsapp = document.getElementById('panelWhatsapp');
const panelEmpty = document.getElementById('panelEmpty');
const panelList = document.getElementById('panelList');
const statTotal = document.getElementById('statTotal');
const statAccept = document.getElementById('statAccept');
const statDecline = document.getElementById('statDecline');
const authGateBanner = document.getElementById('authGateBanner');
const authGateBtn = document.getElementById('authGateBtn');
const customEventField = document.getElementById('customEventField');
const customEventInput = document.getElementById('fTipoPersonalizado');
const templateModeGrid = document.getElementById('templateModeGrid');
const modelFilterTabs = document.getElementById('modelFilterTabs');
const modelCount = document.getElementById('modelCount');
const freeModelOptions = document.getElementById('freeModelOptions');
const standardModelOptions = document.getElementById('standardModelOptions');
const premiumModelOptions = document.getElementById('premiumModelOptions');
const premiumTemplateGrid = document.getElementById('premiumTemplateGrid');
const historyGrid = document.getElementById('historyGrid');
const historyEmpty = document.getElementById('historyEmpty');
const historySummary = document.getElementById('historySummary');
const historyAuthBtn = document.getElementById('historyAuthBtn');

let mouseX = 0;
let mouseY = 0;
let followX = 0;
let followY = 0;
let inviteSyncTimer = 0;
let inviteSyncNonce = 0;
let inviteCloudState = 'idle';
let inviteCloudMessage = '';
let invitePersisted = false;
let historyRefreshPromise = null;
let historyLoadPromise = null;
let historyLoadUserKey = '';

function getEventType(tipo) {
  return EVENT_TYPES[tipo] || EVENT_TYPES.party;
}

function getThemeName(theme) {
  return THEMES.has(theme) ? theme : 'champagne';
}

function getThemeLabel(theme) {
  return THEME_LABELS[getThemeName(theme)];
}

function getPremiumTemplate(templateId) {
  return PREMIUM_TEMPLATES[templateId] || PREMIUM_TEMPLATES['noir-celebration'];
}

function getCurrentUserKey() {
  const user = window.__authUser;
  if (!user) return '';
  return user.uid || user.email || '';
}

function getStorageKey() {
  const userKey = getCurrentUserKey();
  return userKey ? `${HISTORY_STORAGE_PREFIX}:${userKey}` : '';
}

function getInviteDbApi() {
  const api = window.__convittaDb;
  return api && typeof api === 'object' ? api : null;
}

function cancelInviteSync() {
  if (inviteSyncTimer) {
    window.clearTimeout(inviteSyncTimer);
    inviteSyncTimer = 0;
  }

  inviteSyncNonce += 1;
}

function getDraftInviteMessage(hasSavedVersion = false) {
  return hasSavedVersion
    ? 'Voce tem alteracoes nao salvas. Salve o convite para atualizar a versao salva.'
    : 'Salve o convite para guardar a versao no seu historico.';
}

function setInviteCloudState(status = 'idle', message = '') {
  inviteCloudState = status;
  inviteCloudMessage = message;
  updateShareUI();
}

function getInviteOrigin() {
  if (window.location.origin && window.location.origin !== 'null') {
    return window.location.origin.replace(/\/$/, '');
  }

  return FALLBACK_SHARE_ORIGIN;
}

function getInviteBaseUrl() {
  const { protocol, href } = window.location;

  if (protocol === 'http:' || protocol === 'https:') {
    return new URL('invite.html', href).toString();
  }

  return `${getInviteOrigin()}/invite.html`;
}

function getInviteUrl(inviteCode) {
  const invitePageUrl = new URL(getInviteBaseUrl());
  invitePageUrl.searchParams.set('id', inviteCode || '---');
  return invitePageUrl.toString();
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunkSize = 0x8000;

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }

  return window.btoa(binary);
}

function encodeBase64Url(value = '') {
  const bytes = new TextEncoder().encode(String(value));
  return bytesToBase64(bytes)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function getInlineShareImage(value = '') {
  return typeof value === 'string' && value.length > 0 && value.length <= MAX_INLINE_SHARE_IMAGE_LENGTH
    ? value
    : null;
}

function buildInlineSharePayload(record = state.inviteData) {
  if (!record) return null;

  const normalized = normalizeHistoryEntry(record);

  return {
    version: 1,
    id: normalized.id,
    code: normalized.code,
    nomeEvento: normalized.nomeEvento,
    tipoLabel: normalized.tipoLabel,
    modelMode: normalized.modelMode,
    theme: normalized.theme,
    premiumTemplate: normalized.premiumTemplate,
    dateParts: normalized.dateParts,
    form: {
      data: normalized.form.data,
      horario: normalized.form.horario,
      local: normalized.form.local,
    },
    inv: {
      eyebrow: normalized.inv.eyebrow,
      title: normalized.inv.title,
      body: normalized.inv.body,
      details: Array.isArray(normalized.inv.details) ? [...normalized.inv.details] : [],
      hostLabel: normalized.inv.hostLabel,
    },
    imageDataUrl: getInlineShareImage(normalized.imageDataUrl),
  };
}

function getInlineShareUrl(record = state.inviteData) {
  const payload = buildInlineSharePayload(record);
  if (!payload) return `${getInviteBaseUrl()}#${INLINE_SHARE_PARAM}=---`;
  const encoded = encodeBase64Url(JSON.stringify(payload));
  return `${getInviteBaseUrl()}#${INLINE_SHARE_PARAM}=${encoded}`;
}

function getPersistedShareUrl(record = state.inviteData) {
  if (record?.code) {
    return getInviteUrl(record.code);
  }

  if (!record?.url) {
    return getInlineShareUrl(record);
  }

  return String(record.url).split('#')[0];
}

function getShareUrl(record = state.inviteData, options = {}) {
  if (!record) return 'https://convitedigital.app/invite.html';

  const shouldUsePersistedUrl =
    typeof options.persisted === 'boolean'
      ? options.persisted
      : record === state.inviteData
        ? invitePersisted
        : Boolean(record.url);

  return shouldUsePersistedUrl ? getPersistedShareUrl(record) : getInlineShareUrl(record);
}

function isInviteShareReady(record = state.inviteData) {
  return Boolean(record?.url && invitePersisted && inviteCloudState === 'saved');
}

function generateInviteCode() {
  return Math.random().toString(36).slice(2, 9);
}

function generateInviteId() {
  return `invite-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function getDateParts(rawDate = '') {
  if (!rawDate) {
    return { day: '', month: '', year: '' };
  }

  const [year, month, day] = rawDate.split('-');
  const date = new Date(`${rawDate}T12:00:00`);

  if (!year || !month || !day || Number.isNaN(date.getTime())) {
    return { day: '', month: '', year: '' };
  }

  return {
    day,
    month: date.toLocaleDateString('pt-BR', { month: 'long' }),
    year,
  };
}

function formatDate(rawDate = '') {
  const date = new Date(`${rawDate}T12:00:00`);
  if (!rawDate || Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(rawTime = '') {
  if (!rawTime) return '';
  const [hours, minutes] = rawTime.split(':');
  if (!hours || !minutes) return rawTime;
  return minutes === '00' ? `${hours}h` : `${hours}h${minutes}`;
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function looksLikeEmail(value = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function getLocationField() {
  return document.getElementById('fLocal');
}

function sanitizeLocationValue(value = '') {
  const normalized = String(value || '').trim();
  return looksLikeEmail(normalized) ? '' : normalized;
}

function clearUnexpectedLocationAutofill({ refresh = false, schedule = true } = {}) {
  const localField = getLocationField();
  if (!localField) return;

  const clearIfNeeded = () => {
    if (looksLikeEmail(localField.value)) {
      localField.value = '';
      if (refresh && typeof refreshCurrentInviteFromForm === 'function') {
        refreshCurrentInviteFromForm();
      }
    }
  };

  clearIfNeeded();

  if (schedule) {
    window.requestAnimationFrame(clearIfNeeded);
    [120, 300, 700, 1500, 3000, 6000, 10000].forEach(delay => {
      window.setTimeout(clearIfNeeded, delay);
    });
  }
}

function initLocationAutofillGuard() {
  const localField = getLocationField();
  if (!localField) return;

  localField.setAttribute('autocomplete', 'off');
  localField.setAttribute('name', 'eventLocation');
  localField.setAttribute('data-form-type', 'other');
  localField.setAttribute('data-lpignore', 'true');
  localField.setAttribute('data-1p-ignore', 'true');
  localField.spellcheck = false;
  localField.readOnly = true;

  const clearAndRefresh = () => clearUnexpectedLocationAutofill({ refresh: true, schedule: false });
  const enableLocationEditing = () => {
    localField.readOnly = false;
    clearAndRefresh();
  };

  ['input', 'change', 'focus', 'blur'].forEach(eventName => {
    localField.addEventListener(eventName, clearAndRefresh);
  });

  ['pointerdown', 'focus', 'keydown'].forEach(eventName => {
    localField.addEventListener(eventName, enableLocationEditing);
  });

  localField.addEventListener('blur', () => {
    if (!localField.value.trim()) {
      localField.readOnly = true;
    }
  });

  window.addEventListener('pageshow', clearAndRefresh);
  document.addEventListener('visibilitychange', clearAndRefresh);
  document.addEventListener('authReady', clearAndRefresh);

  clearUnexpectedLocationAutofill({ refresh: false });
}

function getEventMeta(form) {
  if (form.tipo === 'custom') {
    const customLabel = form.tipoPersonalizado || 'Seu evento';
    return { label: customLabel, emoji: '✦' };
  }

  return getEventType(form.tipo);
}

function getFormValues() {
  clearUnexpectedLocationAutofill({ schedule: false });

  const dataRaw = document.getElementById('fData')?.value || '';
  const horarioRaw = document.getElementById('fHorario')?.value || '';

  return {
    tipo: state.tipo,
    tipoPersonalizado: customEventInput?.value.trim() || state.customTipo || '',
    nomeEvento: document.getElementById('fNomeEvento')?.value.trim() || '',
    responsavel: document.getElementById('fResponsavel')?.value.trim() || '',
    dataRaw,
    horarioRaw,
    data: formatDate(dataRaw),
    horario: formatTime(horarioRaw),
    local: sanitizeLocationValue(document.getElementById('fLocal')?.value || ''),
    extras: document.getElementById('fExtras')?.value.trim() || '',
  };
}

function getActiveModelKey(modelMode = state.modelMode, theme = state.fundo, premiumTemplate = state.premiumTemplate) {
  if (modelMode === 'free') {
    return `free:${FREE_TEMPLATE.id}`;
  }

  return modelMode === 'premium'
    ? `premium:${getPremiumTemplate(premiumTemplate).id}`
    : `standard:${getThemeName(theme)}`;
}

function getModelPriceLabel(modelMode) {
  return FREE_PRICE_LABEL;
}

function getModelPriceAmount(modelMode) {
  return '0.00';
}

function buildInvitePayload(form, eventMeta) {
  const details = [];

  if (form.data) details.push(`Data • ${form.data}`);
  if (form.horario) details.push(`Horário • ${form.horario}`);
  if (form.local) details.push(`Local • ${form.local}`);

  return {
    eyebrow: form.nomeEvento ? `${eventMeta.emoji} ${eventMeta.label}` : '',
    title: form.nomeEvento || `${eventMeta.emoji} ${eventMeta.label}`,
    body: form.extras,
    details,
    hostLabel: form.responsavel ? `Organização: ${form.responsavel}` : '',
  };
}

function hashString(value = '') {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

/* ── PIX EMV (Pix Copia e Cola – padrão BACEN) ─────────────── */
function crc16Ccitt(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xFFFF;
    }
  }
  return crc;
}

function emvField(id, value) {
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

function buildPixCode(record) {
  const amount   = getModelPriceAmount(record.modelMode);
  const txid     = ('CONV' + (record.code || '').replace(/[^a-zA-Z0-9]/g, '')).slice(0, 25);
  const name     = PIX_MERCHANT_NAME.slice(0, 25);
  const city     = PIX_MERCHANT_CITY.slice(0, 15);
  const mai      = emvField('26', emvField('00', 'BR.GOV.BCB.PIX') + emvField('01', PREMIUM_PIX_KEY));
  const addl     = emvField('62', emvField('05', txid));
  const body     =
    emvField('00', '01') +
    mai +
    emvField('52', '0000') +
    emvField('53', '986') +
    emvField('54', amount) +
    emvField('58', 'BR') +
    emvField('59', name) +
    emvField('60', city) +
    addl +
    '6304';
  const crc = crc16Ccitt(body).toString(16).toUpperCase().padStart(4, '0');
  return body + crc;
}

/* QR Code via Google Charts API — sem CDN, sem biblioteca, só URL de imagem */
function buildPixQrUrl(pixCode) {
  return 'https://chart.googleapis.com/chart?cht=qr&chs=300x300&choe=UTF-8&chld=M|2&chl='
    + encodeURIComponent(pixCode);
}

function renderPixQr(pixCode) {
  if (!premiumQrImage || !pixCode) return;
  const url = buildPixQrUrl(pixCode);
  premiumQrImage.src = url;
  premiumQrImage.onerror = () => {
    // fallback: QR Server (segundo serviço confiável)
    premiumQrImage.onerror = null;
    premiumQrImage.src = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=M&data='
      + encodeURIComponent(pixCode);
  };
}

function buildPaymentMeta(record) {
  if (!record.requiresPayment) return null;
  const emv = record.payment?.emv || '';
  return {
    key:         'Mercado Pago',
    code:        emv,
    emv:         emv,
    qrImageUrl:  emv ? buildPixQrUrl(emv) : '',
    amountLabel: getModelPriceLabel(record.modelMode),
  };
}

function createInviteRecord(options = {}) {
  const existingRecord = options.existingRecord || null;
  const form = options.form || getFormValues();
  const eventMeta = getEventMeta(form);
  const invite = buildInvitePayload(form, eventMeta);
  const modelMode = options.modelMode || state.modelMode;
  const theme = getThemeName(options.theme || state.fundo);
  const premiumTemplate = getPremiumTemplate(options.premiumTemplate || state.premiumTemplate).id;
  const modelKey = getActiveModelKey(modelMode, theme, premiumTemplate);
  const requiresPayment = false;
  const code = options.code || existingRecord?.code || generateInviteCode();
  const id = options.id || existingRecord?.id || generateInviteId();
  const createdAt = options.createdAt || existingRecord?.createdAt || new Date().toISOString();
  const updatedAt = options.updatedAt || new Date().toISOString();
  const ownerKey = options.ownerKey || existingRecord?.ownerKey || getCurrentUserKey();
  const imageDataUrl =
    typeof options.imageDataUrl === 'string'
      ? options.imageDataUrl
      : state.imageDataUrl;

  const record = {
    id,
    code,
    url: getInviteUrl(code),
    ownerKey,
    createdAt,
    updatedAt,
    form,
    inv: invite,
    tipo: form.tipo,
    tipoLabel: eventMeta.label,
    nomeEvento: form.nomeEvento || eventMeta.label,
    modelMode,
    theme,
    premiumTemplate,
    modelKey,
    modelName:
      modelMode === 'free'
        ? FREE_TEMPLATE.name
        : modelMode === 'premium'
          ? getPremiumTemplate(premiumTemplate).name
          : `Modelo padrão ${getThemeLabel(theme)}`,
    requiresPayment,
    paid: true,
    guests: Array.isArray(options.guests) ? options.guests : Array.isArray(existingRecord?.guests) ? [...existingRecord.guests] : [],
    imageDataUrl,
    imageStored: Boolean(imageDataUrl),
    priceLabel: getModelPriceLabel(modelMode),
    dateParts: getDateParts(form.dataRaw),
  };

  record.payment = buildPaymentMeta(record);

  return record;
}

function normalizeHistoryEntry(entry = {}) {
  const form = {
    tipo: entry.form?.tipo || entry.tipo || 'wed',
    tipoPersonalizado: entry.form?.tipoPersonalizado || '',
    nomeEvento: entry.form?.nomeEvento || entry.nomeEvento || '',
    responsavel: entry.form?.responsavel || '',
    dataRaw: entry.form?.dataRaw || '',
    horarioRaw: entry.form?.horarioRaw || '',
    data: entry.form?.data || formatDate(entry.form?.dataRaw || ''),
    horario: entry.form?.horario || formatTime(entry.form?.horarioRaw || ''),
    local: entry.form?.local || '',
    extras: entry.form?.extras || '',
  };

  return createInviteRecord({
    id: entry.id,
    code: entry.code,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    existingRecord: entry,
    form,
    modelMode: entry.modelMode,
    theme: entry.theme,
    premiumTemplate: entry.premiumTemplate,
    imageDataUrl: entry.imageDataUrl || null,
    guests: Array.isArray(entry.guests) ? entry.guests : [],
    paid: Boolean(entry.paid),
  });
}

function getMaskedLinkText() {
  return 'Link liberado ao salvar o convite';
}

function isShareUnlocked(record = state.inviteData) {
  return Boolean(record?.url);
}

function getDisplayInviteLink(record = state.inviteData) {
  if (!record) return 'convitedigital.app/invite.html?id=---';
  return isShareUnlocked(record) ? String(getPersistedShareUrl(record)).replace(/^https?:\/\//, '') : getMaskedLinkText();
}

function getDisplayInviteHref(record = state.inviteData) {
  if (!record || !isShareUnlocked(record)) return '';
  return getPersistedShareUrl(record);
}

function updateInviteLinkElement(element, record = state.inviteData) {
  if (!element) return;

  const text = getDisplayInviteLink(record);
  const href = getDisplayInviteHref(record);

  element.textContent = text;

  if (typeof element.href !== 'string') {
    return;
  }

  if (href) {
    element.href = href;
    element.title = text;
    element.classList.remove('is-disabled');
    element.setAttribute('aria-disabled', 'false');
    element.tabIndex = 0;
    return;
  }

  element.href = '#';
  element.title = text;
  element.classList.add('is-disabled');
  element.setAttribute('aria-disabled', 'true');
  element.tabIndex = -1;
}

function getShareMessage(record = state.inviteData) {
  const eventName = record?.nomeEvento || getEventType(state.tipo).label;
  return `Você está convidado para ${eventName}.`;
}

function canStoreImage(value = '') {
  return typeof value === 'string' && value.length > 0 && value.length <= MAX_STORED_IMAGE_LENGTH ? value : null;
}

function sanitizeInviteForStorage(record) {
  return {
    ...record,
    guests: Array.isArray(record.guests) ? [...record.guests] : [],
    imageDataUrl: canStoreImage(record.imageDataUrl),
  };
}

function getHistoryTimestamp(entry = {}) {
  const rawValue = entry.updatedAt || entry.createdAt || '';
  const parsedTime = new Date(rawValue).getTime();
  return Number.isNaN(parsedTime) ? 0 : parsedTime;
}

function getHistoryCreatedTimestamp(entry = {}) {
  const rawValue = entry.createdAt || entry.updatedAt || '';
  const parsedTime = new Date(rawValue).getTime();
  return Number.isNaN(parsedTime) ? 0 : parsedTime;
}

function sortHistoryEntries(entries = []) {
  return [...entries].sort((left, right) => {
    const updatedDiff = getHistoryTimestamp(right) - getHistoryTimestamp(left);
    if (updatedDiff) return updatedDiff;

    const createdDiff = getHistoryCreatedTimestamp(right) - getHistoryCreatedTimestamp(left);
    if (createdDiff) return createdDiff;

    const rightKey = String(right.id || right.code || '');
    const leftKey = String(left.id || left.code || '');
    return rightKey.localeCompare(leftKey);
  });
}

function readStoredHistory(storageKey = getStorageKey()) {
  if (!storageKey) return [];

  try {
    const rawValue = localStorage.getItem(storageKey);
    const parsed = rawValue ? JSON.parse(rawValue) : [];
    return Array.isArray(parsed) ? parsed.map(normalizeHistoryEntry) : [];
  } catch (error) {
  
    console.error('Erro ao carregar histórico de convites:', error);
    return [];
  }
}

function mergeHistoryEntries(...entryGroups) {
  const merged = new Map();

  entryGroups.forEach(group => {
    if (!Array.isArray(group)) return;

    group.forEach(entry => {
      const normalized = normalizeHistoryEntry(entry);
      const key = normalized.id || normalized.code;

      if (!key) return;

      const existing = merged.get(key);
      if (!existing || getHistoryTimestamp(normalized) >= getHistoryTimestamp(existing)) {
        merged.set(key, normalized);
      }
    });
  });

  return sortHistoryEntries(Array.from(merged.values()));
}

// Encaminha o convite atual para a API do banco (window.__convittaDb),
// incluindo o ownerKey da conta logada antes de gravar no Firestore.
async function persistInviteRecord(record, options = {}) {
  if (!record?.code) return;

  const api = getInviteDbApi();
  if (!api?.saveInviteRecord) {
    if (options.required) {
      throw new Error('API de convites indisponível.'); 
    }
    return;
  }

  const payload = {
    ...record,
    ownerKey: record.ownerKey || getCurrentUserKey(),
  };
  const timeoutMs = Number.isFinite(options.timeoutMs) ? options.timeoutMs : 12000;

  if (timeoutMs <= 0) {
    return api.saveInviteRecord(payload);
  }

  let timeoutId = 0;

  try {
    return await Promise.race([
      api.saveInviteRecord(payload),
      new Promise((_, reject) => {
        timeoutId = window.setTimeout(() => {
          reject(new Error('Tempo esgotado ao salvar o convite.'));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  }
}

function scheduleInviteSync(record) {
  if (!record?.code || !isUserLoggedIn() || !invitePersisted) return;

  if (inviteSyncTimer) {
    window.clearTimeout(inviteSyncTimer);
  }

  const snapshot = normalizeHistoryEntry(record);
  const requestId = ++inviteSyncNonce;
  setInviteCloudState('saving');

  inviteSyncTimer = window.setTimeout(async () => {
    inviteSyncTimer = 0;

    try {
      await persistInviteRecord(snapshot);
      if (requestId === inviteSyncNonce && state.inviteData?.code === snapshot.code) {
        invitePersisted = true;
        upsertInviteInHistory(snapshot);
        setInviteCloudState('saved');
      }
    } catch (error) {
      if (requestId === inviteSyncNonce) {
        console.error('Erro ao sincronizar convite no Firestore:', error);
        if (state.inviteData?.code === snapshot.code) {
          setInviteCloudState('error', error?.message || 'Não foi possível salvar o convite.');
        }
      }
    }
  }, 700);
}

function persistHistory() {
  const storageKey = getStorageKey();
  if (!storageKey) {
    renderHistory();
    return;
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(state.history.map(sanitizeInviteForStorage)));
  } catch (error) {
    console.error('Erro ao salvar histórico de convites:', error);
  }

  renderHistory();
}

async function loadHistoryFromStorage() {
  const storageKey = getStorageKey();

  if (!storageKey) {
    state.history = [];
    renderHistory();
    return;
  }

  try {
    const rawValue = localStorage.getItem(storageKey);
    const parsed = rawValue ? JSON.parse(rawValue) : [];
    state.history = Array.isArray(parsed) ? parsed.map(normalizeHistoryEntry) : [];
  } catch (error) {
    console.error('Erro ao carregar histórico de convites:', error);
    state.history = [];
  }

  state.history = sortHistoryEntries(state.history);
  renderHistory();
  try {
    await refreshHistoryFromCloud();

  
  } catch (error) {
    console.error('Erro ao carregar histórico no Firestore:', error);
  }
}

function requestHistoryLoadForCurrentUser() {
  const userKey = getCurrentUserKey();

  if (!userKey) {
    state.history = [];
    renderHistory();
    return Promise.resolve(state.history);
  }

  if (historyLoadPromise && historyLoadUserKey === userKey) {
    return historyLoadPromise;
  }

  historyLoadUserKey = userKey;
  historyLoadPromise = loadHistoryFromStorage().finally(() => {
    if (historyLoadUserKey === userKey) {
      historyLoadPromise = null;
    }
  });

  return historyLoadPromise;
}

function refreshHistoryWhenSectionOpens(target) {
  if (target?.id !== 'meus-convites') return;
  requestHistoryLoadForCurrentUser();
}

async function refreshHistoryFromCloud() {
  const ownerKey = getCurrentUserKey();
  const api = getInviteDbApi();

  if (!ownerKey || !api?.listInvitesByOwner) {
    return state.history;
  }

  if (historyRefreshPromise) {
    return historyRefreshPromise;
  }

  historyRefreshPromise = (async () => {
    try {
      const remoteEntries = await api.listInvitesByOwner(ownerKey);
      if (!Array.isArray(remoteEntries) || ownerKey !== getCurrentUserKey()) {
        return state.history;
      }

      state.history = mergeHistoryEntries(remoteEntries, state.history);
      persistHistory();
      return state.history;
    } catch (error) {
      console.error('Erro ao carregar histÃ³rico no Firestore:', error);
      return state.history;
    } finally {
      historyRefreshPromise = null;
    }
  })();

  return historyRefreshPromise;
}

function upsertInviteInHistory(record) {
  if (!record) return;

  const normalized = normalizeHistoryEntry(record);
  const index = state.history.findIndex(item => item.id === normalized.id);

  if (index >= 0) {
    state.history[index] = normalized;
  } else {
    state.history.unshift(normalized);
  }

  state.history = sortHistoryEntries(state.history);
  persistHistory();
}

function syncBodyScrollLock() {
  const hasOpenModal =
    guestModal?.classList.contains('open') ||
    panelModal?.classList.contains('open');

  document.body.style.overflow = hasOpenModal ? 'hidden' : '';
}

function initCursor() {
  if (!cursor || !cursorFollow) return;

  document.addEventListener('mousemove', event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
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

function initNav() {
  if (nav) {
    window.addEventListener(
      'scroll',
      () => {
        nav.classList.toggle('scrolled', window.scrollY > 40);
      },
      { passive: true }
    );
  }

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  }

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => mobileMenu?.classList.remove('open'));
  });
}

function initReveal() {
  const elements = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const delay = Number.parseInt(entry.target.dataset.delay || '0', 10);
        window.setTimeout(() => entry.target.classList.add('revealed'), delay);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );

  elements.forEach(element => observer.observe(element));
}

function fillParticleContainer(container, colorClass, count) {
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

function makeParticles(containerId, colorClass, count = 18) {
  fillParticleContainer(document.getElementById(containerId), colorClass, count);
}

function initParticles() {
  makeParticles('heroParticles', 'champagne');

  document.querySelectorAll('.event-particles').forEach(element => {
    fillParticleContainer(element, element.dataset.color || 'champagne', 12);
  });

  const particleStyle = document.createElement('style');
  particleStyle.textContent = `
    @keyframes particleFloat {
      0%   { transform: translateY(0) scale(0);        opacity: 0; }
      10%  { opacity: 0.8; }
      90%  { opacity: 0.4; }
      100% { transform: translateY(-140px) scale(1.3); opacity: 0; }
    }
  `;
  document.head.appendChild(particleStyle);
}

function setActiveButton(selector, predicate) {
  document.querySelectorAll(selector).forEach(button => {
    button.classList.toggle('active', predicate(button));
  });
}

function syncSelectorState() {
  setActiveButton('#evtGrid .evt-btn', button => button.dataset.val === state.tipo);
  setActiveButton('#paletteGrid .palette-btn', button => button.dataset.val === state.fundo);
  setActiveButton('#templateModeGrid .model-mode-card', button => {
    const mode = button.dataset.mode || 'free';
    if (mode !== state.modelMode) return false;
    if (mode === 'standard') return getThemeName(button.dataset.theme) === state.fundo;
    if (mode === 'premium') return getPremiumTemplate(button.dataset.template).id === state.premiumTemplate;
    return true;
  });
  setActiveButton('#premiumTemplateGrid .premium-template-card', button => button.dataset.template === state.premiumTemplate);

  if (customEventField) {
    customEventField.classList.toggle('hidden', state.tipo !== 'custom');
  }

  if (freeModelOptions) {
    freeModelOptions.classList.toggle('hidden', state.modelMode !== 'free');
  }

  if (standardModelOptions) {
    standardModelOptions.classList.toggle('hidden', state.modelMode !== 'standard');
  }

  if (premiumModelOptions) {
    premiumModelOptions.classList.toggle('hidden', state.modelMode !== 'premium');
  }
}

function createDraftPreviewRecord() {
  return createInviteRecord({
    form: getFormValues(),
    id: 'draft-preview',
    code: 'preview',
    createdAt: new Date().toISOString(),
    guests: [],
    imageDataUrl: state.imageDataUrl,
    paid: true,
  });
}

function renderDraftPreview() {
  const draftRecord = createDraftPreviewRecord();

  previewEmpty?.style.setProperty('display', 'none');
  previewLoading?.classList.remove('show');
  previewInvite?.classList.add('show');
  renderPreviewInvite(draftRecord);
}

function refreshCurrentInviteFromForm() {
  if (!state.inviteData) {
    renderDraftPreview();
    return;
  }

  const nextRecord = createInviteRecord({
    existingRecord: state.inviteData,
    form: getFormValues(),
    id: state.inviteData.id,
    code: state.inviteData.code,
    createdAt: state.inviteData.createdAt,
    imageDataUrl: state.imageDataUrl,
    guests: state.guests,
  });

  const hasSavedVersion = invitePersisted;
  cancelInviteSync();
  applyCurrentInvite(nextRecord, {
    syncForm: false,
    saveHistory: false,
    syncRemote: false,
    cloudState: 'draft',
    cloudMessage: getDraftInviteMessage(hasSavedVersion),
    persistedState: false,
  });
}

function getModelCards() {
  return Array.from(document.querySelectorAll('#templateModeGrid .model-mode-card'));
}

function updateModelCount() {
  if (!modelCount) return;

  const visibleCount = getModelCards().filter(card => !card.classList.contains('is-filtered')).length;
  modelCount.textContent = `${visibleCount} modelo${visibleCount === 1 ? '' : 's'}`;
}

function applyModelFilter(filter = 'all') {
  const normalizedFilter = filter || 'all';

  modelFilterTabs?.querySelectorAll('[data-model-filter]').forEach(button => {
    const isActive = button.dataset.modelFilter === normalizedFilter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });

  getModelCards().forEach(card => {
    const categories = String(card.dataset.modelCategory || '').split(/\s+/);
    const shouldShow = normalizedFilter === 'all' || categories.includes(normalizedFilter);
    card.classList.toggle('is-filtered', !shouldShow);
  });

  if (templateModeGrid) {
    templateModeGrid.scrollTo({ left: 0, behavior: 'smooth' });
  }

  updateModelCount();
}

function initModelBrowser() {
  modelFilterTabs?.querySelectorAll('[data-model-filter]').forEach(button => {
    button.setAttribute('aria-pressed', button.classList.contains('active') ? 'true' : 'false');
    button.addEventListener('click', () => applyModelFilter(button.dataset.modelFilter || 'all'));
  });

  document.querySelectorAll('[data-model-scroll]').forEach(button => {
    button.addEventListener('click', () => {
      if (!templateModeGrid) return;

      const direction = button.dataset.modelScroll === 'prev' ? -1 : 1;
      const scrollAmount = Math.max(180, Math.floor(templateModeGrid.clientWidth * 0.78));
      templateModeGrid.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    });
  });

  updateModelCount();
}

function initSelectors() {
  document.querySelectorAll('#evtGrid .evt-btn').forEach(button => {
    button.addEventListener('click', () => {
      state.tipo = button.dataset.val || 'party';
      syncSelectorState();
      refreshCurrentInviteFromForm();
    });
  });

  document.querySelectorAll('#paletteGrid .palette-btn').forEach(button => {
    button.addEventListener('click', () => {
      state.fundo = getThemeName(button.dataset.val);
      syncSelectorState();
      refreshCurrentInviteFromForm();
    });
  });

  document.querySelectorAll('#templateModeGrid .model-mode-card').forEach(button => {
    button.addEventListener('click', () => {
      const mode = button.dataset.mode || 'free';
      state.modelMode = mode;

      if (mode === 'standard') {
        state.fundo = getThemeName(button.dataset.theme || state.fundo);
      }

      if (mode === 'premium') {
        state.premiumTemplate = getPremiumTemplate(button.dataset.template || state.premiumTemplate).id;
      }

      syncSelectorState();
      refreshCurrentInviteFromForm();
    });
  });

  document.querySelectorAll('#premiumTemplateGrid .premium-template-card').forEach(button => {
    button.addEventListener('click', () => {
      state.premiumTemplate = getPremiumTemplate(button.dataset.template).id;
      syncSelectorState();
      refreshCurrentInviteFromForm();
    });
  });

  customEventInput?.addEventListener('input', () => {
    state.customTipo = customEventInput.value.trim();
    refreshCurrentInviteFromForm();
  });
}

function initLiveFormSync() {
  const watchedSelectors = ['#fNomeEvento', '#fResponsavel', '#fData', '#fHorario', '#fLocal', '#fExtras'];

  watchedSelectors.forEach(selector => {
    const field = document.querySelector(selector);
    if (!field) return;

    const eventName = field.tagName === 'TEXTAREA' ? 'input' : 'input';
    field.addEventListener(eventName, refreshCurrentInviteFromForm);
    field.addEventListener('change', refreshCurrentInviteFromForm);
  });
}

function applyUploadPreviewState() {
  if (!uploadPlaceholder || !uploadPreview || !uploadPreviewImg) return;

  if (state.imageDataUrl) {
    uploadPreviewImg.src = state.imageDataUrl;
    uploadPlaceholder.style.display = 'none';
    uploadPreview.classList.add('show');
  } else {
    uploadPreviewImg.src = '';
    uploadPlaceholder.style.display = '';
    uploadPreview.classList.remove('show');
  }
}

function loadImage(file) {
  const reader = new FileReader();

  reader.onload = event => {
    state.imageDataUrl = event.target?.result || null;
    applyUploadPreviewState();
    refreshCurrentInviteFromForm();
  };

  reader.readAsDataURL(file);
}

function clearImage() {
  state.imageDataUrl = null;

  if (fileInput) {
    fileInput.value = '';
  }

  applyUploadPreviewState();
  refreshCurrentInviteFromForm();
}

function initUpload() {
  if (!uploadArea || !fileInput || !uploadRemove) return;

  uploadArea.addEventListener('click', event => {
    if (uploadRemove.contains(event.target)) return;
    fileInput.click();
  });

  uploadArea.addEventListener('dragover', event => {
    event.preventDefault();
    uploadArea.classList.add('dragover');
  });

  uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('dragover'));

  uploadArea.addEventListener('drop', event => {
    event.preventDefault();
    uploadArea.classList.remove('dragover');

    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      loadImage(file);
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files?.[0]) {
      loadImage(fileInput.files[0]);
    }
  });

  uploadRemove.addEventListener('click', event => {
    event.stopPropagation();
    clearImage();
  });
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

function applyCardVisual({ cardId, shimmerId, cornerIds, particlesId, accentTheme, large = false, premiumClass = '', freeClass = '' }) {
  const card = document.getElementById(cardId);
  if (!card) return;

  card.className = card.className
    .replace(/\btheme-[\w-]+\b/g, '')
    .replace(/\bpremium-style-[\w-]+\b/g, '')
    .replace(/\bfree-style-[\w-]+\b/g, '')
    .replace(/\bpremium-card\b/g, '')
    .replace(/\bfree-card\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  card.classList.add(`theme-${accentTheme}`);

  if (premiumClass) {
    card.classList.add('premium-card', premiumClass);
  }

  if (freeClass) {
    card.classList.add('free-card', freeClass);
  }

  const shimmer = document.getElementById(shimmerId);
  if (shimmer) {
    shimmer.className = shimmer.className.replace(/\b[\w-]+-line\b/g, '').replace(/\s+/g, ' ').trim();
    shimmer.classList.add(`${accentTheme}-line`);
  }

  cornerIds.forEach(({ id, pos }) => {
    const corner = document.getElementById(id);
    if (!corner) return;
    corner.className = `inv-corner ${pos} ${accentTheme}-border`;
  });

  makeParticles(particlesId, accentTheme, large ? 22 : 16);
}

function renderPreviewInvite(record = state.inviteData) {
  if (!record || !invContent) return;

  if (record.modelMode === 'free') {
    applyCardVisual({
      cardId: 'previewInvite',
      shimmerId: 'invShimmer',
      cornerIds: [
        { id: 'iCTL', pos: 'tl' },
        { id: 'iCTR', pos: 'tr' },
        { id: 'iCBL', pos: 'bl' },
        { id: 'iCBR', pos: 'br' },
      ],
      particlesId: 'invParticles',
      accentTheme: FREE_TEMPLATE.accent,
      freeClass: FREE_TEMPLATE.styleClass,
    });

    invContent.innerHTML = buildFreeInviteHTML(record);
    return;
  }

  if (record.modelMode === 'premium') {
    const template = getPremiumTemplate(record.premiumTemplate);

    applyCardVisual({
      cardId: 'previewInvite',
      shimmerId: 'invShimmer',
      cornerIds: [
        { id: 'iCTL', pos: 'tl' },
        { id: 'iCTR', pos: 'tr' },
        { id: 'iCBL', pos: 'bl' },
        { id: 'iCBR', pos: 'br' },
      ],
      particlesId: 'invParticles',
      accentTheme: template.accent,
      premiumClass: template.styleClass,
    });

    invContent.innerHTML = buildPremiumInviteHTML(record);
    return;
  }

  applyCardVisual({
    cardId: 'previewInvite',
    shimmerId: 'invShimmer',
    cornerIds: [
      { id: 'iCTL', pos: 'tl' },
      { id: 'iCTR', pos: 'tr' },
      { id: 'iCBL', pos: 'bl' },
      { id: 'iCBR', pos: 'br' },
    ],
    particlesId: 'invParticles',
    accentTheme: getThemeName(record.theme),
  });

  invContent.innerHTML = buildStandardInviteHTML(record);
}

function renderGuestInvite(record = state.inviteData) {
  if (!record || !gInvContent || !guestUrlBar) return;

  if (record.modelMode === 'free') {
    applyCardVisual({
      cardId: 'guestInvCard',
      shimmerId: 'gShimmer',
      cornerIds: [
        { id: 'gCTL', pos: 'tl' },
        { id: 'gCTR', pos: 'tr' },
        { id: 'gCBL', pos: 'bl' },
        { id: 'gCBR', pos: 'br' },
      ],
      particlesId: 'gParticles',
      accentTheme: FREE_TEMPLATE.accent,
      freeClass: FREE_TEMPLATE.styleClass,
      large: true,
    });

    gInvContent.innerHTML = buildFreeInviteHTML(record);
  } else if (record.modelMode === 'premium') {
    const template = getPremiumTemplate(record.premiumTemplate);

    applyCardVisual({
      cardId: 'guestInvCard',
      shimmerId: 'gShimmer',
      cornerIds: [
        { id: 'gCTL', pos: 'tl' },
        { id: 'gCTR', pos: 'tr' },
        { id: 'gCBL', pos: 'bl' },
        { id: 'gCBR', pos: 'br' },
      ],
      particlesId: 'gParticles',
      accentTheme: template.accent,
      premiumClass: template.styleClass,
      large: true,
    });

    gInvContent.innerHTML = buildPremiumInviteHTML(record);
  } else {
    applyCardVisual({
      cardId: 'guestInvCard',
      shimmerId: 'gShimmer',
      cornerIds: [
        { id: 'gCTL', pos: 'tl' },
        { id: 'gCTR', pos: 'tr' },
        { id: 'gCBL', pos: 'bl' },
        { id: 'gCBR', pos: 'br' },
      ],
      particlesId: 'gParticles',
      accentTheme: getThemeName(record.theme),
      large: true,
    });

    gInvContent.innerHTML = buildStandardInviteHTML(record);
  }

  guestUrlBar.textContent = getDisplayInviteLink(record);
}

function showPreviewError() {
  if (!previewEmpty || !previewLoading) return;

  previewLoading.classList.remove('show');
  previewInvite?.classList.remove('show');
  linkBox?.classList.remove('show');
  setInviteCloudState('idle');
  previewEmpty.style.display = '';
  previewEmpty.innerHTML = `
    <div class="preview-empty-icon">!</div>
    <p>Não foi possível montar o convite.<br>Tente novamente.</p>
  `;
}

function copyText(text, trigger, successText = 'Copiado!') {
  if (!text) return Promise.resolve();

  const doCopy = async () => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const fallbackInput = document.createElement('textarea');
    fallbackInput.value = text;
    fallbackInput.setAttribute('readonly', '');
    fallbackInput.style.position = 'absolute';
    fallbackInput.style.left = '-9999px';
    document.body.appendChild(fallbackInput);
    fallbackInput.select();
    document.execCommand('copy');
    document.body.removeChild(fallbackInput);
  };

  return doCopy()
    .then(() => {
      if (!trigger) return;
      const defaultText = trigger.dataset.defaultText || trigger.textContent || '';
      trigger.dataset.defaultText = defaultText;
      trigger.textContent = successText;
      window.setTimeout(() => {
        trigger.textContent = defaultText;
      }, 2000);
    })
    .catch(error => {
      console.error('Erro ao copiar conteúdo:', error);
    });
}

function updateShareUI() {
  if (!state.inviteData || !linkBox || !linkUrl || !shareBtn || !saveInviteBtn) return;

  state.inviteUrl = getShareUrl(state.inviteData);

  const isLocked = !isShareUnlocked(state.inviteData);
  const isDraft = inviteCloudState === 'draft' || !invitePersisted;
  const isCloudSaving = inviteCloudState === 'saving';
  const hasCloudError = inviteCloudState === 'error';
  const canShareAction = !isLocked && !isCloudSaving;
  const isShareReady = invitePersisted && inviteCloudState === 'saved' && !isLocked && !isCloudSaving && !hasCloudError;
  const canSave = !isCloudSaving && (isDraft || hasCloudError);
  const draftMessage = inviteCloudMessage || getDraftInviteMessage();
  const errorMessage = inviteCloudMessage || 'Nao foi possivel salvar o convite.';
  const shareActionMessage = isCloudSaving
    ? 'Aguarde o salvamento do convite.'
    : isLocked
      ? 'Salve o convite para liberar o compartilhamento.'
      : '';
  const statusMap = {
    free: 'Modelo grátis',
    standard: 'Modelo grátis',
    premium: 'Modelo grátis',
  };
  const statusText = hasCloudError
    ? 'Erro ao salvar'
    : isCloudSaving
      ? 'Salvando convite...'
      : isDraft
        ? 'Rascunho nao salvo'
        : statusMap[state.inviteData.modelMode] || 'Convite pronto';

  updateInviteLinkElement(linkUrl, state.inviteData);
  updateInviteLinkElement(panelLinkUrl, state.inviteData);
  linkBox.classList.add('show');

  if (linkStatusBadge) {
    linkStatusBadge.textContent = statusText;
    linkStatusBadge.classList.toggle('pending', isLocked || isCloudSaving || hasCloudError || isDraft);
    linkStatusBadge.classList.toggle('ready', isShareReady);
    linkStatusBadge.title = shareActionMessage || (isDraft ? draftMessage : hasCloudError ? errorMessage : '');
  }

  if (linkCopy) {
    linkCopy.disabled = !canShareAction;
    linkCopy.title = shareActionMessage || (isDraft ? 'O link final sera gerado ao salvar o convite.' : '');
  }

  shareBtn.disabled = !canShareAction;
  shareBtn.title = shareActionMessage || (isDraft ? 'O convite sera salvo antes de abrir o WhatsApp.' : '');
  shareBtn.textContent = isCloudSaving
    ? 'Salvando convite...'
    : isLocked
        ? 'Salve para compartilhar'
        : isDraft || hasCloudError
          ? 'Salvar e compartilhar no WhatsApp'
        : 'Compartilhar link do convite';

  saveInviteBtn.disabled = !canSave;
  saveInviteBtn.title = isCloudSaving
    ? 'Aguarde o salvamento do convite.'
    : hasCloudError
      ? errorMessage
      : isDraft
        ? draftMessage
        : 'O convite ja esta salvo.';
  saveInviteBtn.textContent = isCloudSaving
    ? 'Salvando convite...'
    : canSave
      ? 'Salvar convite'
      : 'Convite salvo';

  if (premiumPaymentBox) {
    premiumPaymentBox.classList.toggle('show', state.inviteData.requiresPayment && isLocked);
  }

  if (state.inviteData.payment) {
    const qrImg         = document.getElementById('premiumQrImage');
    const qrPlaceholder = document.getElementById('premiumQrPlaceholder');
    const copyBtn       = document.getElementById('copyPixBtn');
    const copiaCola     = state.inviteData.payment.copiaCola || state.inviteData.payment.code || '';
    const hasQr         = !!state.inviteData.payment.qrImageUrl;

    if (qrImg && qrPlaceholder) {
      if (hasQr) {
        qrImg.src = state.inviteData.payment.qrImageUrl;
        qrImg.style.display         = 'block';
        qrPlaceholder.style.display = 'none';
      } else {
        qrImg.style.display         = 'none';
        qrPlaceholder.style.display = 'flex';
      }
    }

    const pixCodeEl = document.getElementById('premiumPixCode');
    if (pixCodeEl) pixCodeEl.textContent = copiaCola || 'Clique em "Pagar com PIX" para gerar';
    if (copyBtn)   copyBtn.style.display  = copiaCola ? 'inline-flex' : 'none';

    if (paymentPriceLabel) paymentPriceLabel.textContent = state.inviteData.payment.amountLabel;
    premiumPaymentModelName.textContent = state.inviteData.modelName;
    premiumPixKey.textContent           = state.inviteData.payment.amountLabel || '';
    premiumPaymentNote.textContent      = isLocked
      ? (hasQr ? 'Escaneie o QR Code ou copie o código PIX. O link será liberado automaticamente após o pagamento.' : 'Clique em "Pagar com PIX" para gerar o QR Code e o código PIX.')
      : 'Pagamento confirmado. O compartilhamento do seu convite já está liberado.';
    simulatePaymentBtn.textContent = isLocked ? (hasQr ? 'Aguardando pagamento…' : 'Pagar com PIX') : '✓ Pagamento confirmado';
    simulatePaymentBtn.disabled    = !isLocked || (isLocked && hasQr);
  }

  if (panelLinkCopy) {
    panelLinkCopy.disabled = !canShareAction;
    panelLinkCopy.title = shareActionMessage || (isDraft ? 'O link final sera gerado ao salvar o convite.' : '');
  }

  if (panelWhatsapp) {
    panelWhatsapp.classList.toggle('disabled', !canShareAction);
    panelWhatsapp.setAttribute('aria-disabled', canShareAction ? 'false' : 'true');
    panelWhatsapp.title = shareActionMessage || (isDraft ? 'O convite sera salvo antes de abrir o WhatsApp.' : '');

    if (!canShareAction || !isShareReady) {
      panelWhatsapp.href = '#';
    } else {
      const whatsappText = encodeURIComponent(`${getShareMessage(state.inviteData)} ${state.inviteUrl}`);
      panelWhatsapp.href = `https://wa.me/?text=${whatsappText}`;
    }
  }
}

function applyCurrentInvite(record, options = {}) {
  const normalized = normalizeHistoryEntry(record);
  const shouldSyncRemote = options.saveHistory && options.syncRemote !== false;

  if (typeof options.persistedState === 'boolean') {
    invitePersisted = options.persistedState;
  }

  state.inviteData = normalized;
  state.tipo = normalized.form.tipo;
  state.customTipo = normalized.form.tipoPersonalizado || '';
  state.modelMode = normalized.modelMode;
  state.fundo = getThemeName(normalized.theme);
  state.premiumTemplate = getPremiumTemplate(normalized.premiumTemplate).id;
  state.imageDataUrl = normalized.imageDataUrl || null;
  state.inviteCode = normalized.code;
  state.guests = [...normalized.guests];

  if (options.syncForm) {
    populateFormFromRecord(normalized);
  } else {
    syncSelectorState();
    applyUploadPreviewState();
  }

  state.inviteUrl = getShareUrl(normalized);

  if (previewEmpty) previewEmpty.style.display = 'none';
  previewLoading?.classList.remove('show');
  previewInvite?.classList.add('show');
  linkBox?.classList.add('show');

  if (options.cloudState) {
    setInviteCloudState(options.cloudState, options.cloudMessage || '');
  } else if (shouldSyncRemote) {
    setInviteCloudState('saving');
  } else if (invitePersisted && normalized.code) {
    setInviteCloudState('saved');
  } else if (normalized.code) {
    setInviteCloudState('draft', options.cloudMessage || getDraftInviteMessage());
  } else {
    setInviteCloudState('idle');
  }

  renderPreviewInvite();
  renderGuestInvite();
  updateShareUI();

  // Se o convite requer pagamento e ainda não foi pago, retoma polling automático
  if (normalized.requiresPayment && !normalized.paid && invitePersisted) {
    startPaymentListenerIfNeeded();
  }

  if (options.saveHistory && invitePersisted) {
    upsertInviteInHistory(normalized);
  }

  if (shouldSyncRemote) {
    scheduleInviteSync(normalized);
  }
}

function populateFormFromRecord(record) {
  document.getElementById('fNomeEvento').value = record.form.nomeEvento || '';
  document.getElementById('fResponsavel').value = record.form.responsavel || '';
  document.getElementById('fData').value = record.form.dataRaw || '';
  document.getElementById('fHorario').value = record.form.horarioRaw || '';
  document.getElementById('fLocal').value = sanitizeLocationValue(record.form.local || '');
  document.getElementById('fExtras').value = record.form.extras || '';

  if (customEventInput) {
    customEventInput.value = record.form.tipoPersonalizado || '';
  }

  syncSelectorState();
  applyUploadPreviewState();
}

function formatHistoryDate(value) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function formatGuestTime(value) {
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getGuestInitials(name = '') {
  return String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase() || '--';
}

function getGuestStatusLabel(status = '') {
  const statusMap = {
    accept: 'Confirmado',
    decline: 'Recusado',
  };

  return statusMap[status] || 'Sem status';
}

function renderHistory() {
  if (!historyGrid || !historyEmpty || !historySummary || !historyAuthBtn) return;

  const isLogged = Boolean(window.__authUser);
  historyGrid.innerHTML = '';

  if (!isLogged) {
    historySummary.textContent = 'Entre na sua conta para visualizar os convites criados e reabrir qualquer um deles no criador.';
    historyAuthBtn.style.display = 'inline-flex';
    historyEmpty.style.display = 'flex';
    historyEmpty.classList.add('history-empty-auth');
    historyEmpty.innerHTML = `
      <div class="history-empty-icon">🔒</div>
      <h4>Entre para ver seus convites</h4>
      <p>O histórico fica separado por conta. Depois do login, seus convites gerados aparecem aqui.</p>
      <button class="btn-ghost history-empty-cta" id="historyInlineAuthBtn" type="button">Entrar agora</button>
    `;

    document.getElementById('historyInlineAuthBtn')?.addEventListener('click', () => {
      if (window.openAuthModal) window.openAuthModal('login');
    });
    return;
  }

  historyAuthBtn.style.display = 'none';
  historyEmpty.classList.remove('history-empty-auth');

  if (!state.history.length) {
    historySummary.textContent = 'Você ainda não gerou convites nesta conta. Assim que montar um convite, ele aparecerá aqui.';
    historyEmpty.style.display = 'flex';
    historyEmpty.innerHTML = `
      <div class="history-empty-icon">📁</div>
      <h4>Nenhum convite salvo ainda</h4>
      <p>Assim que você montar um convite, ele aparecerá aqui com status, modelo e atalho para reabrir.</p>
      <a href="#criar" class="btn-ghost history-empty-cta">Criar um convite agora</a>
    `;
    return;
  }

  historySummary.textContent = `Você possui ${state.history.length} convite${state.history.length > 1 ? 's' : ''} salvo${state.history.length > 1 ? 's' : ''} nesta conta.`;
  historyEmpty.style.display = 'none';

  historyGrid.innerHTML = state.history
    .map(item => {
      const accepted = item.guests.filter(guest => guest.status === 'accept').length;
      const declined = item.guests.filter(guest => guest.status === 'decline').length;
      const visibleGuests = item.guests.slice(0, 4);
      const hiddenGuestsCount = Math.max(0, item.guests.length - visibleGuests.length);
      const badge = 'Grátis';
      const badgeClass = 'free';
      const canShareHistoryItem = isShareUnlocked(item);
      const shareHistoryLabel = canShareHistoryItem ? 'Compartilhar link' : 'Salvar para compartilhar';
      const guestMarkup = item.guests.length
        ? `
          <div class="history-card-guests">
            <div class="history-card-guests-head">
              <span class="history-card-guests-title">Convidados e respostas</span>
              <span class="history-card-guests-count">${item.guests.length} resposta${item.guests.length > 1 ? 's' : ''}</span>
            </div>
            <div class="history-guest-list">
              ${visibleGuests
                .map(guest => `
                  <div class="history-guest-row">
                    <div class="history-guest-main">
                      <div class="guest-avatar guest-avatar-${guest.status} history-guest-avatar">${escapeHtml(getGuestInitials(guest.name))}</div>
                      <div class="guest-info">
                        <div class="guest-name">${escapeHtml(guest.name)}</div>
                        <div class="guest-time">${escapeHtml(formatGuestTime(guest.time))}</div>
                      </div>
                    </div>
                    <span class="guest-status status-${guest.status} history-guest-status">${escapeHtml(getGuestStatusLabel(guest.status))}</span>
                  </div>
                `)
                .join('')}
              ${hiddenGuestsCount ? `<div class="history-guest-more">+${hiddenGuestsCount} convidado${hiddenGuestsCount > 1 ? 's' : ''} na lista</div>` : ''}
            </div>
          </div>
        `
        : `
          <div class="history-card-guests history-card-guests-empty">
            <div class="history-card-guests-head">
              <span class="history-card-guests-title">Convidados e respostas</span>
              <span class="history-card-guests-count">0 respostas</span>
            </div>
            <p class="history-guest-empty">Nenhuma resposta ainda. Compartilhe o link para comecar a receber confirmacoes.</p>
          </div>
        `;

      return `
        <article class="history-card">
          <div class="history-card-top">
            <span class="history-card-badge ${badgeClass}">${escapeHtml(badge)}</span>
            <span class="history-card-date">${escapeHtml(formatHistoryDate(item.updatedAt || item.createdAt))}</span>
          </div>
          <h4 class="history-card-title">${escapeHtml(item.nomeEvento)}</h4>
          <p class="history-card-subtitle">${escapeHtml(item.tipoLabel)} • ${escapeHtml(item.modelName)}</p>
          <div class="history-card-stats">
            <span>${escapeHtml(item.priceLabel)}</span>
            <span>${accepted} confirmados</span>
            <span>${declined} recusados</span>
          </div>
          ${guestMarkup}
          <div class="history-card-actions">
            <button class="btn-gold history-share-btn" data-history-action="share" data-history-id="${escapeHtml(item.id)}" type="button" ${canShareHistoryItem ? '' : 'disabled'}>${shareHistoryLabel}</button>
            <button class="btn-ghost history-open-btn" data-history-action="load" data-history-id="${escapeHtml(item.id)}" type="button">Abrir no criador</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function getHistoryInviteById(inviteId) {
  return state.history.find(item => item.id === inviteId);
}

function loadInviteFromHistory(inviteId) {
  const entry = getHistoryInviteById(inviteId);
  if (!entry) return;

  cancelInviteSync();
  applyCurrentInvite(entry, { syncForm: true, saveHistory: false, persistedState: true });
  document.querySelector('#criar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function renderPanel(filter = 'all') {
  if (!panelList || !panelEmpty || !statTotal || !statAccept || !statDecline) return;

  const guests = Array.isArray(state.guests) ? state.guests : [];
  const accepted = guests.filter(guest => guest.status === 'accept');
  const declined = guests.filter(guest => guest.status === 'decline');
  const filtered = filter === 'all' ? guests : guests.filter(guest => guest.status === filter);

  statTotal.textContent = String(guests.length);
  statAccept.textContent = String(accepted.length);
  statDecline.textContent = String(declined.length);

  if (!filtered.length) {
    panelList.innerHTML = '';
    panelEmpty.style.display = '';
    return;
  }

  panelEmpty.style.display = 'none';

  panelList.innerHTML = filtered
    .map(guest => {
      const initials = guest.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part[0])
        .join('')
        .toUpperCase();

      const statusMap = {
        accept: '✓ Confirmado',
        decline: '✕ Recusado',
      };

      return `
        <div class="panel-guest-row">
          <div class="guest-avatar guest-avatar-${guest.status}">${escapeHtml(initials || '--')}</div>
          <div class="guest-info">
            <div class="guest-name">${escapeHtml(guest.name)}</div>
            <div class="guest-time">${escapeHtml(formatGuestTime(guest.time))}</div>
          </div>
          <span class="guest-status status-${guest.status}">${statusMap[guest.status] || ''}</span>
        </div>
      `;
    })
    .join('');
}

async function refreshCurrentGuestsFromCloud() {
  if (!state.inviteData?.code) return;

  const api = getInviteDbApi();
  if (!api?.getInviteById) return;

  try {
    const remoteRecord = await api.getInviteById(state.inviteData.code);
    if (!remoteRecord) return;

    const remoteGuests = Array.isArray(remoteRecord.guests) ? remoteRecord.guests : [];
    state.guests = [...remoteGuests];
    state.inviteData.guests = [...remoteGuests];
    state.inviteData.updatedAt = remoteRecord.updatedAt || state.inviteData.updatedAt;
    if (invitePersisted) {
      upsertInviteInHistory(state.inviteData);
    }
  } catch (error) {
    console.error('Erro ao atualizar respostas do convite:', error);
  }
}

async function openPanelModal() {
  if (!state.inviteData || !panelModal || !panelEventName || !panelLinkUrl) return;

  await refreshCurrentGuestsFromCloud();

  panelEventName.textContent = state.inviteData.nomeEvento || state.inviteData.tipoLabel;
  updateInviteLinkElement(panelLinkUrl, state.inviteData);

  document.querySelectorAll('.panel-filter').forEach(filter => filter.classList.remove('active'));
  document.querySelector('.panel-filter[data-filter="all"]')?.classList.add('active');
  renderPanel('all');
  updateShareUI();

  panelModal.classList.add('open');
  syncBodyScrollLock();
}

function closePanelModal() {
  panelModal?.classList.remove('open');
  syncBodyScrollLock();
}

function clearGuestError() {
  if (guestError) guestError.textContent = '';
}

function resetGuest() {
  if (guestView) guestView.style.display = '';
  if (guestName) guestName.value = '';
  clearGuestError();
  respAccept?.classList.remove('show');
  respDecline?.classList.remove('show');
}

function openGuestModal() {
  if (!state.inviteData || !guestModal) return;

  resetGuest();
  renderGuestInvite();
  guestModal.classList.add('open');
  syncBodyScrollLock();
}

function closeGuestModal() {
  guestModal?.classList.remove('open');
  syncBodyScrollLock();
}

function rsvpRespond(response) {
  if (!guestName || !guestView || !respAccept || !respDecline || !state.inviteData) return;

  const name = guestName.value.trim();

  if (!name) {
    if (guestError) guestError.textContent = 'Informe seu nome para responder.';
    guestName.focus();
    return;
  }

  clearGuestError();

  const timeLabel = new Date().toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const entry = { name, status: response, time: timeLabel };
  const existingGuestIndex = state.guests.findIndex(guest => guest.name.toLowerCase() === name.toLowerCase());

  if (existingGuestIndex >= 0) {
    state.guests[existingGuestIndex] = entry;
  } else {
    state.guests.unshift(entry);
  }

  state.inviteData.guests = [...state.guests];
  state.inviteData.updatedAt = new Date().toISOString();
  if (invitePersisted) {
    upsertInviteInHistory(state.inviteData);
  }
  scheduleInviteSync(state.inviteData);

  guestView.style.display = 'none';
  respAccept.classList.remove('show');
  respDecline.classList.remove('show');

  if (response === 'accept') {
    if (acceptName) acceptName.textContent = name;
    respAccept.classList.add('show');
  } else {
    if (declineName) declineName.textContent = name;
    respDecline.classList.add('show');
  }

  const activeFilter = document.querySelector('.panel-filter.active')?.dataset.filter || 'all';
  renderPanel(activeFilter);
}

// ─── Pagamento via Render + Mercado Pago + Firestore onSnapshot ───────────────
const RENDER_URL = 'https://convitta-webhook.onrender.com';

// ─── Gerador PIX EMV próprio para Copia e Cola (CRC sempre válido) ────────────
const PIX_PERSONAL_KEY  = 'snartdev2001@gmail.com';
const PIX_PERSONAL_NAME = 'AILTON PIMENTEL SILVA';
const PIX_PERSONAL_CITY = 'PIO XII';

function crc16Ccitt(str) {
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
      crc &= 0xFFFF;
    }
  }
  return crc;
}

function emvField(id, value) {
  return id + String(value.length).padStart(2, '0') + value;
}

function buildPersonalPixEmv(amount, txid, pixKey) {
  const key       = pixKey || PIX_PERSONAL_KEY;
  const amountStr = parseFloat(amount).toFixed(2);
  const txidClean = (txid || 'CONV').replace(/[^a-zA-Z0-9]/g, '').slice(0, 25);
  const mai  = emvField('26', emvField('00', 'BR.GOV.BCB.PIX') + emvField('01', key));
  const addl = emvField('62', emvField('05', txidClean));
  const body =
    emvField('00', '01') + mai +
    emvField('52', '0000') + emvField('53', '986') +
    emvField('54', amountStr) + emvField('58', 'BR') +
    emvField('59', PIX_PERSONAL_NAME.slice(0, 25)) +
    emvField('60', PIX_PERSONAL_CITY.slice(0, 15)) +
    addl + '6304';
  const crc = crc16Ccitt(body).toString(16).toUpperCase().padStart(4, '0');
  return body + crc;
}



let _paymentUnsubscribe = null;

function onPaymentConfirmed() {
  if (_paymentUnsubscribe) { _paymentUnsubscribe(); _paymentUnsubscribe = null; }
  if (!state.inviteData) return;
  state.inviteData.paid      = true;
  state.inviteData.updatedAt = new Date().toISOString();
  if (invitePersisted) upsertInviteInHistory(state.inviteData);
  scheduleInviteSync(state.inviteData);
  updateShareUI();
  renderGuestInvite();
}

// Confirmação manual para quem pagou via Copia e Cola (PIX pessoal)
function confirmManualPayment() {
  if (!state.inviteData || !state.inviteData.requiresPayment) return;
  onPaymentConfirmed();
}

function startPaymentListener(inviteCode) {
  if (_paymentUnsubscribe) { _paymentUnsubscribe(); _paymentUnsubscribe = null; }
  if (!inviteCode || !window.__convittaDb?.listenInvitePaid) return;
  _paymentUnsubscribe = window.__convittaDb.listenInvitePaid(inviteCode, onPaymentConfirmed);
}

function startPaymentListenerIfNeeded() {
  if (!state.inviteData?.requiresPayment || state.inviteData.paid) return;
  if (invitePersisted) startPaymentListener(state.inviteData.code);
}

function checkReturnFromPayment() {}

async function handlePayWithPix() {
  if (!state.inviteData || !state.inviteData.requiresPayment) return;
  if (state.inviteData.paid) return;

  const btn = document.getElementById('simulatePaymentBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Gerando PIX…'; }

  try {
    if (!invitePersisted) await persistCurrentInvite();

    const resp = await fetch(RENDER_URL + '/criar-cobranca', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        inviteCode: state.inviteData.code,
        modelMode:  state.inviteData.modelMode,
        modelName:  state.inviteData.modelName,
      }),
    });

    if (!resp.ok) throw new Error('Erro: ' + resp.status);
    const data = await resp.json();

    if (data.alreadyPaid) { onPaymentConfirmed(); return; }

    const qrImg      = data.pixQrCodeImg  || '';
    const copiaCola  = data.pixCopiaECola || '';

    if (state.inviteData.payment) {
      state.inviteData.payment.qrImageUrl = qrImg;
      state.inviteData.payment.copiaCola  = copiaCola;
      state.inviteData.payment.code       = copiaCola;
    }

    updateShareUI();
    startPaymentListener(state.inviteData.code);

    if (btn) { btn.textContent = 'Aguardando pagamento…'; btn.disabled = true; }

  } catch (err) {
    console.error('Erro ao criar pagamento:', err);
    if (btn) { btn.disabled = false; btn.textContent = 'Pagar com PIX'; }
    alert('Não foi possível gerar o PIX. Tente novamente.');
  }
}

async function saveCurrentInvite() {
  await persistCurrentInvite();
}

// Depois do save, relê o convite no banco para confirmar que o documento
// realmente existe antes de marcar a UI como "salvo".
async function verifyPersistedInvite(inviteCode, fallbackRecord = null) {
  if (!inviteCode) return fallbackRecord;

  const api = getInviteDbApi();
  if (!api?.getInviteById) {
    return fallbackRecord;
  }

  const remoteRecord = await api.getInviteById(inviteCode);
  if (!remoteRecord) {
    throw new Error('O convite nao foi encontrado no banco apos o salvamento.');
  }

  return remoteRecord;
}

// Fluxo acionado pelo botao "Salvar convite":
// 1. prepara um snapshot do convite atual
// 2. envia para o banco
// 3. valida a gravacao lendo de volta
// 4. atualiza a lista "Meus convites"
async function persistCurrentInvite() {
  if (!state.inviteData) return;

  if (!isUserLoggedIn()) {
    authGateBanner?.classList.add('show');
    if (window.openAuthModal) window.openAuthModal('login');
    return null;
  }

  cancelInviteSync();
  const snapshot = normalizeHistoryEntry(state.inviteData);
  setInviteCloudState('saving');

  try {
    const savedRecord = await persistInviteRecord(snapshot, { required: true });
    const verifiedRecord = await verifyPersistedInvite(snapshot.code, savedRecord || snapshot);
    applyCurrentInvite(verifiedRecord || savedRecord || snapshot, {
      syncForm: false,
      saveHistory: true,
      syncRemote: false,
      cloudState: 'saved',
      persistedState: true,
    });
    return state.inviteData;
  } catch (error) {
    console.error('Erro ao salvar convite:', error);
    invitePersisted = false;
    setInviteCloudState('error', error?.message || 'Nao foi possivel salvar o convite.');
    return null;
  }
}

async function ensureCurrentInviteReadyForShare() {
  if (!state.inviteData || !isShareUnlocked(state.inviteData)) {
    return null;
  }

  if (isInviteShareReady(state.inviteData)) {
    return state.inviteData;
  }

  const savedRecord = await persistCurrentInvite();
  if (!savedRecord || !isInviteShareReady(savedRecord)) {
    return null;
  }

  return savedRecord;
}

function openPendingShareWindow() {
  const pendingWindow = window.open('about:blank', '_blank');

  if (pendingWindow) {
    pendingWindow.opener = null;
    pendingWindow.document.title = 'Compartilhando convite';
    pendingWindow.document.body.innerHTML = '<p style="font-family: sans-serif; padding: 24px;">Preparando compartilhamento...</p>';
  }

  return pendingWindow;
}

async function copyCurrentInviteLink(trigger) {
  const readyRecord = await ensureCurrentInviteReadyForShare();
  if (!readyRecord?.url) return;

  await copyText(getShareUrl(readyRecord), trigger);
}

async function openCurrentInviteLink() {
  if (!state.inviteData || !isShareUnlocked(state.inviteData)) return;

  const pendingWindow = openPendingShareWindow();

  try {
    const readyRecord = await ensureCurrentInviteReadyForShare();
    const inviteUrl = readyRecord ? getPersistedShareUrl(readyRecord) : '';

    if (!inviteUrl) {
      if (pendingWindow && !pendingWindow.closed) {
        pendingWindow.close();
      }
      return;
    }

    if (pendingWindow && !pendingWindow.closed) {
      pendingWindow.location.replace(inviteUrl);
      return;
    }

    window.open(inviteUrl, '_blank', 'noopener');
  } catch (error) {
    console.error('Erro ao abrir link do convite:', error);

    if (pendingWindow && !pendingWindow.closed) {
      pendingWindow.close();
    }
  }
}

async function openWhatsAppShare(inviteRecord = state.inviteData) {
  if (!inviteRecord || !isShareUnlocked(inviteRecord)) return;

  const pendingWindow = openPendingShareWindow();

  try {
    const isCurrentEditorInvite = inviteRecord === state.inviteData;
    const readyRecord = isCurrentEditorInvite ? await ensureCurrentInviteReadyForShare() : inviteRecord;
    const shareUrl = readyRecord ? getPersistedShareUrl(readyRecord) : '';

    if (!shareUrl) {
      if (pendingWindow && !pendingWindow.closed) {
        pendingWindow.close();
      }
      return;
    }

    const whatsappText = encodeURIComponent(`${getShareMessage(readyRecord)} ${shareUrl}`);
    const whatsappUrl = `https://wa.me/?text=${whatsappText}`;

    if (pendingWindow && !pendingWindow.closed) {
      pendingWindow.location.replace(whatsappUrl);
      return;
    }

    window.open(whatsappUrl, '_blank', 'noopener');
  } catch (error) {
    console.error('Erro ao abrir compartilhamento no WhatsApp:', error);

    if (pendingWindow && !pendingWindow.closed) {
      pendingWindow.close();
    }
  }
}

function initShareActions() {
  linkUrl?.addEventListener('click', async event => {
    event.preventDefault();
    if (!isShareUnlocked()) return;
    await openCurrentInviteLink();
  });

  linkCopy?.addEventListener('click', async event => {
    if (!isShareUnlocked()) return;
    event.preventDefault();
    await copyCurrentInviteLink(event.currentTarget);
  });

  panelLinkUrl?.addEventListener('click', async event => {
    event.preventDefault();
    if (!isShareUnlocked()) return;
    await openCurrentInviteLink();
  });

  panelLinkCopy?.addEventListener('click', async event => {
    if (!isShareUnlocked()) return;
    event.preventDefault();
    await copyCurrentInviteLink(event.currentTarget);
  });

  copyPixBtn?.addEventListener('click', event => {
    if (!state.inviteData?.payment?.code) return;
    const pixToCopy = (state.inviteData.payment.copiaCola || state.inviteData.payment.code || '').trim();
    if (!pixToCopy) return;
    copyText(pixToCopy, event.currentTarget, 'PIX copiado!');
  });

  simulatePaymentBtn?.addEventListener('click', () => {
    // Se já tem QR gerado, abre a página do MP para pagamento
    const checkoutUrl = state.inviteData?.payment?.checkoutUrl || '';
    if (checkoutUrl && state.inviteData?.payment?.qrImageUrl) {
      window.open(checkoutUrl, '_blank', 'noopener');
    } else {
      handlePayWithPix();
    }
  });

  saveInviteBtn?.addEventListener('click', saveCurrentInvite);

  panelWhatsapp?.addEventListener('click', async event => {
    event.preventDefault();
    if (!isShareUnlocked()) return;
    await openWhatsAppShare();
  });

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      if (!isShareUnlocked()) return;

      await openWhatsAppShare();
    });
  }
}

function initGuestAndPanel() {
  previewBtn?.addEventListener('click', openGuestModal);
  guestOverlay?.addEventListener('click', closeGuestModal);
  guestClose?.addEventListener('click', closeGuestModal);

  panelBtn?.addEventListener('click', openPanelModal);
  panelOverlay?.addEventListener('click', closePanelModal);
  panelClose?.addEventListener('click', closePanelModal);

  document.querySelectorAll('.panel-filter').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.panel-filter').forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      renderPanel(button.dataset.filter);
    });
  });

  guestName?.addEventListener('input', clearGuestError);

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeGuestModal();
    closePanelModal();
  });
}

function isUserLoggedIn() {
  return Boolean(window.__authUser);
}

async function gerarConvite() {
  const genBtn = document.getElementById('genBtn');
  if (!genBtn || !previewEmpty || !previewLoading || !previewInvite || !linkBox) return;

  let renderedRecord = null;

  genBtn.disabled = true;
  genBtn.classList.add('loading');
  previewEmpty.style.display = 'none';
  previewLoading.classList.add('show');
  previewInvite.classList.remove('show');
  linkBox.classList.remove('show');

  try {
    await new Promise(resolve => window.setTimeout(resolve, 550));

    const form = getFormValues();
    const record = createInviteRecord({
      form,
      id: generateInviteId(),
      code: generateInviteCode(),
      createdAt: new Date().toISOString(),
      guests: [],
      imageDataUrl: state.imageDataUrl,
      paid: true,
    });

    cancelInviteSync();
    renderedRecord = record;
    applyCurrentInvite(record, {
      syncForm: false,
      saveHistory: false,
      syncRemote: false,
      cloudState: 'draft',
      cloudMessage: getDraftInviteMessage(false),
      persistedState: false,
    });
  } catch (error) {
    console.error('Erro ao montar convite:', error);

    if (renderedRecord) {
      setInviteCloudState('error', error?.message || 'Nao foi possivel montar o convite.');
    } else {
      showPreviewError();
    }
  } finally {
    genBtn.disabled = false;
    genBtn.classList.remove('loading');
  }
}

function initGenerateAction() {
  document.getElementById('genBtn')?.addEventListener('click', () => {
    if (!isUserLoggedIn()) {
      authGateBanner?.classList.add('show');
      if (window.openAuthModal) window.openAuthModal('login');
      return;
    }

    gerarConvite();
  });
}

function initHistoryActions() {
  historyGrid?.addEventListener('click', async event => {
    const trigger = event.target.closest('[data-history-action]');
    if (!trigger) return;

    const inviteId = trigger.dataset.historyId || '';
    if (!inviteId) return;

    if (trigger.dataset.historyAction === 'load') {
      loadInviteFromHistory(inviteId);
      return;
    }

    if (trigger.dataset.historyAction === 'share') {
      const entry = getHistoryInviteById(inviteId);
      if (!entry || !isShareUnlocked(entry) || trigger.disabled) return;

      await openWhatsAppShare(entry);
    }
  });

  historyAuthBtn?.addEventListener('click', () => {
    if (window.openAuthModal) window.openAuthModal('login');
  });
}

function initHistoryRefreshTriggers() {
  window.addEventListener('focus', () => {
    if (isUserLoggedIn()) {
      refreshHistoryFromCloud();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isUserLoggedIn()) {
      refreshHistoryFromCloud();
    }
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#meus-convites') {
      requestHistoryLoadForCurrentUser();
    }
  });

  if (window.location.hash === '#meus-convites') {
    requestHistoryLoadForCurrentUser();
  }
}

function initAuthHooks() {
  document.addEventListener('authReady', event => {
    const user = event.detail;

    if (authGateBanner) {
      authGateBanner.classList.toggle('show', !user);
    }

    requestHistoryLoadForCurrentUser();
  });

  authGateBtn?.addEventListener('click', () => {
    if (window.openAuthModal) window.openAuthModal('login');
  });
}

function initSmoothAnchors() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', event => {
      const selector = anchor.getAttribute('href');
      if (!selector) return;

      if (selector === '#') {
        event.preventDefault();
        mobileMenu?.classList.remove('open');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.querySelector(selector);
      if (!target) return;

      event.preventDefault();
      mobileMenu?.classList.remove('open');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      refreshHistoryWhenSectionOpens(target);
    });
  });
}

function normalizeShareMessage(value = '') {
  return String(value)
    .replace(/\r\n?/g, '\n')
    .trim();
}

function buildDefaultShareMessage(record = state.inviteData) {
  const eventName = record?.nomeEvento || getEventType(state.tipo).label;
  return `Voce esta convidado para ${eventName}. Abra o link abaixo para ver os detalhes e confirmar sua presenca.`;
}

function getShareMessage(record = state.inviteData) {
  const customMessage = normalizeShareMessage(record?.shareMessage);
  return customMessage || buildDefaultShareMessage(record);
}

function buildShareText(record = state.inviteData) {
  if (!record) return '';

  const shareUrl = getPersistedShareUrl(record);
  const message = getShareMessage(record);

  if (!shareUrl) {
    return message;
  }

  if (message && message.includes(shareUrl)) {
    return message;
  }

  return [message, shareUrl].filter(Boolean).join('\n\n');
}

function getWhatsAppShareUrl(record = state.inviteData) {
  const shareText = buildShareText(record);
  return shareText ? `https://wa.me/?text=${encodeURIComponent(shareText)}` : '';
}

function syncShareMessageField(record = state.inviteData) {
  if (!shareMessageInput) return;

  const customMessage = normalizeShareMessage(record?.shareMessage);

  if (shareMessageInput.value !== customMessage) {
    shareMessageInput.value = customMessage;
  }

  shareMessageInput.placeholder = buildDefaultShareMessage(record);

  if (shareMessageHint) {
    shareMessageHint.textContent = 'O link sera enviado em uma linha separada para ficar clicavel no WhatsApp.';
  }
}

function createInviteRecord(options = {}) {
  const existingRecord = options.existingRecord || null;
  const form = options.form || getFormValues();
  const eventMeta = getEventMeta(form);
  const invite = buildInvitePayload(form, eventMeta);
  const modelMode = options.modelMode || state.modelMode;
  const theme = getThemeName(options.theme || state.fundo);
  const premiumTemplate = getPremiumTemplate(options.premiumTemplate || state.premiumTemplate).id;
  const modelKey = getActiveModelKey(modelMode, theme, premiumTemplate);
  const requiresPayment = false;
  const code = options.code || existingRecord?.code || generateInviteCode();
  const id = options.id || existingRecord?.id || generateInviteId();
  const createdAt = options.createdAt || existingRecord?.createdAt || new Date().toISOString();
  const updatedAt = options.updatedAt || new Date().toISOString();
  const ownerKey = options.ownerKey || existingRecord?.ownerKey || getCurrentUserKey();
  const imageDataUrl =
    typeof options.imageDataUrl === 'string'
      ? options.imageDataUrl
      : state.imageDataUrl;
  const shareMessage =
    typeof options.shareMessage === 'string'
      ? normalizeShareMessage(options.shareMessage)
      : typeof existingRecord?.shareMessage === 'string'
        ? normalizeShareMessage(existingRecord.shareMessage)
        : normalizeShareMessage(shareMessageInput?.value || '');

  const record = {
    id,
    code,
    url: getInviteUrl(code),
    ownerKey,
    createdAt,
    updatedAt,
    form,
    inv: invite,
    tipo: form.tipo,
    tipoLabel: eventMeta.label,
    nomeEvento: form.nomeEvento || eventMeta.label,
    modelMode,
    theme,
    premiumTemplate,
    modelKey,
    modelName:
      modelMode === 'free'
        ? FREE_TEMPLATE.name
        : modelMode === 'premium'
          ? getPremiumTemplate(premiumTemplate).name
          : `Modelo padrao ${getThemeLabel(theme)}`,
    requiresPayment,
    paid: true,
    guests: Array.isArray(options.guests) ? options.guests : Array.isArray(existingRecord?.guests) ? [...existingRecord.guests] : [],
    imageDataUrl,
    imageStored: Boolean(imageDataUrl),
    priceLabel: getModelPriceLabel(modelMode),
    dateParts: getDateParts(form.dataRaw),
    shareMessage,
  };

  record.payment = buildPaymentMeta(record);

  return record;
}

function normalizeHistoryEntry(entry = {}) {
  const form = {
    tipo: entry.form?.tipo || entry.tipo || 'wed',
    tipoPersonalizado: entry.form?.tipoPersonalizado || '',
    nomeEvento: entry.form?.nomeEvento || entry.nomeEvento || '',
    responsavel: entry.form?.responsavel || '',
    dataRaw: entry.form?.dataRaw || '',
    horarioRaw: entry.form?.horarioRaw || '',
    data: entry.form?.data || formatDate(entry.form?.dataRaw || ''),
    horario: entry.form?.horario || formatTime(entry.form?.horarioRaw || ''),
    local: entry.form?.local || '',
    extras: entry.form?.extras || '',
  };

  return createInviteRecord({
    id: entry.id,
    code: entry.code,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
    existingRecord: entry,
    form,
    modelMode: entry.modelMode,
    theme: entry.theme,
    premiumTemplate: entry.premiumTemplate,
    imageDataUrl: entry.imageDataUrl || null,
    guests: Array.isArray(entry.guests) ? entry.guests : [],
    paid: Boolean(entry.paid),
    shareMessage: entry.shareMessage || '',
  });
}

function getDisplayInviteLink(record = state.inviteData) {
  if (!record) return 'https://convitedigital.app/invite.html?id=---';
  return isShareUnlocked(record) ? String(getPersistedShareUrl(record)) : getMaskedLinkText();
}

function updateShareUI() {
  if (!state.inviteData || !linkBox || !linkUrl || !shareBtn || !saveInviteBtn) return;

  state.inviteUrl = getShareUrl(state.inviteData);

  const isLocked = !isShareUnlocked(state.inviteData);
  const isDraft = inviteCloudState === 'draft' || !invitePersisted;
  const isCloudSaving = inviteCloudState === 'saving';
  const hasCloudError = inviteCloudState === 'error';
  const canShareAction = !isLocked && !isCloudSaving;
  const isShareReady = invitePersisted && inviteCloudState === 'saved' && !isLocked && !isCloudSaving && !hasCloudError;
  const canSave = !isCloudSaving && (isDraft || hasCloudError);
  const draftMessage = inviteCloudMessage || getDraftInviteMessage();
  const errorMessage = inviteCloudMessage || 'Nao foi possivel salvar o convite.';
  const shareActionMessage = isCloudSaving
    ? 'Aguarde o salvamento do convite.'
    : isLocked
      ? 'Salve o convite para liberar o compartilhamento.'
      : '';
  const statusMap = {
    free: 'Modelo gratis',
    standard: 'Modelo gratis',
    premium: 'Modelo gratis',
  };
  const statusText = hasCloudError
    ? 'Erro ao salvar'
    : isCloudSaving
      ? 'Salvando convite...'
      : isDraft
        ? 'Rascunho nao salvo'
        : statusMap[state.inviteData.modelMode] || 'Convite pronto';

  updateInviteLinkElement(linkUrl, state.inviteData);
  updateInviteLinkElement(panelLinkUrl, state.inviteData);
  syncShareMessageField(state.inviteData);
  linkBox.classList.add('show');

  if (linkStatusBadge) {
    linkStatusBadge.textContent = statusText;
    linkStatusBadge.classList.toggle('pending', isLocked || isCloudSaving || hasCloudError || isDraft);
    linkStatusBadge.classList.toggle('ready', isShareReady);
    linkStatusBadge.title = shareActionMessage || (isDraft ? draftMessage : hasCloudError ? errorMessage : '');
  }

  if (linkCopy) {
    linkCopy.disabled = !canShareAction;
    linkCopy.title = shareActionMessage || (isDraft ? 'O link final sera gerado ao salvar o convite.' : '');
  }

  if (shareMessageCopy) {
    shareMessageCopy.disabled = !canShareAction;
    shareMessageCopy.title = shareActionMessage || (isDraft ? 'A mensagem final sera gerada ao salvar o convite.' : '');
  }

  shareBtn.disabled = !canShareAction;
  shareBtn.title = shareActionMessage || (isDraft ? 'O convite sera salvo antes de abrir o WhatsApp.' : '');
  shareBtn.textContent = isCloudSaving
    ? 'Salvando convite...'
    : isLocked
      ? 'Salve para compartilhar'
      : isDraft || hasCloudError
        ? 'Salvar e compartilhar no WhatsApp'
        : 'Compartilhar link do convite';

  saveInviteBtn.disabled = !canSave;
  saveInviteBtn.title = isCloudSaving
    ? 'Aguarde o salvamento do convite.'
    : hasCloudError
      ? errorMessage
      : isDraft
        ? draftMessage
        : 'O convite ja esta salvo.';
  saveInviteBtn.textContent = isCloudSaving
    ? 'Salvando convite...'
    : canSave
      ? 'Salvar convite'
      : 'Convite salvo';

  if (premiumPaymentBox) {
    premiumPaymentBox.classList.toggle('show', state.inviteData.requiresPayment && isLocked);
  }

  if (state.inviteData.payment) {
    const qrImg         = document.getElementById('premiumQrImage');
    const qrPlaceholder = document.getElementById('premiumQrPlaceholder');
    const copyBtn       = document.getElementById('copyPixBtn');
    const copiaCola     = state.inviteData.payment.copiaCola || state.inviteData.payment.code || '';
    const hasQr         = !!state.inviteData.payment.qrImageUrl;

    if (qrImg && qrPlaceholder) {
      if (hasQr) {
        qrImg.src = state.inviteData.payment.qrImageUrl;
        qrImg.style.display         = 'block';
        qrPlaceholder.style.display = 'none';
      } else {
        qrImg.style.display         = 'none';
        qrPlaceholder.style.display = 'flex';
      }
    }

    const pixCodeEl = document.getElementById('premiumPixCode');
    if (pixCodeEl) pixCodeEl.textContent = copiaCola || 'Clique em "Pagar com PIX" para gerar';
    if (copyBtn)   copyBtn.style.display  = copiaCola ? 'inline-flex' : 'none';

    if (paymentPriceLabel) paymentPriceLabel.textContent = state.inviteData.payment.amountLabel;
    premiumPaymentModelName.textContent = state.inviteData.modelName;
    premiumPixKey.textContent           = state.inviteData.payment.amountLabel || '';
    premiumPaymentNote.textContent      = isLocked
      ? (hasQr ? 'Escaneie o QR Code ou copie o código PIX. O link será liberado automaticamente após o pagamento.' : 'Clique em "Pagar com PIX" para gerar o QR Code e o código PIX.')
      : 'Pagamento confirmado. O compartilhamento do seu convite já está liberado.';
    simulatePaymentBtn.textContent = isLocked ? (hasQr ? 'Aguardando pagamento…' : 'Pagar com PIX') : '✓ Pagamento confirmado';
    simulatePaymentBtn.disabled    = !isLocked || (isLocked && hasQr);
  }

  if (panelLinkCopy) {
    panelLinkCopy.disabled = !canShareAction;
    panelLinkCopy.title = shareActionMessage || (isDraft ? 'O link final sera gerado ao salvar o convite.' : '');
  }

  if (panelWhatsapp) {
    panelWhatsapp.classList.toggle('disabled', !canShareAction);
    panelWhatsapp.setAttribute('aria-disabled', canShareAction ? 'false' : 'true');
    panelWhatsapp.title = shareActionMessage || (isDraft ? 'O convite sera salvo antes de abrir o WhatsApp.' : '');
    panelWhatsapp.href = canShareAction && isShareReady ? getWhatsAppShareUrl(state.inviteData) || '#' : '#';
  }
}

async function copyCurrentInviteLink(trigger) {
  const readyRecord = await ensureCurrentInviteReadyForShare();
  if (!readyRecord?.url) return;

  await copyText(getPersistedShareUrl(readyRecord), trigger, 'Link copiado!');
}

async function copyCurrentInviteShareMessage(trigger) {
  const readyRecord = await ensureCurrentInviteReadyForShare();
  if (!readyRecord?.url) return;

  await copyText(buildShareText(readyRecord), trigger, 'Mensagem copiada!');
}

async function openWhatsAppShare(inviteRecord = state.inviteData) {
  if (!inviteRecord || !isShareUnlocked(inviteRecord)) return;

  const pendingWindow = openPendingShareWindow();

  try {
    const isCurrentEditorInvite = inviteRecord === state.inviteData;
    const readyRecord = isCurrentEditorInvite ? await ensureCurrentInviteReadyForShare() : inviteRecord;
    const whatsappUrl = readyRecord ? getWhatsAppShareUrl(readyRecord) : '';

    if (!whatsappUrl) {
      if (pendingWindow && !pendingWindow.closed) {
        pendingWindow.close();
      }
      return;
    }

    if (pendingWindow && !pendingWindow.closed) {
      pendingWindow.location.replace(whatsappUrl);
      return;
    }

    window.open(whatsappUrl, '_blank', 'noopener');
  } catch (error) {
    console.error('Erro ao abrir compartilhamento no WhatsApp:', error);

    if (pendingWindow && !pendingWindow.closed) {
      pendingWindow.close();
    }
  }
}

function initLiveFormSync() {
  const watchedSelectors = ['#fNomeEvento', '#fResponsavel', '#fData', '#fHorario', '#fLocal', '#fExtras', '#shareMessageInput'];

  watchedSelectors.forEach(selector => {
    const field = document.querySelector(selector);
    if (!field) return;

    const eventName = field.tagName === 'TEXTAREA' ? 'input' : 'input';
    field.addEventListener(eventName, refreshCurrentInviteFromForm);
    field.addEventListener('change', refreshCurrentInviteFromForm);
  });
}

function initShareActions() {
  linkUrl?.addEventListener('click', async event => {
    event.preventDefault();
    if (!isShareUnlocked()) return;
    await openCurrentInviteLink();
  });

  linkCopy?.addEventListener('click', async event => {
    if (!isShareUnlocked()) return;
    event.preventDefault();
    await copyCurrentInviteLink(event.currentTarget);
  });

  shareMessageCopy?.addEventListener('click', async event => {
    if (!isShareUnlocked()) return;
    event.preventDefault();
    await copyCurrentInviteShareMessage(event.currentTarget);
  });

  panelLinkUrl?.addEventListener('click', async event => {
    event.preventDefault();
    if (!isShareUnlocked()) return;
    await openCurrentInviteLink();
  });

  panelLinkCopy?.addEventListener('click', async event => {
    if (!isShareUnlocked()) return;
    event.preventDefault();
    await copyCurrentInviteLink(event.currentTarget);
  });

  copyPixBtn?.addEventListener('click', event => {
    if (!state.inviteData?.payment?.code) return;
    const pixToCopy = (state.inviteData.payment.copiaCola || state.inviteData.payment.code || '').trim();
    if (!pixToCopy) return;
    copyText(pixToCopy, event.currentTarget, 'PIX copiado!');
  });

  simulatePaymentBtn?.addEventListener('click', () => {
    // Se já tem QR gerado, abre a página do MP para pagamento
    const checkoutUrl = state.inviteData?.payment?.checkoutUrl || '';
    if (checkoutUrl && state.inviteData?.payment?.qrImageUrl) {
      window.open(checkoutUrl, '_blank', 'noopener');
    } else {
      handlePayWithPix();
    }
  });

  saveInviteBtn?.addEventListener('click', saveCurrentInvite);

  panelWhatsapp?.addEventListener('click', async event => {
    event.preventDefault();
    if (!isShareUnlocked()) return;
    await openWhatsAppShare();
  });

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      if (!isShareUnlocked()) return;

      await openWhatsAppShare();
    });
  }
}

window.rsvpRespond = rsvpRespond;
window.resetGuest = resetGuest;

document.addEventListener('DOMContentLoaded', () => {
  initLocationAutofillGuard();
  initCursor();
  initNav();
  initReveal();
  initParticles();
  initModelBrowser();
  initSelectors();
  initLiveFormSync();
  initUpload();
  initShareActions();
  initGuestAndPanel();
  initGenerateAction();
  initHistoryActions();
  initHistoryRefreshTriggers();
  initAuthHooks();
  initSmoothAnchors();
  syncSelectorState();
  applyUploadPreviewState();
  renderDraftPreview();
  renderHistory();

  if (window.__authUser) {
    requestHistoryLoadForCurrentUser();
  }
});
