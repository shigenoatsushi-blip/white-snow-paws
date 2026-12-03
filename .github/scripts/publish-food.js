/* ===================================================================
   フード（犬用おやつ5商品）一般公開スクリプト
   - food.html / food-detail.html: パスワードゲートと noindex を削除
   - index.html: カテゴリーのフードカードを COMING SOON 解除しリンク化
   - index.html: トップのスライドショーに写真C（images/food/hero-c.jpg）を追加
   - 全ページ: フッターの「フード（準備中）」をリンク化
   - sitemap.xml: フードの一覧・購入ページを追加
   何度実行しても安全（適用済みならスキップ）。変更があった時だけ書き込む。
   =================================================================== */
const fs = require('fs');

let warn = 0;
const touched = [];

function edit(file, fn) {
  const orig = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const next = fn(orig);
  if (next !== orig) {
    fs.writeFileSync(file, next);
    if (!touched.includes(file)) touched.push(file);
  }
}

/* ---------- 1) food.html / food-detail.html: ゲートと noindex を削除 ---------- */
const NOINDEX = '  <!-- 準備中のため検索エンジンに載せない（一般公開時に削除） -->\n  <meta name="robots" content="noindex, nofollow">\n';
const GATE_START = '  <!-- ===================================\n       準備中パスワードゲート（フードページのみ・一般公開時に削除）';
for (const file of ['food.html', 'food-detail.html']) {
  edit(file, (s) => {
    if (s.includes(NOINDEX)) { s = s.replace(NOINDEX, ''); console.log(`OK: ${file} noindex 削除`); }
    else console.log(`SKIP: ${file} noindex は削除済み`);

    const a = s.indexOf(GATE_START);
    if (a !== -1) {
      const endMark = '  </script>\n';
      const b = s.indexOf(endMark, s.indexOf('<script>', a));
      if (b === -1) { console.error(`WARN: ${file} ゲートの終わりが見つかりません`); warn++; }
      else { s = s.slice(0, a) + s.slice(b + endMark.length); console.log(`OK: ${file} パスワードゲート削除`); }
    } else if (s.includes('id="pwGate"')) {
      console.error(`WARN: ${file} ゲートのパターンが一致しません（要確認）`); warn++;
    } else console.log(`SKIP: ${file} ゲートは削除済み`);
    return s;
  });
}

/* ---------- 2) index.html ---------- */
const CARD_FROM = `        <!-- フード（準備中） -->
        <a href="#" class="category-card category-card-sub">
          <img src="images/food/category-a.jpg" alt="White Snow Paws 犬用おやつ" loading="lazy">
          <div class="category-coming-soon">
            <span>COMING SOON</span>
          </div>
          <div class="category-card-text">`;
const CARD_TO = `        <!-- フード -->
        <a href="food.html" class="category-card category-card-sub">
          <img src="images/food/category-a.jpg" alt="White Snow Paws 犬用おやつ" loading="lazy">
          <div class="category-card-text">`;

const SLIDE_ANCHOR = `            <a href="#products" class="btn-primary btn-dark-gray">VIEW PRODUCTS <span class="arrow">→</span></a>
          </div>
        </div>
      </div>
      <!-- ページネーション -->`;
const SLIDE_TO = `            <a href="#products" class="btn-primary btn-dark-gray">VIEW PRODUCTS <span class="arrow">→</span></a>
          </div>
        </div>
        <!-- フード（犬用トリーツラインナップ）: 写真に文字入りのため全体表示・重ね文字なし -->
        <div class="swiper-slide hero-slide-food">
          <img src="images/food/hero-c.jpg" alt="White Snow Paws 犬用トリーツラインナップ" class="hero-image hero-image-food" loading="lazy">
          <div class="hero-content hero-content-food">
            <a href="food.html" class="btn-primary btn-dark-gray">VIEW FOOD <span class="arrow">→</span></a>
          </div>
        </div>
      </div>
      <!-- ページネーション -->`;

const FOOD_CSS = `  <style>
    /* フードのスライド（写真Cは文字入りなので切り取らず全体を表示） */
    .hero .hero-slide-food { background: linear-gradient(180deg, #938d8f 0%, #a7a0a3 100%); }
    .hero .hero-image-food {
      object-fit: contain !important;
      object-position: center center !important;
      padding: 126px 0 112px;
      box-sizing: border-box;
    }
    .hero .hero-content-food { bottom: 44px; }
    @media (max-width: 768px) {
      .hero .hero-image-food { padding: 70px 0 84px; }
      .hero .hero-content-food { bottom: 22px; }
    }
  </style>
</head>`;

edit('index.html', (s) => {
  if (s.includes(CARD_FROM)) { s = s.replace(CARD_FROM, CARD_TO); console.log('OK: フードカードをリンク化'); }
  else if (s.includes('<a href="food.html" class="category-card category-card-sub">')) console.log('SKIP: フードカードは公開済み');
  else { console.error('WARN: フードカードのパターンが見つかりません（要確認）'); warn++; }

  if (s.includes('hero-slide-food')) console.log('SKIP: スライドは追加済み');
  else if (s.includes(SLIDE_ANCHOR)) { s = s.replace(SLIDE_ANCHOR, SLIDE_TO); console.log('OK: スライドに写真Cを追加'); }
  else { console.error('WARN: スライドの挿入位置が見つかりません（要確認）'); warn++; }

  // スライド用CSS（スライドとは別に判定＝途中で止まっても次回で補える）
  if (s.includes('.hero-image-food {')) console.log('SKIP: スライド用CSSは追加済み');
  else if (s.split('</head>').length === 2) { s = s.replace('</head>', FOOD_CSS); console.log('OK: スライド用CSSを追加'); }
  else { console.error('WARN: index.html の </head> が見つかりません'); warn++; }
  return s;
});

/* ---------- 3) 全ページのフッター ---------- */
const FOOT_FROM = '<li><span style="color:#999;">フード（準備中）</span></li>';
const FOOT_TO = '<li><a href="food.html">フード</a></li>';
let footCount = 0;
for (const file of fs.readdirSync('.').filter((f) => f.endsWith('.html'))) {
  edit(file, (s) => {
    const n = s.split(FOOT_FROM).length - 1;
    if (n > 0) { footCount += n; return s.split(FOOT_FROM).join(FOOT_TO); }
    return s;
  });
}
console.log(footCount ? `OK: フッターをリンク化（${footCount}か所）` : 'SKIP: フッターはリンク化済み');

/* ---------- 4) sitemap.xml ---------- */
edit('sitemap.xml', (s) => {
  if (s.includes('whitesnowpaws.jp/food.html')) { console.log('SKIP: sitemap は追加済み'); return s; }
  const urls = ['food.html', ...['30', '31', '32', '33', '34'].map((id) => `food-detail.html?id=${id}`)];
  const block = urls.map((u, i) => `  <url>
    <loc>https://whitesnowpaws.jp/${u.replace('&', '&amp;')}</loc>
    <changefreq>weekly</changefreq>
    <priority>${i === 0 ? '0.9' : '0.8'}</priority>
  </url>
`).join('');
  if (!s.includes('</urlset>')) { console.error('WARN: sitemap の </urlset> がありません'); warn++; return s; }
  console.log('OK: sitemap にフードを追加');
  return s.replace('</urlset>', block + '</urlset>');
});

console.log(`\n変更したファイル: ${touched.length ? touched.join(', ') : 'なし'}`);
if (warn) { console.error(`WARN が ${warn} 件あります`); process.exit(1); }
