(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const key = 'life-toolkit.decision.v1';
  const defaults = { name: '方案協商（示範）', hour: '100', past: '2', future: '0.5', reward: '300', prob: '60', expense: '0' };
  const labels = { hour: '每小時時間價值', past: '已投入時數', future: '預計追加時數', reward: '新增收益', prob: '成功機率', expense: '額外支出' };
  const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
  let report = '';
  function read() { return Object.fromEntries(Object.keys(defaults).map(id => [id, $(id).value])); }
  function set(data) { for (const id of Object.keys(defaults)) $(id).value = typeof data[id] === 'string' || typeof data[id] === 'number' ? String(data[id]).slice(0, id === 'name' ? 120 : 40) : defaults[id]; }
  function sync() {
    for (const id of ['future', 'prob']) {
      const n = Number($(id).value);
      if (!Number.isFinite(n) || n < 0 || n > DecisionModel.limits[id]) continue;
      if (id === 'future') $(id + 'Range').max = Math.max(10, Math.ceil(n));
      $(id + 'Range').step = 'any';
      $(id + 'Range').value = n;
    }
  }
  function calculate() {
    sync();
    const raw = read(), result = DecisionModel.calculate(raw);
    for (const id of Object.keys(labels)) $(id).setAttribute('aria-invalid', String(!result.valid && result.errors.includes(id)));
    for (const id of ['copy', 'save', 'markdown']) $(id).disabled = !result.valid;
    if (!result.valid) {
      $('validation').textContent = '請修正：' + result.errors.map(id => labels[id]).join('、') + '。請輸入有效範圍內的非負數值。';
      for (const id of ['net', 'ev', 'cost', 'sunk', 'breakEven', 'maxTime', 'roi', 'evLabel', 'costLabel']) $(id).textContent = '—';
      $('net').style.color = 'var(--muted)';
      $('decision').textContent = '輸入完整有效資料後再評估';
      $('evBar').style.width = $('costBar').style.width = '0%';
      $('record').value = report = ''; return;
    }
    $('validation').textContent = '';
    const { ev, cost, net, sunk, breakEven, maxTime, roi } = result;
    const values = {
      net: money(net), ev: money(ev), cost: money(cost), sunk: money(sunk),
      breakEven: breakEven === null ? '無法達成' : breakEven.toFixed(1) + '%' + (breakEven > 100 ? '（超過 100%）' : ''),
      maxTime: maxTime === null ? '無可行時間' : maxTime === Infinity ? '模型無上限' : maxTime.toFixed(2) + ' h',
      roi: roi === null ? '不適用（零成本）' : roi.toFixed(1) + '%'
    };
    for (const [id, value] of Object.entries(values)) $(id).textContent = value;
    const decision = net > 0 ? '可考慮有限度繼續' : net < 0 ? '考慮停止追加投入' : '目前假設下損益兩平';
    $('decision').textContent = decision;
    $('net').style.color = net > 0 ? 'var(--positive)' : net < 0 ? 'var(--negative)' : 'var(--muted)';
    $('evLabel').textContent = values.ev; $('costLabel').textContent = values.cost;
    $('evBar').style.width = 100 * ev / Math.max(ev, cost, 1) + '%';
    $('costBar').style.width = 100 * cost / Math.max(ev, cost, 1) + '%';
    report = `# 決策 ROI｜${raw.name.replace(/[\r\n]/g, ' ') || '未命名案件'}\n\n紀錄時間：${new Date().toLocaleString('zh-TW')}\n幣別：USD\n\n` +
      Object.keys(labels).map(id => `${labels[id]}：${raw[id]}${id === 'prob' ? '%' : ''}`).join('\n') +
      `\n\n預期收益：${values.ev}\n追加成本：${values.cost}\n未來預期淨效益：${values.net}\n沉沒時間成本（獨立呈現）：${values.sunk}\n損益兩平成功機率：${values.breakEven}\n可追加時間上限：${values.maxTime}\n預期 ROI：${values.roi}\n\n決策參考：${decision}\n主觀估計，非保證收益。品質、安全、法律期限及心理負擔需另外評估。\n沉沒成本不扣入未來淨效益；假設未成功時沒有新增收益，追加成本無論成敗均發生。`;
    $('record').value = report;
  }
  function persist() {
    try { localStorage.setItem(key, JSON.stringify(read())); $('storageStatus').textContent = '已自動保存到此瀏覽器。'; }
    catch { $('storageStatus').textContent = '瀏覽器無法保存資料；可使用匯出紀錄。'; }
  }
  function changed() { $('feedback').textContent = ''; calculate(); persist(); }
  for (const id of Object.keys(defaults)) $(id).addEventListener('input', changed);
  for (const id of ['future', 'prob']) $(id + 'Range').addEventListener('input', () => { $(id).value = $(id + 'Range').value; changed(); });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(report); $('feedback').textContent = '已複製，可貼到 Notion。'; }
    catch { $('record').parentElement.open = true; $('record').focus(); $('record').select(); $('feedback').textContent = '請按 Command+C / Ctrl+C，或長按選取文字複製。'; }
  });
  function download(extension) {
    const url = URL.createObjectURL(new Blob([report], { type: extension === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'decision-roi-' + new Date().toISOString().slice(0, 10) + '.' + extension;
    document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    $('feedback').textContent = '已產生 ' + extension.toUpperCase() + ' 紀錄。';
  }
  $('save').addEventListener('click', () => download('txt'));
  $('markdown').addEventListener('click', () => download('md'));
  $('reset').addEventListener('click', () => { set(defaults); changed(); $('feedback').textContent = '已重設為示範數值。'; });
  $('clear').addEventListener('click', () => {
    try {
      localStorage.removeItem(key); localStorage.removeItem('life-toolkit.theme'); set(defaults); calculate();
      $('storageStatus').textContent = '已清除本工具的本機資料；目前為未保存示範。再次修改輸入時恢復自動保存。';
      $('feedback').textContent = '已清除輸入及主題偏好。已下載檔案與剪貼簿不受影響。';
    } catch { $('feedback').textContent = '無法存取本機儲存空間，請從瀏覽器設定清除此網站資料。'; }
  });
  set(defaults);
  try {
    const saved = localStorage.getItem(key);
    if (saved) { const data = JSON.parse(saved); if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid saved data'); set(data); }
    $('storageStatus').textContent = saved ? '已還原本機輸入；修改時自動保存。' : '目前為示範；修改輸入時自動保存在此瀏覽器。';
  } catch { $('storageStatus').textContent = '無法還原本機資料，已載入示範。'; }
  calculate();
})();
