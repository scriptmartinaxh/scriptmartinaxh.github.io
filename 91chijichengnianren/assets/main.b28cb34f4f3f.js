
(function(){
  "use strict";

  /* 移动端导航折叠 */
  var navToggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? '✕ 关闭' : '☰ 菜单';
  });
  nav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 900){
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
      navToggle.textContent = '☰ 菜单';
    }
  });

  /* 导航高亮 */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = navLinks.map(function(a){ return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  function highlight(){
    var pos = window.scrollY + 110;
    var current = sections[0];
    sections.forEach(function(s){ if(s.offsetTop <= pos) current = s; });
    navLinks.forEach(function(a){
      a.classList.toggle('active', current && a.getAttribute('href') === '#' + current.id);
    });
  }
  window.addEventListener('scroll', highlight, {passive:true});
  highlight();

  /* Toast */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 2200);
  }

  /* 专题筛选 */
  var search = document.getElementById('topicSearch');
  var chips = Array.prototype.slice.call(document.querySelectorAll('#topicChips .chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#topicList .card'));
  var empty = document.getElementById('topicEmpty');
  var activeTag = 'all';

  function applyFilter(){
    var q = search.value.trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var tags = (card.getAttribute('data-tags') || '').split(',');
      var tagOk = activeTag === 'all' || tags.indexOf(activeTag) !== -1;
      var text = card.textContent.toLowerCase();
      var qOk = q === '' || text.indexOf(q) !== -1;
      var show = tagOk && qOk;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    empty.classList.toggle('show', visible === 0);
  }
  search.addEventListener('input', applyFilter);
  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      activeTag = chip.getAttribute('data-tag');
      applyFilter();
    });
  });

  /* 点赞 */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var liked = false;
  var baseLikes = parseInt(likeCount.textContent, 10) || 0;
  likeBtn.addEventListener('click', function(){
    liked = !liked;
    likeCount.textContent = liked ? baseLikes + 1 : baseLikes;
    likeBtn.classList.toggle('liked', liked);
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    showToast(liked ? '已标记为有用，感谢反馈' : '已取消“有用”标记');
  });

  /* 收藏 */
  var favBtn = document.getElementById('favBtn');
  var faved = false;
  favBtn.addEventListener('click', function(){
    faved = !faved;
    favBtn.classList.toggle('faved', faved);
    favBtn.setAttribute('aria-pressed', faved ? 'true' : 'false');
    favBtn.textContent = faved ? '★ 已收藏' : '★ 收藏本页';
    showToast(faved ? '已收藏本页，方便下次查阅' : '已取消收藏');
  });

  /* 复制链接 */
  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    function done(){ showToast('链接已复制，可分享给队友'); }
    function fallback(){
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly','');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try{ document.execCommand('copy'); done(); }
      catch(err){ showToast('复制失败，请手动复制地址栏链接'); }
      document.body.removeChild(ta);
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(done).catch(fallback);
    } else { fallback(); }
  });

  /* 分享提示 */
  document.getElementById('shareBtn').addEventListener('click', function(){
    showToast('可将本页链接分享给固定队友，一起对照复盘清单');
  });

  /* FAQ 折叠 */
  var faqBtns = Array.prototype.slice.call(document.querySelectorAll('.faq-q'));
  faqBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      var panel = btn.nextElementSibling;
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.classList.toggle('open', !open);
      btn.querySelector('.arrow').textContent = open ? '+' : '×';
    });
  });

  /* 作者信息弹窗 */
  var mask = document.getElementById('modalMask');
  var authorBtn = document.getElementById('authorBtn');
  var modalClose = document.getElementById('modalClose');
  function openModal(){
    mask.classList.add('show');
    modalClose.focus();
  }
  function closeModal(){
    mask.classList.remove('show');
    authorBtn.focus();
  }
  authorBtn.addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  mask.addEventListener('click', function(e){ if(e.target === mask) closeModal(); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && mask.classList.contains('show')) closeModal();
  });

  /* 回到顶部 */
  var topBtn = document.getElementById('topBtn');
  window.addEventListener('scroll', function(){
    topBtn.classList.toggle('show', window.scrollY > 420);
  }, {passive:true});
  topBtn.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });
})();
