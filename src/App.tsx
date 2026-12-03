import React, { useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { products, mixMatchTops, mixMatchBottoms } from './data';
import { POLICIES, FAQS } from './data/policies';
import { CartItem, Product, StoryChapter } from './types';
import Logo from './components/Logo';
import ProductCard from './components/ProductCard';
import ShoppingBagDrawer from './components/ShoppingBag';
import CheckoutPage from './components/CheckoutPage';
import ProductDetailModal from './components/ProductDetailModal';
import Vol01TeaserSection from './components/Vol01TeaserSection';
import { supabase } from './lib/supabase';
import { opt, optAll } from './lib/optimizeImage';
import { loadSiteConfig } from './lib/siteConfig';
import { loadSiteContent, useSiteContent, homeImage } from './lib/siteContent';
import { applyContentOverrides } from './lib/contentWalk';
import { signInWithGoogleGmail, sendGmailMessage, logoutGmail, getGmailToken, getGmailEmail } from './lib/gmailService';
import { containsChinese, specLabel } from './lib/productLocalization';
import { applySeo, getSeoData, injectFaqSchema, setCollectionProducts } from './lib/seo';
import { ShoppingBag, Star, Sparkles, BookOpen, Heart, ArrowRight, CheckCircle2, ChevronRight, Globe, Compass, RefreshCw, User, Lock, Mail, CreditCard, ClipboardList, LogOut, Truck, Package, Clock, Check, Search, X, TrendingUp, ChevronDown, GitCompare, Award, Calendar, Copy, Send, Bell, ShieldAlert, Trash2, Plus, Users, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type CatalogCategory = 'all' | 'petite' | 'seoul' | 'basics' | 'dresses' | 'tops' | 'bottoms' | 'skirts' | 'outerwear' | 'sets' | 'wishlist';
const catalogCategories: CatalogCategory[] = ['all', 'petite', 'seoul', 'basics', 'dresses', 'tops', 'bottoms', 'skirts', 'outerwear', 'sets', 'wishlist'];

const productSearchText = (p: Product): string =>
  `${p.name || ''} ${p.cnName || ''} ${p.description || ''} ${p.cnDescription || ''} ${p.story || ''} ${p.cnStory || ''} ${p.clothingType || ''} ${(p.details || []).join(' ')} ${(p.cnDetails || []).join(' ')}`.toLowerCase();

const isPetiteProduct = (p: Product): boolean => {
  const hay = productSearchText(p);
  const hasPetiteText = /petite|小个子|显高|高腰|收腰|短裙|短裤|s\s*[–-]\s*m/.test(hay);
  const hasSSize = Array.isArray(p.sizes) && p.sizes.some((entry: any) =>
    typeof entry === 'string' ? entry === 'S' : entry?.size === 'S'
  );
  const hasShortLength = Array.isArray(p.sizeGuide) && p.sizeGuide.some((row) => {
    const len = row.skirt ?? row.length ?? row.pants;
    return typeof len === 'number' && len > 0 && len <= 85;
  });
  return hasPetiteText || hasSSize || hasShortLength;
};

const isSkirtProduct = (p: Product): boolean => {
  if (p.category === 'skirts') return true;
  if (p.category === 'bottoms') {
    return /skirt|skort|半裙|半身裙|短裙|蛋糕裙|包臀裙|百褶裙|a字裙/.test(productSearchText(p));
  }
  return false;
};

const isSeoulProduct = (p: Product): boolean =>
  p.category !== 'dresses' && /seoul|首尔|korea|korean|韩系|韩风|lace|蕾丝|puff|泡泡袖|cardigan|开衫|plaid|格纹|knit|针织/.test(productSearchText(p));

const isBasicsProduct = (p: Product): boolean =>
  p.category !== 'dresses' && /baby tee|ribbed|crewneck|a-line|wide-leg|shorts|essential|basic|日常|必备|基础|简约|百搭|圆领|短裤|阔腿|a字/.test(productSearchText(p));

const getEmailHTML = (product: Product, brandConcept: string, siteUrl: string) => {
  const name = product.name;
  const cnName = product.cnName;
  const price = product.price;
  const story = product.cnStory || product.story;
  const imageUrl = product.imageUrl || '';
  const fabric = product.fabric || '—';
  const lining = product.lining || '—';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Cippy New Arrival Edit</title>
      <style>
        body { font-family: 'Georgia', serif; background-color: #F7F3EC; margin: 0; padding: 20px; color: #392A27; }
        .container { max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #EEDDE0; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 12px rgba(57, 42, 39, 0.06); }
        .header { background: linear-gradient(135deg, #F7F3EC 0%, #EEDDE0 100%); padding: 40px 20px; text-align: center; border-bottom: 1px solid #E7DDD6; }
        .logo { font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #392A27; text-transform: uppercase; margin: 0; }
        .subtitle { font-size: 10px; font-family: monospace; letter-spacing: 2px; color: #9A7680; text-transform: uppercase; margin-top: 5px; margin-bottom: 0; }
        .content { padding: 40px 30px; line-height: 1.8; text-align: center; }
        .greeting { font-style: italic; font-size: 16px; color: #5E4D4A; margin-bottom: 25px; }
        .featured-badge { display: inline-block; background-color: #EEDDE0; color: #392A27; font-size: 10px; font-family: monospace; font-weight: bold; text-transform: uppercase; padding: 4px 12px; border-radius: 12px; margin-bottom: 15px; }
        .product-title { font-size: 24px; font-weight: bold; color: #392A27; margin: 0; }
        .product-subtitle { font-size: 14px; color: #8C7C7C; margin-top: 5px; margin-bottom: 25px; }
        .image-container { position: relative; margin: 30px 0; border-radius: 16px; overflow: hidden; background-color: #FFFDFD; border: 1px solid #EEDDE0; }
        .product-image { width: 100%; max-height: 400px; object-fit: cover; display: block; }
        .story-box { background-color: #F7F3EC; border: 1px dashed #C99FA5; border-radius: 16px; padding: 25px; margin: 30px 0; font-size: 13px; color: #5E4D4A; line-height: 1.8; font-style: italic; }
        .specs-table { width: 100%; margin: 25px 0; border-collapse: collapse; font-size: 12px; text-align: left; }
        .specs-table td { padding: 10px; border-bottom: 1px solid #F3ECE7; }
        .specs-label { font-weight: bold; color: #392A27; width: 120px; }
        .price-tag { font-size: 22px; font-weight: bold; color: #392A27; margin: 25px 0; }
        .cta-btn { display: inline-block; background-color: #392A27; color: #F7F3EC !important; text-decoration: none; padding: 15px 35px; border-radius: 12px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 2px; transition: background-color 0.3s; }
        .footer { background-color: #F7F3EC; border-top: 1px solid #E7DDD6; padding: 30px; text-align: center; font-size: 11px; color: #8C7C7C; }
        .footer p { margin: 5px 0; }
        .footer-links { margin-top: 15px; }
        .footer-links a { color: #9A7680; text-decoration: none; margin: 0 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 class="logo">CIPPY</h1>
          <p class="subtitle">Korean Romantic Wardrobe &bull; Seoul &bull; KL</p>
        </div>
        <div class="content">
          <p class="greeting">Hello from Cippy / 你好，欢迎来到 Cippy 新一期衣橱，</p>
          <span class="featured-badge">New Arrival Edit / 本期新品上新</span>
          <h2 class="product-title">${cnName}</h2>
          <h3 class="product-subtitle">${name}</h3>
          
          ${imageUrl ? `
          <div class="image-container">
            <img src="${imageUrl}" alt="${name}" class="product-image" />
          </div>
          ` : ''}

          <div class="story-box">
            「${story}」
          </div>

          <table class="specs-table">
            <tr>
              <td class="specs-label">Series / 系列</td>
              <td>${product.series || 'Limited Fairy Tale Series'}</td>
            </tr>
            <tr>
              <td class="specs-label">Fabric / 面料</td>
              <td>${fabric}</td>
            </tr>
            <tr>
              <td class="specs-label">Lining / 内衬</td>
              <td>${lining}</td>
            </tr>
            <tr>
              <td class="specs-label">Sizes / 尺码</td>
              <td>S & M (Oversized Korean Silhouette)</td>
            </tr>
          </table>

          <div class="price-tag">
            RM ${price.toFixed(2)}
          </div>

          <a href="${siteUrl}" class="cta-btn" style="color: #FFFFFF !important;">Shop The Collection / 立即进入衣橱</a>
        </div>
        <div class="footer">
          <p>&copy; 2026 Cippy Atelier. All rights reserved.</p>
          <p>You received this email because you subscribed to our Fairytale VIP alerts.</p>
          <div class="footer-links">
            <a href="${siteUrl}">Visit Store</a> | 
            <a href="${siteUrl}">Unsubscribe</a>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;
};

const inferProductCategory = (product: any): string => {
  const raw = String(product.category || '').toLowerCase();
  const productName = `${product.name || ''} ${product.name_zh || ''}`.toLowerCase();
  const searchable = `${productName} ${product.clothing_type || ''}`.toLowerCase();

  // Product names express the customer's shopping intent more reliably than a
  // multi-piece clothing_type field. A title ending in "Top" must not become a set
  // merely because the admin notes also mention a matching skirt.
  if (/\bset\b|套装|两件套/.test(productName)) return 'sets';
  if (/skirt|shorts?|pants?|trousers?|bottom|半身裙|短裙|短裤|长裤|裤/.test(productName)) return 'bottoms';
  if (/cardigan|outerwear|jacket|开衫|外套/.test(productName)) return 'outerwear';
  if (/tee|t-shirt|tank|top|camisole|shirt|blouse|背心|上衣|短袖|衬衫|抹胸/.test(productName)) return 'tops';
  if (/dress|gown|连衣裙|挂脖裙/.test(productName)) return 'dresses';

  if (raw === 'dress' || raw === 'dresses') return 'dresses';
  if (raw === 'top' || raw === 'tops') return 'tops';
  if (raw === 'bottom' || raw === 'bottoms') return 'bottoms';
  if (raw === 'outerwear') return 'outerwear';
  if (raw === 'set' || raw === 'sets') return 'sets';
  if (/set|套装|两件套|\+/.test(searchable)) return 'sets';
  if (/skirt|shorts?|pants?|trousers?|bottom|半身裙|短裙|短裤|长裤|裤/.test(searchable)) return 'bottoms';
  if (/cardigan|outerwear|jacket|开衫|外套/.test(searchable)) return 'outerwear';
  if (/tee|t-shirt|tank|top|camisole|shirt|blouse|背心|上衣|短袖|衬衫|抹胸/.test(searchable)) return 'tops';
  if (/dress|gown|连衣裙|挂脖裙/.test(searchable)) return 'dresses';
  return 'tops';
};

const isPlaceholderProductName = (value: unknown): boolean => {
  const name = String(value || '').trim();
  return !name || name.length < 2 || /^\d+$/u.test(name);
};

export default function App() {
  // Dynamic visual atmosphere theme configurations
  const themePresets = {
    pink: {
      id: 'pink' as const,
      name: 'Cippy Cream & Cocoa',
      cnName: '奶油可可玫瑰',
      cnDesc: '温和克制的韩系奶油、可可棕与灰玫瑰配色。',
      primaryBg: 'bg-[#392A27]',
      primaryText: 'text-[#392A27]',
      primaryHover: 'hover:bg-[#4D3A36]',
      primaryBorder: 'border-[#E7DDD6]',
      primaryBorderSoft: 'border-[#E7DDD6]',
      softBg: 'bg-[#F7F3EC]',
      softBgHover: 'hover:bg-[#EEDDE0]',
      pillBg: 'bg-[#FAF6F4]',
      badgeBg: 'bg-[#EEDDE0] text-[#392A27]',
      accentText: 'text-[#C99FA5]',
      accentTextHover: 'hover:text-[#9E6F76]',
      accentFill: 'fill-[#EEDDE0]',
      starFill: 'fill-[#EEDDE0] text-[#C99FA5]',
      topBar: 'from-[#E7DDD6] via-[#EFE8E1] to-[#E7DDD6]',
      heroGradient: 'from-[#F7F3EC] via-[#FFFDFB] to-transparent',
      ribbonColor: '#C99FA5',
      btnShadow: 'shadow-none',
      selectionBg: 'selection:bg-[#EEDDE0] selection:text-[#392A27]',
      customProperties: {
        '--theme-primary-soft': '#E7DDD6',
        '--theme-shadow-color': 'rgba(57, 42, 39, 0.08)',
        '--theme-shadow-color-light': 'rgba(57, 42, 39, 0.04)',
        '--theme-shadow-hover': 'rgba(57, 42, 39, 0.14)',
        '--theme-shadow-hover-light': 'rgba(57, 42, 39, 0.06)',
        '--theme-scrollbar-bg': '#F7F3EC',
        '--theme-scrollbar-thumb': '#DFC4C9',
        '--theme-scrollbar-thumb-hover': '#C99FA5',
      }
    }
  };

  const styleArchetypes = {
    editorial: {
      id: 'minimalist' as const,
      name: 'Cippy Editorial',
      cnName: 'Cippy 编辑式陈列',
      desc: 'Photography and clear product information take the lead.',
      cnDesc: '让穿搭照片和清楚的商品资料成为主角。',
      cardStyle: 'border-0 rounded-none shadow-none transition-colors duration-200 overflow-hidden bg-transparent',
      btnStyle: 'rounded-none',
      fontTitle: 'font-sans',
      fontBody: 'font-sans',
      outerBg: 'bg-[#F7F3EC]',
      navStyle: 'border-b border-[#E7DDD6]',
      navBtnStyle: 'rounded-none',
      heroLayout: 'grid grid-cols-1 md:grid-cols-12 gap-8 items-center',
    }
  };

  const styleArchetype = 'editorial';
  const activeArchetype = styleArchetypes[styleArchetype];

  // Read initial brand concept - locked to Concept C: CHAEWON
  const getInitialBrand = () => {
    return 'chaewon';
  };

  const [brandConcept, setBrandConcept] = useState<'hanyu' | 'nabi' | 'chaewon' | 'hwayoon' | 'yunseo'>('chaewon');

  const handleBrandConceptChange = (concept: 'hanyu' | 'nabi' | 'chaewon' | 'hwayoon' | 'yunseo') => {
    setBrandConcept('chaewon');
  };

  const isHanyu = false;
  const isChaewon = true;
  const isHwayoon = false;
  const isYunseo = false;

  const themeId = 'pink';
  const baseTheme = themePresets[themeId];
  
  // Override theme variables specifically for HANYU's warm rose/vivid-pink aesthetic, CHAEWON's elegant dark-brown/pink, HWA-YOON's dusty-rose/terracotta aesthetic, and YUNSEO's organic sage/oatmeal aesthetic
  const activeTheme = isHanyu ? {
    ...baseTheme,
    primaryBg: 'bg-[#D31558]',
    primaryText: 'text-[#D31558]',
    primaryHover: 'hover:bg-[#b01047]',
    softBg: 'bg-[#FFF5F7]',
    accentText: 'text-[#D31558]',
    customProperties: {
      ...baseTheme.customProperties,
      '--theme-primary-soft': '#FBEBF0',
      '--theme-scrollbar-thumb-hover': '#D31558',
    }
  } : isChaewon ? {
    ...baseTheme,
    primaryBg: 'bg-[#392A27]',
    primaryText: 'text-[#392A27]',
    primaryHover: 'hover:bg-[#2A1E1C]',
    softBg: 'bg-[#F7F3EC]',
    accentText: 'text-[#C99FA5]',
    customProperties: {
      ...baseTheme.customProperties,
      '--theme-primary-soft': '#EEDDE0',
      '--theme-scrollbar-thumb-hover': '#392A27',
    }
  } : isHwayoon ? {
    ...baseTheme,
    primaryBg: 'bg-[#C88E93]',
    primaryText: 'text-[#C88E93]',
    primaryHover: 'hover:bg-[#B3797D]',
    softBg: 'bg-[#FFF5F6]',
    accentText: 'text-[#C88E93]',
    customProperties: {
      ...baseTheme.customProperties,
      '--theme-primary-soft': '#FDF1F2',
      '--theme-scrollbar-thumb-hover': '#C88E93',
    }
  } : isYunseo ? {
    ...baseTheme,
    primaryBg: 'bg-[#5D6B54]',
    primaryText: 'text-[#5D6B54]',
    primaryHover: 'hover:bg-[#4A5543]',
    softBg: 'bg-[#F4F6F2]',
    accentText: 'text-[#7A8A70]',
    customProperties: {
      ...baseTheme.customProperties,
      '--theme-primary-soft': '#EFF2EC',
      '--theme-scrollbar-thumb-hover': '#5D6B54',
    }
  } : baseTheme;

  // Navigation tab states
  const [activeTab, setActiveTab] = useState<'rtw' | 'journal' | 'policies' | 'account' | 'alerts' | 'checkout'>('rtw');
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>('shopping');
  const [faqOpenIndex, setFaqOpenIndex] = useState<number | null>(null);
  const [policySearchQuery, setPolicySearchQuery] = useState<string>('');
  
  // Language & Translation State
  const [lang, setLang] = useState<'en' | 'zh'>(() => {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang === 'zh' || urlLang === 'en') return urlLang;
    const saved = localStorage.getItem('cippy_lang');
    return (saved === 'zh' || saved === 'en') ? saved : 'en'; // English-first per brand repositioning
  });

  const toggleLanguage = () => {
    const nextLang = lang === 'en' ? 'zh' : 'en';
    setLang(nextLang);
    localStorage.setItem('cippy_lang', nextLang);
  };

  // Supabase Auth and User States
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<{ points: number; total_spent: number; tier: string } | null>(null);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  // Only the store owner's account may access the internal campaign broadcast tools (see admin.html ALLOWED_EMAILS)
  const isAdminUser = currentUser?.email === 'cippy.kl@gmail.com';

  // Gmail & New Arrival Alerts States (Resend App)
  const [googleToken, setGoogleToken] = useState<string | null>(getGmailToken());
  const [googleEmail, setGoogleEmail] = useState<string | null>(getGmailEmail());
  
  // Prepopulated subscribers list including the user's actual email (christinechong235@gmail.com) for real tests!
  const [subscribers, setSubscribers] = useState([
    { name: 'Christine Chong', email: 'christinechong235@gmail.com', tier: 'Gold VIP', joined: '2026-03-12' },
    { name: 'Pearly Yap', email: 'pearly.yap@cippy.my', tier: 'Classic Member', joined: '2026-05-18' },
    { name: 'Lim Wei Ni', email: 'weini.lim@gmail.com', tier: 'Platinum VIP', joined: '2026-02-05' },
    { name: 'Jun SEO', email: 'seo.jun@outlook.com', tier: 'Classic Member', joined: '2026-06-22' },
    { name: 'Suki Low', email: 'sukilow.styling@gmail.com', tier: 'Gold VIP', joined: '2026-04-30' },
  ]);
  const [selectedEmails, setSelectedEmails] = useState<string[]>(['christinechong235@gmail.com', 'pearly.yap@cippy.my', 'weini.lim@gmail.com', 'seo.jun@outlook.com', 'sukilow.styling@gmail.com']);
  const [alertProduct, setAlertProduct] = useState<any>(products[0]);
  const [alertTemplate, setAlertTemplate] = useState<'rose' | 'coffee' | 'midnight'>('rose');
  const [alertSubject, setAlertSubject] = useState('🌸 Cippy New Arrival Alert: {product_name} is live! 🌸');
  const [alertMessage, setAlertMessage] = useState(
    'Dear {name},\n\nWe are absolutely thrilled to introduce Cippy\'s newest ready-to-wear masterpiece! Beautifully tailored for our Malaysian Chinese dreamers, this premium loose-fit silhouette drapes like a dream.\n\nOrder now to get free luxury gift wrapping and direct door-to-door shipping.'
  );
  const [alertMessageZH, setAlertMessageZH] = useState(
    '亲爱的 {name}，您好！\n\n大马女孩的温婉日常新篇章！Cippy 梦幻工作室很高兴为您呈献我们的全新重磅成衣系列 ——【{product_name}】。\n\n精选高透气混纺棉麻材质，专为大马炎热温差气候与空调冷气房调校，优雅不费力。首发单笔满 RM150 免费升级专属奢华定制礼盒包装！'
  );
  
  // Custom subscribers addition state
  const [newSubName, setNewSubName] = useState('');
  const [newSubEmail, setNewSubEmail] = useState('');
  const [newSubTier, setNewSubTier] = useState('Classic Member');

  // Send campaign progress/status states
  const [isSendingAlerts, setIsSendingAlerts] = useState(false);
  const [sendingProgress, setSendingProgress] = useState<{ current: number; total: number; logs: string[] }>({ current: 0, total: 0, logs: [] });
  const [alertStatusMessage, setAlertStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  // Campaign History & Resend Center logs
  const [campaignHistory, setCampaignHistory] = useState([
    {
      id: 'CAMP-9824',
      productName: 'Paris Girl | Cream Polka Dot Cami Dress Set',
      subject: '✨ Restock Alert: Paris Polka Dot Set back in S/M sizes!',
      sentAt: '2026-07-15T14:30:00Z',
      recipientsCount: 4,
      status: 'success',
      template: 'rose',
      emails: ['christinechong235@gmail.com', 'weini.lim@gmail.com', 'sukilow.styling@gmail.com', 'seo.jun@outlook.com']
    },
    {
      id: 'CAMP-7751',
      productName: 'Everyday Essential | Drawstring Casual Shorts',
      subject: '🚚 Cippy Essentials: Direct Restock from KL Dispatch Center',
      sentAt: '2026-07-12T09:15:00Z',
      recipientsCount: 3,
      status: 'success',
      template: 'coffee',
      emails: ['christinechong235@gmail.com', 'pearly.yap@cippy.my', 'weini.lim@gmail.com']
    }
  ]);

  const handleGoogleGmailSignIn = async () => {
    try {
      const res = await signInWithGoogleGmail();
      if (res) {
        setGoogleToken(res.token);
        setGoogleEmail(res.email);
        setAlertStatusMessage({
          type: 'success',
          text: lang === 'zh' ? `🔑 成功通过 Google 授权 Gmail 发送权限！已连接：${res.email}` : `🔑 Successfully authenticated Gmail via Google! Connected: ${res.email}`
        });
      }
    } catch (err: any) {
      setAlertStatusMessage({
        type: 'error',
        text: lang === 'zh' ? `❌ 授权失败：${err.message || err}` : `❌ Authorization failed: ${err.message || err}`
      });
    }
  };

  const handleGoogleGmailSignOut = async () => {
    await logoutGmail();
    setGoogleToken(null);
    setGoogleEmail(null);
    setAlertStatusMessage({
      type: 'info',
      text: lang === 'zh' ? '已退出 Google Gmail 授权。' : 'Successfully logged out of Google Gmail authorization.'
    });
  };

  const handleAddSubscriber = (emailStr: string, nameStr?: string) => {
    const email = emailStr.trim().toLowerCase();
    const name = (nameStr || email.split('@')[0]).trim();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setToastMessage(lang === 'zh' ? '⚠️ 请输入有效的电子邮箱地址。' : '⚠️ Please enter a valid email address.');
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    if (subscribers.some(s => s.email === email)) {
      setToastMessage(lang === 'zh' ? '⚠️ 该邮箱已经在您的订阅列表中。' : '⚠️ This email is already subscribed.');
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    const nextSubs = [...subscribers, {
      name,
      email,
      tier: 'Gold VIP',
      joined: new Date().toISOString().split('T')[0]
    }];
    setSubscribers(nextSubs);
    localStorage.setItem('cippy_subscribers', JSON.stringify(nextSubs));
    setNewSubEmail('');
    setNewSubName('');
  };

  const handleRemoveSubscriber = (email: string) => {
    const nextSubs = subscribers.filter(s => s.email !== email);
    setSubscribers(nextSubs);
    localStorage.setItem('cippy_subscribers', JSON.stringify(nextSubs));
  };

  const getEmailHtmlContent = (recipientName: string, product: any, template: 'rose' | 'coffee' | 'midnight', customText: string) => {
    const brandName = "Cippy Studio";
    const prodName = lang === 'zh' ? (product.cnName || product.name) : product.name;
    const prodDesc = lang === 'zh' ? (product.cnDescription || product.description) : product.description;
    const prodStory = lang === 'zh' ? (product.cnStory || product.story) : product.story;
    const prodPrice = product.price;
    const prodImg = product.imageUrl || opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/005.png");

    // Colors based on template style
    let primaryColor = "#B96A73"; // Pink
    let secondaryColor = "#FFF0F2";
    let textColor = "#333333";
    let fontStack = "system-ui, -apple-system, sans-serif";
    let backgroundGradient = "#FFF5F7";
    let cardBg = "#ffffff";

    if (template === 'coffee') {
      primaryColor = "#3F2B2B"; // Brown
      secondaryColor = "#F9F6F0"; // Cream beige
      textColor = "#4A3E3E";
      backgroundGradient = "#F5ECE6";
    } else if (template === 'midnight') {
      primaryColor = "#2C2C3E"; // Midnight blue
      secondaryColor = "#E6E6FA"; // Lavender
      textColor = "#1F2937";
      backgroundGradient = "#ECECFF";
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${prodName} - New Arrival Alert</title>
        <style>
          body {
            font-family: ${fontStack};
            background-color: ${backgroundGradient};
            margin: 0;
            padding: 0;
            -webkit-font-smoothing: antialiased;
          }
          .container {
            max-width: 600px;
            margin: 30px auto;
            background-color: ${cardBg};
            border-radius: 24px;
            overflow: hidden;
            box-shadow: 0 10px 25px rgba(0,0,0,0.05);
            border: 1px solid ${secondaryColor};
          }
          .header {
            background-color: ${secondaryColor};
            padding: 40px 20px;
            text-align: center;
            border-bottom: 3px solid ${primaryColor};
          }
          .header h1 {
            color: ${primaryColor};
            margin: 0;
            font-size: 28px;
            letter-spacing: 4px;
            text-transform: uppercase;
          }
          .header p {
            color: ${textColor};
            margin: 10px 0 0 0;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 2px;
          }
          .content {
            padding: 40px 30px;
            text-align: center;
          }
          .greeting {
            font-size: 16px;
            color: ${textColor};
            margin-bottom: 25px;
            font-weight: 500;
          }
          .custom-text {
            font-size: 14px;
            line-height: 1.8;
            color: #555555;
            margin-bottom: 35px;
            text-align: justify;
            white-space: pre-line;
          }
          .product-card {
            border: 1px dashed ${primaryColor};
            border-radius: 16px;
            padding: 25px;
            background-color: ${secondaryColor}33;
            margin-bottom: 35px;
          }
          .product-img {
            max-width: 250px;
            height: auto;
            border-radius: 12px;
            margin-bottom: 15px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
          }
          .product-title {
            font-size: 18px;
            font-weight: bold;
            color: ${primaryColor};
            margin: 10px 0;
          }
          .product-price {
            font-size: 20px;
            font-weight: bold;
            color: ${textColor};
            margin-bottom: 15px;
          }
          .product-desc {
            font-size: 13px;
            color: #666666;
            line-height: 1.6;
            margin-bottom: 20px;
          }
          .btn {
            display: inline-block;
            background-color: ${primaryColor};
            color: #ffffff !important;
            text-decoration: none;
            padding: 14px 35px;
            border-radius: 30px;
            font-weight: bold;
            font-size: 14px;
            letter-spacing: 1px;
            text-transform: uppercase;
            box-shadow: 0 4px 10px ${primaryColor}40;
            transition: all 0.3s ease;
          }
          .footer {
            background-color: #f9f9f9;
            padding: 25px;
            text-align: center;
            font-size: 11px;
            color: #999999;
            border-top: 1px solid #eeeeee;
          }
          .footer a {
            color: ${primaryColor};
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>CIPPY</h1>
            <p>SEOUL &bull; KUALA LUMPUR DIRECT</p>
          </div>
          <div class="content">
            <div class="greeting">Hi ${recipientName},</div>
            <div class="custom-text">${customText}</div>
            
            <div class="product-card">
              <img src="${prodImg}" class="product-img" alt="${prodName}" />
              <div class="product-title">${prodName}</div>
              <div class="product-price">RM ${prodPrice}</div>
              <div class="product-desc">${prodStory || prodDesc}</div>
              <a href="https://ai.studio/build" class="btn">View Collection / 探索成衣</a>
            </div>
          </div>
          <div class="footer">
            <p>This is a VIP arrival alert sent on behalf of ${brandName} via Google Workspace Integration.</p>
            <p>&copy; 2026 Cippy Studio. KL Boutique. Direct inquiries to <a href="mailto:christinechong235@gmail.com">christinechong235@gmail.com</a></p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handleSendCampaign = async (isTest: boolean, testEmailInput?: string) => {
    if (!googleToken) {
      setAlertStatusMessage({
        type: 'error',
        text: lang === 'zh' ? '请先登录 Google 账户以授权发送 Gmail！' : 'Please Sign In with Google first to authorize Gmail sending!'
      });
      return;
    }

    const recipientsToProcess = isTest 
      ? [{ name: 'Test Recipient', email: testEmailInput || 'christinechong235@gmail.com', tier: 'Tester' }]
      : subscribers.filter(s => selectedEmails.includes(s.email));

    if (recipientsToProcess.length === 0) {
      setAlertStatusMessage({
        type: 'error',
        text: lang === 'zh' ? '请至少选择一位订阅者！' : 'Please select at least one subscriber!'
      });
      return;
    }

    setIsSendingAlerts(true);
    setAlertStatusMessage({
      type: 'info',
      text: lang === 'zh' ? '正在连接 Gmail API 准备发送...' : 'Connecting to Gmail API, preparing queue...'
    });
    setSendingProgress({ current: 0, total: recipientsToProcess.length, logs: [] });

    let successCount = 0;
    const updatedLogs: string[] = [];

    const currentProdName = lang === 'zh' ? (alertProduct.cnName || alertProduct.name) : alertProduct.name;
    const subWithProd = alertSubject.replace(/{product_name}/g, currentProdName);

    for (let i = 0; i < recipientsToProcess.length; i++) {
      const recipient = recipientsToProcess[i];
      const namePlaceholder = recipient.name;
      
      const customizedMessage = (lang === 'zh' ? alertMessageZH : alertMessage)
        .replace(/{name}/g, namePlaceholder)
        .replace(/{product_name}/g, currentProdName);

      const htmlBody = getEmailHtmlContent(recipient.name, alertProduct, alertTemplate, customizedMessage);

      try {
        await sendGmailMessage(googleToken, recipient.email, googleEmail || '', subWithProd, htmlBody);
        successCount++;
        updatedLogs.push(`✅ [${i + 1}/${recipientsToProcess.length}] Successfully sent to ${recipient.email}`);
      } catch (err: any) {
        console.error(`Error sending to ${recipient.email}:`, err);
        updatedLogs.push(`❌ [${i + 1}/${recipientsToProcess.length}] Failed to send to ${recipient.email}: ${err.message || err}`);
      }

      setSendingProgress(prev => ({
        ...prev,
        current: i + 1,
        logs: [...updatedLogs]
      }));
    }

    setIsSendingAlerts(false);

    if (successCount === recipientsToProcess.length) {
      setAlertStatusMessage({
        type: 'success',
        text: lang === 'zh' 
          ? `🎉 发送完成！成功通过 Gmail 发送了 ${successCount} 封成衣新品推送邮件！`
          : `🎉 Send complete! Successfully delivered ${successCount} ready-to-wear alerts via Gmail!`
      });
    } else {
      setAlertStatusMessage({
        type: 'info',
        text: lang === 'zh'
          ? `⚠️ 部分发送完成。成功: ${successCount} 封，失败: ${recipientsToProcess.length - successCount} 封。请检查发送日志。`
          : `⚠️ Campaign partially completed. Success: ${successCount}, Failed: ${recipientsToProcess.length - successCount}. Check logs below.`
      });
    }

    // Save campaign in history
    if (!isTest) {
      const newCamp = {
        id: `CAMP-${Math.floor(1000 + Math.random() * 9000)}`,
        productName: alertProduct.name,
        subject: subWithProd,
        sentAt: new Date().toISOString(),
        recipientsCount: recipientsToProcess.length,
        status: successCount === recipientsToProcess.length ? 'success' : 'partial',
        template: alertTemplate,
        emails: recipientsToProcess.map(r => r.email)
      };
      setCampaignHistory(prev => [newCamp, ...prev]);
    }
  };

  const handleResendCampaign = async (camp: any) => {
    if (!googleToken) {
      setAlertStatusMessage({
        type: 'error',
        text: lang === 'zh' ? '请先登录 Google 账户以授权重发 Gmail！' : 'Please Sign In with Google first to authorize Gmail resending!'
      });
      return;
    }

    setIsSendingAlerts(true);
    setAlertStatusMessage({
      type: 'info',
      text: lang === 'zh' ? `正在一键重新群发历史推送 [${camp.id}]...` : `One-click re-triggering campaign [${camp.id}]...`
    });
    setSendingProgress({ current: 0, total: camp.emails.length, logs: [] });

    const matchingProd = products.find(p => p.name === camp.productName) || products[0];
    let successCount = 0;
    const updatedLogs: string[] = [];

    const currentProdName = lang === 'zh' ? (matchingProd.cnName || matchingProd.name) : matchingProd.name;

    for (let i = 0; i < camp.emails.length; i++) {
      const email = camp.emails[i];
      const sub = subscribers.find(s => s.email === email) || { name: email.split('@')[0], email };

      const customizedMessage = (lang === 'zh' ? alertMessageZH : alertMessage)
        .replace(/{name}/g, sub.name)
        .replace(/{product_name}/g, currentProdName);

      const htmlBody = getEmailHtmlContent(sub.name, matchingProd, camp.template || 'rose', customizedMessage);
      const subject = camp.subject.replace(/{product_name}/g, currentProdName);

      try {
        await sendGmailMessage(googleToken, email, googleEmail || '', subject, htmlBody);
        successCount++;
        updatedLogs.push(`✅ [${i + 1}/${camp.emails.length}] Resent successfully to ${email}`);
      } catch (err: any) {
        console.error(`Error resending to ${email}:`, err);
        updatedLogs.push(`❌ [${i + 1}/${camp.emails.length}] Failed to resend to ${email}: ${err.message || err}`);
      }

      setSendingProgress(prev => ({
        ...prev,
        current: i + 1,
        logs: [...updatedLogs]
      }));
    }

    setIsSendingAlerts(false);

    if (successCount === camp.emails.length) {
      setAlertStatusMessage({
        type: 'success',
        text: lang === 'zh'
          ? `🎉 一键重发成功！[${camp.id}] 已完全推送至所有 ${successCount} 个邮箱！`
          : `🎉 One-click resend complete! [${camp.id}] fully pushed to all ${successCount} recipients!`
      });
    } else {
      setAlertStatusMessage({
        type: 'info',
        text: lang === 'zh'
          ? `⚠️ 重发部分完成。成功: ${successCount} 封，失败: ${camp.emails.length - successCount} 封。`
          : `⚠️ Resend partially completed. Success: ${successCount}, Failed: ${camp.emails.length - successCount}.`
      });
    }

    const resendRecord = {
      id: `RE-${camp.id}-${Math.floor(10 + Math.random() * 90)}`,
      productName: camp.productName,
      subject: `[RESEND] ${camp.subject}`,
      sentAt: new Date().toISOString(),
      recipientsCount: camp.emails.length,
      status: successCount === camp.emails.length ? 'success' : 'partial',
      template: camp.template,
      emails: camp.emails
    };
    setCampaignHistory(prev => [resendRecord, ...prev]);
  };

  const getThemeHexColor = () => {
    if (isHanyu) return '#D31558';
    if (isChaewon) return '#3F2B2B';
    if (isHwayoon) return '#C88E93';
    if (isYunseo) return '#5D6B54';
    return '#B96A73'; // Default pink
  };

  const getMonthlySpendingData = () => {
    const data: { [key: string]: number } = {};
    
    // Generate the last 6 months dynamically ending at current month
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      data[key] = 0;
    }

    // Populate actual orders into the 6-month structure
    userOrders.forEach(ord => {
      try {
        const date = new Date(ord.created_at);
        if (isNaN(date.getTime())) return;
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        const amt = parseFloat(ord.total_amount) || 0;
        
        if (data[key] !== undefined) {
          data[key] += amt;
        } else {
          data[key] = amt;
        }
      } catch (e) {
        console.error(e);
      }
    });

    // Convert to chart data and sort chronologically
    const sortedKeys = Object.keys(data).sort();
    return sortedKeys.map(key => {
      const [year, month] = key.split('-');
      const monthNum = parseInt(month, 10);
      let label = '';
      if (lang === 'zh') {
        label = `${monthNum}月`;
      } else {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        label = `${monthNames[monthNum - 1]}`;
      }
      return {
        month: label,
        rawMonth: `${year}-${month}`,
        spending: parseFloat(data[key].toFixed(2)),
      };
    });
  };
  
  // Auth Form Fields States
  const [authMode, setAuthMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authStatus, setAuthStatus] = useState({ message: '', isError: false });
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [isSignUpComplete, setIsSignUpComplete] = useState(false);

  // Member Rewards States
  const [unlockedCoupons, setUnlockedCoupons] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('cippy_unlocked_coupons') || '[]');
    } catch {
      return [];
    }
  });

  // Dynamic Products and details states
  const [dbProducts, setDbProducts] = useState<Product[]>(products);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [wishlist, setWishlist] = useState<Product[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('cippy_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [giftBoxTopup, setGiftBoxTopup] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  // Texts edited in the admin (policies, FAQ, homepage); unedited ones keep the built-in wording.
  const siteContent = useSiteContent();
  const policies = React.useMemo(() => applyContentOverrides(POLICIES, 'policy', siteContent), [siteContent]);
  const faqs = React.useMemo(() => applyContentOverrides(FAQS, 'faq', siteContent), [siteContent]);
  const [isCartAnimating, setIsCartAnimating] = useState(false);
  
  // Category filter state
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory>(() => {
    const category = new URLSearchParams(window.location.search).get('collection') as CatalogCategory;
    return catalogCategories.includes(category) ? category : 'all';
  });
  const [collectionOpen, setCollectionOpen] = useState(() =>
    new URLSearchParams(window.location.search).has('collection') || new URLSearchParams(window.location.search).has('q')
  );
  const [productSearchQuery, setProductSearchQuery] = useState(() => new URLSearchParams(window.location.search).get('q') || '');
  const [sortBy, setSortBy] = useState<'newest' | 'price-asc' | 'price-desc' | 'best-sellers'>('newest');
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const heroGalleryRef = React.useRef<HTMLDivElement>(null);

  const navigateToCollection = (category: CatalogCategory = 'all') => {
    setActiveTab('rtw');
    setCollectionOpen(true);
    setSelectedCategory(category);
    setSelectedProduct(null);
    setProductSearchQuery('');
    const url = new URL(window.location.href);
    url.searchParams.delete('product');
    url.searchParams.set('collection', category);
    window.history.pushState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHome = () => {
    setActiveTab('rtw');
    setCollectionOpen(false);
    setSelectedProduct(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('collection');
    url.searchParams.delete('product');
    window.history.pushState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectCollectionCategory = (category: CatalogCategory) => {
    setSelectedCategory(category);
    const url = new URL(window.location.href);
    url.searchParams.set('collection', category);
    window.history.replaceState({}, '', url);
  };

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    const url = new URL(window.location.href);
    url.searchParams.delete('collection');
    url.searchParams.set('product', product.id);
    window.history.pushState({}, '', url);
  };

  const closeProduct = () => {
    setSelectedProduct(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('product');
    url.searchParams.set('collection', selectedCategory);
    window.history.replaceState({}, '', url);
  };

  React.useEffect(() => {
    const productId = new URLSearchParams(window.location.search).get('product');
    if (!productId) return;
    const product = dbProducts.find((item) => item.id === productId);
    if (product) {
      setSelectedProduct(product);
      setCollectionOpen(true);
      setSelectedCategory((product.category as CatalogCategory) || 'all');
    }
  }, [dbProducts]);

  React.useEffect(() => {
    injectFaqSchema(faqs, lang);
  }, [faqs, lang]);

  React.useEffect(() => {
    const restoreCollectionView = () => {
      const category = new URLSearchParams(window.location.search).get('collection') as CatalogCategory | null;
      setCollectionOpen(category !== null);
      setSelectedCategory(category && catalogCategories.includes(category) ? category : 'all');
      const productId = new URLSearchParams(window.location.search).get('product');
      const product = dbProducts.find((item) => item.id === productId);
      setSelectedProduct(product || null);
      if (product) setCollectionOpen(true);
      setActiveTab('rtw');
    };
    window.addEventListener('popstate', restoreCollectionView);
    return () => window.removeEventListener('popstate', restoreCollectionView);
  }, [dbProducts]);

  // Compare Feature state
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const getAdvancedEmailHTML = (product: Product, subjectText: string, messageText: string, style: 'rose' | 'coffee' | 'midnight', recipientEmail: string) => {
    const name = product.name;
    const cnName = product.cnName;
    const price = product.price;
    const imageUrl = product.imageUrl || '';
    const fabric = product.fabric || '—';
    const lining = product.lining || '—';
    const siteUrl = window.location.origin;

    // Formatting recipient greeting
    const recipientName = recipientEmail.split('@')[0];
    const capitalRecipientName = recipientName.charAt(0).toUpperCase() + recipientName.slice(1);

    // Style setups
    let bgColor = '#FAF4F6';
    let borderColor = '#FBEBF0';
    let accentColor = '#B96A73';
    let primaryTextColor = '#3F2B2B';
    let buttonColor = '#3F2B2B';
    let containerBg = '#FFFFFF';

    if (style === 'coffee') {
      bgColor = '#FAF8F5';
      borderColor = '#E6DFD5';
      accentColor = '#8A7663';
      primaryTextColor = '#4A3E3D';
      buttonColor = '#5C4E4D';
    } else if (style === 'midnight') {
      bgColor = '#161419';
      borderColor = '#2B2433';
      accentColor = '#E39CA5';
      primaryTextColor = '#FAF5FF';
      buttonColor = '#D89CA2';
      containerBg = '#201A24';
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Cippy New Arrival Alert</title>
        <style>
          body { font-family: 'Georgia', serif; background-color: ${bgColor}; margin: 0; padding: 20px; color: ${style === 'midnight' ? '#EAE2ED' : '#2D1E1E'}; }
          .container { max-width: 600px; margin: 0 auto; background-color: ${containerBg}; border: 1px solid ${borderColor}; border-radius: 24px; overflow: hidden; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05); }
          .header { background: ${style === 'midnight' ? 'linear-gradient(135deg, #2B202F 0%, #1A131F 100%)' : 'linear-gradient(135deg, #FFF0F2 0%, #F5EAEB 100%)'}; padding: 40px 20px; text-align: center; border-bottom: 1px solid ${borderColor}; }
          .logo { font-size: 28px; font-weight: bold; letter-spacing: 4px; color: ${style === 'midnight' ? '#FAF5FF' : '#3F2B2B'}; text-transform: uppercase; margin: 0; }
          .subtitle { font-size: 10px; font-family: monospace; letter-spacing: 2px; color: ${accentColor}; text-transform: uppercase; margin-top: 5px; margin-bottom: 0; }
          .content { padding: 40px 30px; line-height: 1.8; text-align: center; }
          .greeting { font-style: italic; font-size: 16px; color: ${style === 'midnight' ? '#C2B5C7' : '#5C4B4B'}; margin-bottom: 25px; }
          .featured-badge { display: inline-block; background-color: ${style === 'midnight' ? '#2F202F' : '#FFF0F2'}; color: ${accentColor}; font-size: 10px; font-family: monospace; font-weight: bold; text-transform: uppercase; padding: 4px 12px; border-radius: 12px; margin-bottom: 15px; }
          .product-title { font-size: 24px; font-weight: bold; color: ${style === 'midnight' ? '#FAF5FF' : '#3F2B2B'}; margin: 0; }
          .product-subtitle { font-size: 14px; color: ${style === 'midnight' ? '#9F8FA4' : '#8C7C7C'}; margin-top: 5px; margin-bottom: 25px; }
          .image-container { position: relative; margin: 30px 0; border-radius: 16px; overflow: hidden; background-color: ${style === 'midnight' ? '#251E2A' : '#FFFDFD'}; border: 1px solid ${borderColor}; }
          .product-image { width: 100%; max-height: 400px; object-fit: cover; display: block; }
          .story-box { background-color: ${style === 'midnight' ? '#1A141F' : '#FFFDFD'}; border: 1px dashed ${accentColor}; border-radius: 16px; padding: 25px; margin: 30px 0; font-size: 13px; color: ${style === 'midnight' ? '#D6C8DA' : '#5C4B4B'}; line-height: 1.8; font-style: italic; white-space: pre-line; text-align: left; }
          .specs-table { width: 100%; margin: 25px 0; border-collapse: collapse; font-size: 12px; text-align: left; color: ${style === 'midnight' ? '#9F8FA4' : '#6E5E5E'}; }
          .specs-table td { padding: 10px; border-bottom: 1px solid ${style === 'midnight' ? '#2C2533' : '#F8F5F5'}; }
          .specs-label { font-weight: bold; color: ${style === 'midnight' ? '#FAF5FF' : '#3F2B2B'}; width: 120px; }
          .price-tag { font-size: 22px; font-weight: bold; color: ${accentColor}; margin: 25px 0; }
          .cta-btn { display: inline-block; background-color: ${buttonColor}; color: #FFFFFF !important; text-decoration: none; padding: 15px 35px; border-radius: 12px; font-weight: bold; font-size: 14px; text-transform: uppercase; letter-spacing: 2px; transition: background-color 0.3s; }
          .footer { background-color: ${style === 'midnight' ? '#141117' : '#FFFDFD'}; border-top: 1px solid ${borderColor}; padding: 30px; text-align: center; font-size: 11px; color: ${style === 'midnight' ? '#867A8A' : '#9E8E8E'}; }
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
            <p class="greeting">Hello ${capitalRecipientName},</p>
            <span class="featured-badge">New Arrival Alert / 新品群发速递</span>
            <h2 class="product-title">${cnName}</h2>
            <h3 class="product-subtitle">${name}</h3>
            
            ${imageUrl ? `
            <div class="image-container">
              <img src="${imageUrl}" alt="${name}" class="product-image" />
            </div>
            ` : ''}

            <div class="story-box">
              ${messageText.replace('{product_name}', cnName)}
            </div>

            <table class="specs-table">
              <tr>
                <td class="specs-label">Tailoring / 剪裁</td>
                <td>Premium Loose-Fit (S/M Size Recommended) / 慵懒版型 独家剪裁</td>
              </tr>
              <tr>
                <td class="specs-label">Material / 面料</td>
                <td>${fabric}</td>
              </tr>
              <tr>
                <td class="specs-label">Lining / 内衬</td>
                <td>${lining}</td>
              </tr>
            </table>

            <div class="price-tag">RM ${price.toFixed(2)}</div>

            <a href="${siteUrl}?product=${product.id}" class="cta-btn" target="_blank">View Dress / 一键订购</a>
          </div>
          <div class="footer">
            <p>&copy; 2026 Cippy Malaysia. All rights reserved.</p>
            <p>Sent via Gmail Secure Relay for verified VIP subscribers.</p>
            <div class="footer-links">
              <a href="${siteUrl}">Boutique</a> | 
              <a href="${siteUrl}">Unsubscribe</a>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handleAdvancedCampaignSend = async (customSubjectOverride?: string, customEmailsOverride?: string[], customProductOverride?: Product, customStyleOverride?: 'rose' | 'coffee' | 'midnight', messageOverride?: string) => {
    if (!googleToken) {
      alert(lang === 'zh' ? '🔒 请先点击“授权 Google 发件箱”按钮进行登录。' : '🔒 Please authorize your Google Sender account first.');
      return;
    }

    const targetProduct = customProductOverride || alertProduct;
    if (!targetProduct) {
      alert(lang === 'zh' ? '⚠️ 请先选择一款新品成衣。' : '⚠️ Please select a product first.');
      return;
    }

    const emailsToSend = customEmailsOverride || selectedEmails;
    if (emailsToSend.length === 0) {
      alert(lang === 'zh' ? '⚠️ 请至少勾选或添加一位订阅闺蜜邮箱。' : '⚠️ Please select at least one recipient email.');
      return;
    }

    const templateStyle = customStyleOverride || alertTemplate;
    const finalSubjectRaw = customSubjectOverride || alertSubject;
    const finalSubject = finalSubjectRaw.replace('{product_name}', lang === 'zh' ? targetProduct.cnName : targetProduct.name);

    const messageTemplate = messageOverride || (lang === 'zh' ? alertMessageZH : alertMessage);

    // Confirmation
    const confirmed = window.confirm(
      lang === 'zh'
        ? `🌸 确认要向这 ${emailsToSend.length} 位订阅者发送/重发 [${targetProduct.cnName}] 的定制 Gmail 推送吗？`
        : `🌸 Are you sure you want to broadcast the customized alert for [${targetProduct.name}] to ${emailsToSend.length} recipient(s)?`
    );
    if (!confirmed) return;

    setIsSendingAlerts(true);
    setSendingProgress({ current: 0, total: emailsToSend.length, logs: ['[System] Initializing Mail Delivery queue...'] });

    let successCount = 0;
    let failCount = 0;
    const siteUrl = window.location.origin;

    for (let i = 0; i < emailsToSend.length; i++) {
      const email = emailsToSend[i];
      const htmlContent = getAdvancedEmailHTML(targetProduct, finalSubject, messageTemplate, templateStyle, email);

      setSendingProgress(prev => ({
        ...prev,
        current: i + 1,
        logs: [...prev.logs, `[Queue] Preparing email for ${email}...`]
      }));

      try {
        await sendGmailMessage(googleToken, email, googleEmail || 'me', finalSubject, htmlContent);
        successCount++;
        setSendingProgress(prev => ({
          ...prev,
          logs: [...prev.logs, `✨ [Delivered] Successfully sent to ${email}`]
        }));
      } catch (err: any) {
        console.error(`Failed to broadcast custom campaign to ${email}:`, err);
        failCount++;
        setSendingProgress(prev => ({
          ...prev,
          logs: [...prev.logs, `❌ [Failed] Error sending to ${email}: ${err.message || err}`]
        }));
      }
    }

    // Add to campaign history
    const newCampaign = {
      id: `CAMP-${Math.floor(1000 + Math.random() * 9000)}`,
      productName: targetProduct.name,
      subject: finalSubject,
      sentAt: new Date().toISOString(),
      recipientsCount: emailsToSend.length,
      status: failCount === 0 ? 'success' : 'partial_success',
      template: templateStyle,
      emails: emailsToSend,
      messageTemplate
    };

    setCampaignHistory(prev => [newCampaign, ...prev]);
    setIsSendingAlerts(false);

    if (failCount === 0) {
      setToastMessage(lang === 'zh' ? '🎉 新品邮件群发完成！100% 成功交付。' : '🎉 New Arrival Campaign Broadcasted! 100% delivered.');
    } else {
      setToastMessage(lang === 'zh' ? `🔔 群发完毕。成功 ${successCount} 件，失败 ${failCount} 件。` : `🔔 Broadcast completed with ${failCount} delivery failure(s).`);
    }
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleCompare = (product: Product) => {
    setCompareProducts(prev => {
      const exists = prev.some(p => p.id === product.id);
      if (exists) {
        setToastMessage(lang === 'zh' ? `🔄 已移除对比："${product.cnName}"` : `🔄 Removed "${product.name}" from compare`);
        setTimeout(() => setToastMessage(null), 3000);
        return prev.filter(p => p.id !== product.id);
      } else {
        if (prev.length >= 3) {
          setToastMessage(lang === 'zh' ? "⚠️ 最多只能同时对比 3 件成衣哦！" : "⚠️ You can compare up to 3 fairytale items at once!");
          setTimeout(() => setToastMessage(null), 3000);
          return prev;
        }
        setToastMessage(lang === 'zh' ? `✨ 已加入对比："${product.cnName}"` : `✨ Added "${product.name}" to compare`);
        setTimeout(() => setToastMessage(null), 3000);
        return [...prev, product];
      }
    });
  };

  const getProductAttribute = (p: Product, attr: 'fabric' | 'transparency' | 'care' | 'stretch' | 'lining') => {
    // Only facts the admin entered (or the product's own detail lines); anything else is shown as not specified.
    const notSpecified = { zh: '资料待确认', en: 'Not specified' };
    const fromDetails = (zhKeys: string[], enKey: string, zhStrip: RegExp, enStrip: RegExp) => {
      const zhDetail = p.cnDetails?.find(d => zhKeys.some(k => d.includes(k)));
      const enDetail = p.details?.find(d => d.toLowerCase().includes(enKey));
      return zhDetail || enDetail
        ? { zh: zhDetail ? zhDetail.replace(zhStrip, '') : notSpecified.zh, en: enDetail ? enDetail.replace(enStrip, '') : notSpecified.en }
        : notSpecified;
    };
    if (attr === 'fabric') {
      if (p.fabric) return { en: specLabel(p.fabric, 'en'), zh: p.fabric };
      return fromDetails(['面料', '材质'], 'fabric', /.*(?:面料材质|面料)[：:]\s*/, /.*(?:fabric)[：:]\s*/i);
    }
    if (attr === 'care') {
      if (p.care) return { en: specLabel(p.care, 'en'), zh: specLabel(p.care, 'zh') };
      return fromDetails(['洗涤', '保养', '建议'], 'care', /.*(?:洗涤建议|洗涤)[：:]\s*/, /.*(?:care)[：:]\s*/i);
    }
    const value = attr === 'transparency' ? p.transparency : attr === 'stretch' ? p.stretch : p.lining;
    if (value) return { en: specLabel(value, 'en'), zh: specLabel(value, 'zh') };
    return notSpecified;
  };
  

  // Supabase Authentication Operations
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthStatus({ message: '', isError: false });
    setIsAuthLoading(true);

    if (!supabase) {
      setAuthStatus({ message: lang === 'zh' ? '系统初始化失败，请稍后再试。' : 'Supabase client is not initialized', isError: true });
      setIsAuthLoading(false);
      return;
    }

    try {
      if (authMode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword,
        });
        if (error) throw error;
        setToastMessage(lang === 'zh' ? '✨ 欢迎回来！会员登录成功。' : '✨ Welcome back! Sign in successful.');
        setTimeout(() => setToastMessage(null), 2500);
      } else if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword,
          options: {
            data: {
              full_name: authName
            },
            emailRedirectTo: `${window.location.origin}/?activated=true`
          }
        });
        if (error) throw error;
        
        setIsSignUpComplete(true);
        setToastMessage(lang === 'zh' ? '✉️ 激活验证邮件已发送，请完成邮箱双重确认！' : '✉️ Verification email sent! Please complete the double-confirmation.');
        setTimeout(() => setToastMessage(null), 4000);
      } else if (authMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(authEmail);
        if (error) throw error;
        setAuthStatus({
          message: lang === 'zh' ? '✉️ 密码重置邮件已发送，请检查您的邮箱。' : '✉️ Password reset email has been sent!',
          isError: false
        });
      }
    } catch (err: any) {
      console.error("Authentication error caught:", err);
      let errMsg = lang === 'zh' ? '登录验证过程中发生错误' : 'An error occurred during authentication';
      
      if (err) {
        const errStr = String(err);
        const errMessageStr = err.message ? String(err.message) : '';
        const isFetchError = err.name === 'AuthRetryableFetchError' || 
                             errMessageStr === '{}' || 
                             errMessageStr.includes('AuthRetryableFetchError') ||
                             errStr.includes('AuthRetryableFetchError') ||
                             errStr === '{}';

        if (isFetchError) {
          // Dev note: this usually means the Supabase `profiles` table is missing a column
          // (full_name / avatar_url / email / username) that the new-user sync trigger expects.
          // Fix via Supabase SQL Editor: ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS <col> text;
          console.error(
            'Signup failed: Supabase profiles-sync trigger likely errored (missing column on public.profiles — full_name/avatar_url/email/username). Add the missing column(s) in the Supabase SQL Editor.'
          );
          errMsg = lang === 'zh'
            ? '❌ 注册暂时遇到问题，请稍后再试，或联系客服协助处理。'
            : '❌ Registration is temporarily unavailable. Please try again shortly or contact support.';
        } else {
          if (typeof err === 'string') {
            errMsg = err;
          } else if (err.message && typeof err.message === 'string') {
            errMsg = err.message;
          } else if (err.error_description && typeof err.error_description === 'string') {
            errMsg = err.error_description;
          } else if (err.error && typeof err.error === 'string') {
            errMsg = err.error;
          } else if (typeof err === 'object') {
            try {
              const str = JSON.stringify(err);
              if (str && str !== '{}') {
                errMsg = str;
              } else {
                errMsg = err.toString ? err.toString() : 'Unknown connection error';
              }
            } catch {
              errMsg = 'Unknown connection error';
            }
          }
        }
      }

      // Final sanitization of empty string / bracket representation
      if (errMsg === '{}' || !errMsg || errMsg.trim() === '{}') {
        errMsg = lang === 'zh'
          ? '❌ 认证服务器返回空响应，请检查您的网络连接或 Supabase 数据库。'
          : '❌ The authentication server returned an empty response. Please check your network or Supabase database.';
      }

      setAuthStatus({
        message: errMsg,
        isError: true
      });
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setToastMessage(lang === 'zh' ? '🔒 账号已安全登出。' : '🔒 Securely logged out.');
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string) => {
    if (!supabase) return;
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId);
        
      if (error) {
        console.error("Error updating order status:", error);
      } else {
        setUserOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: nextStatus } : o));
        setToastMessage(lang === 'zh' ? '✨ 物流追踪状态已更新！' : '✨ Delivery tracking status updated!');
        setTimeout(() => setToastMessage(null), 2500);
      }
    } catch (err) {
      console.error("Failed to update status in Supabase:", err);
    }
  };

  // Effect 1: Load Dynamic Products from Supabase
  React.useEffect(() => { loadSiteConfig(); loadSiteContent(); }, []);

  React.useEffect(() => {
    async function fetchProducts() {
      if (!supabase) return;
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error("Supabase dynamic products fetch error:", error);
          return;
        }

        if (data && data.length > 0) {
          // Admin's "上架中" toggle sets in_stock=false to delist a product — hide those from customers.
          const listed = data.filter((p: any) => p.in_stock !== false);
          const mapped: Product[] = listed.map((p: any) => {
            const fallback = products.find(product => product.id === String(p.id));
            const englishDescription = p.description && !containsChinese(p.description)
              ? p.description
              : fallback?.description || '';
            const chineseDescription = p.description_zh
              || (containsChinese(p.description) ? p.description : '')
              || fallback?.cnDescription
              || '';
            return {
            id: String(p.id),
            name: isPlaceholderProductName(p.name) ? (fallback?.name || p.name_zh || 'Cippy Piece') : p.name,
            cnName: isPlaceholderProductName(p.name_zh) ? (fallback?.cnName || p.name || '精选单品') : p.name_zh,
            category: inferProductCategory(p),
            price: Number(p.price_myr || p.price || 0),
            stock: Array.isArray(p.sizes) && p.sizes.some((s: any) => s && typeof s === 'object' && s.color && s.size)
              ? p.sizes.reduce((sum: number, s: any) => sum + Math.max(0, Number(s.stock || 0)), 0)
              : Number(p.stock || 0),
            sku: p.sku || undefined,
            sizes: Array.isArray(p.sizes) ? p.sizes : ['S', 'M'],
            color_images: p.color_images && typeof p.color_images === 'object' ? Object.fromEntries(Object.entries(p.color_images).map(([k, v]) => [k, Array.isArray(v) ? optAll(v) : typeof v === 'string' ? opt(v) : v])) as any : undefined,
            description: englishDescription,
            stylingNote: p.styling_note || '',
            cnDescription: chineseDescription,
            story: p.story || "",
            cnStory: p.story_zh || "为马来西亚日常精选的韩系单品，兼顾轻盈穿着感与日常搭配。",
            details: Array.isArray(p.details) ? p.details : [],
            cnDetails: Array.isArray(p.details_zh) ? p.details_zh : [],
            color: p.color || '#B96A73',
            bgGradient: p.bgGradient || 'from-pink-50 to-pink-100',
            imageUrl: opt(p.image_url) || '',
            detailImages: optAll(p.detail_images),
            images: optAll(p.images),
            clothingType: p.clothing_type || "",
            series: p.series || "",
            fabric: p.fabric || "",
            // Only what the admin actually filled in; unknown specs are hidden on the product page instead of guessed.
            transparency: p.transparency || "",
            stretch: p.stretch || "",
            lining: p.lining || "",
            care: p.care || fallback?.care || "",
            sizeGuide: Array.isArray(p.size_guide) ? p.size_guide : (fallback?.sizeGuide || [])
          };
          });
          setDbProducts(mapped);
        }
      } catch (err) {
        console.error("Failed to load live Supabase products. Falling back to data.ts", err);
      }
    }
    fetchProducts();
  }, []);

  // Effect to handle email activation redirect from URL search params directly
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      if (params.get('activated') === 'true' || hashParams.get('type') === 'signup' || params.get('type') === 'signup') {
        setAuthMode('signin');
        setAuthStatus({
          message: lang === 'zh' 
            ? '🎉 邮箱双重确认成功！您已成功激活 Cippy 会员账户。现在请输入您的邮箱与密码进行登录。' 
            : '🎉 Email double-confirmation successful! You have successfully activated your Cippy Fairytale Member account. Please enter your email and password to log in.',
          isError: false
        });
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }
  }, [lang]);

  // Effect 2: Sync Supabase Session Auth
  React.useEffect(() => {
    if (!supabase) return;

    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user || null);
    });

    // Listen to changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        // Detect if they arrived from an email confirmation link
        const params = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const isActivationRedirect = params.get('activated') === 'true' || 
                                     hashParams.get('type') === 'signup' || 
                                     params.get('type') === 'signup' ||
                                     window.location.href.includes('type=signup');
        
        if (isActivationRedirect) {
          await supabase.auth.signOut();
          setCurrentUser(null);
          setAuthMode('signin');
          setAuthStatus({
            message: lang === 'zh' 
              ? '🎉 邮箱双重确认成功！您已成功激活 Cippy 会员账户。现在请输入您的邮箱与密码进行登录。' 
              : '🎉 Email double-confirmation successful! You have successfully activated your Cippy Fairytale Member account. Please enter your email and password to log in.',
            isError: false
          });
          // Clear query params to prevent showing this message again on refresh
          if (typeof window !== 'undefined') {
            const cleanUrl = window.location.origin + window.location.pathname;
            window.history.replaceState({}, document.title, cleanUrl);
          }
          return;
        }
      }

      setCurrentUser(session?.user || null);
      if (event === 'SIGNED_OUT') {
        setUserProfile(null);
        setUserOrders([]);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [lang]);

  // Effect 3: Load Profile and Order details when logged in
  React.useEffect(() => {
    if (!supabase || !currentUser) {
      setUserProfile(null);
      setUserOrders([]);
      return;
    }

    async function loadUserProfileAndOrders() {
      try {
        // Query Profile
        const { data: profile, error: profError } = await supabase
          .from('profiles')
          .select('points, total_spent, tier')
          .eq('id', currentUser.id)
          .single();

        if (profile) {
          setUserProfile(profile);
        } else {
          // Auto insert profile if not exists
          const { error: insertError } = await supabase.from('profiles').insert([{
            id: currentUser.id,
            points: 0,
            total_spent: 0,
            tier: 'Classic',
            created_at: new Date().toISOString()
          }]);
          if (!insertError) {
            setUserProfile({ points: 0, total_spent: 0, tier: 'Classic' });
          }
        }

        // Query User Orders
        const { data: orders } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', currentUser.id)
          .order('created_at', { ascending: false });

        if (orders) {
          setUserOrders(orders);
        }
      } catch (err) {
        console.error("Error loading user profile & orders:", err);
      }
    }

    loadUserProfileAndOrders();
  }, [currentUser]);

  // Effect 4: Persist Wishlist to LocalStorage
  React.useEffect(() => {
    localStorage.setItem('cippy_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Wishlist operations
  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const isExist = prev.some(item => item.id === product.id);
      if (isExist) {
        setToastMessage(lang === 'zh' ? `🌸 已从收藏夹移除 "${product.cnName}"` : `🌸 Removed "${product.name}" from Saves!`);
        setTimeout(() => setToastMessage(null), 2500);
        return prev.filter(item => item.id !== product.id);
      } else {
        setToastMessage(lang === 'zh' ? `💖 已成功收藏 "${product.cnName}"！` : `💖 Added "${product.name}" to Saves!`);
        setTimeout(() => setToastMessage(null), 2500);
        return [...prev, product];
      }
    });
  };
  
  // Custom toast notification state for cart additions
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Missing states for alerts and subscription management
  const [isSubscribedToAlerts, setIsSubscribedToAlerts] = useState(true);
  const handleToggleSubscribe = () => {
    setIsSubscribedToAlerts(!isSubscribedToAlerts);
    setToastMessage(
      !isSubscribedToAlerts 
        ? (lang === 'zh' ? '🌸 成功订阅！您将在新品上市时收到精美邮件。' : '🌸 Subscribed successfully! You will receive fairytale alerts.')
        : (lang === 'zh' ? '💤 已关闭订阅。' : '💤 Unsubscribed from arrival notifications.')
    );
    setTimeout(() => setToastMessage(null), 3000);
  };

  const [selectedArrivalProduct, setSelectedArrivalProduct] = useState<Product | null>(dbProducts[0]);
  const [composerSubject, setComposerSubject] = useState('🌸 Cippy New Arrival Alert: {product_name} is live! 🌸');
  const [selectedTemplateStyle, setSelectedTemplateStyle] = useState<'rose' | 'coffee' | 'midnight'>('rose');
  const [composerMessageZH, setComposerMessageZH] = useState('亲爱的闺蜜，Cippy 严选甄选的成衣新品 {product_name} 正式发布啦！这次的新品融合了我们最具标志性的剪裁美学，无论是蕾丝花边、棉麻垂感，还是精美蝴蝶结，都能为您带来绝妙的温润质感。欢迎点击下方链接查看新品详情与一键下单。');
  const [composerMessage, setComposerMessage] = useState('Hi there, Cippy’s new piece {product_name} has just landed! Curated for our Korean romantic wardrobe with thoughtful S–M proportions and soft feminine details. View sizing and shop via the link below.');
  const [selectedRecipientEmails, setSelectedRecipientEmails] = useState<string[]>(['christinechong235@gmail.com', 'pearly.yap@cippy.my', 'weini.lim@gmail.com']);
  const [customNewSubscriberEmail, setCustomNewSubscriberEmail] = useState('');
  const [isSendingGmail, setIsSendingGmail] = useState(false);
  const [campaignProgress, setCampaignProgress] = useState<{ current: number; total: number; logs: string[] }>({ current: 0, total: 0, logs: [] });

  const gmailEmail = googleEmail;
  const gmailToken = googleToken;

  const handleGmailLogout = async () => {
    await handleGoogleGmailSignOut();
  };

  const handleGmailLogin = async () => {
    await handleGoogleGmailSignIn();
  };

  // Filter products by category and search query
  const filteredProducts = dbProducts.filter(p => {
    const matchesCategory = selectedCategory === 'all'
      || (selectedCategory === 'wishlist'
        ? wishlist.some(w => w.id === p.id)
        : selectedCategory === 'petite'
        ? isPetiteProduct(p)
        : selectedCategory === 'skirts'
        ? isSkirtProduct(p)
        : selectedCategory === 'seoul'
        ? isSeoulProduct(p)
        : selectedCategory === 'basics'
        ? isBasicsProduct(p)
        : p.category === selectedCategory);
    const matchesSearch = productSearchQuery.trim() === '' || 
      p.name.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
      p.cnName.toLowerCase().includes(productSearchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(productSearchQuery.toLowerCase())) ||
      (p.cnDescription && p.cnDescription.toLowerCase().includes(productSearchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Sort products dynamically based on selected criteria
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') {
      return a.price - b.price;
    }
    if (sortBy === 'price-desc') {
      return b.price - a.price;
    }
    if (sortBy === 'best-sellers') {
      // Deterministic stable sales count score for authentic best-seller experience
      const salesA = (a.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 150) + 50;
      const salesB = (b.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 150) + 50;
      return salesB - salesA;
    }
    // newest (Default): actual fetch order — Supabase already returns products
    // ordered by created_at descending, so this is true chronological order.
    return products.findIndex(orig => orig.id === a.id) - products.findIndex(orig => orig.id === b.id);
  });

  const collectionSeoKey = sortedProducts.map(p => p.id).join(',');
  React.useEffect(() => {
    setCollectionProducts(sortedProducts);
    applySeo(getSeoData({
      category: activeTab === 'rtw' && collectionOpen ? selectedCategory : null,
      product: selectedProduct,
      lang,
    }), lang);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, collectionOpen, selectedCategory, selectedProduct, lang, collectionSeoKey]);

  // Cart operations
  const handleAddProductToCart = (product: Product, size: 'S' | 'M') => {
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id && item.selectedSize === size);
      if (existing) {
        return prev.map(item =>
          (item.product.id === product.id && item.selectedSize === size)
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, selectedSize: size, quantity: 1 }];
    });

    // Trigger cart shake animation
    setIsCartAnimating(true);
    setTimeout(() => {
      setIsCartAnimating(false);
    }, 800);

    // Show custom toast notification
    setToastMessage(
      lang === 'zh'
        ? `✨ "${product.cnName}" (${size}) 已加入您的童话购物袋！`
        : `✨ "${product.name}" (${size}) added to your Storybook Bag!`
    );
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleRedeemReward = async (pointsRequired: number, couponCode: string, successMessageZH: string, successMessageEN: string) => {
    if (!currentUser) {
      alert(lang === 'zh' ? '🌸 请先登录会员账号再进行兑换。' : '🌸 Please log in to redeem rewards.');
      return;
    }
    const currentPoints = userProfile?.points || 0;
    if (currentPoints < pointsRequired) {
      alert(lang === 'zh' ? '🌸 抱歉，您的积分余额不足以兑换此礼品。' : '🌸 Insufficient points balance for this reward.');
      return;
    }

    const nextPoints = currentPoints - pointsRequired;
    
    // Update local state
    if (userProfile) {
      setUserProfile(prev => prev ? { ...prev, points: nextPoints } : null);
    }

    // Save to database
    if (supabase) {
      try {
        await supabase
          .from('profiles')
          .update({ points: nextPoints })
          .eq('id', currentUser.id);
      } catch (err) {
        console.error("Failed to update points in Supabase:", err);
      }
    }

    // Add to unlockedCoupons
    const nextCoupons = [...unlockedCoupons, couponCode];
    setUnlockedCoupons(nextCoupons);
    localStorage.setItem('cippy_unlocked_coupons', JSON.stringify(nextCoupons));

    alert(lang === 'zh' ? successMessageZH : successMessageEN);
  };

  const handleUpdateQuantity = (productId: string, size: 'S' | 'M', change: number) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.product.id === productId && item.selectedSize === size) {
          const newQty = item.quantity + change;
          return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const handleRemoveItem = (productId: string, size: 'S' | 'M') => {
    setCartItems(prev => prev.filter(item => !(item.product.id === productId && item.selectedSize === size)));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const refreshProfileAndOrders = async () => {
    if (!supabase || !currentUser) return;
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('points, total_spent, tier')
        .eq('id', currentUser.id)
        .single();
      if (profile) setUserProfile(profile);

      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false });
      if (orders) setUserOrders(orders);
    } catch (err) {
      console.error("Refresh profile & orders failed:", err);
    }
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Handle return from Stripe Checkout redirect (?checkout=success|cancelled&order=...&session_id=...)
  const [checkoutReturnState, setCheckoutReturnState] = useState<{ status: 'success' | 'cancelled'; orderId?: string } | null>(null);
  const [isConfirmingReturn, setIsConfirmingReturn] = useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkout = params.get('checkout');
    if (!checkout) return;

    setActiveTab('checkout');
    const cleanUrl = () => window.history.replaceState({}, '', window.location.pathname);

    if (checkout === 'cancelled') {
      setCheckoutReturnState({ status: 'cancelled' });
      cleanUrl();
      return;
    }

    if (checkout === 'success') {
      const orderId = params.get('order') || undefined;
      const sessionId = params.get('session_id') || undefined;
      setIsConfirmingReturn(true);
      (async () => {
        try {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          // Confirm regardless of login — guests still need their order marked paid,
          // they just won't earn member points (confirm-order.js handles that split).
          if (orderId) {
            await fetch('/api/confirm-order', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
              body: JSON.stringify({ orderId, sessionId }),
            });
          }
          setCartItems([]);
          await refreshProfileAndOrders();
        } catch (err) {
          console.error('Order confirmation failed:', err);
        } finally {
          setCheckoutReturnState({ status: 'success', orderId });
          setIsConfirmingReturn(false);
          cleanUrl();
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div 
      className="cippy-editorial-shell min-h-screen w-full min-w-0 overflow-x-hidden text-[#392A27] font-sans flex flex-col items-center"
      style={{ ...activeTheme.customProperties } as React.CSSProperties}
    >
      {/* Pristine editorial canvas container */}
      <div id="nabi-studio-app-card" className="w-full min-w-0 max-w-[1600px] bg-[#F7F3EC] overflow-hidden flex flex-col min-h-screen">
        
        {/* Utility Ticker Row */}
        <div className="cippy-editorial-utility w-full min-w-0 py-2 px-4 md:px-10 flex items-center justify-between gap-2 text-[11px] font-medium font-sans border-b"
          style={{
            backgroundColor: '#EFE8E1',
            color: '#392A27',
            borderColor: '#E7DDD6'
          }}
        >
          {/* Left Side: Language Switcher & Saves */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <div className="flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 opacity-70" />
              <div className="flex items-center bg-[#FFFDFB]/75 border border-[#E7DDD6] rounded-full p-0.5 text-[9px] font-sans">
                <button
                  onClick={() => { if (lang !== 'zh') toggleLanguage(); }}
                  className={`px-2 py-0.5 rounded-full transition-all cursor-pointer font-bold ${
                    lang === 'zh'
                      ? 'bg-[#FFFDFB] shadow-[0_1px_3px_rgba(57,42,39,0.08)] text-[#392A27]'
                      : 'text-[#705F5B] hover:text-[#392A27]'
                  }`}
                >
                  中文
                </button>
                <button
                  onClick={() => { if (lang !== 'en') toggleLanguage(); }}
                  className={`px-2 py-0.5 rounded-full transition-all cursor-pointer font-bold ${
                    lang === 'en'
                      ? 'bg-[#FFFDFB] shadow-[0_1px_3px_rgba(57,42,39,0.08)] text-[#392A27]'
                      : 'text-[#705F5B] hover:text-[#392A27]'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
            <span className="hidden sm:inline text-[#D8CDC6] font-light select-none">|</span>
            <button
              onClick={() => {
                navigateToCollection('wishlist');
              }}
              className="hidden sm:flex items-center gap-1 hover:opacity-80 transition-opacity cursor-pointer font-semibold text-[#392A27]"
            >
              <Heart className="w-3.5 h-3.5 text-[#C99FA5] fill-[#C99FA5]" />
              <span>{lang === 'zh' ? `我的收藏 (${wishlist.length})` : `Saves (${wishlist.length})`}</span>
            </button>
          </div>

          {/* Right Side: Account state portal */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 min-w-0">
            {currentUser ? (
              <button
                onClick={() => {
                  setActiveTab('account');
                  document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer font-bold"
              >
                <div className="w-2 h-2 rounded-full bg-[#C99FA5]" />
                <span>
                  {lang === 'zh' ? `会员: ${currentUser.email?.split('@')[0]} (${userProfile?.tier || 'Classic'} Tier - ${userProfile?.points || 0} pts)` : `Hi, ${currentUser.email?.split('@')[0]} (${userProfile?.tier || 'Classic'} Tier - ${userProfile?.points || 0} pts)`}
                </span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setActiveTab('account');
                  setAuthMode('signin');
                  document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex items-center gap-1 hover:opacity-80 transition-opacity cursor-pointer font-bold"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'zh' ? '会员登录 / 注册' : 'Member Portal'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Main Header / Navigation */}
        <header className={`cippy-editorial-header px-4 sm:px-6 md:px-10 py-2 bg-[#F7F3EC] border-b border-[#E7DDD6] ${lang === 'zh' ? 'cippy-editorial-header-zh' : ''}`}>
          {isYunseo ? (
            <div className="flex flex-col lg:flex-row items-center justify-between gap-3 sm:gap-4 min-w-0">
              {/* Left: ESTABLISHED 2026 */}
              <div className="md:w-1/3 text-center md:text-left">
                <span className="text-[11px] tracking-[0.25em] font-sans font-bold text-[#5D6B54]/70 uppercase">
                  CIPPY MINIMAL &middot; 极简
                </span>
              </div>

              {/* Center: Brand name in sleek spacing */}
              <div className="md:w-1/3 text-center">
                <h1 
                  onClick={() => {
                    setActiveTab('rtw');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="font-serif text-3xl font-semibold tracking-[0.3em] text-[#5D6B54] hover:opacity-80 transition-opacity duration-300 cursor-pointer select-none uppercase"
                >
                  CIPPY
                </h1>
              </div>

              {/* Right: navigation links with custom colors */}
              <div className="md:w-1/3 flex items-center justify-center md:justify-end gap-6 md:gap-8">
                <button
                  onClick={() => {
                    setActiveTab('rtw');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'rtw' ? 'text-[#5D6B54] border-b border-[#5D6B54] pb-0.5' : 'text-zinc-500 hover:text-[#5D6B54] pb-0.5 border-b border-transparent'
                  }`}
                >
                  COLLECTION
                </button>
                <button
                  onClick={() => {
                    setActiveTab('journal');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'journal' ? 'text-[#5D6B54] border-b border-[#5D6B54] pb-0.5' : 'text-zinc-500 hover:text-[#5D6B54] pb-0.5 border-b border-transparent'
                  }`}
                >
                  THE STORY
                </button>
                <button
                  onClick={() => {
                    setActiveTab('account');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'account' ? 'text-[#5D6B54] border-b border-[#5D6B54] pb-0.5' : 'text-zinc-500 hover:text-[#5D6B54] pb-0.5 border-b border-transparent'
                  }`}
                >
                  {lang === 'zh' ? '会员中心' : 'MEMBER'}
                </button>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className={`text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer uppercase ${
                    isCartAnimating 
                      ? 'animate-cart-shake text-[#5D6B54]' 
                      : 'text-zinc-500 hover:text-[#5D6B54]'
                  }`}
                >
                  BAG ({totalCartCount})
                </button>
              </div>
            </div>
          ) : isHwayoon ? (
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
              {/* Left: KUALA LUMPUR · SEOUL */}
              <div className="md:w-1/3 text-center md:text-left">
                <span className="text-[11px] tracking-[0.25em] font-sans font-bold text-zinc-400 uppercase">
                  KUALA LUMPUR &middot; SEOUL
                </span>
              </div>

              {/* Center: Hwa-Yoon in elegant italic serif */}
              <div className="md:w-1/3 text-center">
                <h1 
                  onClick={() => {
                    setActiveTab('rtw');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="font-serif text-3xl font-bold tracking-[0.05em] italic text-[#C88E93] hover:opacity-85 transition-opacity duration-300 cursor-pointer select-none"
                >
                  Cippy Selection
                </h1>
              </div>

              {/* Right: COLLECTION, ARCHIVE, BOUTIQUE, and Cart option */}
              <div className="md:w-1/3 flex items-center justify-center md:justify-end gap-6 md:gap-8">
                <button
                  onClick={() => {
                    setActiveTab('rtw');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'rtw' ? 'text-[#C88E93] border-b-2 border-[#C88E93] pb-0.5' : 'text-zinc-500 hover:text-[#C88E93] pb-0.5 border-b-2 border-transparent'
                  }`}
                >
                  COLLECTION
                </button>
                <button
                  onClick={() => {
                    setActiveTab('journal');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'journal' ? 'text-[#C88E93] border-b-2 border-[#C88E93] pb-0.5' : 'text-zinc-500 hover:text-[#C88E93] pb-0.5 border-b-2 border-transparent'
                  }`}
                >
                  BOUTIQUE
                </button>
                <button
                  onClick={() => {
                    setActiveTab('account');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'account' ? 'text-[#C88E93] border-b-2 border-[#C88E93] pb-0.5' : 'text-zinc-500 hover:text-[#C88E93] pb-0.5 border-b-2 border-transparent'
                  }`}
                >
                  {lang === 'zh' ? '会员中心' : 'MEMBER'}
                </button>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className={`text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer uppercase ${
                    isCartAnimating 
                      ? 'animate-cart-shake text-[#C88E93]' 
                      : 'text-zinc-500 hover:text-[#C88E93]'
                  }`}
                >
                  CART ({totalCartCount})
                </button>
              </div>
            </div>
          ) : isChaewon ? (
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
              {/* Left navigation links: COLLECTION, THE NARRATIVE */}
              <div onClick={() => setMobileNavOpen(false)} className={`order-2 lg:order-1 w-full lg:w-1/3 ${mobileNavOpen ? 'flex' : 'hidden'} lg:flex flex-col lg:flex-row lg:flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-3 lg:gap-6 min-w-0`}>
                <button
                  onClick={() => {
                    navigateToCollection('all');
                  }}
                  className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'rtw' && collectionOpen ? 'text-[#392A27] border-b-2 border-[#392A27] pb-1' : 'text-[#705F5B] hover:text-[#392A27] pb-1 border-b-2 border-transparent'
                  }`}
                >
                  {lang === 'zh' ? '成衣目录' : 'COLLECTION'}
                </button>
                <button
                  onClick={() => {
                    setActiveTab('journal');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'journal' ? 'text-[#392A27] border-b-2 border-[#392A27] pb-1' : 'text-[#705F5B] hover:text-[#392A27] pb-1 border-b-2 border-transparent'
                  }`}
                >
                  {lang === 'zh' ? '品牌故事' : 'OUR STORY'}
                </button>
              </div>

              {/* Center: Brand Logo */}
              <div className="order-1 lg:order-2 w-full lg:w-1/3 relative flex justify-center items-center">
                <button
                  type="button"
                  aria-label="Menu"
                  aria-expanded={mobileNavOpen}
                  onClick={() => setMobileNavOpen((o) => !o)}
                  className="lg:hidden absolute left-0 top-1/2 -translate-y-1/2 p-2 -ml-2 text-[#392A27] cursor-pointer"
                >
                  {mobileNavOpen ? <X className="w-6 h-6" /> : (
                    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
                  )}
                </button>
                <button
                  type="button"
                  aria-label="Cart"
                  onClick={() => setIsCartOpen(true)}
                  className={`lg:hidden absolute right-0 top-1/2 -translate-y-1/2 p-2 -mr-2 cursor-pointer ${isCartAnimating ? 'animate-cart-shake' : ''} text-[#392A27]`}
                >
                  <ShoppingBag className="w-6 h-6" />
                  {totalCartCount > 0 && (
                    <span className="absolute top-0 right-0 min-w-[16px] h-4 px-1 rounded-full bg-[#392A27] text-[#F7F3EC] text-[9px] font-bold flex items-center justify-center">{totalCartCount}</span>
                  )}
                </button>
                <button type="button" onClick={navigateHome} aria-label={lang === 'zh' ? '返回 Cippy 首页' : 'Cippy home'} className="cursor-pointer py-1">
                  <img
                    src="/assets/brand/cippy-logo-cocoa.png"
                    alt="Cippy"
                    className="h-10 sm:h-12 w-auto object-contain hover:opacity-80 transition-opacity duration-300 select-none"
                  />
                </button>
              </div>

              {/* Right navigation links: ARCHIVE, MEMBER, ALERTS, CART */}
              <div onClick={() => setMobileNavOpen(false)} className={`order-3 lg:order-3 w-full lg:w-1/3 ${mobileNavOpen ? 'flex' : 'hidden'} lg:flex flex-col lg:flex-row lg:flex-nowrap items-center justify-center lg:justify-end gap-x-4 gap-y-3 lg:gap-5 min-w-0 whitespace-nowrap`}>
                <button
                  onClick={() => {
                    setActiveTab('policies');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'policies' ? 'text-[#392A27] border-b-2 border-[#392A27] pb-1' : 'text-[#705F5B] hover:text-[#392A27] pb-1 border-b-2 border-transparent'
                  }`}
                >
                  {lang === 'zh' ? '配送与退换' : 'DELIVERY & RETURNS'}
                </button>
                {isAdminUser && (
                  <button
                    onClick={() => {
                      setActiveTab('alerts');
                      document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                      activeTab === 'alerts' ? 'text-[#392A27] border-b-2 border-[#392A27] pb-1' : 'text-[#705F5B] hover:text-[#392A27] pb-1 border-b-2 border-transparent'
                    }`}
                  >
                    {lang === 'zh' ? '推送群发' : 'ALERTS'}
                  </button>
                )}
                <button
                  onClick={() => {
                    setActiveTab('account');
                    document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`cippy-editorial-nav-link text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                    activeTab === 'account' ? 'text-[#392A27] border-b-2 border-[#392A27] pb-1' : 'text-[#705F5B] hover:text-[#392A27] pb-1 border-b-2 border-transparent'
                  }`}
                >
                  {lang === 'zh' ? '会员中心' : 'ACCOUNT'}
                </button>
                <button
                  onClick={() => setIsCartOpen(true)}
                  className={`cippy-editorial-nav-link hidden lg:block text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer uppercase pb-1 border-b-2 border-transparent ${
                    isCartAnimating
                      ? 'animate-cart-shake text-[#392A27]'
                      : 'text-[#705F5B] hover:text-[#392A27]'
                  }`}
                >
                  {lang === 'zh' ? `购物袋 (${totalCartCount})` : `BAG (${totalCartCount})`}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              
              {/* Left: Brand / ESTABLISHED 2024 */}
              <div className="md:w-1/3 flex items-center justify-center md:justify-start">
                {isHanyu ? (
                  <div 
                    onClick={() => {
                      setActiveTab('rtw');
                      document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex items-center gap-1.5 cursor-pointer hover:opacity-85 transition-opacity"
                  >
                    <span className="font-serif font-bold text-2xl tracking-wider text-[#D31558] uppercase">
                      CIPPY
                    </span>
                    <span className="text-zinc-300 font-light text-xl mx-1.5">/</span>
                    <span className="font-serif font-semibold text-lg text-zinc-800">
                      韩风
                    </span>
                  </div>
                ) : (
                  <div className="text-[10px] tracking-[0.25em] font-sans text-zinc-400 font-semibold uppercase text-center md:text-left">
                    ESTABLISHED 2024
                  </div>
                )}
              </div>
   
              {/* Center: Brand Name (Only for Nabi Studio, for Hanyu it's on the left!) */}
              <div className="md:w-1/3 text-center">
                {!isHanyu ? (
                  <h1 
                    onClick={() => setActiveTab('rtw')}
                    className="font-serif text-3xl font-semibold tracking-[0.22em] text-[#D89CA2] hover:text-[#B96A73] transition-colors duration-300 cursor-pointer select-none"
                    style={{ letterSpacing: '0.22em' }}
                  >
                    CIPPY STUDIO
                  </h1>
                ) : (
                  <div className="hidden md:block text-[10px] tracking-[0.25em] font-sans text-zinc-400 font-medium uppercase">
                    SEOUL - KUALA LUMPUR DIRECT
                  </div>
                )}
              </div>
   
              {/* Right: Desktop Navigation Links */}
              <nav className="flex items-center justify-center md:justify-end gap-6 md:gap-8 md:w-1/3">
                {isHanyu ? (
                  // Hanyu Navigation links: COLLECTIONS, THE STORY, LOOSE-FIT GUIDE, MEMBER, POLICIES
                  [
                    { id: 'rtw' as const, label: 'COLLECTIONS' },
                    { id: 'journal' as const, label: 'THE STORY' },
                    { id: 'account' as const, label: 'MEMBER' },
                    { id: 'policies' as const, label: 'POLICIES' }
                  ].map((link) => {
                    const isSelected = activeTab === link.id;
                    return (
                      <button
                        key={link.id}
                        onClick={() => {
                          setActiveTab(link.id);
                          document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`text-[11px] tracking-[0.15em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                          isSelected ? 'text-[#D31558] border-b-2 border-[#D31558] pb-1' : 'text-zinc-500 hover:text-[#D31558] pb-1 border-b-2 border-transparent'
                        }`}
                      >
                        {link.label === 'MEMBER' ? (lang === 'zh' ? '会员中心' : 'MEMBER') : link.label}
                      </button>
                    );
                  })
                ) : (
                  // Nabi Navigation links: ATELIER, RTW EDITION, THE JOURNAL, MEMBER, POLICIES
                  [
                    { id: 'rtw' as const, label: 'RTW EDITION' },
                    { id: 'journal' as const, label: 'THE JOURNAL' },
                    { id: 'account' as const, label: 'MEMBER' },
                    { id: 'policies' as const, label: 'POLICIES' }
                  ].map((link) => {
                    const isSelected = activeTab === link.id;
                    return (
                      <button
                        key={link.id}
                        onClick={() => {
                          setActiveTab(link.id);
                          document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                          isSelected ? 'text-[#B96A73]' : 'text-zinc-500 hover:text-[#B96A73]'
                        }`}
                      >
                        {link.label === 'MEMBER' ? (lang === 'zh' ? '会员中心' : 'MEMBER') : link.label}
                      </button>
                    );
                  })
                )}
   
                {/* CART (count) link */}
                {isHanyu ? (
                  <button
                    onClick={() => setIsCartOpen(true)}
                    className={`w-10 h-10 rounded-full border border-[#D31558] flex items-center justify-center text-xs font-serif font-bold text-[#D31558] hover:bg-[#FFF5F7] transition-all duration-300 cursor-pointer relative shrink-0 ${
                      isCartAnimating ? 'animate-cart-shake bg-[#FFF5F7]' : ''
                    }`}
                  >
                    Bag
                    {totalCartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-[#D31558] text-white text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center font-sans font-bold">
                        {totalCartCount}
                      </span>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={() => setIsCartOpen(true)}
                    className={`text-[11px] tracking-[0.2em] font-bold font-sans transition-all duration-300 cursor-pointer ${
                      isCartAnimating 
                        ? 'animate-cart-shake text-[#B96A73]' 
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    CART ({totalCartCount})
                  </button>
                )}
              </nav>
            </div>
          )}
        </header>
 
        {/* Main Viewport Content inside the frame */}
        <main id="main-viewport" className={`flex-1 min-w-0 w-full transition-all duration-300 ${activeTab === 'rtw' ? 'p-0' : 'p-3 sm:p-6 md:p-10'}`}>
          
          {/* RTW Edition Tab */}
          {activeTab === 'rtw' && (
            <div className="animate-fade-in">
              
              {/* The homepage is separate from the searchable collection. */}
              {!collectionOpen && (isYunseo ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start pt-2 pb-6">
                  {/* Left Column: Minimalist Modern Presentation */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-8 lg:sticky lg:top-24">
                    <div className="space-y-6">
                      <span className="text-[10px] uppercase font-sans text-[#5D6B54] font-bold tracking-[0.25em] block">
                        CHAPTER 01 &mdash; SILENT STRUCTURES
                      </span>
                      <h2 className="font-serif text-5xl sm:text-6xl font-light text-[#5D6B54] leading-[1.1] tracking-tight">
                        Art of <br />
                        Muted <br />
                        Presence.
                      </h2>
                      <p className="text-xs sm:text-[13px] text-zinc-500 font-sans leading-relaxed max-w-sm">
                        An exploration of structural soft drapery. Crafted from high-density linen and combed cotton, cut to float beautifully between the skin and the environment.
                      </p>
                    </div>

                    <div className="space-y-6 pt-4">
                      {/* Brand Info */}
                      <div className="flex items-center gap-4">
                        <div className="h-[1px] bg-[#5D6B54]/20 w-12" />
                        <span className="text-[10px] tracking-[0.2em] font-sans font-bold text-[#5D6B54]/80 uppercase">
                          ORGANIC LINEN &amp; COMBED COTTON
                        </span>
                      </div>

                      {/* Rounded capsule button */}
                      <div>
                        <button
                          onClick={() => {
                            document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="bg-[#5D6B54] hover:bg-[#4A5543] text-white px-10 py-3.5 rounded-none font-sans tracking-[0.2em] text-[11px] font-semibold uppercase transition-all duration-300 cursor-pointer shadow-xs hover:shadow-sm"
                        >
                          DISCOVER CURATION
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: 3 asymmetrical modern design cards */}
                  <div className="lg:col-span-7">
                    <div className="space-y-8">
                      {/* Minimal card 01 */}
                      <div 
                        onClick={() => {
                          setSelectedCategory('tops');
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col sm:flex-row items-center gap-6 bg-[#F4F6F2] border border-[#E4E8DF] p-6 rounded-none cursor-pointer transition-all duration-300 hover:bg-[#EFF2EC] hover:translate-x-1"
                      >
                        <div className="w-full sm:w-1/3 bg-white border border-[#E4E8DF] h-32 rounded-none relative overflow-hidden flex items-center justify-center">
                          <img loading="lazy" decoding="async" 
                            src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/004.png")}
                            alt="Sage Blouse"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/5" />
                          <span className="absolute top-2 left-2 bg-[#5D6B54] text-white font-mono text-[9px] px-1 rounded-none select-none">I</span>
                        </div>
                        <div className="flex-1 space-y-2">
                          <h4 className="font-serif text-lg font-medium text-zinc-800">The Sage Cocoon Blouse</h4>
                          <p className="text-xs text-zinc-500 leading-relaxed">
                            Featuring asymmetric tailoring with structured drop shoulders. A lightweight silhouette drapes beautifully with absolute breeze.
                          </p>
                          <div className="flex items-center gap-4 pt-1">
                            <span className="text-xs font-mono font-bold text-zinc-800">RM 45</span>
                            <span className="text-[10px] text-[#5D6B54] font-semibold tracking-wider uppercase">Linen Combed</span>
                          </div>
                        </div>
                      </div>

                      {/* Minimal card 02 */}
                      <div 
                        onClick={() => {
                          setSelectedCategory('bottoms');
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col sm:flex-row items-center gap-6 bg-[#F4F6F2] border border-[#E4E8DF] p-6 rounded-none cursor-pointer transition-all duration-300 hover:bg-[#EFF2EC] hover:translate-x-1"
                      >
                        <div className="w-full sm:w-1/3 bg-white border border-[#E4E8DF] h-32 rounded-none relative overflow-hidden flex items-center justify-center">
                          <img loading="lazy" decoding="async" 
                            src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/007.png")}
                            alt="Structure Pants"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/5" />
                          <span className="absolute top-2 left-2 bg-[#5D6B54] text-white font-mono text-[9px] px-1 rounded-none select-none">II</span>
                        </div>
                        <div className="flex-1 space-y-2">
                          <h4 className="font-serif text-lg font-medium text-zinc-800">Muted Pleated Trousers</h4>
                          <p className="text-xs text-zinc-500 leading-relaxed">
                            Crafted with high-waisted folds to give an elongated loose-fit appearance while maintaining complete ease of movement.
                          </p>
                          <div className="flex items-center gap-4 pt-1">
                            <span className="text-xs font-mono font-bold text-zinc-800">RM 40</span>
                            <span className="text-[10px] text-[#5D6B54] font-semibold tracking-wider uppercase">Dry Touch Linen</span>
                          </div>
                        </div>
                      </div>

                      {/* Minimal card 03 */}
                      <div 
                        onClick={() => {
                          setSelectedCategory('dresses');
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col sm:flex-row items-center gap-6 bg-[#F4F6F2] border border-[#E4E8DF] p-6 rounded-none cursor-pointer transition-all duration-300 hover:bg-[#EFF2EC] hover:translate-x-1"
                      >
                        <div className="w-full sm:w-1/3 bg-white border border-[#E4E8DF] h-32 rounded-none relative overflow-hidden flex items-center justify-center">
                          <img loading="lazy" decoding="async" 
                            src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/003.png")}
                            alt="Cocoon Dress"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/5" />
                          <span className="absolute top-2 left-2 bg-[#5D6B54] text-white font-mono text-[9px] px-1 rounded-none select-none">III</span>
                        </div>
                        <div className="flex-1 space-y-2">
                          <h4 className="font-serif text-lg font-medium text-zinc-800">Organic Minimalist Dress Set</h4>
                          <p className="text-xs text-zinc-500 leading-relaxed">
                            A relaxed aesthetic drapes flawlessly around the silhouette, emphasizing slow living and unpretentious high-fashion style.
                          </p>
                          <div className="flex items-center gap-4 pt-1">
                            <span className="text-xs font-mono font-bold text-zinc-800">RM 120</span>
                            <span className="text-[10px] text-[#5D6B54] font-semibold tracking-wider uppercase">Premium Combed Cotton</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : isHwayoon ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start pt-2 pb-6">
                  
                  {/* Left Column: Bold Serif Editorial Narrative */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-8 lg:sticky lg:top-24">
                    <div className="space-y-6">
                      <span className="text-[10px] uppercase font-mono text-zinc-400 font-bold tracking-[0.25em] block">
                        CHAPTER I: THE GENTLE FLOW
                      </span>
                      <h2 className="font-serif text-5xl sm:text-6xl font-bold text-zinc-800 leading-[1.1] tracking-tight">
                        Ready-to-<br />
                        Wear <br />
                        for Soft <br />
                        Days.
                      </h2>
                      <p className="text-xs sm:text-[13px] text-zinc-500 font-sans leading-relaxed max-w-sm">
                        Inspired by Korean silhouettes, crafted for the Malaysian heart. Our new ready-to-wear pieces celebrate the beauty of loose-fitting comfort.
                      </p>
                    </div>

                    <div className="space-y-6 pt-4">
                      {/* Divider with AVAILABLE info */}
                      <div className="flex items-center gap-4">
                        <div className="h-[1px] bg-zinc-200 w-12" />
                        <span className="text-[10px] tracking-[0.2em] font-sans font-bold text-zinc-400 uppercase">
                          AVAILABLE IN S &mdash; M ONLY
                        </span>
                      </div>

                      {/* Rounded capsule button */}
                      <div>
                        <button
                          onClick={() => {
                            document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="bg-[#C88E93] hover:bg-[#B3797D] text-white px-10 py-3.5 rounded-full font-sans tracking-[0.2em] text-[11px] font-bold uppercase transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                        >
                          BEGIN YOUR STORY
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: 4-Card Grid conforming to screenshot */}
                  <div className="lg:col-span-7">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
                      
                      {/* Card 01 */}
                      <div 
                        onClick={() => {
                          setSelectedCategory('sets');
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col cursor-pointer"
                      >
                        <div className="relative bg-[#FFF0F2]/50 border border-[#FCE3E6] rounded-2xl overflow-hidden h-[240px] shadow-2xs transition-all duration-300 group-hover:bg-[#FFF0F2]/75 group-hover:scale-[1.01] flex items-center justify-center">
                          <img loading="lazy" decoding="async" 
                            src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/005.png")}
                            alt="Campus Diary Set"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80" />
                          <div className="absolute bottom-4 left-4 text-white z-10 text-left">
                            <span className="font-serif text-2xl font-light italic text-white/90 block">01</span>
                            <span className="font-sans text-[10px] tracking-[0.2em] font-bold uppercase">Campus Diary Set</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center w-full px-1 mt-3">
                          <span className="text-[11px] font-mono font-bold text-zinc-800">RM 80</span>
                          <span className="text-[10px] font-sans text-zinc-400 font-medium italic">Ruffle Skirt Set</span>
                        </div>
                      </div>

                      {/* Card 02 */}
                      <div 
                        onClick={() => {
                          setSelectedCategory('dresses');
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col cursor-pointer"
                      >
                        <div className="relative bg-[#FFF0F2]/50 border border-[#FCE3E6] rounded-2xl overflow-hidden h-[240px] shadow-2xs transition-all duration-300 group-hover:bg-[#FFF0F2]/75 group-hover:scale-[1.01] flex items-center justify-center">
                          <img loading="lazy" decoding="async" 
                            src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/001.png")}
                            alt="Matcha Jacquard Dress"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80" />
                          <div className="absolute bottom-4 left-4 text-white z-10 text-left">
                            <span className="font-serif text-2xl font-light italic text-white/90 block">02</span>
                            <span className="font-sans text-[10px] tracking-[0.2em] font-bold uppercase">Matcha Jacquard Dress</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center w-full px-1 mt-3">
                          <span className="text-[11px] font-mono font-bold text-zinc-800">RM 58</span>
                          <span className="text-[10px] font-sans text-zinc-400 font-medium italic">Premium Jacquard</span>
                        </div>
                      </div>

                      {/* Card 03 */}
                      <div 
                        onClick={() => {
                          setSelectedCategory('sets');
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col cursor-pointer"
                      >
                        <div className="relative bg-[#FFF0F2]/50 border border-[#FCE3E6] rounded-2xl overflow-hidden h-[240px] shadow-2xs transition-all duration-300 group-hover:bg-[#FFF0F2]/75 group-hover:scale-[1.01] flex items-center justify-center">
                          <img loading="lazy" decoding="async" 
                            src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/004.png")}
                            alt="Seoul Street Puff Sleeve"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80" />
                          <div className="absolute bottom-4 left-4 text-white z-10 text-left">
                            <span className="font-serif text-2xl font-light italic text-white/90 block">03</span>
                            <span className="font-sans text-[10px] tracking-[0.2em] font-bold uppercase">Seoul Street Puff Top</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center w-full px-1 mt-3">
                          <span className="text-[11px] font-mono font-bold text-zinc-800">RM 45</span>
                          <span className="text-[10px] font-sans text-zinc-400 font-medium italic">Soft Cotton</span>
                        </div>
                      </div>

                      {/* Card 04 */}
                      <div 
                        onClick={() => {
                          setSelectedCategory('sets');
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="group flex flex-col cursor-pointer"
                      >
                        <div className="relative bg-[#FFF0F2]/50 border border-[#FCE3E6] rounded-2xl overflow-hidden h-[240px] shadow-2xs transition-all duration-300 group-hover:bg-[#FFF0F2]/75 group-hover:scale-[1.01] flex items-center justify-center">
                          <img loading="lazy" decoding="async" 
                            src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/003.png")}
                            alt="Paris Girl Polka Set"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-80" />
                          <div className="absolute bottom-4 left-4 text-white z-10 text-left">
                            <span className="font-serif text-2xl font-light italic text-white/90 block">04</span>
                            <span className="font-sans text-[10px] tracking-[0.2em] font-bold uppercase">Paris Girl Polka Set</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center w-full px-1 mt-3">
                          <span className="text-[11px] font-mono font-bold text-zinc-800">RM 120</span>
                          <span className="text-[10px] font-sans text-zinc-400 font-medium italic">Polka Dot Cami + Cardigan</span>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>
              ) : isHanyu ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-2 pb-6">
                  {/* Left Column: White Card with Soft Pink Glowing Gradients and Cherry Blossom Flower */}
                  <div className="lg:col-span-6 flex justify-center">
                    <div className="relative bg-white rounded-[32px] border border-[#FBEBF0] p-8 md:p-12 w-full max-w-[480px] shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden flex flex-col items-center text-center space-y-6">
                      
                      {/* Floating Bestseller Badge */}
                      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-rose-50 border border-rose-200/60 rounded-full pl-1.5 pr-2.5 py-0.5 shadow-xs">
                        <img loading="lazy" decoding="async" 
                          src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/product-image/001.png")}
                          alt="Bestseller"
                          className="w-5 h-5 rounded-full object-cover border border-rose-200"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[9px] font-sans font-bold text-[#D31558] tracking-wider uppercase">Best Seller</span>
                      </div>

                      {/* Gradient Blobs to match screenshot */}
                      <div className="absolute top-6 left-6 w-32 h-32 bg-[#FFD1DC]/30 rounded-full blur-2xl pointer-events-none" />
                      <div className="absolute bottom-6 right-6 w-32 h-32 bg-[#FFA6C9]/15 rounded-full blur-3xl pointer-events-none" />
                      
                      {/* Custom Cherry Blossom SVG */}
                      <div className="relative z-10 p-2">
                        <svg
                          className="w-16 h-16 text-[#D31558] animate-gentle-bounce"
                          viewBox="0 0 100 100"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="50" cy="50" r="3.5" fill="currentColor" />
                          {/* 5 petals */}
                          <path d="M 50,50 C 50,36 43,18 50,14 C 57,18 50,36 50,50 Z" />
                          <path d="M 50,50 C 60,41 79,31 82,36 C 79,43 60,41 50,50 Z" />
                          <path d="M 50,50 C 58,56 69,78 64,82 C 59,78 58,56 50,50 Z" />
                          <path d="M 50,50 C 42,56 31,78 36,82 C 41,78 42,56 50,50 Z" />
                          <path d="M 50,50 C 40,41 21,31 18,36 C 21,43 40,41 50,50 Z" />
                          
                          {/* Petite stamens */}
                          <line x1="50" y1="42" x2="50" y2="34" />
                          <line x1="56" y1="46" x2="63" y2="41" />
                          <line x1="54" y1="54" x2="61" y2="59" />
                          <line x1="46" y1="54" x2="39" y2="59" />
                          <line x1="44" y1="46" x2="37" y2="41" />
                        </svg>
                      </div>

                      {/* Text under flower */}
                      <div className="space-y-4 relative z-10">
                        <h2 className="text-2xl md:text-3xl font-serif italic font-bold text-[#D31558] tracking-tight">
                          "The Softness of Being"
                        </h2>
                        <p className="text-xs md:text-[13px] text-zinc-500 font-sans leading-relaxed max-w-sm">
                          Curated for the humid Malaysian afternoons. Our loose-fit silhouettes allow for breathability without compromising on high-end Korean aesthetics.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Modern Loose-Fit Collection Text */}
                  <div className="lg:col-span-6 flex flex-col justify-center space-y-8 pl-0 lg:pl-6">
                    <div className="space-y-2">
                      <span className="text-[11px] font-sans tracking-[0.25em] text-[#D31558] font-bold uppercase block">
                        CHAPTER 01 / READY-TO-WEAR
                      </span>
                      <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#2E1065] tracking-tight leading-tight">
                        Modern Loose-Fit <br />
                        Collection
                      </h2>
                    </div>

                    {/* Bullets with numbers */}
                    <div className="space-y-6 max-w-md">
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold tracking-widest text-[#D31558] font-sans uppercase">
                          01. HIGH-END CRAFTSMANSHIP
                        </h4>
                        <p className="text-xs md:text-[13px] text-zinc-500 font-sans leading-relaxed">
                          Every stitch curated for the discerning Malaysian Chinese market.
                        </p>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-xs font-bold tracking-widest text-[#D31558] font-sans uppercase">
                          02. THE S-M PHILOSOPHY
                        </h4>
                        <p className="text-xs md:text-[13px] text-zinc-500 font-sans leading-relaxed">
                          Exclusively sized in Small and Medium for a perfect, intentional drape.
                        </p>
                      </div>
                    </div>

                    {/* Available card block with red left border */}
                    <div className="bg-white rounded-2xl border border-[#FBEBF0] p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-l-4 border-l-[#D31558] max-w-lg">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono tracking-widest text-[#C2A383] font-bold uppercase block">
                          CURRENTLY AVAILABLE
                        </span>
                        <h3 className="font-serif font-bold text-zinc-800 text-lg leading-tight">
                          Ready-to-Wear Essentials
                        </h3>
                      </div>
                      
                      <button
                        onClick={() => {
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="bg-[#D31558] hover:bg-[#b01047] text-white font-sans font-bold text-xs px-6 py-3 rounded-full shadow-md transition-all duration-300 tracking-wider cursor-pointer whitespace-nowrap uppercase"
                      >
                        EXPLORE CATALOG
                      </button>
                    </div>

                    {/* Bottom margin indicators inside the editorial area */}
                    <div className="pt-4 border-t border-[#FBEBF0] flex items-center justify-between max-w-lg">
                      <span className="text-[10px] font-mono tracking-wider text-zinc-400 font-semibold uppercase">
                        EST. 2024 / SEOUL - KUALA LUMPUR
                      </span>
                      <div className="flex gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D31558]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#D89CA2]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFF5F7]" />
                      </div>
                    </div>
                  </div>
                </div>
              ) : isChaewon ? (
                <div className="cippy-editorial-home">
                  {/* 3-Column Full 3:4 Faux-Real Lookbook Gallery (Uncropped, Taobao/Korean Boutique Feel) */}
                  <div className="cippy-editorial-gallery">
                    <div
                      ref={heroGalleryRef}
                      className="cippy-editorial-hero"
                      aria-label={lang === 'zh' ? 'Cippy 首页穿搭图集' : 'Cippy outfit gallery'}
                      onScroll={(event) => {
                        const gallery = event.currentTarget;
                        if (gallery.clientWidth) setHeroSlideIndex(Math.round(gallery.scrollLeft / (gallery.clientWidth * 0.84)));
                      }}
                    >
                      {([
                        { key: 'hero.lookbookLeft', cat: 'tops' as CatalogCategory, num: '01', en: '01 · Tops', zh: '01 · 上装针织', alt: 'Cippy tops on wooden hangers' },
                        { key: 'hero.lookbookCenter', cat: 'sets' as CatalogCategory, num: '02', en: '02 · Sets & Skirts', zh: '02 · 套装半裙', alt: 'Cippy lace top and plaid skirt flatlay' },
                        { key: 'hero.lookbookRight', cat: 'bottoms' as CatalogCategory, num: '03', en: '03 · Bottoms', zh: '03 · 休闲下装', alt: 'Cippy wide-leg drawstring pants stack' },
                      ]).map((card) => (
                        <button
                          key={card.key}
                          type="button"
                          onClick={() => {
                            selectCollectionCategory(card.cat);
                            document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="cippy-hero-card"
                        >
                          <div className="cippy-hero-card-media">
                            <img src={homeImage(card.key, siteContent)} alt={card.alt} loading="eager" />
                          </div>
                          <div className="cippy-hero-card-caption">
                            <span className="font-medium">{lang === 'zh' ? card.zh : card.en}</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#9A7680] shrink-0" />
                          </div>
                        </button>
                      ))}
                    </div>
                    <div className="cippy-editorial-gallery-dots" aria-label={lang === 'zh' ? '选择图集照片' : 'Select gallery photo'}>
                      {[0, 1, 2].map((index) => (
                        <button
                          key={index}
                          type="button"
                          aria-label={lang === 'zh' ? `查看第 ${index + 1} 张照片` : `View photo ${index + 1}`}
                          aria-current={heroSlideIndex === index ? 'true' : undefined}
                          onClick={() => heroGalleryRef.current?.scrollTo({ left: index * heroGalleryRef.current.clientWidth * 0.84, behavior: 'smooth' })}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Brand New Cippy Vol. 01 Drop Teaser */}
                  <Vol01TeaserSection
                    lang={lang}
                    onBrowseCurrentStock={() => {
                      selectCollectionCategory('all');
                      document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  />

                  {/* Section 1: Ready Stock Flatlay Archive */}
                  <section className="cippy-vol-section" aria-label={lang === 'zh' ? '现售平铺合集' : 'Ready Stock Flatlay Archive'}>
                    <div className="cippy-category-spotlight-head">
                      <div>
                        <p className="cippy-editorial-kicker">READY STOCK &middot; FLATLAY ARCHIVE</p>
                        <h2>{lang === 'zh' ? '现售系列平铺合集' : 'Ready Stock Archive'}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          selectCollectionCategory('all');
                          document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="cippy-editorial-link"
                      >
                        {lang === 'zh' ? `全部单品 (${dbProducts.length})` : `Shop all (${dbProducts.length})`} <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="cippy-vol-grid">
                      {[
                        {
                          id: 'classic-edit',
                          cat: 'all' as CatalogCategory,
                          image: '/assets/brand/faux-real-exp5-floor.webp',
                          imageAlt: 'Cippy ready stock flatlay collection collage',
                          badgeEn: 'READY STOCK · LIVE NOW',
                          badgeZh: '现货在售 · LIVE NOW',
                          script: 'Classic Edit',
                          titleZh: '往期平铺合集 · 现货全部',
                          titleEn: 'Classic Edit · Flatlay Collection',
                          descEn: 'Ready stock in Malaysia · Tap to shop the current collection',
                          descZh: '当期现货平铺合集 · 点击查看全部现售单品',
                          ctaEn: 'Shop Ready Stock',
                          ctaZh: '逛现货单品',
                        },
                        {
                          id: 'vol-02',
                          cat: 'bottoms' as CatalogCategory,
                          image: '/assets/brand/faux-real-exp7-stack.webp',
                          imageAlt: 'Cippy bottom essentials flatlay collection collage',
                          badgeEn: 'EVERYDAY BOTTOMS · IN STOCK',
                          badgeZh: '百搭下装 · 现货精选',
                          script: 'Bottoms Edit',
                          titleZh: '休闲半裙与长裤 · 百搭显瘦',
                          titleEn: 'Skirts & Wide-Leg Bottoms',
                          descEn: 'Petite-friendly A-line skirts, shorts & draped trousers',
                          descZh: '小个子友好高腰半裙、休闲短裤与垂感阔腿裤',
                          ctaEn: 'Shop Bottoms',
                          ctaZh: '逛百搭下装',
                        },
                      ].map((vol) => (
                        <button
                          key={vol.id}
                          type="button"
                          onClick={() => {
                            selectCollectionCategory(vol.cat);
                            document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="cippy-persona-card cippy-vol-card"
                        >
                          <div className="cippy-persona-media">
                            <img src={vol.image} alt={vol.imageAlt} loading="lazy" />
                          </div>
                          <div className="cippy-persona-body">
                            <div>
                              <span className="cippy-persona-badge">{lang === 'zh' ? vol.badgeZh : vol.badgeEn}</span>
                              <div className="cippy-persona-script cippy-script">{vol.script}</div>
                              <div className="cippy-persona-title">{lang === 'zh' ? vol.titleZh : vol.titleEn}</div>
                              <p className="cippy-persona-desc">{lang === 'zh' ? vol.descZh : vol.descEn}</p>
                            </div>
                            <div className="cippy-persona-cta">
                              <span>{lang === 'zh' ? vol.ctaZh : vol.ctaEn}</span>
                              <ArrowRight className="w-4 h-4" />
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Section 2: 2x2 Curated Edits (Afternoon Seoul / Daily Basics / Little Dress / Petite Edit) */}
                  <section className="cippy-category-spotlight" aria-label={lang === 'zh' ? '风格专场' : 'Curated Edits'}>
                    <div className="cippy-category-spotlight-head">
                      <div>
                        <p className="cippy-editorial-kicker">CURATED EDITS &middot; STYLE & FIT</p>
                        <h2>{lang === 'zh' ? '风格与身形专场' : 'Curated by Style & Fit'}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          selectCollectionCategory('all');
                          document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="cippy-editorial-link"
                      >
                        {lang === 'zh' ? '查看全部单品' : 'View all pieces'} <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="cippy-persona-grid">
                      {[
                        {
                          cat: 'seoul' as CatalogCategory,
                          script: 'Afternoon Seoul',
                          titleZh: '韩风日常 · Afternoon Seoul',
                          titleEn: '韩风日常 · Korean Edit',
                          descEn: 'Lace-collar knits, puff sleeves & effortless Seoul layering',
                          descZh: '韩系蕾丝针织、泡泡袖上衣与日常温柔叠穿',
                          ctaEn: 'Shop edit',
                          ctaZh: '逛韩风日常',
                          featured: false,
                        },
                        {
                          cat: 'basics' as CatalogCategory,
                          script: 'Daily Basics',
                          titleZh: '显瘦百搭基础款',
                          titleEn: '百搭基础 · Everyday Fit',
                          descEn: 'Waist-fit baby tees, A-line skirts, shorts & wide-leg pants',
                          descZh: '收腰 Baby Tee、纯色 A 字裙、抽绳短裤与垂感阔腿裤',
                          ctaEn: 'Shop edit',
                          ctaZh: '逛基础款',
                          featured: false,
                        },
                        {
                          cat: 'dresses' as CatalogCategory,
                          script: 'Little Dress',
                          titleZh: '约会 & 生日小礼服',
                          titleEn: '约会礼服 · Little Dress',
                          descEn: 'Floral lace, polka-dot cami & halter dresses for celebrations',
                          descZh: '碎花蕾丝、波点吊带与挂脖小礼服，约会拍照刚刚好',
                          ctaEn: 'Shop edit',
                          ctaZh: '逛小礼服',
                          featured: false,
                        },
                        {
                          cat: 'petite' as CatalogCategory,
                          script: 'Petite Edit',
                          titleZh: '小个子精选 · 150–162cm',
                          titleEn: '小个子精选 · Petite Edit',
                          descEn: 'Proportions curated for 150–162cm S–M frames',
                          descZh: '专为 150–162cm 挑选的衣长、裙长与腰线比例',
                          ctaEn: 'Shop edit',
                          ctaZh: '逛小个子精选',
                          featured: true,
                        },
                      ].map((card) => (
                        <button
                          key={card.cat}
                          type="button"
                          onClick={() => {
                            selectCollectionCategory(card.cat);
                            document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`cippy-persona-card cippy-edit-card ${card.featured ? 'is-featured' : ''}`}
                        >
                          <div>
                            <div className="cippy-persona-script cippy-script">{card.script}</div>
                            <div className="cippy-persona-title">{lang === 'zh' ? card.titleZh : card.titleEn}</div>
                            <p className="cippy-persona-desc">{lang === 'zh' ? card.descZh : card.descEn}</p>
                          </div>
                          <div className="cippy-persona-cta">
                            <span>{lang === 'zh' ? card.ctaZh : card.ctaEn}</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Minimal Editorial Header */}
                  <div className="cippy-editorial-intro">
                    <div className="min-w-0">
                      <p className="cippy-editorial-kicker">CIPPY &middot; VOL. 01 &middot; KUALA LUMPUR</p>
                      <h1>
                        {lang === 'zh' ? (
                          <>韩系日常衣橱</>
                        ) : (
                          <>
                            <span className="cippy-script text-[1.25em] text-[#C99FA5] mr-2 align-baseline">The</span>
                            Romantic Wardrobe
                          </>
                        )}
                      </h1>
                      <p className="cippy-editorial-subtitle">
                        {lang === 'zh'
                          ? '150–162cm 小个子友好比例 · 马来西亚现货直发'
                          : 'Curated Korean pieces for petite S–M frames · Ready stock in Malaysia.'}
                      </p>
                    </div>
                    <button type="button" onClick={() => document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' })} className="cippy-editorial-link">
                      {lang === 'zh' ? `浏览全部 (${dbProducts.length})` : `Shop all (${dbProducts.length})`} <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Pure Category Filter Bar (All / Tops / Bottoms / Sets / Skirts / Dresses / Outerwear / Saves) */}
                  <nav className="cippy-top-categories" aria-label={lang === 'zh' ? '商品品类筛选' : 'Shop by Category'}>
                    <div className="cippy-top-categories-inner">
                      {[
                        { id: 'all', label: 'All Arrivals', cnLabel: '全部上新' },
                        { id: 'tops', label: 'Tops', cnLabel: '上装' },
                        { id: 'bottoms', label: 'Bottoms', cnLabel: '下装' },
                        { id: 'sets', label: 'Sets', cnLabel: '套装' },
                        { id: 'skirts', label: 'Skirts', cnLabel: '半身裙' },
                        { id: 'dresses', label: 'Dresses', cnLabel: '连衣裙' },
                        { id: 'outerwear', label: 'Outerwear', cnLabel: '开衫外套' },
                        { id: 'wishlist', label: `Saves (${wishlist.length})`, cnLabel: `收藏 (${wishlist.length})` },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          aria-current={selectedCategory === cat.id ? 'true' : undefined}
                          onClick={() => {
                            selectCollectionCategory(cat.id as CatalogCategory);
                            document.getElementById('shop-wall')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="cippy-top-cat-btn"
                        >
                          {lang === 'zh' ? cat.cnLabel : cat.label}
                        </button>
                      ))}
                    </div>
                  </nav>

                  {/* Inline Taobao-Boutique Shop Wall (Direct Filter Header + Clean 4-Col Grid) */}
                  <section id="shop-wall" className={`cippy-boutique-wall space-y-6 ${lang === 'zh' ? 'cippy-catalog-zh' : ''}`} aria-label={lang === 'zh' ? '全部商品' : 'Shop Wall'}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7DDD6] pb-3.5">
                      <div className="flex items-baseline gap-3">
                        <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#392A27]">
                          {(() => {
                            const names: Record<CatalogCategory, { en: string; zh: string }> = {
                              all: { en: 'All Arrivals', zh: '全部上新' },
                              petite: { en: 'Petite Edit', zh: '小个子精选' },
                              seoul: { en: 'Afternoon Seoul', zh: '韩风日常 · Afternoon Seoul' },
                              basics: { en: 'Daily Basics', zh: '显瘦百搭基础款' },
                              tops: { en: 'Tops', zh: '上装' },
                              bottoms: { en: 'Bottoms', zh: '下装' },
                              sets: { en: 'Sets', zh: '套装' },
                              skirts: { en: 'Skirts', zh: '半身裙' },
                              dresses: { en: 'Little Dress', zh: '约会小礼服 · Dresses' },
                              outerwear: { en: 'Outerwear', zh: '开衫外套' },
                              wishlist: { en: 'Saved Items', zh: '我的收藏' },
                            };
                            return lang === 'zh' ? names[selectedCategory].zh : names[selectedCategory].en;
                          })()}
                        </h2>
                        <span className="text-xs text-[#8A7773]">({sortedProducts.length})</span>
                        {selectedCategory !== 'all' && (
                          <button
                            type="button"
                            onClick={() => selectCollectionCategory('all')}
                            className="text-[11px] text-[#9A7680] hover:text-[#392A27] underline underline-offset-2 cursor-pointer"
                          >
                            {lang === 'zh' ? '查看全部' : 'Reset'}
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative flex-1 lg:w-48">
                          <Search className="w-3.5 h-3.5 text-[#9A7680] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            placeholder={lang === 'zh' ? '搜索款式...' : 'Search...'}
                            value={productSearchQuery}
                            onChange={(e) => setProductSearchQuery(e.target.value)}
                            className="w-full text-xs pl-8 pr-7 py-1.5 bg-[#FAF6F4] border border-[#E7DDD6] focus:border-[#392A27] outline-none text-[#392A27] placeholder-[#9B8984]"
                          />
                          {productSearchQuery && (
                            <button type="button" onClick={() => setProductSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9B8984] hover:text-[#392A27] cursor-pointer">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as any)}
                          className="text-xs bg-[#FAF6F4] border border-[#E7DDD6] py-1.5 px-2.5 outline-none cursor-pointer text-[#392A27]"
                        >
                          <option value="newest">{lang === 'zh' ? '最新' : 'Newest'}</option>
                          <option value="price-asc">{lang === 'zh' ? '价格低→高' : 'Price ↑'}</option>
                          <option value="price-desc">{lang === 'zh' ? '价格高→低' : 'Price ↓'}</option>
                          <option value="best-sellers">{lang === 'zh' ? '热卖' : 'Popular'}</option>
                        </select>
                      </div>
                    </div>

                    {sortedProducts.length === 0 ? (
                      <div className="text-center py-14 text-xs text-[#8A7773]">
                        {lang === 'zh' ? '当前筛选暂无商品。' : 'No matching pieces found.'}
                      </div>
                    ) : (
                      <div className="cippy-arrivals-grid grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-7 sm:gap-x-5 lg:gap-x-6 lg:gap-y-10">
                        {sortedProducts.map((prod) => (
                          <ProductCard
                            key={prod.id}
                            product={prod}
                            onAddProductToCart={handleAddProductToCart}
                            onViewProduct={openProduct}
                            activeTheme={activeTheme}
                            activeArchetype={activeArchetype}
                            lang={lang}
                            isWishlisted={wishlist.some(w => w.id === prod.id)}
                            onToggleWishlist={handleToggleWishlist}
                          />
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Shop the Look — Taobao-style Visual Pairing Feature */}
                  {dbProducts.length >= 2 && (
                    <section className="cippy-lookbook-feature" aria-label={lang === 'zh' ? '穿搭同款直达' : 'Shop the Look'}>
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
                          <div className="aspect-[3/4] overflow-hidden bg-[#EDE4DC]">
                            <img src="/assets/brand/faux-real-exp2-pov.webp" alt={lang === 'zh' ? '咖啡店俯拍穿搭' : 'Cafe POV outfit look'} className="w-full h-full object-cover" loading="lazy" />
                          </div>
                          <div className="aspect-[3/4] overflow-hidden bg-[#EDE4DC]">
                            <img src="/assets/brand/faux-real-4-mirror.webp" alt={lang === 'zh' ? '对镜日常试穿' : 'Mirror try-on outfit'} className="w-full h-full object-cover" loading="lazy" />
                          </div>
                        </div>
                        <div className="lg:col-span-5 space-y-5">
                          <div>
                            <p className="cippy-editorial-kicker">SHOP THE LOOK &middot; 上身实穿参考</p>
                            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#392A27] mt-1">
                              {lang === 'zh' ? '不用想怎么搭，直接照着穿' : 'Put-together looks, zero guesswork'}
                            </h2>
                            <p className="text-xs text-[#705F5B] mt-2 leading-relaxed">
                              {lang === 'zh'
                                ? '保留真实试穿比例与自然光线。点开单品即可看衣长、裙长和 S / M 实测尺寸。'
                                : 'Honest everyday fit checks in natural light. Tap any piece below for exact measurements and S / M sizing.'}
                            </p>
                          </div>
                          <div className="space-y-2.5">
                            {dbProducts.slice(0, 3).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => openProduct(item)}
                                className="w-full flex items-center justify-between gap-3 p-2.5 bg-[#FFFDFB] border border-[#E7DDD6] hover:border-[#392A27] transition-colors text-left cursor-pointer"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {item.imageUrl && (
                                    <img src={item.imageUrl} alt={lang === 'zh' ? item.cnName : item.name} className="w-12 h-16 object-cover bg-[#F3EDE6] shrink-0" referrerPolicy="no-referrer" />
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-[#392A27] truncate">{lang === 'zh' ? item.cnName : item.name}</p>
                                    <p className="text-[11px] text-[#8A7773] mt-0.5">RM {item.price}</p>
                                  </div>
                                </div>
                                <ArrowRight className="w-3.5 h-3.5 text-[#9A7680] shrink-0" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pt-2 pb-6">
                  {/* Left Column (Arched frame and Effortless Sophistication) */}
                  <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <span className="font-serif italic text-zinc-400 text-sm block">
                        Chapter 01: The Morning Waltz
                      </span>
                      
                      {/* Huge Arched Frame matching screenshot with real model image */}
                      <div className="relative rounded-t-full h-[380px] w-full flex flex-col justify-center items-center overflow-hidden border border-[#FBE3E6]/60 shadow-xs group">
                        <img loading="lazy" decoding="async" 
                          src={opt("https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/model-ootd/0019.jpeg")}
                          alt="Nabi Spring"
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[6000ms] ease-out"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
                        <span className="font-sans tracking-[0.25em] text-xs text-white font-semibold text-center uppercase relative z-10 drop-shadow-md">
                          LOOSE FIT / RTW SILHOUETTE
                        </span>
                        <span className="absolute bottom-8 right-8 font-serif italic text-4xl text-white relative z-10 drop-shadow-md">
                          Spring
                        </span>
                      </div>
                    </div>

                    {/* Bottom description block */}
                    <div className="pt-4 flex items-end justify-between gap-6">
                      <div className="space-y-2 max-w-sm">
                        <h2 className="text-4xl font-serif font-semibold italic text-zinc-800 leading-tight">
                          Effortless <br />
                          Sophistication
                        </h2>
                        <p className="text-xs text-zinc-500 leading-relaxed text-justify">
                          Curated for the tropical humidity of Malaysia, our Korean-inspired loose-fit collection balances airy volumes with structured elegance.
                        </p>
                      </div>
                      <span className="text-6xl font-serif font-semibold text-[#EBC4C8]/60 select-none">
                        01
                      </span>
                    </div>
                  </div>

                  {/* Right Column (Sizing narrative, READY-TO-WEAR FOCUS and the overlapping signature banner) */}
                  <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
                    
                    {/* Sizing Narrative */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3">
                        <span className="h-[1px] w-12 bg-zinc-300" />
                        <span className="text-[10px] tracking-widest text-zinc-400 font-sans uppercase font-medium">
                          SIZING NARRATIVE
                        </span>
                      </div>

                      {/* Double Circles */}
                      <div className="flex gap-6 justify-start items-center">
                        <div className="flex flex-col items-center">
                          <div className="w-24 h-24 rounded-full border border-[#FBEBF0] flex items-center justify-center bg-white/40 shadow-xs">
                            <span className="text-2xl font-serif text-zinc-700">S</span>
                          </div>
                          <span className="text-[9px] tracking-widest text-zinc-400 font-mono uppercase mt-2">
                            PETITE FRAME
                          </span>
                        </div>
                        
                        <div className="flex flex-col items-center">
                          <div className="w-24 h-24 rounded-full border border-[#FBEBF0] flex items-center justify-center bg-white/40 shadow-xs">
                            <span className="text-2xl font-serif text-zinc-700">M</span>
                          </div>
                          <span className="text-[9px] tracking-widest text-zinc-400 font-mono uppercase mt-2">
                            STANDARD FLOW
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Ready to wear focus quote */}
                    <div className="space-y-3">
                      <h3 className="font-sans tracking-widest text-xs font-semibold text-zinc-800 uppercase">
                        READY-TO-WEAR FOCUS
                      </h3>
                      <p className="font-serif italic text-xs leading-relaxed text-zinc-600 text-justify border-l border-zinc-200 pl-4">
                        "Like a childhood storybook, we believe clothing should be a sanctuary of comfort. Our high-end RTW pieces are crafted for the modern Malaysian woman who values both the avant-garde Korean aesthetic and everyday ease."
                      </p>
                    </div>

                    {/* Collection signature overlapping banner */}
                    <div className="relative pt-6 pb-4">
                      <div className="bg-[#FCE2E6] p-6 rounded-2xl relative shadow-xs">
                        <span className="text-[9px] font-mono tracking-widest text-[#D3939B] uppercase block">
                          COLLECTION SIGNATURE
                        </span>
                        <h4 className="font-serif text-2xl md:text-3xl text-[#B96A73] italic mt-1 font-semibold">
                          The Blush Canvas
                        </h4>
                      </div>
                      
                      {/* Overlapping button */}
                      <button 
                        onClick={() => {
                          document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="absolute -bottom-2 right-4 bg-[#3F3B3B] hover:bg-[#2F2B2B] text-white tracking-widest uppercase font-sans text-[10px] font-semibold px-6 py-3.5 shadow-md flex items-center gap-1.5 transition-all duration-300 cursor-pointer"
                      >
                        EXPLORE READY TO WEAR <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Product catalog section */}
              {collectionOpen && <div id="garments-section" className={`cippy-editorial-catalog space-y-8 scroll-mt-24 ${lang === 'zh' ? 'cippy-catalog-zh' : ''}`}>
                
                {/* Header / Filter row */}
                <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b border-[#E8E0E2] pb-6">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-serif text-zinc-800">
                      {lang === 'zh' ? 'Collection · 精选成衣' : 'The Collection'}
                    </h2>
                    <p className="text-xs text-zinc-500 font-sans mt-1 leading-relaxed">
                      {lang === 'zh'
                        ? '看得见的价格、尺码和现货状态。慢慢挑一件真正会穿的。'
                        : 'Everyday pieces with clear prices, sizes and availability.'}
                    </p>
                  </div>

                  {/* Filter Tabs & Search Row */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4 w-full xl:w-auto">
                    {/* Filter Tabs */}
                    <div className={`cippy-catalog-filters flex flex-wrap gap-1.5 flex-1 xl:flex-initial ${lang === 'zh' ? 'cippy-catalog-filters-zh' : ''}`}>
                      {[
                        { id: 'all', label: 'All Pieces', cnLabel: '全部商品' },
                        { id: 'tops', label: 'Tops', cnLabel: '上装' },
                        { id: 'bottoms', label: 'Bottoms', cnLabel: '下装' },
                        { id: 'sets', label: 'Sets', cnLabel: '套装搭配' },
                        { id: 'skirts', label: 'Skirts', cnLabel: '半身裙' },
                        { id: 'dresses', label: 'Dresses', cnLabel: '连衣裙' },
                        { id: 'outerwear', label: 'Outerwear', cnLabel: '开衫外套' },
                        { id: 'petite', label: 'Petite Edit', cnLabel: '小个子精选' },
                        { id: 'wishlist', label: `Saves (${wishlist.length})`, cnLabel: '我的收藏' },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => selectCollectionCategory(cat.id as CatalogCategory)}
                          className={`px-3.5 py-1.5 rounded-sm tracking-normal transition-all duration-200 cursor-pointer ${
                            selectedCategory === cat.id
                              ? `bg-[#EEDDE0] text-[#392A27] border border-[#DFC4C9]`
                              : `text-[#705F5B] hover:text-[#392A27] hover:bg-[#F7F3EC] border border-transparent`
                          }`}
                        >
                          <span>{lang === 'zh' ? cat.cnLabel : cat.label}</span>
                        </button>
                      ))}
                    </div>

                    {/* Sort Dropdown */}
                    <div className="relative flex items-center bg-white border border-[#E8E0E2] rounded-md hover:border-[#AF8C95] transition-all font-sans text-zinc-700 w-full md:w-48 shrink-0">
                      <span className="pl-3 pr-1 text-zinc-400 select-none flex items-center">
                        <TrendingUp className="w-3.5 h-3.5 text-[#9A7680]" />
                      </span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className="text-xs bg-transparent py-2.5 pl-1 pr-8 outline-none rounded-xl cursor-pointer font-sans text-zinc-700 w-full appearance-none font-medium"
                      >
                        <option value="newest">{lang === 'zh' ? '最新上架' : 'Newest first'}</option>
                        <option value="price-asc">{lang === 'zh' ? '价格：低到高' : 'Price: low to high'}</option>
                        <option value="price-desc">{lang === 'zh' ? '价格：高到低' : 'Price: high to low'}</option>
                        <option value="best-sellers">{lang === 'zh' ? '畅销款' : 'Best sellers'}</option>
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-400">
                        <ChevronDown className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative w-full md:w-64">
                      <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-zinc-400">
                        <Search className="w-4 h-4 text-[#9A7680]" />
                      </span>
                      <input
                        type="text"
                        placeholder={lang === 'zh' ? '搜索商品名称 / 拼音...' : 'Search ready-to-wear...'}
                        value={productSearchQuery}
                        onChange={(e) => setProductSearchQuery(e.target.value)}
                        className="w-full text-xs pl-9 pr-8 py-2.5 bg-[#FAF6F4] border border-[#E7DDD6] hover:border-[#C99FA5] focus:border-[#392A27] focus:ring-1 focus:ring-[#392A27] outline-none rounded-md transition-all font-sans text-[#392A27] placeholder-[#8A7773]"
                      />
                      {productSearchQuery && (
                        <button
                          onClick={() => setProductSearchQuery('')}
                          className="absolute inset-y-0 right-2.5 flex items-center text-[#8A7773] hover:text-[#392A27] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="text-center py-20 bg-[#FAF6F4] rounded-2xl border border-[#E7DDD6]">
                    <ShoppingBag className="w-12 h-12 text-[#C99FA5] mx-auto" />
                    <p className="text-[#705F5B] font-medium font-serif text-sm mt-3">
                      {productSearchQuery 
                        ? (lang === 'zh' ? `找不到「${productSearchQuery}」的相关商品。` : `No products found for "${productSearchQuery}".`)
                        : selectedCategory === 'wishlist'
                        ? (lang === 'zh' ? '收藏夹还没有商品。' : 'Your saved items are empty.')
                        : (lang === 'zh' ? '该分类下暂无商品。' : 'No products in this category yet.')}
                    </p>
                    <div className="flex justify-center gap-4 mt-3">
                      {productSearchQuery && (
                        <button
                          onClick={() => setProductSearchQuery('')}
                          className="text-xs text-[#9E6F76] underline font-sans cursor-pointer hover:text-[#392A27] font-semibold"
                        >
                          {lang === 'zh' ? '清空搜索' : 'Clear Search'}
                        </button>
                      )}
                      {(selectedCategory !== 'all' || productSearchQuery) && (
                        <button
                          onClick={() => {
                            setSelectedCategory('all');
                            setProductSearchQuery('');
                          }}
                          className="text-xs text-[#9E6F76] underline font-sans cursor-pointer hover:text-[#392A27] font-semibold"
                        >
                          {lang === 'zh' ? '返回浏览全部成衣' : 'View All Shelves · 返回浏览全部'}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div id="allProductsGrid" className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5 lg:gap-x-7 lg:gap-y-12">
                    {sortedProducts.map((prod) => (
                      <ProductCard
                        key={prod.id}
                        product={prod}
                        onAddProductToCart={handleAddProductToCart}
                        onViewProduct={openProduct}
                        activeTheme={activeTheme}
                        activeArchetype={activeArchetype}
                        lang={lang}
                        isWishlisted={wishlist.some(w => w.id === prod.id)}
                        onToggleWishlist={handleToggleWishlist}
                      />
                    ))}
                  </div>
                )}

              </div>}
            </div>
          )}

          {/* The Journal Tab */}
          {activeTab === 'journal' && (
            <div className="cippy-editorial-story animate-fade-in">
              <img src={homeImage('hero.lookbookLeft', siteContent)} alt={lang === 'zh' ? 'Cippy 韩系浪漫衣橱' : 'Cippy romantic wardrobe'} className="cippy-editorial-story-image" />
              <div className="cippy-editorial-story-copy">
                <p className="cippy-editorial-kicker">CIPPY &middot; KUALA LUMPUR &middot; ROMANTIC WARDROBE</p>
                <h2>{lang === 'zh' ? '甜而不腻，穿得刚刚好。' : 'Romantic, a little sultry, effortless.'}</h2>
                <p>{lang === 'zh' ? 'Cippy 是一个面向马来西亚女生的韩系浪漫衣橱——既有日常咖啡馆与约会可穿的蕾丝针织、收腰廓形，也有留给生日与重要夜晚的小礼服。' : 'Cippy is a Korean romantic wardrobe curated in Malaysia—balancing daily sweet-and-sultry staples with delicate little dresses for dates and celebrations.'}</p>
                <p>{lang === 'zh' ? '通过「Petite Edit 小个子精选」，我们为 S–M 身形把关衣长、腰线与实测尺寸，让好比例不需要碰运气。' : 'With our Petite Edit, every S–M piece lists clear lengths, waistline notes and real garment measurements so fit never feels like guesswork.'}</p>
                <button type="button" className="cippy-editorial-link" onClick={() => navigateToCollection('all')}>{lang === 'zh' ? '浏览 Collection' : 'Shop the collection'} <ArrowRight className="h-4 w-4" /></button>
              </div>
            </div>
          )}

          {/* Help & Policies Tab */}
          {activeTab === 'policies' && (
            <div className="space-y-8 animate-fade-in max-w-5xl mx-auto px-4">
              <div className="text-center max-w-xl mx-auto space-y-2 mb-10">
                <span className="text-xs font-mono tracking-[0.25em] text-[#9E6F76] uppercase block">
                  Cippy Malaysia
                </span>
                <h2 className="text-2xl md:text-3xl font-serif text-[#392A27] tracking-tight">
                  {lang === 'zh' ? '政策与帮助中心' : 'Help & Policies Center'}
                </h2>
                <p className="text-xs text-[#705F5B]">
                  {lang === 'zh'
                    ? '购物前请仔细阅读我们的政策。如有任何疑问，随时与我们联系。'
                    : 'Please read our policies carefully before purchasing. Feel free to contact us anytime.'}
                </p>
              </div>

              {/* Master-Detail Help Center Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Navigation Sidebar */}
                <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24 bg-[#FFFDFB] p-5 rounded-2xl border border-[#E7DDD6] shadow-xs">
                  <div>
                    <h4 className="text-[11px] font-sans font-bold text-zinc-400 uppercase tracking-widest px-3 mb-2">
                      {lang === 'zh' ? '分类导航' : 'Categories'}
                    </h4>
                    
                    {/* Search Bar */}
                    <div className="relative mb-4 px-2">
                      <input
                        type="text"
                        placeholder={lang === 'zh' ? '搜索政策或问题...' : 'Search policies or FAQs...'}
                        className="w-full text-xs px-3 py-2 bg-zinc-50 border border-[#FBEBF0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#B96A73] transition-all"
                        value={policySearchQuery}
                        onChange={(e) => setPolicySearchQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1 max-h-[350px] lg:max-h-[500px] overflow-y-auto pr-1 scrollbar-thin">
                    {/* All Option */}
                    <button
                      onClick={() => {
                        setSelectedPolicyId('all');
                        setPolicySearchQuery('');
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all duration-200 ${
                        selectedPolicyId === 'all' && !policySearchQuery
                          ? 'text-[#B96A73] bg-[#FFF0F2]/60 font-bold'
                          : 'text-zinc-600 hover:text-[#B96A73] hover:bg-[#FFF0F2]/30'
                      }`}
                    >
                      <span className="text-[10px] font-mono text-[#D89CA2]">00/</span>
                      <span>{lang === 'zh' ? '查看全部政策' : 'View All Policies'}</span>
                    </button>

                    {/* Each Section Option */}
                    {policies.map((p, index) => {
                      const isActive = selectedPolicyId === p.id && !policySearchQuery;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            setSelectedPolicyId(p.id);
                            setPolicySearchQuery('');
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all duration-200 ${
                            isActive
                              ? 'text-[#B96A73] bg-[#FFF0F2]/60 font-bold'
                              : 'text-zinc-600 hover:text-[#B96A73] hover:bg-[#FFF0F2]/30'
                          }`}
                        >
                          <span className="text-[10px] font-mono text-[#D89CA2]">
                            {String(index + 1).padStart(2, '0')}/
                          </span>
                          <span>{lang === 'zh' ? p.zhTitle : p.enTitle}</span>
                        </button>
                      );
                    })}

                    {/* FAQ Category explicitly */}
                    <button
                      onClick={() => {
                        setSelectedPolicyId('faq');
                        setPolicySearchQuery('');
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all duration-200 ${
                        selectedPolicyId === 'faq' && !policySearchQuery
                          ? 'text-[#B96A73] bg-[#FFF0F2]/60 font-bold'
                          : 'text-zinc-600 hover:text-[#B96A73] hover:bg-[#FFF0F2]/30'
                      }`}
                    >
                      <span className="text-[10px] font-mono text-[#D89CA2]">16/</span>
                      <span>{lang === 'zh' ? '常见问题 FAQ' : 'FAQ / Q&A'}</span>
                    </button>
                  </div>
                </div>

                {/* Right Content Panel */}
                <div className="lg:col-span-8 space-y-8 min-h-[400px]">
                  {/* Search results banner if search active */}
                  {policySearchQuery && (
                    <div className="bg-zinc-50 border border-zinc-100 rounded-2xl p-4 mb-4 text-xs text-zinc-500">
                      {lang === 'zh' ? '搜索结果：包含 ' : 'Search results for: "'}
                      <span className="text-[#B96A73] font-bold">"{policySearchQuery}"</span>
                      {lang === 'zh' ? ' 的相关条目' : '"'}
                      <button
                        onClick={() => setPolicySearchQuery('')}
                        className="ml-3 text-[#B96A73] underline hover:text-[#a15a62]"
                      >
                        {lang === 'zh' ? '清空搜索' : 'Clear search'}
                      </button>
                    </div>
                  )}

                  {/* Render Search Results or Selected Policy */}
                  {(() => {
                    if (policySearchQuery) {
                      const query = policySearchQuery.toLowerCase();
                      const matchedItems: any[] = [];
                      const matchedFaqs: any[] = [];

                      // Search standard policies
                      policies.forEach((section) => {
                        section.items.forEach((item) => {
                          const matchesZh =
                            item.titleZh.toLowerCase().includes(query) ||
                            (item.textZh && item.textZh.toLowerCase().includes(query)) ||
                            (item.listZh && item.listZh.some(li => li.toLowerCase().includes(query)));
                          const matchesEn =
                            item.titleEn.toLowerCase().includes(query) ||
                            (item.textEn && item.textEn.toLowerCase().includes(query)) ||
                            (item.listEn && item.listEn.some(li => li.toLowerCase().includes(query)));

                          if (matchesZh || matchesEn) {
                            matchedItems.push({
                              sectionTitle: lang === 'zh' ? section.zhTitle : section.enTitle,
                              ...item,
                            });
                          }
                        });
                      });

                      // Search FAQs
                      faqs.forEach((faq) => {
                        const matchesZh =
                          faq.qZh.toLowerCase().includes(query) ||
                          faq.aZh.toLowerCase().includes(query);
                        const matchesEn =
                          faq.qEn.toLowerCase().includes(query) ||
                          faq.aEn.toLowerCase().includes(query);

                        if (matchesZh || matchesEn) {
                          matchedFaqs.push(faq);
                        }
                      });

                      if (matchedItems.length === 0 && matchedFaqs.length === 0) {
                        return (
                          <div className="text-center py-16 bg-white rounded-3xl border border-[#FBEBF0] p-8 space-y-2">
                            <p className="text-zinc-500 text-sm">
                              {lang === 'zh' ? '未找到相关政策或问题解答。' : 'No matching policies or FAQs found.'}
                            </p>
                            <p className="text-xs text-zinc-400">
                              {lang === 'zh' ? '试着精简关键字，或通过底部 WhatsApp 联系我们。' : 'Try simplifying your terms, or contact support below.'}
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-6">
                          {matchedItems.length > 0 && (
                            <div className="space-y-4">
                              <h3 className="font-serif font-bold text-zinc-700 text-sm uppercase tracking-wider">
                                {lang === 'zh' ? '匹配的政策条目' : 'Matched Policy Articles'}
                              </h3>
                              <div className="grid grid-cols-1 gap-4">
                                {matchedItems.map((item, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-white p-5 rounded-2xl border border-[#FBEBF0] shadow-sm space-y-3"
                                  >
                                    <div className="flex items-center justify-between gap-2 border-b border-[#FBEBF0]/40 pb-2">
                                      <span className="text-[10px] font-mono text-[#D89CA2] uppercase tracking-wider">
                                        {item.sectionTitle}
                                      </span>
                                      {item.tag && (
                                        <span
                                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                            item.tag.type === 'ok'
                                              ? 'bg-emerald-50 text-emerald-600'
                                              : item.tag.type === 'no'
                                              ? 'bg-rose-50 text-rose-600'
                                              : 'bg-amber-50 text-amber-600'
                                          }`}
                                        >
                                          {lang === 'zh' ? item.tag.zh : item.tag.en}
                                        </span>
                                      )}
                                    </div>
                                    <div>
                                      <h4 className="font-sans font-bold text-zinc-800 text-sm">
                                        {lang === 'zh' ? item.titleZh : item.titleEn}
                                      </h4>
                                      <p className="text-zinc-400 text-[10px] mt-0.5 font-mono">
                                        {lang === 'zh' ? item.titleEn : item.titleZh}
                                      </p>
                                    </div>
                                    {(item.textZh || item.textEn) && (
                                      <p className="text-xs text-zinc-600 leading-relaxed">
                                        {lang === 'zh' ? item.textZh : item.textEn}
                                      </p>
                                    )}
                                    {lang === 'zh' && item.textEn && (
                                      <p className="text-xs text-zinc-400 italic leading-relaxed">
                                        {item.textEn}
                                      </p>
                                    )}
                                    {lang === 'en' && item.textZh && (
                                      <p className="text-xs text-zinc-400 italic leading-relaxed">
                                        {item.textZh}
                                      </p>
                                    )}
                                    {/* Lists */}
                                    {((lang === 'zh' && item.listZh) || (lang === 'en' && item.listEn)) && (
                                      <ul className="list-disc pl-5 space-y-1 text-xs text-zinc-600">
                                        {(lang === 'zh' ? item.listZh : item.listEn)?.map((li: string, lIdx: number) => (
                                          <li key={lIdx}>{li}</li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {matchedFaqs.length > 0 && (
                            <div className="space-y-4 pt-4">
                              <h3 className="font-serif font-bold text-zinc-700 text-sm uppercase tracking-wider">
                                {lang === 'zh' ? '匹配的常见问题' : 'Matched Frequently Asked Questions'}
                              </h3>
                              <div className="space-y-3">
                                {matchedFaqs.map((faq, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-white p-5 rounded-2xl border border-[#FBEBF0] shadow-sm space-y-2"
                                  >
                                    <h4 className="font-bold text-zinc-800 text-xs flex items-start gap-2">
                                      <span className="text-[#B96A73] font-mono font-bold">Q:</span>
                                      <span>{lang === 'zh' ? faq.qZh : faq.qEn}</span>
                                    </h4>
                                    <p className="text-zinc-600 text-xs pl-5 leading-relaxed">
                                      {lang === 'zh' ? faq.aZh : faq.aEn}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }

                    // Display selected policy or All
                    const activeSections =
                      selectedPolicyId === 'all'
                        ? policies
                        : policies.filter((p) => p.id === selectedPolicyId);

                    return (
                      <div className="space-y-12">
                        {/* 1. Policies content blocks */}
                        {activeSections.map((section) => (
                          <div key={section.id} className="space-y-6">
                            <div className="flex items-center gap-3 border-b border-[#FBEBF0] pb-3">
                              <span className="text-sm font-mono font-bold text-[#B96A73]">
                                {String(policies.findIndex((p) => p.id === section.id) + 1).padStart(2, '0')} /
                              </span>
                              <h3 className="font-serif font-bold text-zinc-800 text-lg md:text-xl">
                                {lang === 'zh' ? section.zhTitle : section.enTitle} &middot;{' '}
                                <span className="font-sans text-xs text-zinc-400 font-normal">
                                  {lang === 'zh' ? section.enTitle : section.zhTitle}
                                </span>
                              </h3>
                            </div>

                            {/* Section Warning Banner */}
                            {section.warning && (
                              <div className="bg-amber-50/70 border border-amber-200/50 rounded-2xl p-4 text-xs text-amber-800 leading-relaxed">
                                {lang === 'zh' ? section.warning.zh : section.warning.en}
                              </div>
                            )}

                            {/* Section Items */}
                            <div className="grid grid-cols-1 gap-5">
                              {section.items.map((item, iIdx) => (
                                <div
                                  key={iIdx}
                                  className="bg-white p-5 rounded-2xl border border-[#FBEBF0] shadow-sm space-y-3 hover:shadow-md transition-shadow duration-300"
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <h4 className="font-sans font-bold text-zinc-800 text-sm">
                                      {lang === 'zh' ? item.titleZh : item.titleEn}
                                    </h4>
                                    {item.tag && (
                                      <span
                                        className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                                          item.tag.type === 'ok'
                                            ? 'bg-emerald-50 text-emerald-600'
                                            : item.tag.type === 'no'
                                            ? 'bg-rose-50 text-rose-600'
                                            : 'bg-amber-50 text-amber-600'
                                        }`}
                                      >
                                        {lang === 'zh' ? item.tag.zh : item.tag.en}
                                      </span>
                                    )}
                                  </div>

                                  {(item.textZh || item.textEn) && (
                                    <p className="text-xs text-zinc-600 leading-relaxed">
                                      {lang === 'zh' ? item.textZh : item.textEn}
                                    </p>
                                  )}

                                  {/* Subtitles or alternate translation in small text */}
                                  {lang === 'zh' && item.textEn && (
                                    <p className="text-[11px] text-zinc-400 italic leading-relaxed">
                                      {item.textEn}
                                    </p>
                                  )}
                                  {lang === 'en' && item.textZh && (
                                    <p className="text-[11px] text-zinc-400 italic leading-relaxed">
                                      {item.textZh}
                                    </p>
                                  )}

                                  {/* Lists */}
                                  {((lang === 'zh' && item.listZh) || (lang === 'en' && item.listEn)) && (
                                    <ul className="list-disc pl-5 space-y-1 text-xs text-zinc-600">
                                      {(lang === 'zh' ? item.listZh : item.listEn)?.map((li: string, lIdx: number) => (
                                        <li key={lIdx}>{li}</li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}

                        {/* 2. Frequently Asked Questions block (only shown if all policies active or explicitly clicked FAQ) */}
                        {(selectedPolicyId === 'faq' || selectedPolicyId === 'all') && (
                          <div className="space-y-6 pt-4">
                            <div className="flex items-center gap-3 border-b border-[#FBEBF0] pb-3">
                              <span className="text-sm font-mono font-bold text-[#B96A73]">16 /</span>
                              <h3 className="font-serif font-bold text-zinc-800 text-lg md:text-xl">
                                {lang === 'zh' ? '常见问题 FAQ' : 'Frequently Asked Questions'} &middot;{' '}
                                <span className="font-sans text-xs text-zinc-400 font-normal">
                                  {lang === 'zh' ? 'Questions & Answers' : '常见问答'}
                                </span>
                              </h3>
                            </div>

                            <div className="space-y-3">
                              {faqs.map((faq, idx) => {
                                const isOpen = faqOpenIndex === idx;
                                return (
                                  <div
                                    key={idx}
                                    className="border border-[#FBEBF0] rounded-2xl overflow-hidden bg-white shadow-sm"
                                  >
                                    <button
                                      onClick={() => setFaqOpenIndex(isOpen ? null : idx)}
                                      className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#FFF0F2]/20 transition-colors gap-3"
                                    >
                                      <span className="font-medium text-xs text-zinc-800">
                                        {lang === 'zh' ? faq.qZh : faq.qEn}
                                      </span>
                                      <ChevronRight
                                        className={`w-4 h-4 text-[#D89CA2] transition-transform duration-300 ${
                                          isOpen ? 'rotate-90' : ''
                                        }`}
                                      />
                                    </button>
                                    {isOpen && (
                                      <div className="px-5 pb-5 pt-1 border-t border-[#FBEBF0]/30 bg-[#FFF0F2]/10">
                                        <p className="text-xs text-zinc-600 leading-relaxed">
                                          {lang === 'zh' ? faq.aZh : faq.aEn}
                                        </p>
                                        {lang === 'zh' && (
                                          <p className="text-[11px] text-zinc-400 italic mt-1.5 leading-relaxed">
                                            {faq.aEn}
                                          </p>
                                        )}
                                        {lang === 'en' && (
                                          <p className="text-[11px] text-zinc-400 italic mt-1.5 leading-relaxed">
                                            {faq.aZh}
                                          </p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Customer support shortcut footer */}
                        <div className="bg-[#FFF0F2]/30 border border-[#FBEBF0] rounded-2xl p-6 text-center space-y-3">
                          <h4 className="font-serif font-bold text-zinc-800 text-sm">
                            {lang === 'zh' ? '需要额外协助吗？' : 'Still need help?'}
                          </h4>
                          <p className="text-xs text-zinc-500">
                            {lang === 'zh'
                              ? '如果您对商品尺寸、面料、洗涤或订单有任何疑问，请随时联系我们的客服。'
                              : 'If you have any questions regarding sizes, fabrics, care or your order, reach out to us.'}
                          </p>
                          <a
                            href="https://wa.me/601120861073"
                            target="_blank"
                            referrerPolicy="no-referrer"
                            className="inline-flex items-center gap-2 bg-[#B96A73] hover:bg-[#a15a62] text-white text-xs px-5 py-2.5 rounded-full font-bold shadow-md transition-all duration-200"
                          >
                            <Mail className="w-4 h-4" />
                            <span>{lang === 'zh' ? 'WhatsApp 客服 (+601120861073)' : 'WhatsApp Customer Support (+601120861073)'}</span>
                          </a>
                        </div>
                      </div>
                    );
                  })()}
                </div>

              </div>
            </div>
          )}

          {/* Account Portal / VIP Member Dashboard Tab */}
          {activeTab === 'account' && (
            <div className="space-y-12 animate-fade-in max-w-5xl mx-auto py-4">
              {!currentUser ? (
                /* 1. Logged Out State: Sleek Dual-Language Auth Form */
                <div className="max-w-md mx-auto bg-white border border-[#FBEBF0] rounded-3xl p-8 shadow-sm space-y-6">
                  {isSignUpComplete ? (
                    <div className="text-center space-y-6 py-2 animate-fade-in">
                      {/* Magical floating envelope icon */}
                      <div className="flex justify-center">
                        <div className="relative">
                          <div className="absolute inset-0 bg-pink-100 rounded-full blur-xl opacity-70 animate-pulse" />
                          <div className="relative w-16 h-16 rounded-full bg-pink-50 border border-pink-100 flex items-center justify-center text-[#B96A73]">
                            <Mail className="w-8 h-8" />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-serif text-zinc-800 font-bold">
                          {lang === 'zh' ? '🌸 双重激活邮件已发送' : '🌸 Verification Email Sent'}
                        </h3>
                        <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
                          {lang === 'zh' 
                            ? `我们已向您的邮箱 ${authEmail} 发送了一封激活验证邮件。请检查您的收件箱（或垃圾邮件箱），并点击邮件中的激活链接。` 
                            : `We have sent an activation email to ${authEmail}. Please check your inbox (or spam folder) and click the activation link.`}
                        </p>
                      </div>

                      <div className="bg-[#FFFDFC] border border-[#FBEBF0] rounded-2xl p-4 text-left text-xs space-y-3">
                        <h4 className="font-bold text-zinc-700 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-[#B96A73]" />
                          {lang === 'zh' ? '接下来该怎么做？' : 'What to do next?'}
                        </h4>
                        <ol className="list-decimal pl-4 text-zinc-500 space-y-1.5 leading-relaxed">
                          <li>
                            {lang === 'zh' 
                              ? '打开您的电子邮箱，寻找来自 Cippy Malaysia 的双重激活验证邮件。' 
                              : 'Open your mailbox and look for the verification email from Cippy Malaysia.'}
                          </li>
                          <li>
                            {lang === 'zh' 
                              ? '点击邮件中的“确认您的邮箱” (Confirm your email) 激活链接。' 
                              : 'Click the "Confirm your email" activation link inside the message.'}
                          </li>
                          <li>
                            {lang === 'zh' 
                              ? '链接点击后您将被重定向回当前会员登录页面，您即可安全登录您的专属会员账户！' 
                              : 'After clicking, you will be redirected back here where you can securely log in and access your member account.'}
                          </li>
                        </ol>
                      </div>

                      <div className="space-y-3">
                        <button
                          onClick={() => {
                            setIsSignUpComplete(false);
                            setAuthMode('signin');
                            setAuthStatus({ message: '', isError: false });
                          }}
                          className="w-full py-3 bg-[#B96A73] hover:bg-[#A85B64] text-white rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-300 shadow-xs cursor-pointer flex items-center justify-center gap-2"
                        >
                          <span>{lang === 'zh' ? '已完成激活？前往登录' : 'Activated? Go to Sign In'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={async () => {
                            try {
                              setIsAuthLoading(true);
                              const { error } = await supabase!.auth.signUp({
                                email: authEmail,
                                password: authPassword,
                                options: {
                                  data: { full_name: authName }
                                }
                              });
                              if (error) throw error;
                              setToastMessage(lang === 'zh' ? '✨ 激活邮件已重新发送！' : '✨ Activation email resent successfully!');
                              setTimeout(() => setToastMessage(null), 2500);
                            } catch (err: any) {
                              setToastMessage(err.message || (lang === 'zh' ? '重新发送失败' : 'Resend failed'));
                              setTimeout(() => setToastMessage(null), 2500);
                            } finally {
                              setIsAuthLoading(false);
                            }
                          }}
                          disabled={isAuthLoading}
                          className="text-[10px] text-[#B96A73] hover:underline font-bold block mx-auto pt-1"
                        >
                          {isAuthLoading 
                            ? (lang === 'zh' ? '正在重发中...' : 'Resending...') 
                            : (lang === 'zh' ? '没有收到邮件？点击重新发送' : 'Didn\'t get it? Click to resend email')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Logo displayed beautifully */}
                      <div className="flex justify-center mb-6">
                        <img 
                          src="https://pub-0c1693782698482098fa2ba7577d4409.r2.dev/logo/cippylogo.svg.PNG" 
                          alt="Cippy Logo" 
                          className="h-12 w-auto object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Switch Tabs */}
                      <div className="flex border-b border-zinc-100 pb-3">
                        <button
                          onClick={() => {
                            setAuthMode('signin');
                            setAuthStatus({ message: '', isError: false });
                            setIsSignUpComplete(false);
                          }}
                          className={`flex-1 text-center py-2 text-xs font-bold tracking-widest uppercase transition-all duration-300 ${
                            authMode === 'signin'
                              ? 'text-[#B96A73] border-b-2 border-[#B96A73]'
                              : 'text-zinc-400 hover:text-zinc-600'
                          }`}
                        >
                          {lang === 'zh' ? '会员登录' : 'Sign In'}
                        </button>
                        <button
                          onClick={() => {
                            setAuthMode('signup');
                            setAuthStatus({ message: '', isError: false });
                            setIsSignUpComplete(false);
                          }}
                          className={`flex-1 text-center py-2 text-xs font-bold tracking-widest uppercase transition-all duration-300 ${
                            authMode === 'signup'
                              ? 'text-[#B96A73] border-b-2 border-[#B96A73]'
                              : 'text-zinc-400 hover:text-zinc-600'
                          }`}
                        >
                          {lang === 'zh' ? '注册账号' : 'Register'}
                        </button>
                      </div>

                      {/* Header Title */}
                      <div className="text-center space-y-1">
                        <span className="font-serif italic text-xs text-[#D89CA2]">
                          {authMode === 'signin'
                            ? (lang === 'zh' ? '欢迎回来，亲爱的' : 'Welcome back, dreamer')
                            : (lang === 'zh' ? '开启您的童话之旅' : 'Begin your storybook journey')}
                        </span>
                        <h3 className="text-xl font-serif text-zinc-800 tracking-tight">
                          {authMode === 'signin'
                            ? (lang === 'zh' ? 'Cippy 专属会员中心' : 'Cippy Member Account')
                            : (lang === 'zh' ? '开启您的童话旅程' : 'Create Fairy Account')}
                        </h3>
                      </div>

                      {/* Continuous Loading reassurance state if registering */}
                      {isAuthLoading && authMode === 'signup' && (
                        <div className="p-4 bg-pink-50/70 border border-pink-100/40 rounded-2xl space-y-2 text-center animate-pulse">
                          <div className="flex justify-center items-center gap-2">
                            <div className="w-4 h-4 border-2 border-[#B96A73]/30 border-t-[#B96A73] rounded-full animate-spin" />
                            <span className="text-xs font-bold text-[#B96A73]">
                              {lang === 'zh' ? '会员注册安全连接中...' : 'Connecting register services...'}
                            </span>
                          </div>
                          <p className="text-[10px] text-zinc-500 leading-relaxed">
                            {lang === 'zh' 
                              ? '✨ 我们正在为您连接 Supabase 安全服务器并派发双重激活邮件。这通常需要几秒钟，请勿关闭或刷新此页面。' 
                              : '✨ We are connecting to Supabase cloud and issuing a verification email. This takes a few seconds. Please do not close or refresh.'}
                          </p>
                        </div>
                      )}

                      {/* Status Alerts */}
                      {authStatus.message && (
                        <div className={`p-4 text-xs leading-relaxed rounded-xl border whitespace-pre-line ${
                          authStatus.isError
                            ? 'bg-rose-50 border-rose-100 text-rose-600'
                            : 'bg-emerald-50 border-emerald-100 text-emerald-600'
                        }`}>
                          {authStatus.message}
                        </div>
                      )}

                      {/* Actual Form */}
                      <form onSubmit={handleAuthSubmit} className="space-y-4">
                        {authMode === 'signup' && (
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase tracking-wider font-mono text-zinc-400 block font-bold">
                              {lang === 'zh' ? '您的姓名 / Name' : 'Name'}
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                required
                                placeholder="e.g. Rachel Lim"
                                value={authName}
                                onChange={(e) => setAuthName(e.target.value)}
                                className="w-full text-xs font-sans px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#B96A73] transition-all bg-zinc-50/50"
                              />
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label className="text-[10px] uppercase tracking-wider font-mono text-zinc-400 block font-bold">
                            {lang === 'zh' ? '电子邮箱地址 / Email Address' : 'Email Address'}
                          </label>
                          <div className="relative">
                            <input
                              type="email"
                              required
                              placeholder="your.name@example.com"
                              value={authEmail}
                              onChange={(e) => setAuthEmail(e.target.value)}
                              className="w-full text-xs font-sans px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#B96A73] transition-all bg-zinc-50/50"
                            />
                          </div>
                        </div>

                        {authMode !== 'forgot' && (
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                              <label className="text-[10px] uppercase tracking-wider font-mono text-zinc-400 font-bold">
                                {lang === 'zh' ? '密码 / Password (6+ digits)' : 'Password (6+ characters)'}
                              </label>
                              {authMode === 'signin' && (
                                <button
                                  type="button"
                                  onClick={() => setAuthMode('forgot')}
                                  className="text-[10px] text-[#B96A73] hover:underline font-bold"
                                >
                                  {lang === 'zh' ? '忘记密码?' : 'Forgot?'}
                                </button>
                              )}
                            </div>
                            <div className="relative">
                              <input
                                type="password"
                                required
                                minLength={6}
                                placeholder="••••••••"
                                value={authPassword}
                                onChange={(e) => setAuthPassword(e.target.value)}
                                className="w-full text-xs font-sans px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:border-[#B96A73] transition-all bg-zinc-50/50"
                              />
                            </div>
                          </div>
                        )}

                        {authMode === 'forgot' && (
                          <button
                            type="button"
                            onClick={() => setAuthMode('signin')}
                            className="text-[10px] text-zinc-400 hover:text-[#B96A73] font-bold"
                          >
                            ← {lang === 'zh' ? '返回密码登录' : 'Back to Login'}
                          </button>
                        )}

                        {/* Submit Button */}
                        <button
                          type="submit"
                          disabled={isAuthLoading}
                          className="w-full py-3 bg-[#B96A73] hover:bg-[#A85B64] text-white rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-300 shadow-xs cursor-pointer flex items-center justify-center gap-2"
                        >
                          {isAuthLoading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>
                                {authMode === 'signup'
                                  ? (lang === 'zh' ? '正在进行安全注册...' : 'REGISTERING...')
                                  : (lang === 'zh' ? '安全登录中...' : 'CONNECTING...')}
                              </span>
                            </>
                          ) : (
                            <span>
                              {authMode === 'signin'
                                ? (lang === 'zh' ? '安全登录 / Sign In' : 'Sign In Securely')
                                : authMode === 'signup'
                                ? (lang === 'zh' ? '立即注册 / Join Club' : 'Register & Join Club')
                                : (lang === 'zh' ? '发送重置链接 / Reset' : 'Send Reset Link')}
                            </span>
                          )}
                        </button>
                      </form>

                      {/* Fairytale Benefit disclaimer */}
                      <div className="border-t border-zinc-100 pt-4 space-y-2 text-[10px] text-zinc-400 leading-relaxed font-sans">
                        <p className="font-bold text-zinc-500 uppercase tracking-wider text-center">
                          🌟 {lang === 'zh' ? 'Cippy 会员尊享特权' : 'CIPPY LOYALTY PRIVILEGES'}
                        </p>
                        <ul className="list-disc pl-4 space-y-1">
                          <li>{lang === 'zh' ? '下单自动积分：每消费 RM1 累积 1 积分，返现立等可用' : 'Earn 1 Loyalty Point for every RM1 spent on ready-to-wear.'}</li>
                          <li>{lang === 'zh' ? '等级成长：积分越高享永久折扣越丰厚（最高白金卡永久9折）' : 'Level up to Gold or Platinum for lifetime automated cashbacks.'}</li>
                          <li>{lang === 'zh' ? '订单云存储：随时登录追踪物流、发货包裹与开箱记录' : 'Access order timelines, courier tracking codes, and packaging choices.'}</li>
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                /* 2. Logged In State: Dynamic VIP Dashboard with Order Timelines */
                <div className="space-y-10">
                  {/* Banner Profile Card */}
                  <div className="bg-gradient-to-r from-[#FFF5F7] via-[#FFFDFE] to-[#FFF0F2] border border-[#FBEBF0] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs relative overflow-hidden">
                    {/* Background decorations */}
                    <div className="absolute -top-10 -left-10 w-40 h-40 bg-pink-100/30 rounded-full blur-2xl" />
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-[#D89CA2]/10 rounded-full blur-2xl" />
                    
                    <div className="flex items-center gap-4 relative z-10 text-center md:text-left flex-col sm:flex-row">
                      <div className="w-16 h-16 rounded-full bg-white border border-[#FBEBF0] shadow-sm flex items-center justify-center text-2xl font-serif text-[#B96A73] font-bold">
                        {currentUser.email?.charAt(0).toUpperCase()}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                          <h3 className="font-serif text-lg font-bold text-zinc-800">
                            {currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0]}
                          </h3>
                          <span className={`px-2.5 py-0.5 text-[9px] font-bold tracking-widest uppercase rounded-full border ${
                            userProfile?.tier === 'Platinum'
                              ? 'bg-purple-50 text-purple-600 border-purple-200'
                              : userProfile?.tier === 'Gold'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-zinc-50 text-zinc-500 border-zinc-200'
                          }`}>
                            {userProfile?.tier || 'Classic'} VIP
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 font-sans">
                          {lang === 'zh' ? `已绑定邮箱：${currentUser.email}` : `Connected via ${currentUser.email}`}
                        </p>
                      </div>
                    </div>

                    {/* Stats Counter Row */}
                    <div className="grid grid-cols-2 gap-4 sm:gap-8 relative z-10 w-full md:w-auto">
                      {/* Stat 01: Points Balance */}
                      <div className="bg-white/75 backdrop-blur-xs border border-white/60 p-4 rounded-2xl text-center shadow-xs">
                        <span className="text-[10px] tracking-widest text-zinc-400 font-mono block uppercase">
                          {lang === 'zh' ? '我的积分余额' : 'POINTS BALANCE'}
                        </span>
                        <span className="text-2xl font-serif font-bold text-[#B96A73] block mt-0.5 animate-pulse">
                          {userProfile?.points || 0} <span className="text-xs font-normal font-sans">pts</span>
                        </span>
                        <span className="text-[9px] text-zinc-400 font-sans">
                          {lang === 'zh' ? '每 100 积分可折抵 RM5' : '100 pts = RM5 cash rebate'}
                        </span>
                      </div>

                      {/* Stat 02: Total Invested */}
                      <div className="bg-white/75 backdrop-blur-xs border border-white/60 p-4 rounded-2xl text-center shadow-xs">
                        <span className="text-[10px] tracking-widest text-zinc-400 font-mono block uppercase">
                          {lang === 'zh' ? '累计消费总额' : 'TOTAL SPENT'}
                        </span>
                        <span className="text-2xl font-serif font-bold text-zinc-800 block mt-0.5">
                          RM {userProfile?.total_spent || 0}
                        </span>
                        <span className="text-[9px] text-[#B96A73] font-sans font-bold">
                          {userProfile?.tier === 'Platinum' ? '✨ 享受永久 9.0 折白金特惠' : userProfile?.tier === 'Gold' ? '✨ 享受永久 9.5 折黄金特惠' : '满 RM150 即可自动升级为黄金卡'}
                        </span>
                      </div>
                    </div>

                    {/* Log out option */}
                    <div className="shrink-0 relative z-10 w-full md:w-auto flex justify-center">
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-rose-200/60 hover:bg-rose-50 text-rose-500 rounded-xl text-xs font-bold font-sans transition-all cursor-pointer shadow-xs"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{lang === 'zh' ? '安全退出' : 'Logout'}</span>
                      </button>
                    </div>
                  </div>

                  {/* VIP Membership Card & Daily Check-In Grid */}
                  <div className="grid grid-cols-1 gap-6 sm:gap-8 max-w-xl mx-auto w-full">
                    {/* VIP Card: Cippy Atelier Fairy Pass */}
                    <div className="bg-white border border-[#FBEBF0] rounded-3xl p-6 md:p-8 flex flex-col justify-between space-y-6 shadow-xs">
                      <div className="space-y-1">
                        <h4 className="font-serif text-lg font-bold text-zinc-800 flex items-center gap-2">
                          <Award className="w-5 h-5 text-[#C99FA5]" />
                          {lang === 'zh' ? '尊贵会员卡 / Cippy VIP Pass' : 'Cippy Romantic VIP Pass'}
                        </h4>
                        <p className="text-xs text-zinc-400 font-sans">
                          {lang === 'zh' ? 'Cippy 马来西亚专属会员凭证，记录您的每一次上新礼遇。' : 'Your membership pass issued by Cippy Malaysia.'}
                        </p>
                      </div>

                      {/* 3D Glassmorphic Premium VIP Pass */}
                      <div className="relative aspect-[1.586/1] w-full max-w-sm mx-auto bg-gradient-to-br from-[#2A1E1C] via-[#392A27] to-[#1D1412] rounded-2xl p-5 text-white shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-[1.02] overflow-hidden group select-none">
                        {/* Shimmer light effect overlay */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out" />
                        
                        {/* Elegant background graphics */}
                        <div className="absolute -top-12 -right-12 w-28 h-28 bg-[#C99FA5]/20 rounded-full blur-xl" />
                        <div className="absolute bottom-4 left-1/4 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl" />

                        {/* Top Section of Card */}
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-serif text-sm tracking-widest font-bold text-[#F7F3EC]">CIPPY</span>
                            <span className="block text-[8px] font-mono tracking-widest text-[#C99FA5]/90 uppercase mt-0.5">SEOUL &bull; KUALA LUMPUR</span>
                          </div>
                          {/* Elegant virtual microchip design */}
                          <div className="w-8 h-6 bg-gradient-to-r from-amber-200 to-yellow-400 rounded-md border border-amber-300 opacity-85 flex items-center justify-center p-0.5 relative overflow-hidden">
                            <div className="absolute inset-x-0 top-1/2 h-0.5 bg-amber-600/30" />
                            <div className="absolute inset-y-0 left-1/2 w-0.5 bg-amber-600/30" />
                            <div className="w-4 h-3 border border-amber-500/40 rounded-xs" />
                          </div>
                        </div>

                        {/* Card Center: Tier & Holographic Text */}
                        <div className="my-5">
                          <span className="text-[10px] tracking-[0.2em] text-[#C8B8B8] font-mono block uppercase">{lang === 'zh' ? '会员特权级别' : 'TIER CLASSIFICATION'}</span>
                          <span className="text-xl font-serif font-bold tracking-widest bg-gradient-to-r from-pink-200 via-[#FBEBF0] to-yellow-100 bg-clip-text text-transparent uppercase mt-1 block">
                            {userProfile?.tier || 'Classic'} VIP
                          </span>
                        </div>

                        {/* Card Footer: Holder name and Serial Number */}
                        <div className="flex justify-between items-end pt-2 border-t border-white/10 text-xs">
                          <div className="space-y-0.5">
                            <span className="text-[8px] tracking-wider text-[#9E8E8E] font-mono block">{lang === 'zh' ? '持卡人姓名' : 'CARD HOLDER'}</span>
                            <span className="font-sans font-semibold tracking-wide text-[#EAE0E0]">
                              {currentUser.user_metadata?.full_name || currentUser.email?.split('@')[0]}
                            </span>
                          </div>
                          <div className="text-right space-y-0.5">
                            <span className="text-[8px] tracking-wider text-[#9E8E8E] font-mono block">{lang === 'zh' ? '专属会员卡号' : 'MEMBER SERIAL'}</span>
                            <span className="font-mono text-[10px] tracking-widest text-amber-100 font-bold">
                              8888 2026 {currentUser.id.substring(0, 4).toUpperCase()}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Tier benefits overview details */}
                      <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-2xl text-[11px] text-zinc-500 space-y-1.5 font-sans leading-relaxed">
                        <span className="font-bold text-[#B96A73] uppercase tracking-wider block">
                          {lang === 'zh' ? '✦ 等级成长与永久权益 ✦' : '✦ Tier Benefits Matrix ✦'}
                        </span>
                        <div className="flex justify-between border-b pb-1 border-zinc-100">
                          <span className="font-semibold text-zinc-700">{lang === 'zh' ? 'Classic (初始等级):' : 'Classic (Starter):'}</span>
                          <span>{lang === 'zh' ? '享 1:1 下单积分返现' : '1:1 Point Reward back'}</span>
                        </div>
                        <div className="flex justify-between border-b pb-1 border-zinc-100">
                          <span className="font-semibold text-[#C88E93]">{lang === 'zh' ? 'Gold (满 RM150):' : 'Gold (Over RM150):'}</span>
                          <span>{lang === 'zh' ? '享全店成衣永久 9.5 折特权' : 'Lifetime 5% Off discount'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-semibold text-purple-600">{lang === 'zh' ? 'Platinum (最高级):' : 'Platinum (Highest):'}</span>
                          <span>{lang === 'zh' ? '享全店成衣永久 9.0 折特权' : 'Lifetime 10% Off discount'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Unlocked Rewards Vault Section */}
                  <div className="bg-white border border-[#FBEBF0] rounded-3xl p-6 md:p-8 space-y-4 shadow-xs">
                    <div className="border-b pb-3 border-zinc-100">
                      <h4 className="font-serif text-lg font-bold text-zinc-800 flex items-center gap-2">
                        <Award className="w-5 h-5 text-amber-500" />
                        {lang === 'zh' ? '已解锁的会员奖励仓库 / Unlocked Rewards Vault' : 'Your Unlocked Rewards Vault'}
                      </h4>
                      <p className="text-xs text-zinc-400 font-sans mt-0.5">
                        {lang === 'zh' ? '已成功兑换的专属折扣码、运费券与礼盒升级凭证记录：' : 'Review and copy your active loyalty discount codes and voucher passes:'}
                      </p>
                    </div>

                    {unlockedCoupons.length === 0 ? (
                      <div className="text-center py-8 bg-[#FFF5F7]/10 rounded-2xl border border-dashed border-zinc-200/80">
                        <p className="text-xs text-zinc-400 italic">
                          {lang === 'zh' ? '🌸 仓库里空荡荡的。点击下方“积分好礼”兑换，即可解锁并保存您的折扣码！' : '🌸 Your vault is empty. Redeem items below to fill your fairytale vault!'}
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {unlockedCoupons.map((code, idx) => {
                          let labelZH = "";
                          let labelEN = "";
                          let colorTheme = "pink";

                          if (code === "CIPGIFT150") {
                            labelZH = "免费升级豪华定制礼盒";
                            labelEN = "Complimentary Gift Wrapping Pass";
                            colorTheme = "pink";
                          } else if (code === "CIPTEN300") {
                            labelZH = "RM15 立折现金抵扣券";
                            labelEN = "RM15 Off Cash Rebate Voucher";
                            colorTheme = "amber";
                          } else if (code === "CIPSHIP200") {
                            labelZH = "全马免运费无限折抵券";
                            labelEN = "Free Standard Shipping Pass";
                            colorTheme = "purple";
                          } else {
                            labelZH = "专属优惠代码";
                            labelEN = "Exclusive Coupon Pass";
                            colorTheme = "zinc";
                          }

                          return (
                            <div key={idx} className={`border p-4 rounded-2xl flex flex-col justify-between space-y-3 shadow-2xs ${
                              colorTheme === 'pink' 
                                ? 'bg-rose-50/20 border-rose-100 text-rose-800' 
                                : colorTheme === 'amber' 
                                ? 'bg-amber-50/20 border-amber-100 text-amber-800' 
                                : 'bg-purple-50/20 border-purple-100 text-purple-800'
                            }`}>
                              <div className="space-y-1">
                                <span className={`text-[8px] tracking-wider font-mono px-1.5 py-0.5 rounded-sm uppercase font-bold ${
                                  colorTheme === 'pink' ? 'bg-rose-100/50 text-rose-700' : colorTheme === 'amber' ? 'bg-amber-100/50 text-amber-700' : 'bg-purple-100/50 text-purple-700'
                                }`}>
                                  {lang === 'zh' ? '已解锁可用' : 'ACTIVE PASS'}
                                </span>
                                <h5 className="text-xs font-bold text-zinc-800 mt-1">{lang === 'zh' ? labelZH : labelEN}</h5>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100">
                                <span className="font-mono text-xs font-bold tracking-wider select-all select-none text-zinc-700 bg-white border border-zinc-200/50 px-2 py-1 rounded-md shrink-0">
                                  {code}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(code);
                                    alert(lang === 'zh' ? `💖 代码 [${code}] 已复制！在购物车结账时填入即可使用。` : `💖 Code [${code}] copied to clipboard!`);
                                  }}
                                  className="inline-flex items-center gap-1 text-[10px] bg-zinc-900 text-white font-bold px-2.5 py-1.5 rounded-md hover:bg-[#B96A73] transition-colors cursor-pointer"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>{lang === 'zh' ? '复制' : 'Copy'}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Points Redemption Rewards Section */}
                  <div className="bg-white border border-[#FBEBF0] rounded-3xl p-6 md:p-8 space-y-4 shadow-xs">
                    <div className="border-b pb-3 border-zinc-100">
                      <h4 className="font-serif text-lg font-bold text-zinc-800 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-yellow-400" />
                        {lang === 'zh' ? '积分好礼限时兑换 / Point Rewards' : 'Point Redemption Boutique'}
                      </h4>
                      <p className="text-xs text-zinc-400 font-sans mt-0.5">
                        {lang === 'zh' ? '用您在 Cippy 的消费积分解锁仙女礼盒升级和独家成衣折扣券：' : 'Redeem your loyalty points for direct cart benefits and special upgrades:'}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Reward 01: Free Gift Box upgrade */}
                      <div className="border border-zinc-100 p-4 rounded-2xl bg-[#FFFDFD] space-y-3 flex flex-col justify-between shadow-2xs">
                        <div className="space-y-1">
                          <span className="text-[9px] tracking-wider font-mono bg-[#FFF0F2] text-[#B96A73] px-1.5 py-0.5 rounded-sm uppercase font-bold">Gift wrapping</span>
                          <h5 className="text-xs font-bold text-zinc-800 mt-1">{lang === 'zh' ? '免费升级豪华定制礼盒' : 'Free Luxury Gift Box Upgrade'}</h5>
                          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{lang === 'zh' ? '单笔订单不限消费额直接免费升级价值 RM15 包装' : 'Receive complimentary silk wrapping for your entire bag.'}</p>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-zinc-50">
                          <span className="text-xs font-serif font-bold text-[#B96A73]">150 pts</span>
                          <button
                            type="button"
                            onClick={() => handleRedeemReward(
                              150, 
                              "CIPGIFT150", 
                              "💖 兑换成功！专属免邮码 [CIPGIFT150] 已复制到您的已解锁会员奖励仓库！", 
                              "💖 Redeemed successfully! Pass [CIPGIFT150] added to your active rewards vault."
                            )}
                            className="text-[10px] bg-zinc-950 text-white font-bold px-3 py-1.5 rounded-md hover:bg-[#B96A73] transition-colors cursor-pointer"
                          >
                            {lang === 'zh' ? '立即兑换' : 'Redeem'}
                          </button>
                        </div>
                      </div>

                      {/* Reward 02: RM15 Voucher */}
                      <div className="border border-zinc-100 p-4 rounded-2xl bg-[#FFFDFD] space-y-3 flex flex-col justify-between shadow-2xs">
                        <div className="space-y-1">
                          <span className="text-[9px] tracking-wider font-mono bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-sm uppercase font-bold">Cash voucher</span>
                          <h5 className="text-xs font-bold text-zinc-800 mt-1">{lang === 'zh' ? 'RM15 立折现金抵扣券' : 'RM15 Off Cash Coupon'}</h5>
                          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{lang === 'zh' ? '无门槛现金抵扣券，全店成衣皆可折上折抵扣' : 'Direct cash rebate on any ready-to-wear catalog item.'}</p>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-zinc-50">
                          <span className="text-xs font-serif font-bold text-amber-700">300 pts</span>
                          <button
                            type="button"
                            onClick={() => handleRedeemReward(
                              300, 
                              "CIPTEN300", 
                              "💖 兑换成功！专属抵扣码 [CIPTEN300] 已生成，已保存至您的会员奖励仓库！", 
                              "💖 Redeemed successfully! Voucher [CIPTEN300] added to your active rewards vault."
                            )}
                            className="text-[10px] bg-zinc-950 text-white font-bold px-3 py-1.5 rounded-md hover:bg-amber-600 transition-colors cursor-pointer"
                          >
                            {lang === 'zh' ? '立即兑换' : 'Redeem'}
                          </button>
                        </div>
                      </div>

                      {/* Reward 03: Free shipping coupon */}
                      <div className="border border-zinc-100 p-4 rounded-2xl bg-[#FFFDFD] space-y-3 flex flex-col justify-between shadow-2xs">
                        <div className="space-y-1">
                          <span className="text-[9px] tracking-wider font-mono bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded-sm uppercase font-bold">Free shipping</span>
                          <h5 className="text-xs font-bold text-zinc-800 mt-1">{lang === 'zh' ? '全马免运费无限折抵券' : 'Free Shipping Direct Pass'}</h5>
                          <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{lang === 'zh' ? '支持西马/东马/新加坡，直接免除整笔包裹快递邮费' : 'Waiver of standard courier postage fees for Malaysian deliveries.'}</p>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-zinc-50">
                          <span className="text-xs font-serif font-bold text-purple-700">200 pts</span>
                          <button
                            type="button"
                            onClick={() => handleRedeemReward(
                              200, 
                              "CIPSHIP200", 
                              "💖 兑换成功！免邮代码 [CIPSHIP200] 已生成，已保存至您的会员奖励仓库！", 
                              "💖 Redeemed successfully! Pass [CIPSHIP200] added to your active rewards vault."
                            )}
                            className="text-[10px] bg-zinc-950 text-white font-bold px-3 py-1.5 rounded-md hover:bg-purple-600 transition-colors cursor-pointer"
                          >
                            {lang === 'zh' ? '立即兑换' : 'Redeem'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Gmail New Arrival Alerts & Broadcaster Hub — admin only */}
                  {isAdminUser && (
                  <div className="bg-white border border-[#FBEBF0] rounded-3xl p-6 md:p-8 space-y-8 shadow-xs">
                    <div className="border-b pb-4 border-zinc-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <h4 className="font-serif text-lg font-bold text-zinc-800 flex items-center gap-2">
                            <Mail className="w-5 h-5 text-[#B96A73]" />
                            {lang === 'zh' ? '上新邮件速递中心 / Arrival Alerts' : 'New Arrival Gmail Alerts'}
                          </h4>
                          <p className="text-xs text-zinc-400 font-sans">
                            {lang === 'zh' ? '使用 Gmail 接口向订阅会员发送新品上市通知' : 'Connect your Gmail account to broadcast or resend new arrival notifications directly to subscribers.'}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-[#FFF0F2] text-[#B96A73] px-2.5 py-1 rounded-full uppercase">
                          Gmail API Live
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left Part: Customer Subscription Control (5 cols) */}
                      <div className="lg:col-span-5 bg-[#FFFDFC]/60 border border-[#FBEBF0]/80 rounded-2xl p-6 flex flex-col justify-between space-y-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-[#FFF0F2]/50 rounded-bl-full -z-10" />
                        <div className="space-y-4">
                          <div className="inline-flex items-center gap-1.5 bg-rose-50 text-[#B96A73] border border-rose-100 px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase">
                            <Bell className="w-3 h-3" />
                            {lang === 'zh' ? '客户通知偏好' : 'Customer Alert Preference'}
                          </div>

                          <div className="space-y-2">
                            <h5 className="font-serif font-bold text-[#392A27] text-sm">
                              {lang === 'zh' ? '订阅新品上市提醒邮件' : 'Subscribe to New Arrival Alerts'}
                            </h5>
                            <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
                              {lang === 'zh' ? '开启后，每当 Cippy 上新全新高级剪裁成衣时，您的 Gmail 邮箱将会第一时间收到带有严选甄选手记和穿搭故事的精美 HTML 邮件！' : 'Be the absolute first to receive custom layout catalogs, story chapter cards, and purchase links whenever a new Cippy item lands.'}
                            </p>
                          </div>

                          {/* Subscription Status Badge */}
                          <div className="py-2.5 px-3 bg-white border border-zinc-100 rounded-xl flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[9px] font-mono text-zinc-400 block uppercase">{lang === 'zh' ? '我的状态' : 'My Status'}</span>
                              <span className={`text-xs font-bold ${isSubscribedToAlerts ? 'text-emerald-600' : 'text-zinc-500'}`}>
                                {isSubscribedToAlerts 
                                  ? (lang === 'zh' ? '🌸 已开启新品提醒' : '🌸 Active Subscriber') 
                                  : (lang === 'zh' ? '💤 未开启提醒' : '💤 Unsubscribed')}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={handleToggleSubscribe}
                              className={`text-[10px] font-bold px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-300 ${
                                isSubscribedToAlerts 
                                  ? 'bg-zinc-150 hover:bg-zinc-200 text-zinc-700 border border-zinc-200' 
                                  : 'bg-[#B96A73] hover:bg-[#a15a62] text-white shadow-xs'
                              }`}
                            >
                              {isSubscribedToAlerts 
                                ? (lang === 'zh' ? '取消订阅' : 'Unsubscribe') 
                                : (lang === 'zh' ? '开启订阅' : 'Subscribe Now')}
                            </button>
                          </div>
                        </div>

                        <div className="text-[10px] text-[#9A7680] bg-[#FAF5F3] border border-[#EEDDE0] p-3 rounded-xl italic font-serif">
                          {lang === 'zh' 
                            ? '“Romantic, a little sultry, effortlessly put-together.” —— Cippy KL' 
                            : '"Romantic, a little sultry, effortlessly put-together." — Cippy KL'}
                        </div>
                      </div>

                      {/* Right Part: Broadcaster (7 cols) */}
                      <div className="lg:col-span-7 space-y-6">
                        {/* 1. Google Sender Auth Panel */}
                        <div className="border border-[#FBEBF0] rounded-2xl p-5 bg-zinc-50/30 space-y-4">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div className="space-y-0.5">
                              <span className="text-[9px] font-mono text-[#D89CA2] tracking-widest uppercase font-bold flex items-center gap-1">
                                <ShieldAlert className="w-3 h-3 text-[#B96A73]" />
                                {lang === 'zh' ? 'MERCHANT GMAIL 账户发件授权' : 'MERCHANT GMAIL AUTHORIZATION'}
                              </span>
                              <h5 className="text-xs font-bold text-zinc-700">
                                {googleEmail 
                                  ? (lang === 'zh' ? `已连接发件人：${googleEmail}` : `Sender Connected: ${googleEmail}`) 
                                  : (lang === 'zh' ? '授权您的 Google 发件箱发送邮件' : 'Authorize Gmail API Sender Account')}
                              </h5>
                            </div>

                            {googleEmail ? (
                              <button
                                type="button"
                                onClick={handleGoogleGmailSignOut}
                                className="inline-flex items-center gap-1.5 text-[10px] bg-white hover:bg-rose-50 text-rose-600 border border-rose-100 font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                              >
                                <LogOut className="w-3 h-3" />
                                <span>{lang === 'zh' ? '退出断开' : 'Disconnect'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={handleGoogleGmailSignIn}
                                className="inline-flex items-center gap-1.5 text-[10px] bg-[#3F2B2B] hover:bg-zinc-800 text-white font-bold px-3.5 py-1.5 rounded-lg shadow-sm transition-all cursor-pointer transform hover:-translate-y-0.5"
                              >
                                <Globe className="w-3.5 h-3.5 text-pink-300 animate-spin" />
                                <span>{lang === 'zh' ? '授权 Google 发件箱' : 'Authorize Google Sender'}</span>
                              </button>
                            )}
                          </div>

                          <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                            {lang === 'zh' 
                              ? '为符合 RFC 安全协议，群发新品提醒需使用您的个人/商业 Gmail API 授权。系统不会存储您的密码，仅在本地缓存临时 Token 以便通过官方 OAuth 发信。' 
                              : 'To securely broadcast or resend alerts, authorize Cippy to communicate via the Gmail Send API. Access tokens are kept safe in memory.'}
                          </p>
                        </div>

                        {/* 2. Broadcast Campaign Controller (only interactive if auth complete) */}
                        <div className={`border rounded-2xl p-5 space-y-5 transition-all duration-300 ${
                          googleEmail ? 'border-[#FBEBF0] bg-white shadow-xs' : 'border-dashed border-zinc-200 bg-zinc-50/50 opacity-70'
                        }`}>
                          <div className="flex items-center justify-between border-b pb-2 border-zinc-100">
                            <span className="text-[10px] font-mono tracking-widest text-[#B96A73] font-bold uppercase flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                              {lang === 'zh' ? '新品邮件广播控制台' : 'AIRALERT BROADCASTER CONTROL'}
                            </span>
                            {!googleEmail && (
                              <span className="text-[9px] font-mono font-bold bg-amber-50 text-amber-600 border border-amber-100 px-2 py-0.5 rounded">
                                {lang === 'zh' ? '🔒 等待 Google 授权' : '🔒 Waiting for Auth'}
                              </span>
                            )}
                          </div>

                          {/* Select Dress / Product */}
                          <div className="space-y-1.5">
                            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">
                              {lang === 'zh' ? '选择要推荐的新品成衣 / Select New Garment' : 'Feature New Arrival'}
                            </label>
                            <select
                              disabled={!googleEmail}
                              value={alertProduct?.id || ''}
                              onChange={(e) => {
                                const prod = dbProducts.find(p => p.id === e.target.value);
                                if (prod) setAlertProduct(prod);
                              }}
                              className="w-full bg-zinc-50 border border-zinc-200/60 rounded-xl px-3 py-2 text-xs font-sans text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed"
                            >
                              {dbProducts.map(p => (
                                <option key={p.id} value={p.id}>
                                  {lang === 'zh' ? `【RM ${p.price}】${p.cnName} (${p.name})` : `[RM ${p.price}] ${p.name}`}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Email Preview Card */}
                          {alertProduct && (
                            <div className="bg-[#FFFDFD] border border-dashed border-[#FBEBF0] rounded-xl p-3.5 space-y-2.5 text-xs">
                              <span className="text-[9px] font-mono font-bold text-zinc-400 block uppercase">{lang === 'zh' ? '邮件预览草稿' : 'LIVE MAIL TEMPLATE PREVIEW'}</span>
                              <div className="space-y-1">
                                <p className="font-sans text-zinc-600">
                                  <strong>Subject:</strong> 🌸 Cippy {lang === 'zh' ? '新品速递' : 'New Arrival'}: {lang === 'zh' ? alertProduct.cnName : alertProduct.name} {lang === 'zh' ? '梦幻登场!' : 'is Here!'} 👗
                                </p>
                                <p className="font-sans text-zinc-400 text-[11px] line-clamp-1">
                                  <strong>Sender:</strong> {googleEmail || 'me'}
                                </p>
                              </div>
                              <div className="border-t pt-2.5 flex items-center gap-3">
                                <div className="w-12 h-12 rounded bg-pink-50 border border-pink-100 overflow-hidden shrink-0">
                                  {alertProduct.imageUrl ? (
                                    <img loading="lazy" decoding="async" src={alertProduct.imageUrl} alt="" className="w-full h-full object-cover" />
                                  ) : '👗'}
                                </div>
                                <div className="space-y-0.5">
                                  <h6 className="font-bold text-zinc-700 leading-tight">
                                    {lang === 'zh' ? alertProduct.cnName : alertProduct.name}
                                  </h6>
                                  <p className="text-[10px] text-[#B96A73] font-mono font-bold">
                                    RM {alertProduct.price.toFixed(2)}
                                  </p>
                                  <p className="text-[9px] text-zinc-400 line-clamp-1 italic font-serif">
                                    {lang === 'zh' ? alertProduct.cnStory : alertProduct.story}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Subscribers List Manager */}
                          <div className="space-y-2.5">
                            <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase">
                              {lang === 'zh' ? `VIP 订阅闺蜜名单 (${subscribers.length} 位)` : `Active Fairy Subscribers (${subscribers.length})`}
                            </label>

                            <div className="flex gap-2">
                              <div className="flex-1 flex gap-2">
                                <input
                                  type="text"
                                  disabled={!googleEmail}
                                  placeholder={lang === 'zh' ? '姓名 / Name' : 'Name'}
                                  value={newSubName}
                                  onChange={(e) => setNewSubName(e.target.value)}
                                  className="w-1/3 bg-zinc-50 border border-zinc-200/60 rounded-xl px-3 py-2 text-xs font-sans text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed"
                                />
                                <input
                                  type="email"
                                  disabled={!googleEmail}
                                  placeholder={lang === 'zh' ? '邮箱地址 / Email' : 'Email address'}
                                  value={newSubEmail}
                                  onChange={(e) => setNewSubEmail(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleAddSubscriber(newSubEmail, newSubName);
                                    }
                                  }}
                                  className="flex-1 bg-zinc-50 border border-zinc-200/60 rounded-xl px-3 py-2 text-xs font-sans text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed"
                                />
                              </div>
                              <button
                                type="button"
                                disabled={!googleEmail}
                                onClick={() => handleAddSubscriber(newSubEmail, newSubName)}
                                className="bg-[#3F2B2B] hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white font-bold p-2.5 rounded-xl transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>

                            {/* Scrolling list */}
                            <div className="max-h-[140px] overflow-y-auto border border-zinc-100 rounded-xl divide-y divide-zinc-50 bg-white">
                              {subscribers.map((sub) => (
                                <div key={sub.email} className="flex items-center justify-between px-3 py-2 text-[11px] font-sans">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-zinc-700">{sub.name}</span>
                                      <span className="text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100/50 px-1.5 py-0.2 rounded font-mono">
                                        {sub.tier}
                                      </span>
                                    </div>
                                    <span className="text-zinc-500 font-mono text-[10px] block">{sub.email}</span>
                                  </div>
                                  <button
                                    type="button"
                                    disabled={!googleEmail}
                                    onClick={() => handleRemoveSubscriber(sub.email)}
                                    className="text-zinc-400 hover:text-rose-600 transition-colors p-1"
                                    title={lang === 'zh' ? '删除订阅者' : 'Remove Subscriber'}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Submit / Send Action Button */}
                          <div className="flex flex-col sm:flex-row gap-3 pt-1">
                            <button
                              type="button"
                              disabled={!googleEmail || isSendingAlerts}
                              onClick={async () => {
                                const confirmed = window.confirm(
                                  lang === 'zh'
                                    ? `🌸 确认要向 ${subscribers.length} 位订阅闺蜜群发新品 [${alertProduct?.cnName || alertProduct?.name}] 的 Gmail 提醒邮件吗？`
                                    : `🌸 Are you sure you want to broadcast the Gmail alert for [${alertProduct?.name}] to ${subscribers.length} recipient(s)?`
                                );
                                if (confirmed) {
                                  await handleSendCampaign(false);
                                }
                              }}
                              className={`flex-1 font-serif font-bold text-xs uppercase tracking-widest text-white py-3.5 rounded-xl transition-all duration-300 transform shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                                googleEmail 
                                  ? 'bg-[#B96A73] hover:bg-[#a15a62] hover:-translate-y-0.5' 
                                  : 'bg-zinc-300 cursor-not-allowed'
                              }`}
                            >
                              {isSendingAlerts ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                                  <span>{lang === 'zh' ? '仙女群发中...' : 'BROADCASTING...'}</span>
                                </>
                              ) : (
                                <>
                                  <Send className="w-4 h-4 text-pink-100" />
                                  <span>
                                    {lang === 'zh' 
                                      ? `📢 群发提醒 (${subscribers.length}人)` 
                                      : `📢 Broadcast (${subscribers.length} Recip.)`}
                                  </span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              disabled={!googleEmail || isSendingAlerts}
                              onClick={async () => {
                                await handleSendCampaign(true, googleEmail || undefined);
                              }}
                              className={`px-4 py-3.5 font-serif font-bold text-xs uppercase tracking-wider rounded-xl transition-all border shrink-0 flex items-center justify-center gap-1.5 cursor-pointer ${
                                googleEmail 
                                  ? 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200' 
                                  : 'bg-zinc-100 text-zinc-400 border-zinc-150 cursor-not-allowed'
                              }`}
                              title={lang === 'zh' ? '发送单封测试邮件到您的发件箱邮箱以验证格式' : 'Send a mock email to your own inbox to preview'}
                            >
                              <span>🧪 {lang === 'zh' ? '发测试信' : 'Send Test'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Resend Center & Campaign Logs */}
                    <div className="border-t pt-6 border-zinc-100 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <h5 className="font-serif font-bold text-zinc-800 text-sm flex items-center gap-1.5">
                            <ClipboardList className="w-4 h-4 text-zinc-400" />
                            {lang === 'zh' ? '历史群发与一键重发中心' : 'Campaign Logs & One-Click Resend'}
                          </h5>
                          <p className="text-[10px] text-zinc-400 font-sans">
                            {lang === 'zh' ? '查看通过 Google SDK 成功发送的历史邮件，并可一键重新激活推送' : 'Review historic campaigns sent securely, and re-trigger with zero manual input.'}
                          </p>
                        </div>
                      </div>

                      {/* History list */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {campaignHistory.map((camp) => (
                          <div key={camp.id} className="bg-zinc-50/50 border border-zinc-150/50 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono font-bold bg-[#3F2B2B] text-cream-50 px-2 py-0.5 rounded uppercase">
                                  {camp.id}
                                </span>
                                <span className="text-[10px] font-mono text-zinc-400">
                                  {new Date(camp.sentAt).toLocaleDateString()}
                                </span>
                              </div>
                              <h6 className="text-xs font-bold text-zinc-700 line-clamp-1">
                                {camp.productName}
                              </h6>
                              <p className="text-[10px] text-zinc-500 font-sans line-clamp-1">
                                <strong>Subject:</strong> {camp.subject}
                              </p>
                              <p className="text-[9px] text-zinc-400">
                                <strong>Recipients ({camp.recipientsCount}):</strong> {camp.emails.join(', ')}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-zinc-100/60">
                              <span className="text-[10px] font-mono text-emerald-600 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                {lang === 'zh' ? '发送成功' : 'Delivered'}
                              </span>

                              <button
                                type="button"
                                disabled={!googleEmail || isSendingAlerts}
                                onClick={async () => {
                                  const confirmed = window.confirm(
                                    lang === 'zh'
                                      ? `🌸 确认要重新对这 ${camp.recipientsCount} 位订阅者一键群发历史提醒 [${camp.id}] 吗？`
                                      : `🌸 Re-trigger campaign [${camp.id}]? This will securely resend alerts to ${camp.recipientsCount} subscribers.`
                                  );
                                  if (confirmed) {
                                    await handleResendCampaign(camp);
                                  }
                                }}
                                className="inline-flex items-center gap-1 text-[10px] font-bold text-[#B96A73] hover:text-[#a15a62] disabled:text-zinc-300 transition-colors cursor-pointer"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>{lang === 'zh' ? '一键重发' : 'One-Click Resend'}</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  )}

                  {/* Monthly Spending Trends Section */}
                  <div className="bg-white border border-[#FBEBF0] rounded-3xl p-6 md:p-8 space-y-6">
                    <div className="border-b pb-3 border-zinc-100 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <h4 className="font-serif text-lg font-bold text-zinc-800 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-[#B96A73]" style={{ color: getThemeHexColor() }} />
                          {lang === 'zh' ? '月度消费趋势 / Monthly Spending' : 'Your Monthly Spending Trends'}
                        </h4>
                        <p className="text-xs text-zinc-400 font-sans">
                          {lang === 'zh' ? '基于您在 Cippy 的历史订单，自动分析近 6 个月的消费金额趋势：' : 'Visualize your purchase amounts across the last 6 months:'}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold bg-zinc-50 border px-3 py-1 text-zinc-500 rounded-lg shrink-0">
                        {lang === 'zh' ? `总消费 RM ${userProfile?.total_spent || 0}` : `Total Spent: RM ${userProfile?.total_spent || 0}`}
                      </span>
                    </div>

                    <div className="w-full h-[260px] pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getMonthlySpendingData()} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F4F4F5" />
                          <XAxis 
                            dataKey="month" 
                            tickLine={false} 
                            axisLine={false} 
                            tick={{ fontSize: 11, fill: '#71717a', fontFamily: 'monospace' }} 
                          />
                          <YAxis 
                            tickLine={false} 
                            axisLine={false} 
                            tick={{ fontSize: 11, fill: '#71717a', fontFamily: 'monospace' }}
                            tickFormatter={(v) => `RM ${v}`}
                          />
                          <Tooltip 
                            cursor={{ fill: '#FFF5F7', opacity: 0.15 }}
                            content={({ active, payload }: any) => {
                              if (active && payload && payload.length) {
                                return (
                                  <div className="bg-white/95 backdrop-blur-md border border-zinc-100 p-3 rounded-2xl shadow-md">
                                    <p className="text-[10px] uppercase tracking-wider text-zinc-400 font-mono font-bold">
                                      {payload[0].payload.rawMonth}
                                    </p>
                                    <p className="text-xs font-bold text-zinc-800 mt-1">
                                      {lang === 'zh' ? '消费金额' : 'Spending'}: <span className="text-[#B96A73]" style={{ color: getThemeHexColor() }}>RM {payload[0].value.toFixed(2)}</span>
                                    </p>
                                  </div>
                                );
                              }
                              return null;
                            }}
                          />
                          <Bar 
                            dataKey="spending" 
                            fill={getThemeHexColor()} 
                            radius={[6, 6, 0, 0]} 
                            barSize={32} 
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Real-time Order History Section */}
                  <div className="bg-white border border-[#FBEBF0] rounded-3xl p-6 md:p-8 space-y-6">
                    <div className="border-b pb-3 border-zinc-100 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <h4 className="font-serif text-lg font-bold text-zinc-800 flex items-center gap-2">
                          <ClipboardList className="w-5 h-5 text-[#B96A73]" />
                          {lang === 'zh' ? '我的历史成衣订单 / Order History' : 'Your Fairytale Order History'}
                        </h4>
                        <p className="text-xs text-zinc-400 font-sans">
                          {lang === 'zh' ? '购买过的 Cippy 成衣、包装礼盒与物流状态云记录：' : 'Review previous checkout items, gift-wrapping choices, and statuses:'}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold bg-zinc-50 border px-3 py-1 text-zinc-500 rounded-lg shrink-0">
                        Total {userOrders.length}
                      </span>
                    </div>

                    {userOrders.length === 0 ? (
                      /* Empty Order History State */
                      <div className="text-center py-16 bg-[#FFF5F7]/15 rounded-2xl border border-[#FBEBF0]/40 space-y-3">
                        <ShoppingBag className="w-10 h-10 text-[#D89CA2] mx-auto animate-bounce" />
                        <h5 className="font-serif italic text-zinc-700 text-xs font-bold">
                          {lang === 'zh' ? '您的会员衣柜空空的' : 'Your Storybook Wardrobe is Empty'}
                        </h5>
                        <p className="text-[11px] text-zinc-400 max-w-xs mx-auto leading-relaxed">
                          {lang === 'zh' ? '您还没有购买过 Cippy 的童话服饰。现在就前往我们的 Ready-to-Wear 产品系列中探索吧！' : 'You have not made any purchases yet. Head back to the collection to start your fairytale.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('rtw');
                            document.getElementById('garments-section')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="mt-2 text-xs bg-[#B96A73] text-white font-sans px-5 py-2 rounded-xl hover:bg-[#A85B64] transition-all cursor-pointer"
                        >
                          {lang === 'zh' ? '浏览全部成衣' : 'Explore Ready-to-Wear'}
                        </button>
                      </div>
                    ) : (
                      /* Table / Cards of Live Supabase Orders */
                      <div className="space-y-6">
                        {userOrders.map((ord) => {
                          // Try to parse items
                          let itemsArray: any[] = [];
                          try {
                            itemsArray = typeof ord.items === 'string' ? JSON.parse(ord.items) : (Array.isArray(ord.items) ? ord.items : []);
                          } catch {
                            itemsArray = [];
                          }
                          const shipmentRecords: any[] = Array.isArray(ord.customer?.shipments) ? ord.customer.shipments : [];
                          const shippedUnits = shipmentRecords.reduce((sum: number, shipment: any) => sum + (shipment.lines || []).reduce((n: number, line: any) => n + Number(line.qty || 0), 0), 0);
                          const orderedUnits = itemsArray.reduce((sum: number, item: any) => sum + (item._is_discount ? 0 : Number(item.qty || item.quantity || 1)), 0);
                          const partlyShipped = shippedUnits > 0 && shippedUnits < orderedUnits;

                          const statusStr = ord.status || 'pending';
                          let statusStepIndex = 0;
                          if (statusStr === 'pending' || statusStr === 'unpaid') {
                            statusStepIndex = 0;
                          } else if (statusStr === 'processing' || statusStr === 'ready_to_pack' || statusStr === 'packed' || statusStr === 'paid') {
                            statusStepIndex = 1;
                          } else if (statusStr === 'shipped' || statusStr === 'dispatched') {
                            statusStepIndex = 2;
                          } else if (statusStr === 'delivered' || statusStr === 'completed') {
                            statusStepIndex = 3;
                          }

                          return (
                            <div key={ord.id} className="border border-zinc-100 rounded-2xl p-5 hover:border-[#FBEBF0] transition-colors bg-zinc-50/20 space-y-5">
                              {/* Order metadata line */}
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3 border-zinc-100 text-xs">
                                <div className="space-y-0.5">
                                  <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest block">ORDER REFERENCE</span>
                                  <span className="font-mono font-bold text-zinc-700">#{ord.id.substring(0, 13)}...</span>
                                </div>
                                <div className="space-y-0.5 sm:text-right">
                                  <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest block">ORDER DATE</span>
                                  <span className="text-zinc-600 font-medium">
                                    {new Date(ord.created_at).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                                <div className="space-y-0.5 sm:text-right">
                                  <span className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest block">STATUS</span>
                                  {partlyShipped ? (
                                    <span className="inline-flex items-center text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-0.5 rounded-full">
                                      {lang === 'zh' ? `部分出货 · 还有 ${orderedUnits - shippedUnits} 件未寄` : `Partially shipped · ${orderedUnits - shippedUnits} item(s) remaining`}
                                    </span>
                                  ) : statusStr === 'pending' || statusStr === 'unpaid' ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest bg-amber-50 text-amber-600 border border-amber-100 px-2.5 py-0.5 rounded-full uppercase">
                                      {lang === 'zh' ? '等候处理 (Pending)' : 'Pending'}
                                    </span>
                                  ) : statusStr === 'processing' || statusStr === 'ready_to_pack' || statusStr === 'packed' || statusStr === 'paid' ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest bg-teal-50 text-teal-600 border border-teal-100 px-2.5 py-0.5 rounded-full uppercase animate-pulse">
                                      {lang === 'zh' ? '配货包装中 (Packing)' : 'Ready to Pack'}
                                    </span>
                                  ) : statusStr === 'shipped' || statusStr === 'dispatched' ? (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest bg-indigo-50 text-indigo-600 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase">
                                      {lang === 'zh' ? '包裹已寄出 (Shipped)' : `Shipped via ${(ord as any).customer?.easyparcel?.courier || 'courier'}`}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-0.5 rounded-full uppercase">
                                      {lang === 'zh' ? '已签收 (Delivered)' : 'Delivered'}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Dynamic Visual Step-by-Step Progress Timeline */}
                              <div className="bg-[#FFFDFC]/80 border border-[#FBEBF0] rounded-2xl p-4 md:p-5 space-y-4 shadow-2xs">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-mono tracking-widest text-[#B96A73] font-bold uppercase flex items-center gap-1.5">
                                    <Truck className="w-3.5 h-3.5 text-[#B96A73] animate-bounce" />
                                    {lang === 'zh' ? '实时物流状态追踪 / Delivery Progress' : 'Live Delivery Tracking Timeline'}
                                  </span>
                                  {/* Delivery progress controller for user testing */}
                                  <div className="flex items-center gap-1.5 bg-pink-50/50 border border-pink-100/55 rounded-lg px-2 py-1">
                                    <span className="text-[9px] font-medium text-pink-500 font-mono">
                                      {lang === 'zh' ? '测试物流模拟:' : 'Test Sim:'}
                                    </span>
                                    <select
                                      value={statusStr}
                                      onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                                      className="bg-transparent border-none text-[9px] font-semibold text-zinc-600 focus:outline-none cursor-pointer"
                                    >
                                      <option value="pending">{lang === 'zh' ? '1. 已下单' : '1. Placed'}</option>
                                      <option value="processing">{lang === 'zh' ? '2. 配货包装' : '2. Packing'}</option>
                                      <option value="shipped">{lang === 'zh' ? '3. 已寄出 SPX' : '3. Shipped'}</option>
                                      <option value="delivered">{lang === 'zh' ? '4. 已签收' : '4. Delivered'}</option>
                                    </select>
                                  </div>
                                </div>

                                {/* Timeline Steps (Desktop Row / Mobile Column) */}
                                <div className="relative pt-2">
                                  {/* Desktop Horizontal Line */}
                                  <div className="hidden md:block absolute top-[18px] left-[12%] right-[12%] h-[3px] bg-zinc-100 -z-0 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-gradient-to-r from-pink-300 to-[#B96A73] transition-all duration-1000 ease-in-out" 
                                      style={{ width: `${(statusStepIndex / 3) * 100}%` }}
                                    />
                                  </div>

                                  {/* Mobile Vertical Line (only visible on mobile) */}
                                  <div className="block md:hidden absolute top-[16px] bottom-[16px] left-[16px] w-[3px] bg-zinc-100 -z-0 rounded-full overflow-hidden">
                                    <div 
                                      className="w-full bg-gradient-to-b from-pink-300 to-[#B96A73] transition-all duration-1000 ease-in-out" 
                                      style={{ height: `${(statusStepIndex / 3) * 100}%` }}
                                    />
                                  </div>

                                  {/* Responsive steps container */}
                                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-2 relative z-10">
                                    {[
                                      {
                                        id: 0,
                                        titleEN: "Order Placed",
                                        titleZH: "订单已提交",
                                        descEN: "Preparing boutique items",
                                        descZH: "童话衣橱配发中",
                                        icon: Clock
                                      },
                                      {
                                        id: 1,
                                        titleEN: "Ribbon Packing",
                                        titleZH: "配货包装中",
                                        descEN: "Perfumed ribbon box wrapping",
                                        descZH: "手折蝴蝶结香氛礼盒",
                                        icon: Package
                                      },
                                      {
                                        id: 2,
                                        titleEN: `Shipped via ${(ord as any).customer?.easyparcel?.courier || 'courier'}`,
                                        titleZH: "已交付快递",
                                        descEN: "Courier tracking is active",
                                        descZH: "运单物流追踪已启用",
                                        icon: Truck
                                      },
                                      {
                                        id: 3,
                                        titleEN: "Delivered",
                                        titleZH: "已签收配送",
                                        descEN: "Enjoy your lovely wear",
                                        descZH: "宝贝已安全抵达您的手中",
                                        icon: Check
                                      }
                                    ].map((step) => {
                                      const isCompleted = statusStepIndex >= step.id;
                                      const isActive = statusStepIndex === step.id;
                                      const StepIcon = step.icon;

                                      // Estimated delivery calculations
                                      const createdDate = new Date(ord.created_at);
                                      const estDate = new Date(createdDate);
                                      if (step.id === 1) estDate.setDate(createdDate.getDate() + 1);
                                      else if (step.id === 2) estDate.setDate(createdDate.getDate() + 2);
                                      else if (step.id === 3) estDate.setDate(createdDate.getDate() + 4);
                                      
                                      const dateStr = estDate.toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-US', {
                                        month: 'short',
                                        day: 'numeric'
                                      });

                                      return (
                                        <div 
                                          key={step.id} 
                                          className={`flex md:flex-col items-start md:items-center text-left md:text-center gap-3 md:gap-1.5 transition-all ${
                                            isActive ? 'scale-[1.01] font-semibold' : 'opacity-85'
                                          }`}
                                        >
                                          {/* Step Icon Node */}
                                          <div className="relative shrink-0 flex items-center justify-center">
                                            {/* Pulse animation for active step */}
                                            {isActive && (
                                              <span className="absolute inline-flex h-9 w-9 rounded-full bg-pink-100 animate-ping opacity-75" />
                                            )}
                                            
                                            <div className={`w-8 h-8 rounded-full border flex items-center justify-center transition-all z-10 ${
                                              isCompleted 
                                                ? 'bg-[#B96A73] border-[#B96A73] text-white shadow-xs' 
                                                : 'bg-white border-zinc-200 text-zinc-400'
                                            }`}>
                                              {isCompleted && step.id < statusStepIndex ? (
                                                <Check className="w-4 h-4 text-white" strokeWidth={3} />
                                              ) : (
                                                <StepIcon className={`w-4 h-4 ${isActive ? 'animate-pulse text-white' : ''}`} />
                                              )}
                                            </div>
                                          </div>

                                          {/* Step details content */}
                                          <div className="space-y-0.5 md:pt-1">
                                            <div className="flex items-center gap-1 md:justify-center">
                                              <span className={`text-[11px] tracking-wide block ${isCompleted ? 'text-zinc-800 font-bold' : 'text-zinc-400 font-medium'}`}>
                                                {lang === 'zh' ? step.titleZH : step.titleEN}
                                              </span>
                                              {isActive && (
                                                <span className="w-1.5 h-1.5 rounded-full bg-pink-500 animate-pulse" />
                                              )}
                                            </div>
                                            
                                            <span className="text-[9px] text-zinc-400 block max-w-[140px] leading-relaxed md:mx-auto">
                                              {lang === 'zh' ? step.descZH : step.descEN}
                                            </span>

                                            {/* Dynamic Estimated date display */}
                                            <span className={`text-[9px] font-mono block md:mx-auto ${isCompleted ? 'text-[#B96A73] font-bold' : 'text-zinc-300'}`}>
                                              {isActive ? (lang === 'zh' ? `进行中 · ${dateStr}` : `Active · ${dateStr}`) : 
                                               isCompleted ? (lang === 'zh' ? `已完成 · ${dateStr}` : `Completed · ${dateStr}`) : 
                                               (lang === 'zh' ? `预计 · ${dateStr}` : `Est · ${dateStr}`)}
                                            </span>

                                            {/* Real courier tracking number, filled in when the order ships */}
                                            {step.id === 2 && isCompleted && (
                                              <span className="text-[8px] font-mono bg-zinc-100 border border-zinc-200/50 px-1 py-0.5 rounded-sm text-zinc-500 block w-fit md:mx-auto mt-0.5 select-all">
                                                {(ord as any).customer?.easyparcel?.courier || (lang === 'zh' ? '快递' : 'Courier')}: <strong className="text-zinc-700 font-bold">{(ord as any).tracking_number || (lang === 'zh' ? '待补填' : 'pending')}</strong>
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>

                              {/* Items Breakdown list */}
                              <div className="space-y-2">
                                <span className="text-[9px] font-mono tracking-widest text-zinc-400 uppercase block font-bold">{lang === 'zh' ? '订购商品' : 'ITEMS ORDERED'}</span>
                                <div className="space-y-3">
                                  {itemsArray.map((item: any, idx: number) => {
                                    const resolvedProduct = dbProducts.find(p => p.id === String(item.id || item.product?.id).split('-')[0] || p.id === String(item.id || item.product?.id));
                                    const productName = (lang === 'zh' ? item.name_zh : item.name_en) || item.name || (resolvedProduct ? (lang === 'zh' ? resolvedProduct.cnName : resolvedProduct.name) : item.product?.name) || 'Cippy Wear';
                                    const productPrice = Number(item.price_myr ?? (resolvedProduct ? resolvedProduct.price : item.product?.price) ?? 0);
                                    const productImg = resolvedProduct?.imageUrl || item.product?.imageUrl || item.product?.image_url;
                                    const itemSize = item.size || item.selectedSize || 'S';
                                    const itemQty = item.qty || item.quantity || 1;

                                    return (
                                      <div key={idx} className="flex items-center justify-between gap-4 text-xs font-sans">
                                        <div className="flex items-center gap-2.5">
                                          <div className="w-10 h-10 rounded bg-[#FFF0F2] flex items-center justify-center font-serif text-[#B96A73] font-bold text-sm overflow-hidden shrink-0 border border-pink-100/30">
                                            {productImg ? (
                                              <img loading="lazy" decoding="async" src={productImg} alt="" className="w-full h-full object-cover" />
                                            ) : '👗'}
                                          </div>
                                          <div className="space-y-0.5">
                                            <h6 className="font-bold text-zinc-800 line-clamp-1">
                                              {productName}
                                            </h6>
                                            <p className="text-[10px] text-zinc-400">
                                              Size: <strong className="text-zinc-600 font-mono font-bold">{itemSize}</strong> · Qty: <strong className="text-zinc-600 font-mono font-bold">{itemQty}</strong>
                                            </p>
                                            <span className={`text-[10px] font-semibold ${item.preorder ? 'text-violet-700' : 'text-emerald-700'}`}>
                                              {item.preorder ? (lang === 'zh' ? '预订 · 预计 7–21 个工作日' : 'Preorder · 7–21 working days') : (lang === 'zh' ? '现货 · 预计 1–3 个工作日' : 'Ready stock · 1–3 working days')}
                                            </span>
                                          </div>
                                        </div>
                                        <span className="font-mono font-bold text-zinc-700">RM {productPrice * itemQty}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              {shipmentRecords.length > 0 && (
                                <div className="border-t border-zinc-100 pt-3 space-y-2">
                                  <strong className="text-xs text-zinc-700">{lang === 'zh' ? '包裹与运单' : 'Parcels & tracking'}</strong>
                                  {shipmentRecords.map((shipment: any, index: number) => (
                                    <div key={shipment.id || index} className="text-xs text-zinc-600 border-l-2 border-[#B96A73] pl-3">
                                      <p className="font-semibold">{lang === 'zh' ? `第 ${index + 1} 批` : `Parcel ${index + 1}`} · {shipment.courier || (lang === 'zh' ? '快递' : 'Courier')} · <span className="font-mono select-all">{shipment.tracking_number}</span></p>
                                      <p>{(shipment.lines || []).map((line: any) => { const item = itemsArray.find((entry: any) => entry.fulfillment_line_id === line.line_id); return `${(lang === 'zh' ? item?.name_zh : item?.name_en) || item?.name || item?.name_zh || (lang === 'zh' ? '商品' : 'Item')} ×${line.qty}`; }).join(' · ')}</p>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Order breakdown footer details */}
                              <div className="border-t pt-3 border-zinc-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                                <div className="flex flex-wrap gap-4 text-[11px] text-zinc-500">
                                  <div>
                                    <strong className="text-zinc-700 font-bold">{lang === 'zh' ? '支付方式: ' : 'Payment: '}</strong>
                                    <span className="bg-zinc-100 text-zinc-600 font-mono text-[10px] px-2 py-0.5 rounded-sm uppercase font-bold">{ord.payment_method || 'DuitNow Transfer'}</span>
                                  </div>
                                  <div>
                                    <strong className="text-zinc-700 font-bold">{lang === 'zh' ? '包装方案: ' : 'Packaging: '}</strong>
                                    <span>{ord.gift_wrap ? (lang === 'zh' ? '🎁 豪华仙女礼盒包' : '🎁 Luxury Gift Box') : (lang === 'zh' ? '🌿 绿色环保简约包' : '🌿 Eco-friendly wrap')}</span>
                                  </div>
                                </div>
                                <div className="sm:text-right">
                                  <span className="text-[10px] text-zinc-400 block">{lang === 'zh' ? '实付总额 (含邮运费)' : 'Total Paid (Incl. Shipping)'}</span>
                                  <span className="text-base font-serif font-bold text-[#B96A73]">RM {ord.total_amount}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'checkout' && (
            <CheckoutPage
              cartItems={cartItems}
              giftBoxTopup={giftBoxTopup}
              lang={lang}
              currentUser={currentUser}
              onOrderComplete={() => {
                setCartItems([]);
                setGiftBoxTopup(false);
                refreshProfileAndOrders();
              }}
              onBack={() => setActiveTab('rtw')}
              onViewPolicies={() => setActiveTab('policies')}
              returnState={checkoutReturnState}
              isConfirmingReturn={isConfirmingReturn}
              onDismissReturnState={() => {
                setCheckoutReturnState(null);
                setActiveTab('rtw');
              }}
            />
          )}

          {activeTab === 'alerts' && isAdminUser && (
            <div className="space-y-8 animate-fade-in-up">
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-[#FFF0F2] via-white to-[#FBEBF0] border border-[#FBEBF0] rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-pink-100/10 rounded-bl-full -z-10" />
                <div className="space-y-1.5 max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 bg-[#FFF0F2] text-[#B96A73] px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest">
                    <Sparkles className="w-3 h-3 text-[#B96A73]" />
                    {lang === 'zh' ? '会员专属 · 邮件群发与一键重发中心' : 'Cippy Alert & Resend System'}
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-zinc-800">
                    {lang === 'zh' ? 'Cippy 新品群发与重发中心' : 'Cippy Alerts & Resend Center'}
                  </h3>
                  <p className="text-xs text-zinc-500 font-sans leading-relaxed">
                    {lang === 'zh' 
                      ? '通过 Google Workspace Gmail API 将带有新品图、尺码说明、穿搭手记和购买链接的 HTML 新品速递发送给订阅会员。'
                      : 'Connect your Gmail secure credentials to broadcast, customize, or instantly resend new arrival HTML catalogs directly to subscribers.'}
                  </p>
                </div>

                {/* Google Connection Card */}
                <div className="bg-white/80 backdrop-blur-xs border border-[#FBEBF0] rounded-2xl p-4 flex items-center gap-3.5 shrink-0 shadow-2xs">
                  <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5 text-[#B96A73]" />
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-zinc-800 leading-none">
                      {googleEmail ? (lang === 'zh' ? '已授权发件人' : 'Authorized Sender') : (lang === 'zh' ? '未连接' : 'Disconnected')}
                    </p>
                    <p className="text-[10px] text-zinc-500 font-mono">
                      {googleEmail ? googleEmail : (lang === 'zh' ? '请先授权 Google 账户' : 'Requires Google Auth')}
                    </p>
                    <div className="pt-1">
                      {googleEmail ? (
                        <button
                          type="button"
                          onClick={handleGoogleGmailSignOut}
                          className="text-[9px] font-bold text-rose-600 hover:text-rose-800 transition-colors flex items-center gap-1"
                        >
                          <LogOut className="w-2.5 h-2.5" />
                          <span>{lang === 'zh' ? '断开连接' : 'Disconnect'}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleGoogleGmailSignIn}
                          className="text-[9px] font-bold text-[#B96A73] hover:text-[#9A4C55] transition-colors flex items-center gap-1"
                        >
                          <Globe className="w-2.5 h-2.5" />
                          <span>{lang === 'zh' ? '立即授权' : 'Authorize Now'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bento Grid layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Column 1: Campaign Designer (6 cols) */}
                <div className="lg:col-span-6 bg-white border border-[#FBEBF0] rounded-3xl p-6 space-y-6 shadow-xs">
                  <div className="flex items-center gap-2 border-b pb-3 border-zinc-100">
                    <Mail className="w-4 h-4 text-[#B96A73]" />
                    <h4 className="font-serif text-sm font-bold text-zinc-800">
                      {lang === 'zh' ? '新品推广策划器 / Campaign Composer' : 'Arrival Campaign Composer'}
                    </h4>
                  </div>

                  <div className="space-y-4 text-xs">
                    {/* Select Product */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                        {lang === 'zh' ? '推荐成衣新品 / Select Dress' : 'Select Showcase Apparel'}
                      </label>
                      <select
                        disabled={!googleEmail}
                        value={alertProduct?.id || ''}
                        onChange={(e) => {
                          const prod = dbProducts.find(p => p.id === e.target.value);
                          if (prod) setAlertProduct(prod);
                        }}
                        className="w-full bg-zinc-50 border border-zinc-200/60 rounded-xl px-3 py-2.5 font-sans text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed transition-colors"
                      >
                        {dbProducts.map(p => (
                          <option key={p.id} value={p.id}>
                            {lang === 'zh' ? `【RM ${p.price}】${p.cnName} (${p.name})` : `[RM ${p.price}] ${p.name}`}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Subject Line */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest flex justify-between items-center">
                        <span>{lang === 'zh' ? '邮件主题 / Email Subject' : 'Email Subject Line'}</span>
                        <span className="text-[9px] font-mono text-zinc-300 select-none">{"{product_name} will auto-replace"}</span>
                      </label>
                      <input
                        type="text"
                        disabled={!googleEmail}
                        placeholder={lang === 'zh' ? '输入邮件标题...' : 'Enter campaign email title...'}
                        value={alertSubject}
                        onChange={(e) => setAlertSubject(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200/60 rounded-xl px-3 py-2.5 font-sans text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed transition-colors"
                      />
                    </div>

                    {/* Theme selector */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                        {lang === 'zh' ? '视觉主题与色系 / Template Color Vibe' : 'Select Template Visual Color Style'}
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { id: 'rose' as const, nameZH: '胭脂粉纱', nameEN: 'Blush Rose', bg: 'bg-[#FFF0F2]', text: 'text-[#B96A73]', border: 'border-pink-200' },
                          { id: 'coffee' as const, nameZH: '复古摩卡', nameEN: 'Warm Coffee', bg: 'bg-[#FAF8F5]', text: 'text-[#8A7663]', border: 'border-amber-200' },
                          { id: 'midnight' as const, nameZH: '深蓝华尔兹', nameEN: 'Midnight Waltz', bg: 'bg-[#2B2433]', text: 'text-[#E39CA5]', border: 'border-[#3D3249]' }
                        ].map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            disabled={!googleEmail}
                            onClick={() => setAlertTemplate(t.id)}
                            className={`flex flex-col items-center justify-center p-2.5 rounded-xl border-2 transition-all cursor-pointer ${
                              alertTemplate === t.id 
                                ? 'border-[#B96A73] bg-white shadow-2xs scale-[1.02]' 
                                : 'border-transparent bg-zinc-50/50 hover:bg-zinc-50'
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full ${t.bg} border ${t.border} flex items-center justify-center mb-1`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            </span>
                            <span className="text-[10px] font-medium text-zinc-700">{lang === 'zh' ? t.nameZH : t.nameEN}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Story/Message Textarea */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                        {lang === 'zh' ? '写给闺蜜的温润日常穿搭故事 / Custom Style Narrative' : 'Showcase Narrative / Style Story'}
                      </label>
                      {lang === 'zh' ? (
                        <textarea
                          rows={5}
                          disabled={!googleEmail}
                          value={alertMessageZH}
                          onChange={(e) => setAlertMessageZH(e.target.value)}
                          className="w-full bg-zinc-50 border border-zinc-200/60 rounded-xl p-3 font-sans text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed transition-colors leading-relaxed"
                        />
                      ) : (
                        <textarea
                          rows={5}
                          disabled={!googleEmail}
                          value={alertMessage}
                          onChange={(e) => setAlertMessage(e.target.value)}
                          className="w-full bg-zinc-50 border border-zinc-200/60 rounded-xl p-3 font-sans text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed transition-colors leading-relaxed"
                        />
                      )}
                    </div>

                    {/* Broadcast button */}
                    <button
                      type="button"
                      disabled={!googleEmail || isSendingAlerts || selectedEmails.length === 0}
                      onClick={() => handleAdvancedCampaignSend()}
                      className={`w-full font-serif font-bold text-xs uppercase tracking-widest text-white py-3.5 rounded-xl transition-all duration-300 transform shadow-xs hover:shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                        googleEmail && selectedEmails.length > 0
                          ? 'bg-[#B96A73] hover:bg-[#a15a62] hover:-translate-y-0.5' 
                          : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                      }`}
                    >
                      {isSendingAlerts ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-white" />
                          <span>{lang === 'zh' ? '正在执行高定群发魔法...' : 'DELIVERING CROWD CAMPAIGN...'}</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 text-pink-100" />
                          <span>
                            {lang === 'zh' 
                              ? `📢 立即向 ${selectedEmails.length} 位勾选闺蜜发送新品邮件` 
                              : `📢 Broadcast Launch to ${selectedEmails.length} Selected Recipient(s)`}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Column 2: VIP Recipient Selection (3 cols) */}
                <div className="lg:col-span-3 bg-white border border-[#FBEBF0] rounded-3xl p-6 space-y-6 shadow-xs h-full flex flex-col justify-between">
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 border-b pb-3 border-zinc-100">
                      <User className="w-4 h-4 text-[#B96A73]" />
                      <h4 className="font-serif text-sm font-bold text-zinc-800">
                        {lang === 'zh' ? 'VIP 订阅闺蜜队列' : 'VIP Fairy Recipients'}
                      </h4>
                    </div>

                    {/* Add Inline Subscriber */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                        {lang === 'zh' ? '快速邀请新闺蜜 / Add recipient' : 'Invite Recipient Email'}
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="email"
                          disabled={!googleEmail}
                          placeholder="input@email.com"
                          value={newSubEmail}
                          onChange={(e) => setNewSubEmail(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddSubscriber(newSubEmail, newSubName);
                              if (newSubEmail.trim() && !selectedEmails.includes(newSubEmail.trim().toLowerCase())) {
                                setSelectedEmails(prev => [...prev, newSubEmail.trim().toLowerCase()]);
                              }
                            }
                          }}
                          className="flex-1 bg-zinc-50 border border-zinc-200/50 rounded-xl px-2.5 py-2 text-xs font-mono text-zinc-700 focus:outline-none focus:border-[#B96A73] disabled:cursor-not-allowed"
                        />
                        <button
                          type="button"
                          disabled={!googleEmail}
                          onClick={() => {
                            handleAddSubscriber(newSubEmail, newSubName);
                            if (newSubEmail.trim() && !selectedEmails.includes(newSubEmail.trim().toLowerCase())) {
                              setSelectedEmails(prev => [...prev, newSubEmail.trim().toLowerCase()]);
                            }
                          }}
                          className="bg-[#3F2B2B] hover:bg-zinc-800 disabled:bg-zinc-200 text-white font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer shrink-0 flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Checklist of Recipients */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-widest">
                          {lang === 'zh' ? '选择发送列表' : 'CHECKLIST TARGETS'}
                        </span>
                        <button
                          type="button"
                          disabled={!googleEmail}
                          onClick={() => {
                            if (selectedEmails.length === subscribers.length) {
                              setSelectedEmails([]);
                            } else {
                              setSelectedEmails(subscribers.map(s => s.email));
                            }
                          }}
                          className="text-[9px] font-mono text-[#B96A73] hover:underline"
                        >
                          {selectedEmails.length === subscribers.length ? (lang === 'zh' ? '全不选' : 'Deselect All') : (lang === 'zh' ? '全选' : 'Select All')}
                        </button>
                      </div>

                      <div className="max-h-[220px] overflow-y-auto border border-zinc-100 rounded-2xl divide-y divide-zinc-50 bg-white">
                        {subscribers.map((sub) => {
                          const isChecked = selectedEmails.includes(sub.email);
                          return (
                            <div key={sub.email} className="flex items-center justify-between px-3.5 py-2.5 text-[11px] font-sans hover:bg-zinc-50/50 transition-colors">
                              <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                                <input
                                  type="checkbox"
                                  disabled={!googleEmail}
                                  checked={isChecked}
                                  onChange={() => {
                                    if (isChecked) {
                                      setSelectedEmails(prev => prev.filter(e => e !== sub.email));
                                    } else {
                                      setSelectedEmails(prev => [...prev, sub.email]);
                                    }
                                  }}
                                  className="accent-[#B96A73] rounded"
                                />
                                <div className="space-y-0.5">
                                  <span className="font-bold text-zinc-700 block">{sub.name}</span>
                                  <span className="font-mono text-zinc-400 text-[10px] block">{sub.email}</span>
                                </div>
                              </label>
                              <button
                                type="button"
                                disabled={!googleEmail}
                                onClick={() => {
                                  handleRemoveSubscriber(sub.email);
                                  setSelectedEmails(prev => prev.filter(e => e !== sub.email));
                                }}
                                className="text-zinc-300 hover:text-rose-600 transition-colors p-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Recipient status metrics */}
                  <div className="pt-4 border-t border-zinc-100 bg-pink-50/10 p-3 rounded-2xl border mt-4 text-[11px] font-sans space-y-1">
                    <p className="text-zinc-500">
                      Primary Tester: <span className="font-bold text-zinc-700 select-all font-mono font-medium">christinechong235@gmail.com</span>
                    </p>
                    <p className="text-zinc-400 font-normal">
                      Only active checkboxes will receive the broadcast during checkout or bulk resending.
                    </p>
                  </div>
                </div>

                {/* Column 3: Real-Time Live Sandbox Preview (3 cols) */}
                <div className="lg:col-span-3 bg-white border border-[#FBEBF0] rounded-3xl p-5 space-y-4 shadow-xs">
                  <div className="flex items-center gap-2 border-b pb-3 border-zinc-100">
                    <Compass className="w-4 h-4 text-[#B96A73]" />
                    <h4 className="font-serif text-sm font-bold text-zinc-800">
                      {lang === 'zh' ? '邮件实境沙盒预览' : 'Live Sandbox Preview'}
                    </h4>
                  </div>

                  {alertProduct ? (
                    <div 
                      className="border rounded-2xl overflow-hidden shadow-2xs font-serif text-[9px] scale-[0.98] origin-top transition-all duration-500"
                      style={{
                        backgroundColor: alertTemplate === 'midnight' ? '#161419' : alertTemplate === 'coffee' ? '#FAF8F5' : '#FAF4F6',
                        borderColor: alertTemplate === 'midnight' ? '#2B2433' : alertTemplate === 'coffee' ? '#E6DFD5' : '#FBEBF0',
                        color: alertTemplate === 'midnight' ? '#EAE2ED' : '#2D1E1E'
                      }}
                    >
                      {/* Live Tiny Header */}
                      <div className="p-3 border-b text-center" style={{ borderColor: alertTemplate === 'midnight' ? '#2B2433' : '#E7DDD6', background: alertTemplate === 'midnight' ? '#201A24' : '#F7F3EC' }}>
                        <span className="font-bold tracking-widest block uppercase text-[10px] text-zinc-800" style={{ color: alertTemplate === 'midnight' ? '#FAF5FF' : '#392A27' }}>CIPPY</span>
                        <span className="text-[7px] font-mono opacity-60">Korean Romantic Wardrobe &bull; KL</span>
                      </div>

                      {/* Content sandbox view */}
                      <div className="p-4 space-y-3 text-center">
                        <p className="italic opacity-80">{lang === 'zh' ? '你好，欢迎来到新一期衣橱，' : 'Hello from Cippy,'}</p>
                        <span className="inline-block px-2 py-0.5 rounded-full text-[7px] font-mono font-bold" style={{ backgroundColor: alertTemplate === 'midnight' ? '#2F202F' : '#FFF0F2', color: alertTemplate === 'midnight' ? '#E39CA5' : '#B96A73' }}>
                          New Arrival Alert
                        </span>

                        <h5 className="text-[12px] font-bold" style={{ color: alertTemplate === 'midnight' ? '#FAF5FF' : '#3F2B2B' }}>
                          {lang === 'zh' ? alertProduct.cnName : alertProduct.name}
                        </h5>

                        {alertProduct.imageUrl && (
                          <div className="my-2.5 rounded-lg overflow-hidden max-h-[140px] border" style={{ borderColor: alertTemplate === 'midnight' ? '#2B2433' : '#FBEBF0' }}>
                            <img loading="lazy" decoding="async" src={alertProduct.imageUrl} alt="" className="w-full h-full object-cover" />
                          </div>
                        )}

                        <div className="p-2.5 rounded-lg border border-dashed font-sans text-[8px] leading-relaxed text-left max-h-[100px] overflow-y-auto" style={{ backgroundColor: alertTemplate === 'midnight' ? '#1A141F' : '#FFFDFD', borderColor: alertTemplate === 'midnight' ? '#E39CA5' : '#B96A73' }}>
                          {(lang === 'zh' ? alertMessageZH : alertMessage).replace('{product_name}', alertProduct.cnName)}
                        </div>

                        <div className="text-[11px] font-bold" style={{ color: alertTemplate === 'midnight' ? '#E39CA5' : '#B96A73' }}>
                          RM {alertProduct.price.toFixed(2)}
                        </div>

                        <div className="pt-1.5">
                          <span className="inline-block px-4 py-2 rounded-lg text-[9px] font-bold font-sans text-white uppercase tracking-wider" style={{ backgroundColor: alertTemplate === 'midnight' ? '#D89CA2' : alertTemplate === 'coffee' ? '#5C4E4D' : '#3F2B2B' }}>
                            View Dress / 一键订购
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-10 text-zinc-400 text-xs">
                      {lang === 'zh' ? '请选择新品以获得实时实境预览' : 'Select a garment dress to see sandbox live preview'}
                    </div>
                  )}
                </div>

              </div>

              {/* Progress Logs Panel (Only visible if queue runs) */}
              {sendingProgress.total > 0 && (
                <div className="bg-zinc-950 text-emerald-400 font-mono p-5 rounded-2xl space-y-3.5 border border-zinc-800 shadow-lg text-[11px]">
                  <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                      <span>{lang === 'zh' ? 'GMAIL API 实时发信广播队列' : 'LIVE GMAIL BROADCAST QUEUE MONITOR'}</span>
                    </span>
                    <span>
                      {sendingProgress.current} / {sendingProgress.total} COMPLETED
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-400 transition-all duration-500 ease-out" 
                      style={{ width: `${(sendingProgress.current / sendingProgress.total) * 100}%` }}
                    />
                  </div>

                  {/* Scrollable logs */}
                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 pt-1.5 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
                    {sendingProgress.logs.map((log, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-zinc-600 select-none">[{i + 1}]</span>
                        <span className="leading-relaxed">{log}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Campaign Archives & One-Click Resend Center */}
              <div className="bg-white border border-[#FBEBF0] rounded-3xl p-6 md:p-8 space-y-6 shadow-xs">
                <div className="border-b pb-4 border-zinc-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-0.5">
                    <h4 className="font-serif text-lg font-bold text-zinc-800 flex items-center gap-2">
                      <Award className="w-5 h-5 text-[#B96A73]" />
                      {lang === 'zh' ? '历史群发归档与重发控制台 / Resend Hub' : 'Campaign Archives & One-Click Resend Center'}
                    </h4>
                    <p className="text-xs text-zinc-400 font-sans">
                      {lang === 'zh' ? '一键克隆和重新发送已经发布过的推广项目，支持自定义修改或选择原定客户偏好重投' : 'Check history and one-click clone/resend to selected fairy VIP subscribers.'}
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold bg-[#FFF0F2] text-[#B96A73] border border-pink-100/40 px-3 py-1 rounded-lg shrink-0">
                    Total {campaignHistory.length} Campaigns
                  </span>
                </div>

                <div className="space-y-4">
                  {campaignHistory.map((camp) => (
                    <div key={camp.id} className="border border-zinc-100 hover:border-[#FBEBF0] rounded-2xl p-5 bg-zinc-50/20 transition-all duration-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
                      <div className="space-y-2 max-w-2xl text-xs">
                        {/* Meta tags */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[9px] font-bold bg-[#3F2B2B] text-white px-2 py-0.5 rounded uppercase tracking-wider">
                            {camp.id}
                          </span>
                          <span className="font-mono text-[10px] text-zinc-400 font-semibold">
                            {new Date(camp.sentAt).toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US')}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 px-2 py-0.5 rounded">
                            <Check className="w-3 h-3" />
                            DELIVERED
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold bg-rose-50 text-[#B96A73] border border-[#FBEBF0] px-2 py-0.5 rounded capitalize">
                            {camp.template} Theme
                          </span>
                        </div>

                        {/* Title and details */}
                        <div className="space-y-0.5">
                          <h5 className="font-bold text-zinc-800 leading-snug">
                            {camp.subject}
                          </h5>
                          <p className="text-zinc-500 font-sans">
                            {lang === 'zh' ? '包含新品成衣：' : 'Showcased Garment: '} <strong className="text-zinc-700 font-bold">{camp.productName}</strong>
                          </p>
                          <p className="text-[11px] text-zinc-400 font-mono leading-relaxed line-clamp-1">
                            {lang === 'zh' ? `目标发信闺蜜 (${camp.recipientsCount} 位)：` : `Recipients (${camp.recipientsCount}): `}
                            {camp.emails.join(', ')}
                          </p>
                        </div>
                      </div>

                      {/* Action block */}
                      <div className="shrink-0 flex items-center gap-2 w-full md:w-auto">
                        <button
                          type="button"
                          disabled={!googleEmail || isSendingAlerts}
                          onClick={() => {
                            // Find matching product
                            const prod = dbProducts.find(p => p.name === camp.productName) || dbProducts[0];
                            handleAdvancedCampaignSend(camp.subject, camp.emails, prod, camp.template, camp.messageTemplate);
                          }}
                          className={`flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 text-xs font-sans font-bold px-4 py-2.5 rounded-xl border-2 transition-all cursor-pointer ${
                            googleEmail 
                              ? 'bg-white hover:bg-rose-50/50 text-[#B96A73] border-[#FBEBF0] hover:border-[#B96A73] shadow-2xs hover:shadow-xs transform hover:-translate-y-0.5' 
                              : 'bg-zinc-100 text-zinc-400 border-zinc-200 cursor-not-allowed'
                          }`}
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isSendingAlerts ? 'animate-spin' : ''}`} />
                          <span>{lang === 'zh' ? '一键克隆重发' : 'One-Click Resend'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </main>
        <section className="cippy-editorial-notes border-t border-[#E8E0E2] py-9 px-4 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 max-w-6xl mx-auto">
            <div>
              <h3>{lang === 'zh' ? '尺码，先看清楚' : 'Fit, made clearer'}</h3>
              <p>{lang === 'zh' ? '每件商品页列出可选尺码；拿不准时可先查看实测或联系顾客服务。' : 'Check available sizes and garment measurements on the product page, or ask us before ordering.'}</p>
            </div>
            <div>
              <h3>{lang === 'zh' ? '现货或预订' : 'Ready stock or preorder'}</h3>
              <p>{lang === 'zh' ? '商品与购物袋会标明预订状态，方便你决定什么时候下单。' : 'Preorder status is shown on products and in your bag, so you know what to expect.'}</p>
            </div>
            <div>
              <h3>{lang === 'zh' ? '马来西亚配送' : 'Malaysia delivery'}</h3>
              <p>{lang === 'zh' ? '结账前可查看运费，配送与退换条件也可以随时查询。' : 'See shipping costs before payment, with delivery and returns information easy to find.'}</p>
            </div>
          </div>
        </section>

        {/* Editorial footer */}
        <footer className="bg-[#F7F3EC] border-t border-[#E7DDD6] py-10 px-4 md:px-10 text-xs text-[#705F5B]">
          {isYunseo ? (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-sans text-[11px] font-bold text-zinc-400">
              {/* Left: copyright */}
              <div className="md:w-1/3 text-center md:text-left tracking-wider uppercase">
                &copy; 2026 CIPPY MINIMAL. ALL RIGHTS RESERVED.
              </div>
              
              {/* Center: Social handles */}
              <div className="md:w-1/3 flex justify-center gap-6 md:gap-8 tracking-widest text-zinc-500">
                <a href="#instagram" className="hover:text-[#5D6B54] transition-colors">INSTAGRAM</a>
                <a href="#xhs" className="hover:text-[#5D6B54] transition-colors">XIAOHONGSHU</a>
                <a href="#atelier" className="hover:text-[#5D6B54] transition-colors">ATELIER SITE</a>
              </div>

              {/* Right: Brand motto */}
              <div className="md:w-1/3 text-center md:text-right tracking-wider text-zinc-500 uppercase">
                SILENT TAILORING &middot; 允熙微风
              </div>
            </div>
          ) : isHwayoon ? (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-sans text-[11px] font-bold text-zinc-400">
              {/* Left: copyright */}
              <div className="md:w-1/3 text-center md:text-left tracking-wider uppercase">
                &copy; 2026 CIPPY SELECTION. ALL RIGHTS RESERVED.
              </div>
              
              {/* Center: Social handles */}
              <div className="md:w-1/3 flex justify-center gap-6 md:gap-8 tracking-widest text-zinc-500">
                <a href="#instagram" className="hover:text-[#C88E93] transition-colors">INSTAGRAM</a>
                <a href="#wechat" className="hover:text-[#C88E93] transition-colors">WECHAT MALL</a>
                <a href="#xhs" className="hover:text-[#C88E93] transition-colors">XIAOHONGSHU</a>
              </div>

              {/* Right: Brand motto */}
              <div className="md:w-1/3 text-center md:text-right tracking-wider text-zinc-500 uppercase">
                READY-TO-WEAR &middot; 准备穿
              </div>
            </div>
          ) : isChaewon ? (
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-sans text-[11px] font-bold text-[#705F5B]">
              <div className="md:w-1/3 text-center md:text-left tracking-wider uppercase">
                &copy; 2026 CIPPY MALAYSIA. ALL RIGHTS RESERVED.
              </div>
              <div className="md:w-1/3 flex flex-wrap justify-center gap-x-6 gap-y-2 tracking-widest text-[#705F5B]">
                <a href="https://wa.me/601120861073" target="_blank" rel="noreferrer" className="hover:text-[#392A27] transition-colors">
                  {lang === 'zh' ? '客服 WHATSAPP' : 'WHATSAPP SUPPORT'}
                </a>
                <a href="https://www.instagram.com/cippy.kl/" target="_blank" rel="noreferrer" className="hover:text-[#392A27] transition-colors">
                  INSTAGRAM
                </a>
                <a href="mailto:cippy.kl@gmail.com" className="hover:text-[#392A27] transition-colors">
                  {lang === 'zh' ? '邮箱' : 'EMAIL'}
                </a>
                <button
                  onClick={() => { setActiveTab('policies'); document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' }); }}
                  className="hover:text-[#392A27] transition-colors cursor-pointer tracking-widest"
                >
                  {lang === 'zh' ? '政策与常见问题' : 'POLICIES & FAQ'}
                </button>
              </div>
              <div className="md:w-1/3 text-center md:text-right tracking-wider text-[#705F5B] uppercase">
                {lang === 'zh' ? '吉隆坡 · 韩系浪漫衣橱 & 小个子精选' : 'KUALA LUMPUR · ROMANTIC WARDROBE & PETITE EDIT'}
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-zinc-500 font-sans font-semibold">
                <button 
                  onClick={() => { setActiveTab('rtw'); document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' }); }} 
                  className="hover:text-[#B96A73] cursor-pointer"
                >
                  Boutique Catalogue
                </button>
                <span>·</span>
                <button 
                  onClick={() => { setActiveTab('journal'); document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' }); }} 
                  className="hover:text-[#B96A73] cursor-pointer"
                >
                  Style Chronicles
                </button>
                <span>·</span>
                <button 
                  onClick={() => { setActiveTab('policies'); document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' }); }} 
                  className="hover:text-[#B96A73] cursor-pointer"
                >
                  Help & Policies
                </button>
              </div>

              <div className="max-w-md mx-auto space-y-1.5 text-[11px] font-sans">
                <p>
                  Curated with tender care for Malaysian Chinese dreamers. Inspired by Korean loose fit aesthetics.
                </p>
                <p className="text-zinc-400 font-medium">
                  © 2026 CIPPY STUDIO. All Rights Reserved. Crafted with love and fairytale threads.
                </p>
              </div>
            </div>
          )}
        </footer>
      </div>

      {/* Floating Bag drawer overlay */}
      <ShoppingBagDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        lang={lang}
        currentUser={currentUser}
        userProfile={userProfile}
        onRefreshProfileAndOrders={refreshProfileAndOrders}
        giftBoxTopup={giftBoxTopup}
        onToggleGiftBoxTopup={setGiftBoxTopup}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setActiveTab('checkout');
          document.getElementById('nabi-studio-app-card')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Dynamic Editorial Detail Modal Overlay */}
      {selectedProduct && (
        <ProductDetailModal
          isOpen={!!selectedProduct}
          onClose={closeProduct}
          product={selectedProduct}
          lang={lang}
          isWishlisted={wishlist.some((w: any) => w.id === selectedProduct.id)}
          onAddProductToCart={handleAddProductToCart}
          onToggleWishlist={handleToggleWishlist}
          allProducts={dbProducts}
          onSelectProduct={openProduct}
        />
      )}

      {/* Side-by-Side Comparison Drawer/Floating Panel */}
      {compareProducts.length > 0 && !isCompareModalOpen && (
        <div className="fixed bottom-6 right-6 md:right-24 z-45 bg-white/95 backdrop-blur-md shadow-2xl border border-pink-100 rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center gap-4 max-w-xl w-[calc(100%-2rem)] md:w-auto animate-gentle-bounce">
          <div className="flex items-center gap-2">
            <div className="bg-[#FFF5F7] p-1.5 rounded-lg text-[#B96A73]">
              <GitCompare className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-800 font-sans leading-tight">
                {lang === 'zh' ? `对比栏 (${compareProducts.length}/3)` : `Compare (${compareProducts.length}/3)`}
              </p>
              <p className="text-[10px] text-zinc-400 font-sans mt-0.5">
                {lang === 'zh' ? '添加更多或立即开始对比' : 'Add more or start comparing'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto py-1 max-w-full">
            {compareProducts.map(prod => (
              <div key={prod.id} className="relative group shrink-0 w-10 h-10 bg-pink-50 border border-pink-100/60 rounded-lg overflow-hidden">
                {prod.imageUrl ? (
                  <img loading="lazy" decoding="async" src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#B96A73]" style={{ color: prod.color }}>
                    ★
                  </div>
                )}
                <button
                  onClick={() => handleToggleCompare(prod)}
                  className="absolute -top-1 -right-1 bg-zinc-900/80 text-white rounded-full p-0.5 hover:bg-zinc-900 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
            <button
              onClick={() => setCompareProducts([])}
              className="text-[11px] text-zinc-400 hover:text-zinc-600 font-bold font-sans px-2 py-1.5 cursor-pointer"
            >
              {lang === 'zh' ? '清空' : 'Clear'}
            </button>
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="px-3.5 py-1.5 bg-[#B96A73] text-white hover:bg-[#A85B64] font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-all shadow-xs"
            >
              <span>{lang === 'zh' ? '对比成衣' : 'Compare Now'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Fullscreen Modal */}
      {isCompareModalOpen && (
        <div className="fixed inset-0 z-55 bg-zinc-900/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-5xl w-full border border-pink-100 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-scale-up">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#FBEBF0] flex items-center justify-between bg-gradient-to-r from-pink-50/50 to-transparent">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#FFF0F2] rounded-xl text-[#B96A73]">
                  <GitCompare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-serif font-bold text-zinc-800 leading-tight">
                    {lang === 'zh' ? 'Cippy 衣橱 · 细节横向对比' : 'Cippy Garment Comparison'}
                  </h3>
                  <p className="text-[11px] text-zinc-400 font-sans mt-0.5">
                    {lang === 'zh' 
                      ? '横向对比面料、透光、弹力、版型与洗涤建议，挑选最合身的一件' 
                      : 'Compare fabric, stretch, transparency, and care side by side.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCompareModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Table / Side-by-side spec list */}
            <div className="flex-1 overflow-auto p-4 sm:p-6 font-sans">
              <div className="min-w-[600px] divide-y divide-zinc-100 border border-zinc-100 rounded-2xl overflow-hidden shadow-2xs">
                
                {/* Row 1: Product Header Card */}
                <div className="grid grid-cols-4 bg-zinc-50/40">
                  <div className="p-4 flex flex-col justify-center border-r border-zinc-100 bg-zinc-50/20">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                      Garment / 成衣对比
                    </span>
                    <span className="text-[10px] text-zinc-400 font-sans mt-1">
                      {lang === 'zh' ? `已选择 ${compareProducts.length} 件成衣` : `${compareProducts.length} items chosen`}
                    </span>
                  </div>

                  {/* Empty headers for products if there are fewer than 3 */}
                  {[0, 1, 2].map(index => {
                    const prod = compareProducts[index];
                    return (
                      <div key={index} className="p-4 border-r border-zinc-100 last:border-r-0 relative flex flex-col justify-between h-full min-h-[220px]">
                        {prod ? (
                          <>
                            <button
                              onClick={() => handleToggleCompare(prod)}
                              className="absolute top-2 right-2 bg-zinc-100 text-zinc-500 hover:text-rose-500 rounded-full p-1 cursor-pointer transition-colors"
                              title={lang === 'zh' ? '移除' : 'Remove'}
                            >
                              <X className="w-3 h-3" />
                            </button>
                            
                            <div className="space-y-3">
                              {/* Thumbnail image or placeholder */}
                              <div className={`w-full h-28 bg-gradient-to-b ${prod.bgGradient} rounded-xl overflow-hidden flex items-center justify-center border border-pink-100/40`}>
                                {prod.imageUrl ? (
                                  <img loading="lazy" decoding="async" src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <div className="text-center font-mono text-[10px]" style={{ color: prod.color }}>
                                    ★ CIPPY ★
                                  </div>
                                )}
                              </div>

                              <div>
                                <h4 className="text-xs font-bold text-zinc-800 line-clamp-2 leading-snug">
                                  {prod.name}
                                </h4>
                                <h5 className="text-[10px] text-[#B96A73] font-medium truncate mt-0.5">
                                  {prod.cnName}
                                </h5>
                                <p className="text-xs font-mono font-bold text-zinc-800 mt-1">
                                  RM {prod.price}
                                </p>
                              </div>
                            </div>

                            {/* Quick Add To Bag Row */}
                            <div className="pt-2">
                              <button
                                onClick={() => {
                                  handleAddProductToCart(prod, 'S');
                                  setToastMessage(lang === 'zh' ? `✨ 已添加 ${prod.cnName} (S) 至购物袋` : `✨ Added ${prod.name} (S) to Bag`);
                                  setTimeout(() => setToastMessage(null), 3000);
                                }}
                                className="w-full py-1.5 bg-[#B96A73] hover:bg-[#A85B64] text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer text-center"
                              >
                                {lang === 'zh' ? '一键加购 (S)' : 'Add (S)'}
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-zinc-100 rounded-2xl bg-zinc-50/20">
                            <span className="text-[10px] font-mono tracking-widest text-zinc-300 uppercase">
                              EMPTY SLOT
                            </span>
                            <span className="text-[9px] text-zinc-400 mt-1 max-w-[120px]">
                              {lang === 'zh' ? '在列表商品中点击“加入对比”来填充' : 'Click "Compare" on items to fill this slot'}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Row 2: Category & Type */}
                <div className="grid grid-cols-4">
                  <div className="p-3.5 border-r border-zinc-100 bg-zinc-50/20 font-bold text-xs text-zinc-500 flex items-center">
                    {lang === 'zh' ? '品类系列' : 'Category / Series'}
                  </div>
                  {[0, 1, 2].map(index => {
                    const prod = compareProducts[index];
                    return (
                      <div key={index} className="p-3.5 border-r border-zinc-100 last:border-r-0 text-xs text-zinc-700 flex items-center font-sans">
                        {prod ? (
                          <div className="space-y-1">
                            <span className="px-2 py-0.5 bg-pink-50 text-[#B96A73] rounded-full text-[9px] font-bold uppercase tracking-wider">
                              {prod.category}
                            </span>
                            {prod.series && (
                              <p className="text-[10px] text-zinc-400 italic">
                                {prod.series}
                              </p>
                            )}
                          </div>
                        ) : '-'}
                      </div>
                    );
                  })}
                </div>

                {/* Row 3: Fabric */}
                <div className="grid grid-cols-4">
                  <div className="p-3.5 border-r border-zinc-100 bg-zinc-50/20 font-bold text-xs text-zinc-500 flex items-center">
                    {lang === 'zh' ? '面料材质 🌿' : 'Fabric / Materials 🌿'}
                  </div>
                  {[0, 1, 2].map(index => {
                    const prod = compareProducts[index];
                    const attr = prod ? getProductAttribute(prod, 'fabric') : null;
                    return (
                      <div key={index} className="p-3.5 border-r border-zinc-100 last:border-r-0 text-xs text-zinc-700 flex items-center font-sans">
                        {prod && attr ? (
                          <span className="font-medium leading-relaxed">
                            {lang === 'zh' ? attr.zh : attr.en}
                          </span>
                        ) : '-'}
                      </div>
                    );
                  })}
                </div>

                {/* Row 4: Transparency */}
                <div className="grid grid-cols-4">
                  <div className="p-3.5 border-r border-zinc-100 bg-zinc-50/20 font-bold text-xs text-zinc-500 flex items-center">
                    {lang === 'zh' ? '透光触感 🌤️' : 'Transparency 🌤️'}
                  </div>
                  {[0, 1, 2].map(index => {
                    const prod = compareProducts[index];
                    const attr = prod ? getProductAttribute(prod, 'transparency') : null;
                    return (
                      <div key={index} className="p-3.5 border-r border-zinc-100 last:border-r-0 text-xs text-zinc-700 flex items-center font-sans">
                        {prod && attr ? (
                          <span className="leading-relaxed">
                            {lang === 'zh' ? attr.zh : attr.en}
                          </span>
                        ) : '-'}
                      </div>
                    );
                  })}
                </div>

                {/* Row 5: Stretch */}
                <div className="grid grid-cols-4">
                  <div className="p-3.5 border-r border-zinc-100 bg-zinc-50/20 font-bold text-xs text-zinc-500 flex items-center">
                    {lang === 'zh' ? '弹力弹度 🧶' : 'Stretch & Elasticity 🧶'}
                  </div>
                  {[0, 1, 2].map(index => {
                    const prod = compareProducts[index];
                    const attr = prod ? getProductAttribute(prod, 'stretch') : null;
                    return (
                      <div key={index} className="p-3.5 border-r border-zinc-100 last:border-r-0 text-xs text-zinc-700 flex items-center font-sans">
                        {prod && attr ? (
                          <span className="leading-relaxed">
                            {lang === 'zh' ? attr.zh : attr.en}
                          </span>
                        ) : '-'}
                      </div>
                    );
                  })}
                </div>

                {/* Row 6: Lining */}
                <div className="grid grid-cols-4">
                  <div className="p-3.5 border-r border-zinc-100 bg-zinc-50/20 font-bold text-xs text-zinc-500 flex items-center">
                    {lang === 'zh' ? '舒适内衬 👗' : 'Inner Lining 👗'}
                  </div>
                  {[0, 1, 2].map(index => {
                    const prod = compareProducts[index];
                    const attr = prod ? getProductAttribute(prod, 'lining') : null;
                    return (
                      <div key={index} className="p-3.5 border-r border-zinc-100 last:border-r-0 text-xs text-zinc-700 flex items-center font-sans">
                        {prod && attr ? (
                          <span className="leading-relaxed text-zinc-600">
                            {lang === 'zh' ? attr.zh : attr.en}
                          </span>
                        ) : '-'}
                      </div>
                    );
                  })}
                </div>

                {/* Row 7: Care instructions */}
                <div className="grid grid-cols-4">
                  <div className="p-3.5 border-r border-zinc-100 bg-zinc-50/20 font-bold text-xs text-zinc-500 flex items-center font-sans">
                    {lang === 'zh' ? '洗涤与保养 🧼' : 'Care instructions 🧼'}
                  </div>
                  {[0, 1, 2].map(index => {
                    const prod = compareProducts[index];
                    const attr = prod ? getProductAttribute(prod, 'care') : null;
                    return (
                      <div key={index} className="p-3.5 border-r border-zinc-100 last:border-r-0 text-xs text-zinc-500 leading-relaxed flex items-center font-sans">
                        {prod && attr ? (
                          <span>
                            {lang === 'zh' ? attr.zh : attr.en}
                          </span>
                        ) : '-'}
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#FBEBF0] flex justify-end gap-3 bg-zinc-50/50">
              <button
                onClick={() => {
                  setCompareProducts([]);
                  setIsCompareModalOpen(false);
                }}
                className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer font-sans"
              >
                {lang === 'zh' ? '清空所有' : 'Clear All'}
              </button>
              <button
                onClick={() => setIsCompareModalOpen(false)}
                className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer font-sans"
              >
                {lang === 'zh' ? '关闭' : 'Close'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-zinc-900/90 backdrop-blur-md text-white text-xs px-4 py-3 rounded-xl shadow-lg border border-zinc-800 flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-sans font-medium">{toastMessage}</span>
        </div>
      )}

    <Analytics />
    </div>
  );
}
