const roster = [
['エレイン','SSR'],['ギーラ','SSR'],['ジェリコ','SSR'],['キング','SSR'],['ディアンヌ','SSR'],['ドレイク','SSR'],['マニー','SSR'],['メリオダス','SSR'],['デイジー','SSR'],['エスカノール','SSR'],['クロト','SSR'],['マーリン','SSR'],['エリザベス','SSR'],['ゴウセル','SSR'],['デリエリ','SSR'],['バン','SSR'],['カラー','SSR'],['ランスロット','SSR'],['エスティア','SSR'],['メラスキュラ','SSR'],['セラノックス','SSR'],
['トリスタン','SR'],['ティオレー','SR'],['ギルサンダー','SR'],['ハウザー','SR'],['ドレドリン','SR'],['バグ','SR'],['ドレファス','SR'],['ヘンドリクセン','SR'],['スレイダー','SR'],['グリアモール','SR']
];
const $=id=>document.getElementById(id);
let data={players:[]},current='',rarity='SSR',dirty=false;
function markChanged(){dirty=true;$('syncStatus').textContent='未提出の変更があります。共有データを書き出して管理者に送ってください。'}
function show(which){$('home').hidden=which!=='home';$('status').hidden=which!=='status';$('homeTab').classList.toggle('active',which==='home');$('statusTab').classList.toggle('active',which==='status')}
function renderPlayers(){ $('players').innerHTML=''; [...data.players].reverse().forEach(p=>{const el=document.createElement('div');el.className='player';el.innerHTML='<strong></strong><span>›</span>';el.firstChild.textContent=p.name;el.onclick=()=>openPlayer(p.name);$('players').append(el)});if(!data.players.length){const empty=document.createElement('p');empty.className='muted small';empty.textContent='まだプレイヤーが登録されていません。';$('players').append(empty)}}
function register(name){name=name.trim();if(!name)return;const found=data.players.find(p=>p.name===name);if(found){if(confirm('同じ名前のプレイヤーが登録済みです。既存データを上書きしますか？')){found.counts={};current=name;markChanged();renderPlayers();openPlayer(name)}return;}data.players.push({name,counts:{}});current=name;markChanged();renderPlayers();$('playerName').value='';openPlayer(name)}
function openPlayer(name){current=name;$('playerSelect').innerHTML='';data.players.forEach(p=>{let o=document.createElement('option');o.value=p.name;o.textContent=p.name;$('playerSelect').append(o)});$('playerSelect').value=name;renderChars();show('status')}
function renderChars(){const p=data.players.find(x=>x.name===current);$('characters').innerHTML='';if(!p)return;roster.filter(c=>c[1]===rarity&&c[0].includes($('search').value)).forEach(([name])=>{const count=p.counts[name]||0;const card=document.createElement('div');card.className='character';card.innerHTML='<div class="placeholder">画像は後から追加</div><div class="char-name"></div><div class="counter"><button aria-label="減らす">−</button><span class="count"></span><button aria-label="増やす">＋</button></div>';card.querySelector('.char-name').textContent=name;card.querySelector('.count').textContent=count+'凸';const buttons=card.querySelectorAll('button');buttons[0].disabled=count<=0;buttons[1].disabled=count>=10;buttons[0].onclick=()=>setCount(p,name,count-1);buttons[1].onclick=()=>setCount(p,name,count+1);$('characters').append(card)})}
function setCount(p,n,v){p.counts[n]=v;markChanged();renderChars()}
function exportData(){const payload={players:data.players};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='players.json';document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);$('syncStatus').textContent='players.json を保存しました。管理者に送ってください。'}
$('registerForm').onsubmit=e=>{e.preventDefault();register($('playerName').value)};
$('exportBtn').onclick=exportData;
$('homeTab').onclick=()=>show('home');$('statusTab').onclick=()=>{if(data.players.length)openPlayer(current||data.players[0].name);else show('home')};
$('back').onclick=()=>{renderPlayers();show('home')};$('playerSelect').onchange=e=>{current=e.target.value;renderChars()};
$('search').oninput=renderChars();
document.querySelectorAll('[data-rarity]').forEach(b=>b.onclick=()=>{rarity=b.dataset.rarity;document.querySelectorAll('[data-rarity]').forEach(x=>x.classList.toggle('chosen',x===b));renderChars()});
async function init(){try{const response=await fetch('./data/players.json',{cache:'no-store'});if(!response.ok)throw new Error('shared data not found');const shared=await response.json();data={players:Array.isArray(shared.players)?shared.players:[]};$('syncStatus').textContent='共有データを読み込みました。変更後は管理者へ提出してください。'}catch(error){data={players:[]};$('syncStatus').textContent='共有データを読み込めません。管理者に確認してください。'}renderPlayers();show('home')}
init();
