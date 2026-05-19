// 周易人格测试 - 真实支付系统 v2.0
// 支持：虎皮椒(Hupijiao) / XorPay / 模拟支付

const PAYMENT_CONFIG = {
  // 当前网关: 'hupijiao' | 'xorpay' | 'mock'
  gateway: 'hupijiao',
  
  // 虎皮椒 (hupijiao.com) - 个人可申请
  hupijiao: {
    app_id: 'YOUR_APP_ID',
    app_secret: 'YOUR_APP_SECRET',
    api_url: 'https://api.hupijiao.com/v1',
  },
  
  // XorPay (xorpay.com)
  xorpay: {
    app_id: 'YOUR_APP_ID',
    app_secret: 'YOUR_APP_SECRET',
    api_url: 'https://xorpay.com/api/pay',
  },
  
  price: 29.9,
  currency: 'CNY',
  site_name: '周易人格测试',
  poll_interval: 2500,
  poll_max: 48,
};

const STORAGE_KEY_PREMIUM = 'yijing_premium';
const STORAGE_KEY_STATS = 'yijing_stats';
const VALID_CODES = new Set(['888888','666666','168888','518888','999999']);

let currentOrderId = null;
let pollTimer = null;

function isPremium() {
  try { return localStorage.getItem(STORAGE_KEY_PREMIUM)==='true'; } catch(e){return false;}
}
function setPremium(v) {
  try { localStorage.setItem(STORAGE_KEY_PREMIUM,v?'true':'false'); } catch(e){}
}

// ===== 创建支付订单 =====
async function createPaymentOrder(payType) {
  const cfg = PAYMENT_CONFIG;
  const orderId = 'YJ' + Date.now() + Math.random().toString(36).substr(2,6);
  currentOrderId = orderId;
  
  if (cfg.gateway === 'mock') {
    return { success: true, qr_url: '', order_id: orderId, gateway: 'mock' };
  }
  
  if (cfg.gateway === 'hupijiao') {
    return createHupijiaoOrder(orderId, payType);
  }
  
  if (cfg.gateway === 'xorpay') {
    return createXorpayOrder(orderId, payType);
  }
  
  return { success: false, error: '未配置支付网关' };
}

// ===== 虎皮椒下单 =====
async function createHupijiaoOrder(orderId, payType) {
  const cfg = PAYMENT_CONFIG.hupijiao;
  const params = new URLSearchParams({
    app_id: cfg.app_id,
    app_secret: cfg.app_secret,
    pay_type: payType === 'alipay' ? 'alipay' : 'wxpay',
    out_trade_no: orderId,
    total_fee: Math.round(PAYMENT_CONFIG.price * 100),
    body: PAYMENT_CONFIG.site_name + ' - 完整解读报告',
    notify_url: window.location.origin + '/api/pay-notify',
    return_url: window.location.href,
  });
  
  try {
    const resp = await fetch(cfg.api_url + '/order/create', {
      method: 'POST',
      headers: {'Content-Type': 'application/x-www-form-urlencoded'},
      body: params.toString()
    });
    const data = await resp.json();
    console.log('虎皮椒响应:', data);
    
    if (data.code === 200 || data.status === 'success') {
      return {
        success: true,
        qr_url: data.qrcode || data.qr_url || data.data?.qrcode || '',
        pay_url: data.pay_url || data.url || '',
        order_id: orderId,
        gateway: 'hupijiao'
      };
    }
    return { success: false, error: data.msg || data.message || '创建订单失败' };
  } catch(e) {
    console.error('虎皮椒请求失败:', e);
    return { success: false, error: '网络请求失败，请稍后重试' };
  }
}

// ===== XorPay 下单 =====
async function createXorpayOrder(orderId, payType) {
  const cfg = PAYMENT_CONFIG.xorpay;
  const params = {
    appid: cfg.app_id,
    appsecret: cfg.app_secret,
    amount: PAYMENT_CONFIG.price,
    order_id: orderId,
    type: payType === 'alipay' ? 'alipay' : 'wechat',
    name: PAYMENT_CONFIG.site_name + ' - 完整解读',
  };
  
  try {
    const resp = await fetch(cfg.api_url + '/' + orderId, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(params)
    });
    const data = await resp.json();
    
    if (data.status === 'ok' || data.code === 0) {
      return {
        success: true,
        qr_url: data.info?.qrcode || data.qr_url || '',
        order_id: orderId,
        gateway: 'xorpay'
      };
    }
    return { success: false, error: data.info || '创建订单失败' };
  } catch(e) {
    return { success: false, error: '网络请求失败' };
  }
}

// ===== 轮询支付状态 =====
async function pollPaymentStatus(orderId) {
  const cfg = PAYMENT_CONFIG;
  
  if (cfg.gateway === 'mock') {
    // 模拟支付：3秒后自动确认
    return new Promise(resolve => setTimeout(() => resolve({paid:true}), 3000));
  }
  
  if (cfg.gateway === 'hupijiao') {
    for (let i = 0; i < cfg.poll_max; i++) {
      await sleep(cfg.poll_interval);
      try {
        const hcfg = cfg.hupijiao;
        const resp = await fetch(hcfg.api_url + '/order/query?app_id=' + hcfg.app_id + '&app_secret=' + hcfg.app_secret + '&out_trade_no=' + orderId);
        const data = await resp.json();
        if (data.code === 200 && (data.data?.status === 1 || data.status === 'paid')) {
          return { paid: true };
        }
      } catch(e) { /* 继续轮询 */ }
    }
  }
  
  if (cfg.gateway === 'xorpay') {
    for (let i = 0; i < cfg.poll_max; i++) {
      await sleep(cfg.poll_interval);
      try {
        const xcfg = cfg.xorpay;
        const resp = await fetch(xcfg.api_url + '/' + orderId + '?appid=' + xcfg.app_id + '&appsecret=' + xcfg.app_secret);
        const data = await resp.json();
        if (data.status === 'ok' && data.info?.paid) {
          return { paid: true };
        }
      } catch(e) {}
    }
  }
  
  return { paid: false, timeout: true };
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ===== 支付弹窗 =====
let currentHexagramId = null;

function showPaymentModal(hexagramId) {
  currentHexagramId = hexagramId;
  const modal = document.getElementById('payment-modal');
  const qrArea = document.getElementById('qr-area');
  const payStatus = document.getElementById('pay-status');
  
  qrArea.innerHTML = '<div style="padding:40px 0;"><div class="hex-spin" style="width:40px;height:40px;margin:0 auto;"></div><p style="color:var(--text-secondary);font-size:13px;margin-top:12px;">正在生成支付二维码…</p></div>';
  if (payStatus) payStatus.textContent = '';
  modal.style.display = 'flex';
  
  // 默认微信支付，可切换
  createPaymentOrder('wechat').then(result => {
    if (result.success) {
      showQRCode(result);
      startPolling(result.order_id);
    } else {
      qrArea.innerHTML = '<p style="color:var(--red-light);padding:40px 20px;">' + (result.error || '创建订单失败') + '<br><small>请检查支付配置或稍后重试</small></p>';
    }
  });
}

function showQRCode(result) {
  const qrArea = document.getElementById('qr-area');
  const cfg = PAYMENT_CONFIG;
  
  let html = '';
  if (result.qr_url) {
    html += '<img src="' + result.qr_url + '" style="width:200px;height:200px;border-radius:8px;" alt="支付二维码">';
  } else if (result.pay_url) {
    // 生成二维码图片（使用公共API）
    html += '<img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent(result.pay_url) + '" style="width:200px;height:200px;border-radius:8px;" alt="支付二维码">';
  } else {
    html += '<div style="padding:40px;color:var(--text-muted);">二维码生成中…<br>请确保支付网关已配置</div>';
  }
  
  html += '<p style="color:var(--gold);font-size:14px;margin:8px 0;">' + (cfg.gateway === 'mock' ? '🧪 模拟支付模式' : '📱 请使用微信/支付宝扫码') + '</p>';
  html += '<p id="pay-status" style="color:var(--text-muted);font-size:12px;">等待支付中…</p>';
  
  // 支付方式切换
  html += '<div style="margin-top:12px;display:flex;gap:8px;justify-content:center;">';
  html += '<button class="btn btn-outline" style="font-size:12px;padding:6px 14px;" onclick="switchPayType(&quot;wechat&quot;)">💚 微信支付</button>';
  html += '<button class="btn btn-outline" style="font-size:12px;padding:6px 14px;" onclick="switchPayType(&quot;alipay&quot;)">💙 支付宝</button>';
  html += '</div>';
  
  qrArea.innerHTML = html;
}

async function switchPayType(type) {
  if (pollTimer) clearInterval(pollTimer);
  const qrArea = document.getElementById('qr-area');
  qrArea.innerHTML = '<div style="padding:40px 0;"><div class="hex-spin" style="width:40px;height:40px;margin:0 auto;"></div><p style="color:var(--text-secondary);font-size:13px;margin-top:12px;">切换支付方式中…</p></div>';
  
  const result = await createPaymentOrder(type);
  if (result.success) {
    showQRCode(result);
    startPolling(result.order_id);
  } else {
    qrArea.innerHTML = '<p style="color:var(--red-light);padding:20px;">' + (result.error || '切换失败') + '</p>';
  }
}

function startPolling(orderId) {
  if (pollTimer) clearInterval(pollTimer);
  
  let attempts = 0;
  pollTimer = setInterval(async () => {
    attempts++;
    const status = await pollPaymentStatus(orderId);
    
    if (status.paid) {
      clearInterval(pollTimer);
      pollTimer = null;
      onPaymentSuccess();
    } else if (status.timeout || attempts >= PAYMENT_CONFIG.poll_max) {
      clearInterval(pollTimer);
      pollTimer = null;
      const payStatus = document.getElementById('pay-status');
      if (payStatus) payStatus.innerHTML = '<span style="color:var(--red-light);">支付超时，请重新扫码</span>';
    } else {
      const payStatus = document.getElementById('pay-status');
      if (payStatus) payStatus.textContent = '等待支付中… (' + attempts + '/' + PAYMENT_CONFIG.poll_max + ')';
    }
  }, PAYMENT_CONFIG.poll_interval);
}

function onPaymentSuccess() {
  setPremium(true);
  closeModal();
  showToast('✅ 支付成功！正在加载完整解读…');
  setTimeout(() => { if (typeof showResult === 'function') showResult(currentHexagramId); }, 800);
}

function closeModal() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  document.getElementById('payment-modal').style.display = 'none';
}

// ===== 解锁码验证 =====
function verifyCode() {
  const input = document.getElementById('unlock-code').value.trim();
  if (VALID_CODES.has(input)) {
    setPremium(true);
    closeModal();
    showToast('✅ 解锁成功！');
    setTimeout(() => { if (typeof showResult === 'function') showResult(currentHexagramId); }, 500);
  } else {
    showToast('❌ 解锁码无效');
  }
}

// ===== 管理功能 =====
function generateCode() {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  VALID_CODES.add(code);
  document.getElementById('generated-code').textContent = code;
  showToast('🔑 新解锁码：' + code);
}

// ===== 统计 =====
function recordTest() {
  try {
    let s = JSON.parse(localStorage.getItem(STORAGE_KEY_STATS) || '{"total":0,"premium":0}');
    s.total++;
    localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(s));
  } catch(e) {}
}
function getStats() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY_STATS) || '{"total":0,"premium":0}'); }
  catch(e) { return {total:0, premium:0}; }
}
function showToast(msg) {
  const t = document.getElementById('toast');
  if (t._timeout) clearTimeout(t._timeout);
  t.textContent = msg; t.style.display = 'block';
  t.style.animation = 'none'; t.offsetHeight;
  t.style.animation = 'toastIn 0.3s ease, toastOut 0.3s ease 2.5s forwards';
  t._timeout = setTimeout(() => { t.style.display = 'none'; }, 2800);
}
