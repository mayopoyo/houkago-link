(() => {
  "use strict";
  const STORAGE_KEY = "houkagoLinkPosts_v1";
  const categories = ["勉強・テスト", "学校生活", "友達・相談", "趣味・ゲーム", "その他"];
  const seedPosts = [
    {id:"sample-1",nickname:"放課後の学生",category:"勉強・テスト",title:"英単語を覚えるおすすめの方法ってある？",body:"テスト前に英単語を覚えたいんだけど、なかなか頭に入らない…！みんながやっている勉強方法を教えてほしいです。",createdAt:Date.now()-1000*60*18,likes:8,liked:false,solved:false,comments:[{nickname:"ノート好き",body:"短い時間で何度も見直す方法がおすすめ！"}]},
    {id:"sample-2",nickname:"music好き",category:"趣味・ゲーム",title:"通学中に聴くおすすめの曲を教えて！",body:"最近いつも同じ曲を聴いているので、新しい曲を開拓したいです。落ち着く曲でもテンションが上がる曲でも大歓迎！",createdAt:Date.now()-1000*60*60*3,likes:12,liked:false,solved:false,comments:[]},
    {id:"sample-3",nickname:"新学期スタート",category:"学校生活",title:"文化祭の出し物、何が盛り上がるかな？",body:"クラスで文化祭の出し物を考えています。準備が大変すぎず、みんなで楽しめるアイデアがあったら知りたいです！",createdAt:Date.now()-1000*60*60*20,likes:5,liked:false,solved:true,comments:[{nickname:"クラス企画係",body:"体験型のミニゲームは準備もしやすくて盛り上がったよ！"}]},
    {id:"sample-4",nickname:"ゲーム初心者",category:"趣味・ゲーム",title:"友達と一緒に遊べるゲームを探しています",body:"休日に友達とオンラインで遊びたいです。初心者でも始めやすいゲームがあったら教えてください！",createdAt:Date.now()-1000*60*60*30,likes:3,liked:false,solved:false,comments:[]}
  ];
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  let posts = loadPosts();
  let activeCategory = "すべて";
  let activeSort = "new";
  let toastTimer;

  function loadPosts(){
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if(saved) return JSON.parse(saved);
    } catch(e) { console.warn("保存データを読み込めませんでした", e); }
    return seedPosts.map(p => ({...p, comments:[...p.comments]}));
  }
  function savePosts(){
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); }
    catch(e) { showToast("保存できませんでした。ブラウザの容量を確認してください。"); }
  }
  function escapeHTML(value=""){
    return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function timeAgo(timestamp){
    const minutes=Math.max(1,Math.floor((Date.now()-timestamp)/60000));
    if(minutes<60) return `${minutes}分前`;
    const hours=Math.floor(minutes/60);
    if(hours<24) return `${hours}時間前`;
    return `${Math.floor(hours/24)}日前`;
  }
  function categoryClass(category){
    return {"勉強・テスト":"study","学校生活":"school","友達・相談":"friend","趣味・ゲーム":"hobby","その他":"other"}[category] || "other";
  }
  function showToast(message){
    const el=$("#toast"); el.textContent=message; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2400);
  }
  function visiblePosts(){
    const keyword=$("#searchInput").value.trim().toLowerCase();
    let list=posts.filter(p=>(activeCategory==="すべて"||p.category===activeCategory) &&
      (!keyword || `${p.title} ${p.body} ${p.nickname} ${p.category}`.toLowerCase().includes(keyword)));
    if(activeSort==="popular") list.sort((a,b)=>b.likes-a.likes);
    else if(activeSort==="unsolved") list=list.filter(p=>!p.solved).sort((a,b)=>b.createdAt-a.createdAt);
    else list.sort((a,b)=>b.createdAt-a.createdAt);
    return list;
  }
  function render(){
    const list=visiblePosts();
    $("#postList").innerHTML=list.map(p=>`
      <article class="post-card" data-open="${escapeHTML(p.id)}" tabindex="0" role="button" aria-label="${escapeHTML(p.title)}の詳細を開く">
        <div class="post-top"><span class="tag ${categoryClass(p.category)}">${escapeHTML(p.category)}</span><span class="status ${p.solved?"solved":""}">${p.solved?"✓ 解決済み":"● 回答募集中"}</span><span class="post-time">${timeAgo(p.createdAt)}</span></div>
        <h3>${escapeHTML(p.title)}</h3><p class="post-excerpt">${escapeHTML(p.body.length>115?p.body.slice(0,115)+"…":p.body)}</p>
        <div class="post-bottom"><span class="post-author">投稿者：${escapeHTML(p.nickname)}</span><span class="post-comments">▤ ${p.comments.length} コメント</span>
        <button class="post-action ${p.liked?"liked":""}" data-like="${escapeHTML(p.id)}" aria-label="参考になった">${p.liked?"♥":"♡"} 参考になった ${p.likes}</button></div>
      </article>`).join("");
    $("#emptyState").classList.toggle("hidden",list.length!==0);
    $("#postList").classList.toggle("hidden",list.length===0);
    $("#postCount").textContent=`${list.length}件`;
    $("#countAll").textContent=posts.length;
    $("#feedTitle").textContent=activeCategory==="すべて"?"すべての投稿":activeCategory;
  }
  function openPostDialog(){ $("#postDialog").showModal(); }
  function closeDialog(id){ const el=document.getElementById(id); if(el?.open) el.close(); }
  function findPost(id){return posts.find(p=>p.id===id);}
  function openDetail(id){
    const p=findPost(id); if(!p)return;
    $("#detailContent").innerHTML=`
      <div class="post-top"><span class="tag ${categoryClass(p.category)}">${escapeHTML(p.category)}</span><span class="status ${p.solved?"solved":""}">${p.solved?"✓ 解決済み":"● 回答募集中"}</span></div>
      <h3>${escapeHTML(p.title)}</h3><div class="detail-meta">投稿者：${escapeHTML(p.nickname)} ・ ${timeAgo(p.createdAt)}</div>
      <p class="detail-body">${escapeHTML(p.body)}</p>
      <div class="detail-tools"><button data-detail-like="${escapeHTML(p.id)}">${p.liked?"♥":"♡"} 参考になった (${p.likes})</button><button data-solve="${escapeHTML(p.id)}">${p.solved?"回答募集中に戻す":"解決済みにする"}</button><button data-report="${escapeHTML(p.id)}">⚑ 報告する</button></div>
      <div class="comment-area"><h3>コメント (${p.comments.length})</h3>
      <div>${p.comments.length?p.comments.map(c=>`<div class="comment-item"><b>${escapeHTML(c.nickname)}</b><br>${escapeHTML(c.body)}</div>`).join(""):'<p class="detail-meta">まだコメントはありません。</p>'}</div>
      <form class="comment-form" id="commentForm" data-comment-post="${escapeHTML(p.id)}"><input name="nickname" maxlength="16" placeholder="ニックネーム" required><input name="body" maxlength="250" placeholder="コメントを書く" required><button class="button button-primary">送信</button></form></div>`;
    $("#detailDialog").showModal();
  }
  function toggleLike(id){
    const p=findPost(id); if(!p)return;
    p.liked=!p.liked; p.likes=Math.max(0,p.likes+(p.liked?1:-1)); savePosts(); render();
    if($("#detailDialog").open) openDetail(id);
  }
  function createPost(form){
    const data=new FormData(form);
    const post={id:`p-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,nickname:String(data.get("nickname")).trim(),category:String(data.get("category")),title:String(data.get("title")).trim(),body:String(data.get("body")).trim(),createdAt:Date.now(),likes:0,liked:false,solved:false,comments:[]};
    if(!categories.includes(post.category)||!post.nickname||!post.title||!post.body)return;
    posts.unshift(post);savePosts();form.reset();closeDialog("postDialog");
    activeCategory="すべて";activeSort="new";updateControls();render();$("#feed").scrollIntoView({behavior:"smooth"});showToast("投稿を追加しました！");
  }
  function updateControls(){
    $$(".category-button").forEach(b=>b.classList.toggle("active",b.dataset.category===activeCategory));
    $$(".feed-tab").forEach(b=>b.classList.toggle("active",b.dataset.sort===activeSort));
  }

  $("#openPostTop").addEventListener("click",openPostDialog);
  $("#openPostHero").addEventListener("click",openPostDialog);
  $("#openPostFeed").addEventListener("click",openPostDialog);
  $("#emptyPost").addEventListener("click",openPostDialog);
  $$("[data-close]").forEach(b=>b.addEventListener("click",()=>closeDialog(b.dataset.close)));
  $("#postForm").addEventListener("submit",e=>{e.preventDefault();createPost(e.currentTarget);});
  $$(".category-button").forEach(b=>b.addEventListener("click",()=>{activeCategory=b.dataset.category;updateControls();render();}));
  $$(".feed-tab").forEach(b=>b.addEventListener("click",()=>{activeSort=b.dataset.sort;updateControls();render();}));
  $("#searchInput").addEventListener("input",render);

  $("#postList").addEventListener("click",e=>{
    const like=e.target.closest("[data-like]");
    if(like){e.stopPropagation();toggleLike(like.dataset.like);return;}
    const card=e.target.closest("[data-open]");if(card)openDetail(card.dataset.open);
  });
  $("#postList").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-open]")){e.preventDefault();openDetail(e.target.dataset.open);}});
  $("#detailContent").addEventListener("click",e=>{
    const like=e.target.closest("[data-detail-like]");if(like){toggleLike(like.dataset.detailLike);return;}
    const solve=e.target.closest("[data-solve]");if(solve){const p=findPost(solve.dataset.solve);p.solved=!p.solved;savePosts();render();openDetail(p.id);showToast("投稿の状態を変更しました。");return;}
    const report=e.target.closest("[data-report]");if(report){const p=findPost(report.dataset.report);if(confirm("この投稿を不適切な内容として報告しますか？（このデモでは報告内容は送信されません）"))showToast("デモのため報告は記録・送信されません。");}
  });
  $("#detailContent").addEventListener("submit",e=>{
    if(e.target.id!=="commentForm")return;e.preventDefault();
    const form=e.target,p=findPost(form.dataset.commentPost),data=new FormData(form);
    if(!p)return;
    p.comments.push({nickname:String(data.get("nickname")).trim(),body:String(data.get("body")).trim()});
    savePosts();render();openDetail(p.id);showToast("コメントを追加しました！");
  });
  $("#menuButton").addEventListener("click",()=>{const nav=$(".header-nav");nav.style.display=nav.style.display==="flex"?"none":"flex";nav.style.position="absolute";nav.style.top="70px";nav.style.right="15px";nav.style.background="#fff";nav.style.padding="18px";nav.style.borderRadius="10px";nav.style.boxShadow="var(--shadow)";nav.style.flexDirection="column";});
  render();
})();