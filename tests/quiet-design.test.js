/**
 * DATE-15 - Node tests
 * 「AIっぽさ」を消した静かな見た目の回帰チェック:
 *   1) 絵文字・点滅演出を使わない（ヘッダー／タブバー／ルール説明／メッセージ）
 *   2) グラデーション・点線枠・強い影・過度な角丸を使わない
 *   3) 文言はポエムではなく素朴な日本語にする（title / description / フッター）
 *   4) いいねのハートは絵文字ではなく線のSVG
 *
 * 実行: npm test （node --test tests/）
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function read(file) {
    return fs.readFileSync(path.join(ROOT, file), 'utf8');
}

const HTML = read('index.html');
const APP_JS = read('app.js');

/** 使わない絵文字（見た目の飾りとして使っていたもの） */
const EMOJI = ['☕', '🎲', '💌', '🏆', '🤍', '❤️', '✨', '💕', '💖', '⚠️'];

test('絵文字: index.html / app.js に飾りの絵文字が残っていない', () => {
    EMOJI.forEach((emoji) => {
        assert.equal(HTML.includes(emoji), false, `index.html に ${emoji} が残っている`);
        assert.equal(APP_JS.includes(emoji), false, `app.js に ${emoji} が残っている`);
    });
});

test('点滅: 15文字そろったマスは静かに色が変わるだけ（animation なし）', () => {
    const start = HTML.indexOf('.char-cell.perfect');
    assert.notEqual(start, -1);
    const block = HTML.slice(start, HTML.indexOf('}', start));
    assert.doesNotMatch(block, /animation\s*:/, '点滅アニメーションを使わない');
    assert.match(block, /border-color:/);
    assert.match(block, /background-color:/);
    assert.equal(HTML.includes('@keyframes pulse'), false, 'pulse は Tailwind 任せにしない');
    assert.equal(APP_JS.includes('animate-pulse'), false, '文字数バッジも点滅させない');
});

test('装飾: 背景のドット柄・虹ライン・グラデーションボタン・点線枠を使わない', () => {
    assert.equal(HTML.includes('radial-gradient'), false, 'body のドット柄をやめる');
    assert.equal(HTML.includes('bg-gradient-to-r'), false, 'グラデーションのボタン・ラインをやめる');
    assert.equal(HTML.includes('border-dashed'), false, 'ルーレットパネルの点線枠をやめる');
    assert.equal(HTML.includes('linear-gradient'), false, '結果表示のグラデーションをやめる');
    assert.equal(HTML.includes('rounded-2xl'), false, 'カードは rounded-xl 以下にする');
    assert.equal(HTML.includes('shadow-lg'), false, '強い影を使わない');
});

test('装飾: ルーレット結果は淡い地色と実線の枠だけで目立たせる', () => {
    const start = HTML.indexOf('#roulettePanel:has(');
    assert.notEqual(start, -1);
    const block = HTML.slice(start, HTML.indexOf('#', HTML.indexOf('}', start)));
    assert.match(block, /background-color:/);
    assert.match(block, /border-color:/);
    assert.doesNotMatch(block, /box-shadow/, '影で持ち上げない');
});

test('ボタン: 主要ボタンは落ち着いた単色ベタ塗り', () => {
    assert.match(APP_JS, /bg-\[#B8544B\]/, '有効な投稿ボタンは単色');
    assert.match(HTML, /id="btnSpinRoulette" class="[^"]*bg-\[#B8544B\]/, 'ルーレット開始ボタンは単色');
    assert.match(HTML, /id="btnCloseRules" type="button" class="[^"]*bg-\[#B8544B\]/, 'はじめるボタンは単色');
});

test('文言: title / description は素朴な説明にする', () => {
    const title = HTML.match(/<title>([^<]*)<\/title>/)[1];
    assert.equal(title, '理想のデートを15文字でどうぞ。');
    assert.doesNotMatch(HTML, /<title>[^<]*恋のルーレット/, 'ポエム調の副題を付けない');
    assert.doesNotMatch(HTML, /愛おしいデート/, 'description / OGP にポエムを書かない');
    assert.match(HTML, /<meta name="description" content="15文字で書くデートのアイデア帳。/);
    assert.doesNotMatch(HTML, /ふたりの日常を、とっておきのデートに。/, 'ヘッダーの副題をやめる');
});

test('文言: ルーレットの初期表示とメッセージは普通の日本語', () => {
    assert.match(HTML, /id="rouletteResult"[^>]*>\s*下のボタンで1つ選びます\s*</);
    assert.equal(APP_JS.includes('15文字ピッタリ！このまま投稿できます！'), false);
    assert.match(APP_JS, /msgEl\.textContent = '15文字になりました';/);
    assert.match(APP_JS, /alert\('投稿しました'\);/);
    assert.doesNotMatch(HTML, /Created with for/, 'フッターの英語飾りをやめる');
    assert.match(HTML, /お絵描き楽しも委員会（しょうだい）/);
});

test('バッジ: 件数と文字数は丸ピルではなく素のテキスト', () => {
    const count = HTML.slice(HTML.indexOf('rouletteTotalCount') - 200, HTML.indexOf('rouletteTotalCount') + 200);
    assert.doesNotMatch(count, /rounded-full/, '件数は丸バッジにしない');
    const badge = HTML.slice(HTML.indexOf('id="charCountBadge"') - 40, HTML.indexOf('currentCharCount') + 60);
    assert.doesNotMatch(badge, /rounded-full|bg-rose/, '文字数は丸バッジにしない');
});

test('ハート: いいねは絵文字ではなく細い線のSVG（済みは塗り）', () => {
    assert.match(APP_JS, /function heartIcon\(voted\)/);
    assert.match(APP_JS, /fill="\$\{voted \? 'currentColor' : 'none'\}"/);
    assert.match(APP_JS, /heartEl\.innerHTML = heartIcon\(isVoted\);/);
    assert.doesNotMatch(APP_JS, /heart-bounce/, 'はねる演出はやめる');
    assert.equal(HTML.includes('heart-bounce'), false, 'CSS にも残さない');
});

test('維持: 既存の機能フック（DOMのid / data属性）はそのまま', () => {
    [
        'id="planInput"', 'id="authorInput"', 'id="btnSubmitPlan"', 'id="charGrid"',
        'id="statusMessage"', 'id="currentCharCount"', 'id="btnSpinRoulette"',
        'id="btnLikeRoulette"', 'id="rouletteLikeHeart"', 'id="btnShareRoulette"',
        'id="plansContainer"', 'id="date15RulesOverlay"', 'id="btnOpenRules"',
        'data-date15-panel="roulette"', 'data-date15-panel="post"', 'data-date15-panel="list"'
    ].forEach((hook) => assert.ok(HTML.includes(hook), `${hook} が残っている`));
    assert.equal(HTML.includes('data-native-banner'), true, 'AdMob のバナー属性を壊さない');
    assert.match(HTML, /admob\.js/);
    assert.match(HTML, /tabs\.js/);
    assert.match(HTML, /app\.js/);
});
