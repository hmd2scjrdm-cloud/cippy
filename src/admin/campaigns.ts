// New-arrival email broadcaster, shown as the owner-only 群发 tab in admin.html.
// Recipients are kept in this browser under the same localStorage key the storefront used.
import { signInWithGoogleGmail, sendGmailMessage, logoutGmail, getGmailEmail, getGmailToken } from '../lib/gmailService';

type Lang = 'zh' | 'en';
type Style = 'rose' | 'coffee' | 'midnight';
type Item = { id: string; name: string; cnName: string; price: number; imageUrl: string; fabric: string; lining: string };
type Subscriber = { name: string; email: string; tier: string; joined: string };
type Campaign = { id: string; product: Item; subject: string; message: string; style: Style; emails: string[]; sentAt: string; failed: number };

const SUBSCRIBERS_KEY = 'cippy_subscribers';
const MESSAGES: Record<Lang, string> = {
  zh: '亲爱的 {name}，您好！\n\n大马女孩的温婉日常新篇章！Cippy 梦幻工作室很高兴为您呈献我们的全新重磅成衣系列 ——【{product_name}】。\n\n精选高透气混纺棉麻材质，专为大马炎热温差气候与空调冷气房调校，优雅不费力。首发单笔满 RM150 免费升级专属奢华定制礼盒包装！',
  en: "Dear {name},\n\nWe are absolutely thrilled to introduce Cippy's newest ready-to-wear masterpiece! Beautifully tailored for our Malaysian Chinese dreamers, this premium loose-fit silhouette drapes like a dream.\n\nOrder now to get free luxury gift wrapping and direct door-to-door shipping.",
};

let items: Item[] = [];
let subscribers: Subscriber[] = readSubscribers();
const selected = new Set<string>();
const history: Campaign[] = [];
let sending = false;
let mounted = false;

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const lang = () => $<HTMLSelectElement>('cmpLang').value as Lang;
const style = () => $<HTMLSelectElement>('cmpStyle').value as Style;
const currentItem = () => items.find(item => item.id === $<HTMLSelectElement>('cmpProduct').value);

function readSubscribers(): Subscriber[] {
  try {
    return JSON.parse(localStorage.getItem(SUBSCRIBERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveSubscribers() {
  localStorage.setItem(SUBSCRIBERS_KEY, JSON.stringify(subscribers));
}

// Same rule as the storefront: delisted and not-yet-launched products are not announced.
function isReleased(row: any) {
  if (row.in_stock === false) return false;
  const launch = typeof row.notes === 'string' && row.notes.match(/launch_at:([^\s;]+)/);
  return !(launch && Date.parse(launch[1]) > Date.now());
}

function toItem(row: any): Item {
  return {
    id: String(row.id),
    name: row.name || row.name_zh || 'Cippy Piece',
    cnName: row.name_zh || row.name || '精选单品',
    price: Number(row.price_myr || row.price || 0),
    // Mail clients need absolute image URLs.
    imageUrl: row.image_url ? new URL(row.image_url, window.location.origin).href : '',
    fabric: row.fabric || '—',
    lining: row.lining || '—',
  };
}

function emailHtml(product: Item, messageText: string, theme: Style, recipientEmail: string) {
  const siteUrl = window.location.origin;
  const rawName = subscribers.find(s => s.email === recipientEmail)?.name || recipientEmail.split('@')[0];
  const recipientName = esc(rawName.charAt(0).toUpperCase() + rawName.slice(1));
  const message = esc(messageText)
    .replaceAll('{name}', recipientName)
    .replaceAll('{product_name}', esc(product.cnName));

  const dark = theme === 'midnight';
  let bgColor = '#FAF4F6', borderColor = '#FBEBF0', accentColor = '#B96A73', buttonColor = '#3F2B2B', containerBg = '#FFFFFF';
  if (theme === 'coffee') {
    bgColor = '#FAF8F5'; borderColor = '#E6DFD5'; accentColor = '#8A7663'; buttonColor = '#5C4E4D';
  } else if (dark) {
    bgColor = '#161419'; borderColor = '#2B2433'; accentColor = '#E39CA5'; buttonColor = '#D89CA2'; containerBg = '#201A24';
  }

  return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Cippy New Arrival Alert</title>
        <style>
          body { font-family: 'Georgia', serif; background-color: ${bgColor}; margin: 0; padding: 20px; color: ${dark ? '#EAE2ED' : '#2D1E1E'}; }
          .container { max-width: 600px; margin: 0 auto; background-color: ${containerBg}; border: 1px solid ${borderColor}; border-radius: 24px; overflow: hidden; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05); }
          .header { background: ${dark ? 'linear-gradient(135deg, #2B202F 0%, #1A131F 100%)' : 'linear-gradient(135deg, #FFF0F2 0%, #F5EAEB 100%)'}; padding: 40px 20px; text-align: center; border-bottom: 1px solid ${borderColor}; }
          .logo { font-size: 28px; font-weight: bold; letter-spacing: 4px; color: ${dark ? '#FAF5FF' : '#3F2B2B'}; text-transform: uppercase; margin: 0; }
          .subtitle { font-size: 10px; font-family: monospace; letter-spacing: 2px; color: ${accentColor}; text-transform: uppercase; margin-top: 5px; margin-bottom: 0; }
          .content { padding: 40px 30px; line-height: 1.8; text-align: center; }
          .greeting { font-style: italic; font-size: 16px; color: ${dark ? '#C2B5C7' : '#5C4B4B'}; margin-bottom: 25px; }
          .featured-badge { display: inline-block; background-color: ${dark ? '#2F202F' : '#FFF0F2'}; color: ${accentColor}; font-size: 10px; font-family: monospace; font-weight: bold; text-transform: uppercase; padding: 4px 12px; border-radius: 12px; margin-bottom: 15px; }
          .product-title { font-size: 24px; font-weight: bold; color: ${dark ? '#FAF5FF' : '#3F2B2B'}; margin: 0; }
          .product-subtitle { font-size: 14px; color: ${dark ? '#9F8FA4' : '#8C7C7C'}; margin-top: 5px; margin-bottom: 25px; }
          .image-container { position: relative; margin: 30px 0; border-radius: 16px; overflow: hidden; background-color: ${dark ? '#251E2A' : '#FFFDFD'}; border: 1px solid ${borderColor}; }
          .product-image { width: 100%; max-height: 400px; object-fit: cover; display: block; }
          .story-box { background-color: ${dark ? '#1A141F' : '#FFFDFD'}; border: 1px dashed ${accentColor}; border-radius: 16px; padding: 25px; margin: 30px 0; font-size: 13px; color: ${dark ? '#D6C8DA' : '#5C4B4B'}; line-height: 1.8; font-style: italic; white-space: pre-line; text-align: left; }
          .specs-table { width: 100%; margin: 25px 0; border-collapse: collapse; font-size: 12px; text-align: left; color: ${dark ? '#9F8FA4' : '#6E5E5E'}; }
          .specs-table td { padding: 10px; border-bottom: 1px solid ${dark ? '#2C2533' : '#F8F5F5'}; }
          .specs-label { font-weight: bold; color: ${dark ? '#FAF5FF' : '#3F2B2B'}; width: 120px; }
          .price-tag { font-size: 22px; font-weight: bold; color: ${accentColor}; margin: 25px 0; }
          .cta-btn { display: inline-block; background-color: ${buttonColor}; color: #FFFFFF !important; text-decoration: none; padding: 15px 35px; border-radius: 12px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 2px; }
          .footer { background-color: ${dark ? '#141117' : '#FFFDFD'}; border-top: 1px solid ${borderColor}; padding: 30px; text-align: center; font-size: 11px; color: ${dark ? '#867A8A' : '#9E8E8E'}; }
          .footer p { margin: 5px 0; }
          .footer-links { margin-top: 15px; }
          .footer-links a { color: ${accentColor}; text-decoration: none; margin: 0 10px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1 class="logo">CIPPY</h1>
            <p class="subtitle">Korean Romantic Wardrobe &bull; Seoul &bull; KL</p>
          </div>
          <div class="content">
            <p class="greeting">Hello ${recipientName},</p>
            <span class="featured-badge">New Arrival Alert / 新品群发速递</span>
            <h2 class="product-title">${esc(product.cnName)}</h2>
            <h3 class="product-subtitle">${esc(product.name)}</h3>
            ${product.imageUrl ? `<div class="image-container"><img src="${esc(product.imageUrl)}" alt="${esc(product.name)}" class="product-image" /></div>` : ''}
            <div class="story-box">${message}</div>
            <table class="specs-table">
              <tr><td class="specs-label">Tailoring / 剪裁</td><td>Premium Loose-Fit (S/M Size Recommended) / 慵懒版型 独家剪裁</td></tr>
              <tr><td class="specs-label">Material / 面料</td><td>${esc(product.fabric)}</td></tr>
              <tr><td class="specs-label">Lining / 内衬</td><td>${esc(product.lining)}</td></tr>
            </table>
            <div class="price-tag">RM ${product.price.toFixed(2)}</div>
            <a href="${siteUrl}?product=${encodeURIComponent(product.id)}" class="cta-btn" target="_blank">View Dress / 一键订购</a>
          </div>
          <div class="footer">
            <p>&copy; 2026 Cippy Malaysia. All rights reserved.</p>
            <p>Sent via Gmail Secure Relay for verified VIP subscribers.</p>
            <div class="footer-links"><a href="${siteUrl}">Boutique</a> | <a href="${siteUrl}">Unsubscribe</a></div>
          </div>
        </div>
      </body>
      </html>
    `;
}

const card = 'bg-white rounded-xl border border-stone-100 p-4';
const field = 'w-full border border-stone-200 rounded-lg px-3 py-2 text-sm';
const primary = 'bg-[#C4928A] text-white px-4 py-2 rounded-lg text-sm font-bold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed';

function mount() {
  $('campaignsPanel').innerHTML = `
    <div class="${card} flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm text-stone-600" id="cmpSender"></p>
      <button type="button" id="cmpAuth" class="${primary}"></button>
    </div>
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
      <div class="space-y-4">
        <div class="${card} space-y-3">
          <label class="block text-xs text-stone-400">推荐商品<select id="cmpProduct" class="${field} mt-1"></select></label>
          <div class="grid grid-cols-2 gap-3">
            <label class="block text-xs text-stone-400">邮件语言<select id="cmpLang" class="${field} mt-1"><option value="zh">中文</option><option value="en">English</option></select></label>
            <label class="block text-xs text-stone-400">配色<select id="cmpStyle" class="${field} mt-1"><option value="rose">胭脂粉纱</option><option value="coffee">复古摩卡</option><option value="midnight">深蓝华尔兹</option></select></label>
          </div>
          <label class="block text-xs text-stone-400">邮件标题<input id="cmpSubject" class="${field} mt-1" value="🌸 Cippy New Arrival Alert: {product_name} is live! 🌸"></label>
          <label class="block text-xs text-stone-400">内容（{name} 收件人，{product_name} 商品名）<textarea id="cmpMessage" rows="8" class="${field} mt-1"></textarea></label>
        </div>
        <div class="${card} space-y-3">
          <div class="flex items-center justify-between">
            <p class="text-sm font-bold text-stone-700">收件人</p>
            <button type="button" id="cmpAll" class="text-xs text-[#B96A73] font-bold"></button>
          </div>
          <form id="cmpAddForm" class="flex flex-wrap gap-2">
            <input id="cmpNewName" class="${field} sm:!w-32" placeholder="名字（可选）">
            <input id="cmpNewEmail" type="email" required class="${field} !w-auto flex-1" placeholder="email@example.com">
            <button class="${primary}">添加</button>
          </form>
          <div id="cmpRecipients" class="max-h-64 overflow-y-auto divide-y divide-stone-100"></div>
        </div>
        <button type="button" id="cmpSend" class="${primary} w-full !py-3"></button>
        <pre id="cmpLog" class="hidden bg-stone-900 text-emerald-300 text-xs rounded-xl p-4 max-h-48 overflow-auto whitespace-pre-wrap"></pre>
      </div>
      <div class="space-y-4">
        <div class="${card}">
          <p class="text-xs text-stone-400 mb-2">邮件预览</p>
          <iframe id="cmpPreview" sandbox="" title="邮件预览" class="w-full h-[640px] rounded-lg border border-stone-100"></iframe>
        </div>
        <div class="${card}">
          <p class="text-sm font-bold text-stone-700 mb-2">本次发送记录</p>
          <div id="cmpHistory" class="space-y-2"></div>
        </div>
      </div>
    </div>`;

  $<HTMLTextAreaElement>('cmpMessage').value = MESSAGES.zh;
  $('cmpLang').addEventListener('change', () => {
    $<HTMLTextAreaElement>('cmpMessage').value = MESSAGES[lang()];
    renderProducts();
    renderPreview();
  });
  ['cmpProduct', 'cmpStyle', 'cmpMessage'].forEach(id => $(id).addEventListener('input', renderPreview));

  $('cmpAuth').addEventListener('click', async () => {
    try {
      if (getGmailToken()) await logoutGmail();
      else await signInWithGoogleGmail();
    } catch (err: any) {
      alert(`❌ Gmail 授权失败：${err.message || err}`);
    }
    renderSender();
  });

  $('cmpAddForm').addEventListener('submit', event => {
    event.preventDefault();
    const email = $<HTMLInputElement>('cmpNewEmail').value.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return alert('⚠️ 请输入有效的电子邮箱地址。');
    if (subscribers.some(s => s.email === email)) return alert('⚠️ 该邮箱已经在订阅列表中。');
    const name = $<HTMLInputElement>('cmpNewName').value.trim() || email.split('@')[0];
    subscribers = [...subscribers, { name, email, tier: 'Gold VIP', joined: new Date().toISOString().split('T')[0] }];
    selected.add(email);
    saveSubscribers();
    $<HTMLFormElement>('cmpAddForm').reset();
    renderRecipients();
  });

  $('cmpAll').addEventListener('click', () => {
    const all = selected.size === subscribers.length;
    selected.clear();
    if (!all) subscribers.forEach(s => selected.add(s.email));
    renderRecipients();
  });

  $('cmpRecipients').addEventListener('click', event => {
    const target = event.target as HTMLElement;
    const remove = target.dataset.remove;
    if (remove) {
      if (!confirm(`从订阅列表删除 ${remove}？`)) return;
      subscribers = subscribers.filter(s => s.email !== remove);
      selected.delete(remove);
      saveSubscribers();
      renderRecipients();
    } else if (target.dataset.pick) {
      const box = target as HTMLInputElement;
      if (box.checked) selected.add(target.dataset.pick);
      else selected.delete(target.dataset.pick);
      renderRecipients();
    }
  });

  $('cmpSend').addEventListener('click', () => {
    const product = currentItem();
    if (!product) return alert('⚠️ 请先选择一款商品。');
    const subject = $<HTMLInputElement>('cmpSubject').value.replaceAll('{product_name}', lang() === 'zh' ? product.cnName : product.name);
    send(product, subject, $<HTMLTextAreaElement>('cmpMessage').value, style(), [...selected]);
  });

  $('cmpHistory').addEventListener('click', event => {
    const id = (event.target as HTMLElement).dataset.resend;
    const campaign = history.find(c => c.id === id);
    if (campaign) send(campaign.product, campaign.subject, campaign.message, campaign.style, campaign.emails);
  });

  mounted = true;
}

function renderSender() {
  const email = getGmailEmail();
  $('cmpSender').textContent = email ? `发件账号：${email}` : '还没授权 Gmail 发件账号';
  $('cmpAuth').textContent = email ? '断开 Gmail' : '授权 Gmail';
  renderSendButton();
  renderHistory();
}

function renderSendButton() {
  const button = $<HTMLButtonElement>('cmpSend');
  button.disabled = sending || !getGmailToken() || !selected.size;
  button.textContent = sending ? '发送中…' : `📢 发送给 ${selected.size} 位收件人`;
}

function renderProducts() {
  const select = $<HTMLSelectElement>('cmpProduct');
  const current = select.value;
  select.innerHTML = items.map(p => `<option value="${esc(p.id)}">${esc(lang() === 'zh' ? p.cnName : p.name)} · RM ${p.price.toFixed(2)}</option>`).join('');
  if (items.some(p => p.id === current)) select.value = current;
}

function renderRecipients() {
  $('cmpRecipients').innerHTML = subscribers.length
    ? subscribers.map(s => `
        <div class="flex items-center gap-2 py-2 text-sm">
          <input type="checkbox" data-pick="${esc(s.email)}" ${selected.has(s.email) ? 'checked' : ''}>
          <span class="flex-1 min-w-0 truncate">${esc(s.name)} <span class="text-stone-400">${esc(s.email)}</span></span>
          <button type="button" data-remove="${esc(s.email)}" class="text-xs text-stone-400 hover:text-red-600">删除</button>
        </div>`).join('')
    : '<p class="text-xs text-stone-400 py-3">这个浏览器里还没有收件人。</p>';
  $('cmpAll').textContent = subscribers.length && selected.size === subscribers.length ? '全不选' : '全选';
  renderSendButton();
  renderPreview();
}

function renderPreview() {
  const product = currentItem();
  $<HTMLIFrameElement>('cmpPreview').srcdoc = product
    ? emailHtml(product, $<HTMLTextAreaElement>('cmpMessage').value, style(), [...selected][0] || 'friend@example.com')
    : '';
}

function renderHistory() {
  $('cmpHistory').innerHTML = history.length
    ? history.map(c => `
        <div class="flex items-center gap-3 border border-stone-100 rounded-lg p-3 text-xs">
          <div class="flex-1 min-w-0">
            <p class="font-bold text-stone-700 truncate">${esc(c.subject)}</p>
            <p class="text-stone-400">${esc(new Date(c.sentAt).toLocaleString('zh-CN'))} · ${c.emails.length} 人${c.failed ? ` · 失败 ${c.failed}` : ''}</p>
          </div>
          <button type="button" data-resend="${esc(c.id)}" class="text-[#B96A73] font-bold disabled:opacity-40" ${getGmailToken() && !sending ? '' : 'disabled'}>重发</button>
        </div>`).join('')
    : '<p class="text-xs text-stone-400">还没有发送记录（刷新页面后清空）。</p>';
}

async function send(product: Item, subject: string, message: string, theme: Style, emails: string[]) {
  const token = getGmailToken();
  if (!token) return alert('🔒 请先授权 Gmail 发件账号。');
  if (!emails.length) return alert('⚠️ 请至少勾选一位收件人。');
  if (sending || !confirm(`确认向 ${emails.length} 位收件人发送「${product.cnName}」的邮件吗？`)) return;

  sending = true;
  renderSendButton();
  renderHistory();
  const log = $('cmpLog');
  log.classList.remove('hidden');
  log.textContent = '';
  let failed = 0;
  for (const [index, email] of emails.entries()) {
    try {
      await sendGmailMessage(token, email, getGmailEmail() || 'me', subject, emailHtml(product, message, theme, email));
      log.textContent += `[${index + 1}/${emails.length}] ✅ ${email}\n`;
    } catch (err: any) {
      failed++;
      console.error(`Failed to send campaign to ${email}:`, err);
      log.textContent += `[${index + 1}/${emails.length}] ❌ ${email}: ${err.message || err}\n`;
    }
  }
  history.unshift({ id: `CAMP-${Date.now()}`, product, subject, message, style: theme, emails, sentAt: new Date().toISOString(), failed });
  sending = false;
  renderSendButton();
  renderHistory();
}

async function open(client: any) {
  if (!mounted) mount();
  const { data, error } = await client.from('products').select('*').order('created_at', { ascending: false });
  if (error) {
    console.error('Campaign product load failed:', error);
    alert(`商品加载失败：${error.message}`);
  } else {
    items = data.filter(isReleased).map(toItem);
  }
  renderProducts();
  renderSender();
  renderRecipients();
}

(window as any).cippyCampaigns = { open };
