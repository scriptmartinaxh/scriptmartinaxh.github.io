
(function(){
  "use strict";

  /* 工具 */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toastEl.classList.remove('show'); }, 2200);
  }

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var isOpen = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  siteNav.addEventListener('click', function(e){
    if(e.target.closest('.nav-link') && window.innerWidth < 1024){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });
  window.addEventListener('resize', function(){
    if(window.innerWidth >= 1024){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
    }
  });

  /* 2. 搜索 + 分类筛选 */
  var searchInput = document.getElementById('searchInput');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('#cardGrid .card'));
  var emptyState = document.getElementById('emptyState');
  var resultTip = document.getElementById('resultTip');
  var currentCat = 'all';

  function applyFilter(){
    var keyword = (searchInput.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var cat = card.getAttribute('data-cat');
      var key = (card.getAttribute('data-key') || '').toLowerCase();
      var title = (card.querySelector('h3').textContent || '').toLowerCase();
      var desc = (card.querySelector('p').textContent || '').toLowerCase();
      var matchCat = (currentCat === 'all') || (cat === currentCat);
      var matchKw = !keyword || key.indexOf(keyword) > -1 || title.indexOf(keyword) > -1 || desc.indexOf(keyword) > -1;
      var ok = matchCat && matchKw;
      card.style.display = ok ? '' : 'none';
      if(ok) visible++;
    });
    emptyState.hidden = visible !== 0;
    resultTip.textContent = '当前展示 ' + visible + ' 部精选内容';
  }

  searchInput.addEventListener('input', applyFilter);
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); applyFilter(); }
  });
  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.classList.remove('active'); });
      chip.classList.add('active');
      currentCat = chip.getAttribute('data-cat');
      applyFilter();
    });
  });

  /* 3. 点赞数字变化 */
  document.addEventListener('click', function(e){
    var likeBtn = e.target.closest('.like-btn');
    if(!likeBtn) return;
    var numEl = likeBtn.querySelector('.like-num');
    var val = parseInt(numEl.textContent, 10) || 0;
    var press = likeBtn.getAttribute('aria-pressed') === 'true';
    if(press){
      numEl.textContent = Math.max(0, val - 1);
      likeBtn.setAttribute('aria-pressed','false');
      likeBtn.classList.remove('liked');
    }else{
      numEl.textContent = val + 1;
      likeBtn.setAttribute('aria-pressed','true');
      likeBtn.classList.add('liked');
    }
  });

  /* 4. 收藏状态切换 */
  document.addEventListener('click', function(e){
    var saveBtn = e.target.closest('.save-btn');
    if(!saveBtn) return;
    var press = saveBtn.getAttribute('aria-pressed') === 'true';
    var title = (saveBtn.closest('.card').querySelector('h3').textContent || '').trim();
    if(press){
      saveBtn.setAttribute('aria-pressed','false');
      saveBtn.classList.remove('saved');
      saveBtn.innerHTML = '<span aria-hidden="true">☆</span> 收藏';
      showToast('已取消收藏：' + title);
    }else{
      saveBtn.setAttribute('aria-pressed','true');
      saveBtn.classList.add('saved');
      saveBtn.innerHTML = '<span aria-hidden="true">★</span> 已收藏';
      showToast('已收藏：' + title);
    }
  });

  /* 5. FAQ 展开折叠 */
  var faqList = document.getElementById('faqList');
  faqList.addEventListener('click', function(e){
    var q = e.target.closest('.faq-q');
    if(!q) return;
    var item = q.closest('.faq-item');
    var open = item.classList.toggle('open');
    q.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* 6. 订阅表单反馈 */
  var subscribeForm = document.getElementById('subscribeForm');
  var emailInput = document.getElementById('emailInput');
  subscribeForm.addEventListener('submit', function(e){
    e.preventDefault();
    var val = (emailInput.value || '').trim();
    if(!val){
      showToast('请先填写邮箱地址');
      emailInput.focus();
      return;
    }
    var reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!reg.test(val)){
      showToast('邮箱格式好像不太对，请检查一下');
      emailInput.focus();
      return;
    }
    emailInput.value = '';
    showToast('订阅成功，新片单上线会提醒你');
  });

  /* 7. 回到顶部 */
  var backTop = document.getElementById('backTop');
  var ticking = false;
  function updateBackTop(){
    if(window.pageYOffset > 420){
      backTop.classList.add('show');
    }else{
      backTop.classList.remove('show');
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if(!ticking){
      ticking = true;
      window.requestAnimationFrame(updateBackTop);
    }
  });
  backTop.addEventListener('click', function(){
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 8. 通用弹窗 */
  var modalMask = document.getElementById('modalMask');
  var modalTitle = document.getElementById('modalTitle');
  var modalText = document.getElementById('modalText');
  var modalClose = document.getElementById('modalClose');
  function openModal(title, text){
    modalTitle.textContent = title;
    modalText.textContent = text;
    modalMask.classList.add('show');
    modalClose.focus();
  }
  function closeModal(){
    modalMask.classList.remove('show');
  }
  modalClose.addEventListener('click', closeModal);
  modalMask.addEventListener('click', function(e){
    if(e.target === modalMask) closeModal();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modalMask.classList.contains('show')) closeModal();
  });

  /* 首屏轻提示 */
  setTimeout(function(){
    if(window.innerWidth >= 1024){
      openModal('欢迎来到 51xtv我要播影院', '这里是影片库首页，你可以用分类标签快速缩小范围，也可以直接输入片名关键词进行检索，找到后点击收藏即可随时回看。');
    }
  }, 1200);

  applyFilter();
})();
