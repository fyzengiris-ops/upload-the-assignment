const app = document.querySelector("#app");

let currentPage = "home";
let currentTerminal = "pad";

function terminalToolbar() {
  return `
    <div class="terminal-toolbar" aria-label="终端预览切换">
      <span class="terminal-toolbar-label">查看终端</span>
      <div class="terminal-switch" role="group" aria-label="选择查看终端">
        <button class="terminal-option ${currentTerminal === "pad" ? "active" : ""}" type="button" data-terminal="pad">PAD学生端</button>
        <button class="terminal-option ${currentTerminal === "teacher" ? "active" : ""}" type="button" data-terminal="teacher">PAD教师端-批改</button>
        <button class="terminal-option ${currentTerminal === "review" ? "active" : ""}" type="button" data-terminal="review">PAD教师端-作业讲评</button>
        <button class="terminal-option ${currentTerminal === "classReview" ? "active" : ""}" type="button" data-terminal="classReview">PAD教师端-课内作业讲评</button>
        <button class="terminal-option ${currentTerminal === "pcReport" ? "active" : ""}" type="button" data-terminal="pcReport">PC教师端-作业报告</button>
      </div>
      <button class="logic-toggle" type="button" data-open-logic>需求概述</button>
    </div>
  `;
}

function logicSidebar() {
  return `
    <div class="logic-overlay" data-logic-overlay hidden></div>
    <aside class="logic-sidebar" data-logic-sidebar aria-label="需求概述" aria-hidden="true">
      <div class="logic-sidebar-header"><h2>需求概述</h2><button class="logic-close" data-close-logic aria-label="关闭需求概述">×</button></div>
      <div class="logic-sidebar-content">
        <h3>一、需求背景</h3>
        <p><strong>学生端答题：</strong>学生在纸上连续完成多个子题后，需逐个上传答案，操作繁琐。本次新增整道大题统一上传能力，保留子题独立上传及手写作答。</p>
        <p><strong>教师端批改：</strong>适配大题级作答图片，统一展示整题答案，按需展示子题独立作答内容，保留子题评分及批注能力。</p>
        <h3>二、改造范围</h3>
        <ul><li>PAD学生端—提交作答：新增大题级纸质答案上传，调整作答状态及提交校验。</li><li>PAD教师端—批改：调整整题及子题作答内容的展示与批改规则。</li></ul>
        <h3>三、影响范围</h3>
        <ul><li>PAD教师端—作业讲评：学生作答内容。</li><li>PAD教师端—课内作业讲评：查看作答、学生答题记录。</li><li>PC教师端—作业报告：个人维度下题目答题详情的作答内容。</li></ul>
        <p>上述三个关联业务统一适配大题级及子题级作答内容的读取与展示规则。</p>
        <h3>四、历史业务兼容</h3>
        <p>历史作业无大题级作答图片时，作答状态校验、批改、讲评及作业报告均沿用原有业务规则，不改变已有作答及批改记录。</p>
      </div>
    </aside>`;
}

function renderPreview(content) {
  app.innerHTML = `
    <div class="preview-workspace">
      ${terminalToolbar()}
      ${content}
      ${logicSidebar()}
    </div>
  `;

  app.querySelectorAll("[data-terminal]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextTerminal = button.dataset.terminal;
      if(["teacher","review","classReview","pcReport"].includes(nextTerminal) || ["teacher","review","classReview","pcReport"].includes(currentTerminal)) currentPage = "home";
      currentTerminal = nextTerminal;
      renderCurrentPage();
    });
  });

  const logicSidebarElement = app.querySelector("[data-logic-sidebar]");
  const logicOverlay = app.querySelector("[data-logic-overlay]");
  const openLogic = () => {
    logicSidebarElement.classList.add("open");
    logicOverlay.hidden = false;
    logicSidebarElement.setAttribute("aria-hidden", "false");
  };
  const closeLogic = () => {
    logicSidebarElement.classList.remove("open");
    logicOverlay.hidden = true;
    logicSidebarElement.setAttribute("aria-hidden", "true");
  };

  app.querySelector("[data-open-logic]").addEventListener("click", openLogic);
  app.querySelector("[data-close-logic]").addEventListener("click", closeLogic);
  logicOverlay.addEventListener("click", closeLogic);
}

function renderStudentHome() {
  renderPreview(`
    <div class="prototype-shell">
      <section class="image-screen landscape pad" aria-label="首页页面">
        <img src="./原图/首页.jpg" alt="首页页面原图" />
        <button class="hotspot home-answer" type="button" aria-label="答题" data-home-answer></button>
      </section>
    </div>
  `);
  app.querySelector("[data-home-answer]").addEventListener("click", () => navigate("answer"));
}

function showToast(message) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.append(toast);
  window.setTimeout(() => toast.remove(), 1600);
}

function renderCurrentPage() {
  if(currentTerminal === "pcReport"){pcReport.render();return;}
  if(currentTerminal === "classReview"){classReviewPad.render();return;}
  if(currentTerminal === "review"){reviewPad.render();return;}
  if(currentTerminal === "teacher"){teacherPad.render();return;}
  if (currentPage === "answer") { padAnswer.render(); return; }
  renderStudentHome();
}

function navigate(pageName) {
  currentPage = pageName;
  renderCurrentPage();
}

const padAnswer = (function makePadAnswer(){
  let sub=0, tool="pen", ruled=true, seq=0;
  const annotationRules={
  "01": {
    "title": "纸质答案模块",
    "body": "<h4>显示规则</h4>\n        <ul><li>当前大题包含至少两个支持上传纸质答案的主观题子题时，显示本模块；不满足条件时，沿用原有作答页面。</li><li>模块位于作答区域顶部、子题 Tab 上方，展示「纸质答案」及辅助文案「上传整道大题的答案」。</li><li>切换当前大题下的子题时，模块及已上传图片保持不变。</li></ul>\n        <h4>不支持上传图片的题型</h4>\n        <p>单选题、多选题、判断题、不定项选择题、填空题、断句题、口语题、手写题、完形填空、阅读理解、听力题、短文填空、任务型阅读、选词填空、单词拼写、句型转换、篇章语填、完成句子、补全对话、短文选词、多句选词、单句选词、单词/短语翻译、用所给单词正确形式填空、连词成句、短文7选5（短文X选Y）、阅读填表、阅读匹配、阅读回答问题、多任务型阅读、情景运用题、阅读选择、阅读判断、语法选择。</p>"
  },
  "02": {
    "title": "上传答案及图片展示",
    "body": "<h4>显示规则</h4>\n        <ul><li>当前大题无图片时，展示【上传答案】按钮；存在已上传图片时，展示图片缩略图及【继续上传】控件。</li></ul>\n        <h4>操作及限制规则</h4>\n        <ul><li>点击【上传答案】，复用现有子题纸质答案上传交互。</li><li>上传成功后，图片归属于当前大题，不绑定具体子题；按上传成功的先后顺序排列。</li><li>大题级上传区域允许上传的最大图片数量与原有单个子题的最大图片数量一致；图片格式、大小限制及上传异常处理均复用现有子题上传图片的处理能力。</li><li>点击缩略图查看图片，复用原有图片预览能力。</li></ul>"
  },
  "03": {
    "title": "继续上传",
    "body": "<ul><li>存在已上传图片时，【继续上传】显示在图片列表末尾；点击后追加图片，不覆盖已有图片。</li><li>图片超出一行可展示范围时，图片列表横向滚动；每次上传成功后，定位至最新上传的图片，并保证【继续上传】控件始终可见。</li><li>达到最大图片数量时，沿用现有子题上传上限的处理规则。</li></ul>"
  },
  "04": {
    "title": "删除答案图片",
    "body": "<ul><li>点击图片右上角删除按钮，直接删除当前大题下的对应图片，不新增二次确认弹窗；删除异常处理复用现有子题图片删除规则。</li><li>删除图片不影响其他大题的图片以及各子题的独立作答内容。</li><li>删除全部大题级图片后，恢复【上传答案】的初始状态，并按原有子题作答校验规则重新判断当前大题的作答状态。</li></ul>"
  },
  "05": {
    "title": "子题 Tab 切换",
    "body": "<ul><li>沿用现有子题切换交互；仅切换当前子题的题干、独立上传图片及手写作答内容。</li><li>大题级作答图片不随子题切换而改变。</li></ul>"
  },
  "06": {
    "title": "子题独立作答",
    "body": "<ul><li>原有子题独立上传纸质答案、手写作答及相关图片管理功能保持不变。</li><li>大题级纸质答案与子题级作答可同时存在，互不覆盖、互不清除；上传大题级图片后，仍可继续进行子题独立作答。</li></ul>"
  },
  "07": {
    "title": "答题状态及提交校验",
    "body": "<p class=\"logic-emphasis\"><strong>有大题级作答图片：整道大题判定为已作答；无大题级作答图片：复用原有校验规则。</strong></p>\n        <ul><li>大题级纸质答案上传区域存在至少一张有效图片时，当前整道大题即判定为【已作答】，无需再校验各子题是否存在独立作答内容。</li><li>大题级区域不存在图片（含删除最后一张图片）时，整道大题的作答状态及提交校验复用原有基于子题作答内容的规则。</li><li>左下角【答题情况】中的当前大题题号状态，按照上述规则判断并实时更新。</li><li>最终提交整份作业时，未答题目判断及提示同步采用上述规则；有大题级作答图片的题目不再因子题无独立作答而计入未作答题目。</li><li>不具备大题级作答区域的题目，所有原有判断及校验规则保持不变。</li></ul>"
  },
  "08": {
    "title": "数据归属及图片恢复",
    "body": "<ul><li>大题级图片归属于当前大题；原有子题级纸质图片和手写作答仍分别归属于对应子题。各类作答独立保存，不自动拆分、复制或覆盖。</li><li>大题级图片的保存与恢复机制保持与现有子题图片一致：若原有子题图片支持恢复，则大题图片复用相同机制；若原有子题图片不支持恢复，则本次不新增恢复机制。</li></ul>"
  }
};
  function mark(id,position=""){return `<button type="button" class="pa-annotation ${position}" data-pa-annotation="${id}" aria-label="${id} ${annotationRules[id].title}" aria-expanded="false">${id}</button>`}
  const photos=[], strokes=[[],[],[]], subPhotos=[[],[],[]];
  const questions=["求轻绳OA、OB的拉力大小；","求物块乙对水平台面的摩擦力；","欲使物块乙在水平台面上不滑动，求物块乙的最小质量。"];
  const icons={
    upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 13v8h16v-8"/>',
    pen:'<path d="m4 16 12-12 4 4L8 20l-5 1zM13 7l4 4"/>',
    pencil:'<path d="m4 16 12-12 4 4L8 20l-5 1zM13 7l4 4M4 16l4 4"/>',
    eraser:'<path d="m4 14 9-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-8 9H9zM8 10l8 8M13 21h9"/>',
    trash:'<path d="M4 6h16M9 3h6M6 6l1 15h10l1-15M10 9v9m4-9v9"/>',
    lines:'<path d="M3 5h7m4 0h7M3 12h7m4 0h7M3 19h7m4 0h7"/>',
    list:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M7 7h2m2 0h6M7 11h2m2 0h6M7 15h2m2 0h6"/>',
    photo:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>'
  };
  function icon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`}
  function diagram(){return `<svg class="pa-diagram" viewBox="0 0 230 188" role="img" aria-label="三段轻绳相连的物块甲乙示意图">
    <g stroke="#535353" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M154 19h55M165 19l-3 5m12-5-3 5m12-5-3 5m12-5-3 5m12-5-3 5M15 98h101M19 98l-8 10m22-10-8 10m22-10-8 10m22-10-8 10m22-10-8 10"/>
    <rect x="40" y="74" width="31" height="24"/><path d="M71 86h59l42-67M130 86v60"/><rect x="116" y="146" width="28" height="26"/>
    <path d="M130 86V36" stroke-dasharray="4 4" stroke-width="1.3"/><path d="M130 56a30 30 0 0 1 16 5" stroke-width="1.4"/>
    </g><g fill="#454545" font-size="13"><text x="48" y="91">乙</text><text x="123" y="164">甲</text><text x="136" y="100">O</text><text x="77" y="78">B</text><text x="176" y="37">A</text><text x="137" y="54">θ</text></g>
    </svg>`}
  // 原型中的题目均为支持图片上传的主观题；无大题图时仅模拟原有子题校验。
  function wholeAnswered(){return photos.length>0 || questions.every((_,i)=>subPhotos[i].length>0 || strokes[i].length>0)}
  function paperCard(){
    return `<section class="pa-paper pa-paper-compact" aria-label="本大题纸质答案">
        ${mark("01","pa-ann-module")}${mark("08","pa-ann-data")}${mark("02","pa-ann-upload")}${!photos.length?mark("03","pa-ann-empty-more")+mark("04","pa-ann-empty-delete"):""}
        <div class="pa-paper-head"><div><strong>纸质答案</strong><p>上传整道大题的答案</p></div>${photos.length?"":`<button class="pa-upload pa-upload-outline" data-pa-upload>${icon("upload")}上传答案</button>`}</div>
        ${photos.length?`<div class="pa-whole-photos">${mark("04","pa-ann-delete")}<div class="pa-photos" data-pa-whole-photos aria-label="本大题已上传图片">${photos.map((id,i)=>`<div class="pa-photo"><button class="pa-photo-preview" data-pa-preview="${id}" aria-label="查看第${i+1}张图片">${icon("photo")}<span>答案图片 ${i+1}</span></button><button class="pa-photo-remove" data-pa-remove="${id}" aria-label="删除第${i+1}张图片">×</button></div>`).join("")}</div><div class="pa-continue-anchor"><button class="pa-photo pa-photo-add" data-pa-upload aria-label="继续上传答案"><span aria-hidden="true">＋</span><small>继续上传</small></button>${mark("03","pa-ann-more")}</div></div>`:""}
      </section>`
  }
  function pathMarkup(s){return `<polyline points="${s.points.map(p=>p.join(",")).join(" ")}" stroke="${s.color}" stroke-width="${s.width}" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`}
  function subPaperCards(){
    const items=subPhotos[sub];
    return items.length?`<div class="pa-photos pa-sub-photos" aria-label="当前小题的纸质答案">${items.map((id,i)=>`<div class="pa-photo"><button class="pa-photo-preview" data-pa-sub-preview="${id}" aria-label="查看当前小题第${i+1}张图片">${icon("photo")}<span>答案图片 ${i+1}</span></button><button class="pa-photo-remove" data-pa-sub-remove="${id}" aria-label="删除当前小题第${i+1}张图片">×</button></div>`).join("")}</div>`:"";
  }
  function handCard(){return `<section class="pa-hand">
    <div class="pa-subtabs" role="tablist" aria-label="选择小题">${questions.map((q,i)=>`<button role="tab" aria-selected="${i===sub}" class="${i===sub?"is-active":""}" data-pa-sub="${i}">第${i+1}小题(4分)</button>`).join("")}${mark("05","pa-ann-tabs")}</div>
    <div class="pa-hand-content"><div class="pa-subquestion">${questions[sub]}</div>
    <div class="pa-tools" aria-label="手写工具">${mark("06","pa-ann-sub-answer")}<button class="pa-sub-upload" data-pa-sub-upload>${subPhotos[sub].length?"继续上传答案":"上传纸质答案"}</button>${[["pen","签字笔"],["pencil","铅笔"],["eraser","橡皮擦"],["trash","清空当前小题"],["lines","切换横线"]].map(([name,label])=>`<button data-pa-tool="${name}" class="${tool===name?"is-active":""}" title="${label}" aria-label="${label}">${icon(name)}</button>`).join("")}</div>
    ${subPaperCards()}
    <div class="pa-sheet ${ruled?"pa-ruled":""}"><svg class="pa-drawing" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-label="手写作答区域">${strokes[sub].map(pathMarkup).join("")}</svg></div>
    </div></section>`}
  function showDialog(title,body){const dialog=app.querySelector(".pa-dialog");dialog.querySelector(".pa-dialog-title").textContent=title;dialog.querySelector(".pa-dialog-body").innerHTML=body;dialog.showModal()}
  function drawSetup(){
    const svg=app.querySelector(".pa-drawing"); if(!svg)return;
    let active=null;
    const pt=e=>{const r=svg.getBoundingClientRect();return [Math.round((e.clientX-r.left)/r.width*1000),Math.round((e.clientY-r.top)/r.height*600)]};
    function redraw(){svg.innerHTML=strokes[sub].map(pathMarkup).join("")}
    function erase(p){const r=svg.getBoundingClientRect();strokes[sub]=strokes[sub].filter(s=>!s.points.some(q=>Math.hypot((q[0]-p[0])*r.width/1000,(q[1]-p[1])*r.height/600)<22));redraw()}
    svg.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();svg.setPointerCapture(e.pointerId);const p=pt(e);if(tool==="eraser"){active={erase:true};erase(p);return}active={points:[p,[p[0]+.1,p[1]+.1]],color:tool==="pencil"?"#777":"#262626",width:tool==="pencil"?1.5:2.5};strokes[sub].push(active);redraw()});
    svg.addEventListener("pointermove",e=>{if(!active)return;const p=pt(e);if(active.erase)erase(p);else{active.points.push(p);redraw()}});
    const end=()=>{active=null};svg.addEventListener("pointerup",end);svg.addEventListener("pointercancel",end);svg.addEventListener("lostpointercapture",end);
  }
  function bindAnnotations(){
    const bubble=app.querySelector(".pa-annotation-popover"), buttons=Array.from(app.querySelectorAll("[data-pa-annotation]"));
    if(!bubble)return;
    let active=null,pinned=false,hideTimer=null;
    function cancelHide(){if(hideTimer!==null){clearTimeout(hideTimer);hideTimer=null}}
    function hide(){
      cancelHide();if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
      active=null;pinned=false;bubble.hidden=true;
    }
    function place(){
      if(!active||bubble.hidden)return;
      const anchor=active.getBoundingClientRect(), viewW=document.documentElement.clientWidth,viewH=document.documentElement.clientHeight;
      const w=bubble.offsetWidth,h=bubble.offsetHeight, gap=9, inset=12;
      let left=anchor.left-w-gap;
      if(left<inset)left=anchor.right+gap;
      left=Math.max(inset,Math.min(left,viewW-w-inset));
      const top=Math.max(68,Math.min(anchor.top+(anchor.height-h)/2,viewH-h-inset));
      bubble.style.left=left+"px";bubble.style.top=top+"px";
    }
    function open(btn){
      cancelHide();
      if(active!==btn){
        if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
        active=btn;pinned=false;
        const id=btn.dataset.paAnnotation,rule=annotationRules[id];
        bubble.innerHTML=`<div class="pa-annotation-title"><span>${id}</span><strong>${rule.title}</strong></div><div class="pa-annotation-body">${rule.body}</div>`;
        bubble.scrollTop=0;
      }
      btn.setAttribute("aria-expanded","true");btn.setAttribute("aria-describedby","pa-annotation-popover");
      bubble.hidden=false;place();
    }
    function scheduleHide(){cancelHide();if(!pinned)hideTimer=setTimeout(()=>{if(bubble.isConnected)hide()},260)}
    buttons.forEach(btn=>{
      btn.addEventListener("mouseenter",()=>open(btn));
      btn.addEventListener("mouseleave",scheduleHide);
      btn.addEventListener("focus",()=>open(btn));
      btn.addEventListener("blur",scheduleHide);
      btn.addEventListener("click",e=>{e.stopPropagation();if(active===btn&&pinned){hide();return}open(btn);pinned=true});
      btn.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();hide()}});
    });
    bubble.addEventListener("mouseenter",cancelHide);
    bubble.addEventListener("mouseleave",scheduleHide);
    bubble.addEventListener("wheel",e=>e.stopPropagation(),{passive:true});
    const shell=app.querySelector(".pa-shell");
    shell.addEventListener("pointerdown",e=>{if(active&&!e.target.closest(".pa-annotation,.pa-annotation-popover"))hide()});
    app.querySelector(".pa-right-scroll")?.addEventListener("scroll",()=>{if(active)hide()},{passive:true});
    app.querySelector("[data-pa-whole-photos]")?.addEventListener("scroll",()=>{if(active)hide()},{passive:true});
    app.querySelector("[data-open-logic]")?.addEventListener("click",hide);
  }
  function render(toLatest=false){
    const priorList=app.querySelector("[data-pa-whole-photos]"), oldLeft=priorList?.scrollLeft||0;
    renderPreview(`<div class="prototype-shell pa-shell"><section class="pa-frame" aria-label="PAD答题页面">
      <header class="pa-header"><div class="pa-status"><span>2:13 <small>● ◦ ◦ ···</small></span><span class="pa-status-right">◉ ▰ ◇ 24%</span></div><div class="pa-nav"><button data-pa-back>〈 返回 03:20</button><span>2026-12-16...</span><span class="pa-nav-icons" aria-hidden="true">▣　◇　⋯</span></div></header>
      <div class="pa-main"><section class="pa-left"><div class="pa-question-head"><strong>第一大题</strong><span>（共1题，总分12分，该题12分）</span><button class="pa-ask" data-pa-ask>ⓘ 提问</button><span class="pa-counter"><b>1</b>/1题</span></div>
      <div class="pa-stem"><p>【2024秋·肇庆期末】如图所示，质量为m的物块甲通过三段轻绳相连，三段轻绳的结点为O，轻绳OB水平B端与水平台面上的物块乙相连，轻绳OA与竖直方向的夹角为θ，物块甲及物块乙均处于静止状态，物块乙与水平面之间的动摩擦因数为μ，重力加速度为g，设最大静摩擦力等于滑动摩擦力。</p>${diagram()}<ol>${questions.map(q=>`<li>${q}</li>`).join("")}</ol></div></section>
      <section class="pa-right"><div class="pa-right-scroll">
        ${paperCard()+handCard()}
      </div><footer class="pa-footer">${mark("07","pa-ann-progress")}<button class="pa-progress" data-pa-progress>${icon("list")}<span>答题情况</span></button><button class="pa-next" data-pa-next>下一题</button></footer></section></div>
      <dialog class="pa-dialog"><div class="pa-dialog-head"><strong class="pa-dialog-title"></strong><button data-pa-close aria-label="关闭">×</button></div><div class="pa-dialog-body"></div></dialog>
    </section><div class="pa-annotation-popover" id="pa-annotation-popover" role="tooltip" hidden></div></div>`);
    const photoList=app.querySelector("[data-pa-whole-photos]");
    if(photoList)photoList.scrollLeft=toLatest?photoList.scrollWidth:oldLeft;
    bindAnnotations();
    app.querySelector("[data-pa-back]").addEventListener("click",()=>navigate("home"));
    app.querySelector("[data-pa-ask]").addEventListener("click",()=>showToast("提问入口示意"));
    app.querySelectorAll("[data-pa-sub]").forEach(b=>b.addEventListener("click",()=>{sub=Number(b.dataset.paSub);render()}));
    app.querySelectorAll("[data-pa-upload]").forEach(b=>b.addEventListener("click",()=>{photos.push(++seq);render(true)}));
    app.querySelectorAll("[data-pa-remove]").forEach(b=>b.addEventListener("click",()=>{const i=photos.indexOf(Number(b.dataset.paRemove));if(i>=0)photos.splice(i,1);render()}));
    app.querySelectorAll("[data-pa-preview]").forEach(b=>b.addEventListener("click",()=>{const i=photos.indexOf(Number(b.dataset.paPreview));showDialog("答案图片 "+(i+1),`<div class="pa-mock-preview">${icon("photo")}<p>学生纸质作答图片（原型示意）</p></div>`)}));
    app.querySelectorAll("[data-pa-sub-upload]").forEach(b=>b.addEventListener("click",()=>{subPhotos[sub].push(++seq);render()}));
    app.querySelectorAll("[data-pa-sub-remove]").forEach(b=>b.addEventListener("click",()=>{const i=subPhotos[sub].indexOf(Number(b.dataset.paSubRemove));if(i>=0)subPhotos[sub].splice(i,1);render()}));
    app.querySelectorAll("[data-pa-sub-preview]").forEach(b=>b.addEventListener("click",()=>{const i=subPhotos[sub].indexOf(Number(b.dataset.paSubPreview));showDialog("第"+(sub+1)+"小题 · 答案图片 "+(i+1),`<div class="pa-mock-preview">${icon("photo")}<p>当前小题纸质作答图片（原型示意）</p></div>`)}));
    app.querySelectorAll("[data-pa-tool]").forEach(b=>b.addEventListener("click",()=>{const t=b.dataset.paTool;if(t==="trash")strokes[sub]=[];else if(t==="lines")ruled=!ruled;else tool=t;render()}));
    app.querySelector("[data-pa-progress]").addEventListener("click",()=>{
      const answered=wholeAnswered();
      showDialog("答题情况",`<div class="pa-status-summary"><span>已作答 ${answered?1:0}题</span><span>未作答 ${answered?0:1}题</span></div><div class="pa-status-question"><span class="pa-status-number ${answered?"answered":""}" data-pa-question-status="${answered?"answered":"unanswered"}">1</span><strong>第一大题 · ${answered?"已作答":"未作答"}</strong></div><p class="pa-status-reason">${photos.length?"已上传整题纸质答案，整道大题已作答；不再校验子题独立作答。":"暂无整题纸质答案，按原有子题规则判断（原型示意）。"}</p><p>整题纸质答案：${photos.length?"已上传 "+photos.length+" 张图片":"未上传"}</p>${questions.map((q,i)=>`<p>第${i+1}小题独立作答：${strokes[i].length?"有手写内容":"无独立手写内容"}；${subPhotos[i].length?"已上传 "+subPhotos[i].length+" 张图片":"无独立图片"}</p>`).join("")}`);
    });
    app.querySelector("[data-pa-next]").addEventListener("click",()=>{if(sub<2){sub++;render()}else showToast("当前原型仅包含这一道大题")});
    app.querySelector("[data-pa-close]").addEventListener("click",()=>app.querySelector(".pa-dialog").close());
    drawSetup();
  }
  return {render};
})();

const teacherPad = (function makeTeacher(){
  const qs=["求轻绳OA、OB的拉力大小；","求物块乙对水平台面的摩擦力；","欲使物块乙在水平台面上不滑动，求物块乙的最小质量。"];
  const labels=["仅大题作答","混合作答","仅子题作答"], digits=["一","二","三"];
  const annotationRules={
  "01": {
    "title": "作答场景及展示规则",
    "body": "<h4>适用范围</h4><p>学生端新增大题级纸质答案上传能力后，教师端按当前学生、当前大题实际提交的作答内容决定展示结构。</p><h4>展示规则</h4><ul><li><b>学生仅大题提交作答：</b>学生仅提交大题级纸质答案，各子题均无独立作答内容。顶部展示整题作答内容；各子题仅展示评分及批注，不重复展示整题图片。</li><li><b>学生大题子题混合作答：</b>学生提交大题级纸质答案，同时至少一个子题存在独立纸质答案或手写作答内容。顶部展示整题作答内容；存在独立作答的子题，展示其独立作答图片、评分及批注；无独立作答的子题仅展示评分及批注。</li><li><b>学生仅子题作答：</b>学生未提交大题级纸质答案，至少一个子题存在独立纸质答案或手写作答内容。不展示整题作答内容区域，各子题沿用原有批改展示规则。</li><li>大题及子题均未作答时，沿用原有未作答展示及批改规则。</li></ul><p>原型第一、第二、第三大题分别模拟上述前三种场景，并非实际产品新增三种批改模式。</p>"
  },
  "02": {
    "title": "数据读取及兼容规则",
    "body": "<h4>数据读取</h4><ul><li>按当前学生、当前大题读取大题级纸质答案；按对应子题读取原有纸质答案及手写作答内容。</li><li>大题级图片、子题级作答内容、图片批改笔迹、子题评分及批注保持各自归属，不将整题图片复制到各子题记录。</li><li>不存在大题级图片的作业（包括历史作业），沿用原有子题级数据读取及展示规则；不因新增区域改变原有作答和批改记录。</li><li>答案与解析、批改结果保存及其他未涉及的原有能力保持不变。</li></ul><p class=\"logic-emphasis\">本次原型展示按题批改场景。按人批改场景也需与按题批改场景做相同处理；对错作业和分数作业均需做相同处理。</p>"
  },
  "03": {
    "title": "图片批改工具",
    "body": "<h4>操作规则</h4><ul><li>整题作答图片复用原有图片旋转、批改笔、铅笔、橡皮擦、清空笔迹及放大查看能力。</li><li>多张整题图片分别支持批改，批改笔迹记录在实际操作的图片上。</li><li>旋转、清空笔迹及放大等针对单张图片的操作作用于当前查看或选中的图片，不影响其他图片。</li><li>子题独立作答图片继续沿用原有批改工具及图片查看方式。</li></ul><h4>数据规则</h4><p>大题级图片批改笔迹归属于对应大题图片；子题级图片批改笔迹归属于对应子题图片。图片批改笔迹不替代子题评分或批注。</p>"
  },
  "04": {
    "title": "整题作答内容",
    "body": "<h4>显示规则</h4><ul><li>当前学生在当前大题下存在至少一张大题级纸质答案图片时，在学生答案区域顶部、各子题批改区域之前展示【整题作答内容】。</li><li>无大题级图片时，不展示该区域及其工具栏，不预留空白占位。</li><li>展示当前大题实际提交的全部大题级图片，按照学生上传成功的先后顺序排列。</li><li>整题图片仅展示一次，不在各子题下重复展示，也不自动拆分为子题图片。</li></ul>"
  },
  "05": {
    "title": "整题图片查看",
    "body": "<h4>展示与操作规则</h4><ul><li>整题作答图片区域高度固定，图片按上传顺序从上至下连续排列，不采用左右切换翻页方式。</li><li>图片总高度超出固定区域时，显示纵向滚动条，教师在该区域内上下滚动查看；未超出时无需滚动。</li><li>图片数量增加不改变图片区域的固定高度，避免将下方子题评分区域不断向下推移。</li></ul>"
  },
  "06": {
    "title": "子题作答内容",
    "body": "<h4>显示规则</h4><ul><li>存在子题独立纸质答案或有效手写作答内容时，展示该子题的独立作答图片，沿用原有纸质答案及手写内容转图片的展示规则。</li><li>一个子题存在多张独立作答图片时，沿用原有图片切换查看方式。</li><li>存在大题级作答图片、但当前子题无独立作答内容时，隐藏该子题的作答图片区域及对应图片工具，不显示【未作答】占位；保留子题序号、分值、评分及批注。</li><li>不存在大题级作答图片时，子题有无作答的显示规则均保持不变。</li><li>子题按照原题顺序展示，不因是否有独立作答内容而调整顺序。</li></ul>"
  },
  "07": {
    "title": "子题评分",
    "body": "<h4>操作及统计规则</h4><ul><li>评分仍以子题为单位，所有子题均保留原有评分按钮及分数输入框，包括无独立作答图片但有整题作答的子题。</li><li>评分取值、分值限制、满分按钮、已批改状态及批改完成校验均复用原有规则。</li><li>教师依据整题作答内容及对应子题的独立作答内容进行判断，各子题独立评分，互不影响。</li><li>大题总得分为各子题得分之和，不新增独立的大题评分项，不重复计分。</li></ul><p>原型默认满分为展示示例，不代表实际产品修改默认评分规则。</p>"
  },
  "08": {
    "title": "子题批注",
    "body": "<h4>操作及归属规则</h4><ul><li>各子题保留原有【批注】入口，批注能力及发送范围沿用原有业务规则。</li><li>批注及批注结果归属于对应子题，并在对应子题评分区域下方展示。</li><li>即使当前子题无独立作答图片，只要存在整题作答内容，仍可对该子题单独评分及批注。</li><li>大题图片上的批改笔迹与子题批注独立保存，不新增整题级文字、语音、图片或微课批注入口。</li></ul>"
  }
};
  function mark(id,pos=""){return `<button type="button" class="tg-annotation ${pos}" data-tg-annotation="${id}" aria-label="${id} ${annotationRules[id].title}" aria-expanded="false">${id}</button>`}
  const answerLines=[
    ["（1）对结点O受力分析，由平衡条件得","T_OA cosθ = mg","T_OA = mg / cosθ","T_OB = T_OA sinθ = mg tanθ"],
    ["（2）物块乙在水平面上静止","由水平方向受力平衡可得","f = T_OB = mg tanθ","方向：水平向右（乙对台面）"],
    ["（3）设物块乙的质量为 M","由最大静摩擦力等于滑动摩擦力","μMg ≥ mg tanθ","M ≥ m tanθ / μ"]
  ];
  const mk=(id,type,lines)=>({id,type,lines,rotation:0,marks:[]});
  const whole=(n)=>[mk("g"+n+"-1","纸质答案",answerLines[0].concat(answerLines[1])),mk("g"+n+"-2","纸质答案",answerLines[2])];
  const blank=()=>({score:null,notes:[],images:[]});
  const records=Array.from({length:3},()=>({whole:[],parts:Array.from({length:3},blank),collapsed:false,analysis:false,finished:false}));
  records[0].whole=whole(1);
  records[1].whole=whole(2);
  records[1].parts[1].images=[mk("m2-h","手写答案",["（2）补充：物块乙受到向右的拉力","f = T_OB = mg tanθ","物块乙对水平台面的摩擦力向右。"])];
  records[1].parts[2].images=[mk("m3-p","纸质答案",answerLines[2]),mk("m3-h","手写答案",["（3）补充计算：","M_min = m tanθ / μ"])];
  for(let i=0;i<3;i++)records[2].parts[i].images=[mk("s"+i+"-p","纸质答案",answerLines[i])];
  records[2].parts[1].images.push(mk("s1-h","手写答案",["（2）补充说明","摩擦力大小为 mg tanθ"]));
  records[0].parts[0].score=4;
  records[0].parts[1].score=4;
  records[0].parts[2].score=4;
  records[0].parts[0].notes=[{id:1,type:"text",text:"受力分析正确，解题过程完整。",scope:"当前学生"}];
  for (const record of records.slice(1)) {
    for (const part of record.parts) part.score=4;
  }
  records[1].parts[1].notes=[{id:2,type:"voice",text:"语音批注（示意）",scope:"当前学生"},{id:3,type:"text",text:"注意区分物块所受摩擦力与物块对台面的摩擦力。",scope:"当前学生"}];
  records[2].parts[0].notes=[{id:4,type:"course",text:"受力分析与共点力平衡",scope:"当前学生"}];
  let serial=4, active=0, tab="pending", pen="pen", picks={}, completed=false;
  let page="home";
  const escapeText=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const iconPaths={
    rotate:'<path d="M3 11a9 9 0 1 1 3 7M3 4v7h7"/>',pen:'<path d="m3 17 13-13 4 4L7 21H3zM13 7l4 4"/>',pencil:'<path d="m3 17 13-13 4 4L7 21H3zM13 7l4 4M3 17l4 4"/>',
    eraser:'<path d="m4 14 9-10a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-8 9H9zM8 10l8 8M13 21h9"/>',
    trash:'<path d="M4 6h16M9 3h6M6 6l1 15h10l1-15M10 9v9m4-9v9"/>',expand:'<path d="M9 3H3v6M15 3h6v6M3 15v6h6m6 0h6v-6"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
    mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/>',text:'<path d="M4 5h16M12 5v15m-5 0h10"/>',course:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 9 6 3-6 3z"/>',
    play:'<circle cx="12" cy="12" r="10"/><path d="m10 7 7 5-7 5z"/>',check:'<path d="m4 12 5 5L20 6"/>'
  };
  function icon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||""}</svg>`}
  function bind(selector,fn){app.querySelectorAll(selector).forEach(el=>el.addEventListener("click",()=>fn(el)))}
  function status(){return `<div class="tg-status"><span>6:34 <small>▣</small></span><span>◉ ◇ ▰ ▴</span></div>`}
  function diagram(){return `<svg class="tg-diagram" viewBox="0 0 160 125" aria-label="三段轻绳示意图" role="img"><g fill="none" stroke="#555" stroke-width="1.6"><path d="M12 65h74l35-52M86 65v37M109 13h37M12 65l-5 6m15-6-5 6m15-6-5 6m15-6-5 6"/><rect x="33" y="49" width="22" height="16"/><rect x="78" y="102" width="16" height="16"/><path d="M86 65V28" stroke-dasharray="3 3"/></g><g font-size="10" fill="#555"><text x="38" y="60">乙</text><text x="81" y="114">甲</text><text x="92" y="76">O</text><text x="60" y="46">B</text><text x="122" y="29">A</text><text x="90" y="41">θ</text></g></svg>`}
  function home(){
    page="home";
    const rows=[{title:"2026-12-16 小学数学试卷",time:"16:54",ai:false},{title:"广东省阳江一中高二（上）大练习数学试卷（六）",time:"14:10",ai:true},{title:"广东省阳江一中高二（上）大练习数学试卷（六）",time:"11:52",ai:false}];
    renderPreview(`<div class="prototype-shell tg-shell"><section class="tg-home" aria-label="PAD教师端作业首页">
      <header class="tg-green">${status()}<div class="tg-home-nav"><button data-tg-home-back>〈 返回</button><span>作业</span><span>口语中心</span></div></header>
      <div class="tg-home-tabs"><button data-tg-tab="pending" class="${tab==="pending"?"active":""}">待批改(${completed?38:39})</button><button data-tg-tab="all" class="${tab==="all"?"active":""}">全部</button><button class="tg-filter" data-tg-filter>筛选 ▾</button></div>
      <div class="tg-home-list">${rows.map((r,i)=>`<article class="tg-assignment"><div class="tg-assignment-head"><span class="tg-ended">已结束</span><strong>2026年12月16日数学作业</strong><div class="tg-assignment-meta">▤ 一年级(2)班　▣ 2026-12-16 ${r.time} ~ 2026-12-17 ${r.time}</div></div><div class="tg-assignment-body"><div class="tg-file"><span>试卷</span></div><div class="tg-assignment-info"><div class="tg-assignment-title">${r.title}${r.ai?'<small>AI批改</small>':""}</div><div class="tg-stats">提交人数：<b>1/4</b>　${r.ai?'AI批改人数：<b>1/1</b>　复批人数：<b>0/1</b>':`批改人数：<b>${i===0&&completed?"1":"0"}/1</b>`}　平均分：--</div></div><button class="tg-outline" data-tg-more>更多操作 ▾</button><button class="tg-primary" data-tg-enter>${i===0&&completed?"查看":r.ai?"复批":"批改"}</button></div></article>`).join("")}</div>
      <button class="tg-assign-button" data-tg-assign>布置作业</button>
      </section></div>`);
    bind("[data-tg-enter]",()=>{active=0;grade(false)});
    bind("[data-tg-tab]",el=>{tab=el.dataset.tgTab;home()});
    bind("[data-tg-more]",()=>showToast("更多操作（原型示意）"));
    bind("[data-tg-filter]",()=>showToast("筛选入口（原型示意）"));
    bind("[data-tg-assign]",()=>showToast("布置作业入口（原型示意）"));
    bind("[data-tg-home-back]",()=>{currentTerminal="pad";currentPage="home";renderCurrentPage()});
  }
  function answerSvg(img,interactive=false){
    const h=Math.max(170,55+img.lines.length*28);
    return `<svg class="tg-answer-svg ${interactive?"tg-ink":""}" ${interactive?`data-tg-ink="${img.id}"`:""} viewBox="0 0 560 ${h}" role="img" aria-label="${img.type}示例图片" style="transform:rotate(${img.rotation}deg)"><rect width="560" height="${h}" fill="${img.type==="手写答案"?"#ffffff":"#fcfbf7"}"/>${Array.from({length:Math.ceil(h/28)},(_,i)=>`<path d="M20 ${30+i*28} H540" stroke="#e8e7e0" stroke-width=".8"/>`).join("")}<g fill="#3c4248" font-size="18" font-style="italic" font-family="KaiTi, STKaiti, serif">${img.lines.map((line,i)=>`<text x="${i===0?23:40}" y="${29+i*28}">${escapeText(line)}</text>`).join("")}</g><g fill="none" stroke-linecap="round" stroke-linejoin="round">${img.marks.map(m=>`<polyline points="${m.points.map(p=>p.join(",")).join(" ")}" stroke="${m.color}" stroke-width="${m.width}"/>`).join("")}</g></svg>`;
  }
  function wholeImageGroup(images,title){
    const img=images[0];
    return `<div class="tg-image-group tg-whole-group">
      <div class="tg-image-heading"><span class="tg-section-name">${title}</span>${mark("04","tg-ann-whole")}</div>
      <div class="tg-image-tools tg-whole-tools">${mark("03","tg-ann-tools")}${[["rotate","旋转"],["pen","批改笔"],["pencil","铅笔"],["eraser","橡皮擦"],["trash","清空笔迹"],["expand","放大"]].map(([t,l])=>`<button aria-label="${l}" title="${l}" data-tg-tool="${t}" data-tg-image="${img.id}" class="${pen===t?"active":""}">${icon(t)}</button>`).join("")}</div>
      <div class="tg-whole-annotation-anchor">${mark("05","tg-ann-scroll")}<div class="tg-whole-scroll" tabindex="0" role="region" aria-label="整题作答图片，上下滚动查看">${images.map((im,i)=>{
        const h=Math.max(170,55+im.lines.length*28),sideways=im.rotation%180!==0;
        return `<div class="tg-whole-page" data-tg-whole-page="${im.id}" data-tg-whole-index="${i}" style="aspect-ratio:${sideways?h:560}/${sideways?560:h};--tg-rotated-width:${sideways?560/h*100:100}%">${answerSvg(im,true)}</div>`;
      }).join("")}</div></div>
    </div>`;
  }
  function imageGroup(images,key,title){
    if(!images.length)return "";
    if(key==="whole")return wholeImageGroup(images,title);
    const index=Math.min(picks[key]||0,images.length-1),img=images[index];
    return `<div class="tg-image-group">
      <div class="tg-image-heading"><span class="tg-section-name">${title}</span><span class="tg-image-type">${title==="作答内容"&&key!=="whole"?img.type:""}</span></div>
      <div class="tg-image-tools">${key==="p0"&&!records[active].whole.length?mark("03","tg-ann-tools"):""}${[["rotate","旋转"],["pen","批改笔"],["pencil","铅笔"],["eraser","橡皮擦"],["trash","清空笔迹"],["expand","放大"]].map(([t,l])=>`<button aria-label="${l}" title="${l}" data-tg-tool="${t}" data-tg-image="${img.id}" class="${pen===t?"active":""}">${icon(t)}</button>`).join("")}</div>
      <div class="tg-image-stage">${answerSvg(img,true)}</div>
      ${images.length>1?`<div class="tg-image-pager"><button data-tg-page="${key}" data-tg-index="${index-1}" ${index===0?"disabled":""} aria-label="上一张">‹</button><span>${index+1}/${images.length}</span><button data-tg-page="${key}" data-tg-index="${index+1}" ${index===images.length-1?"disabled":""} aria-label="下一张">›</button></div>`:""}
      </div>`;
  }
  const noteLabels={text:"图文批注",voice:"语音批注",image:"图片批注",course:"微课批注"};
  function noteMarkup(note,i){
    const content=note.type==="voice"?`<button class="tg-audio" data-tg-audio>${icon("play")}<span class="tg-audio-track"></span><span>0秒/2秒</span></button>`:note.type==="course"?`<button class="tg-course" data-tg-note-preview="${note.id}" data-tg-part="${i}">${icon("course")}<span>${escapeText(note.text)}</span></button>`:note.type==="image"?`<button class="tg-note-image" data-tg-note-preview="${note.id}" data-tg-part="${i}">${icon("image")}<span>${escapeText(note.text)}</span></button>`:`<div class="tg-note-text">${escapeText(note.text)}</div>`;
    return `<div class="tg-note"><div class="tg-note-head"><span class="tg-section-name">${noteLabels[note.type]}</span><button data-tg-delete-note="${note.id}" data-tg-part="${i}" title="删除批注" aria-label="删除批注">${icon("trash")}</button></div>${content}<div class="tg-note-scope">♧ ${note.scope}</div></div>`;
  }
  function partMarkup(part,i,hasWhole){
    return `<section class="tg-part ${part.images.length?"has-images":""}" aria-label="第${i+1}小题批改">
      ${mark("06","tg-ann-part")}
      ${part.images.length||!hasWhole?`<div class="tg-part-title">（${i+1}） (4分)</div>${part.images.length?imageGroup(part.images,"p"+i,"作答内容"):'<div class="tg-no-answer">作答内容：未作答</div>'}`:""}
      <div class="tg-score-row">${i===0?mark("07","tg-ann-score")+mark("08","tg-ann-note"):""}${part.images.length||!hasWhole?"":`<span class="tg-score-label">（${i+1}）(4分)</span>`}<div class="tg-score-buttons">${[0,1,2,3,4].map(s=>`<button data-tg-score="${s}" data-tg-part="${i}" class="${part.score===s?"active":""}">${s===4?"满分":s+"分"}</button>`).join("")}</div><input class="tg-score-input" data-tg-input="${i}" type="number" min="0" max="4" step="0.5" value="${part.score??""}" placeholder="—" aria-label="第${i+1}小题得分"><button class="tg-comment" data-tg-comment="${i}">批注</button></div>
      ${part.notes.map(n=>noteMarkup(n,i)).join("")}
      </section>`;
  }
  function allImages(){const r=records[active];return r.whole.concat(...r.parts.map(p=>p.images))}
  function findImage(id){return allImages().find(i=>i.id===id)}
  function dialog(title,body){
    const d=app.querySelector(".tg-dialog");
    d.querySelector(".tg-dialog-title").textContent=title;d.querySelector(".tg-dialog-body").innerHTML=body;d.showModal();return d;
  }
  function bindAnnotations(){
    const bubble=app.querySelector(".tg-annotation-popover"), buttons=Array.from(app.querySelectorAll("[data-tg-annotation]"));
    if(!bubble)return;
    let active=null,pinned=false,hideTimer=null;
    function cancelHide(){if(hideTimer!==null){clearTimeout(hideTimer);hideTimer=null}}
    function hide(){
      cancelHide();if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
      active=null;pinned=false;bubble.hidden=true;
    }
    function place(){
      if(!active||bubble.hidden)return;
      const anchor=active.getBoundingClientRect(), viewW=document.documentElement.clientWidth,viewH=document.documentElement.clientHeight;
      const w=bubble.offsetWidth,h=bubble.offsetHeight, gap=9, inset=12;
      let left=anchor.left-w-gap;
      if(left<inset)left=anchor.right+gap;
      left=Math.max(inset,Math.min(left,viewW-w-inset));
      const top=Math.max(68,Math.min(anchor.top+(anchor.height-h)/2,viewH-h-inset));
      bubble.style.left=left+"px";bubble.style.top=top+"px";
    }
    function open(btn){
      cancelHide();
      if(active!==btn){
        if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
        active=btn;pinned=false;
        const id=btn.dataset.tgAnnotation,rule=annotationRules[id];
        bubble.innerHTML=`<div class="pa-annotation-title"><span>${id}</span><strong>${rule.title}</strong></div><div class="pa-annotation-body">${rule.body}</div>`;
        bubble.scrollTop=0;
      }
      btn.setAttribute("aria-expanded","true");btn.setAttribute("aria-describedby","tg-annotation-popover");
      bubble.hidden=false;place();
    }
    function scheduleHide(){cancelHide();if(!pinned)hideTimer=setTimeout(()=>{if(bubble.isConnected)hide()},260)}
    buttons.forEach(btn=>{
      btn.addEventListener("mouseenter",()=>open(btn));
      btn.addEventListener("mouseleave",scheduleHide);
      btn.addEventListener("focus",()=>open(btn));
      btn.addEventListener("blur",scheduleHide);
      btn.addEventListener("click",e=>{e.stopPropagation();if(active===btn&&pinned){hide();return}open(btn);pinned=true});
      btn.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();hide()}});
    });
    bubble.addEventListener("mouseenter",cancelHide);
    bubble.addEventListener("mouseleave",scheduleHide);
    bubble.addEventListener("wheel",e=>e.stopPropagation(),{passive:true});
    const shell=app.querySelector(".tg-grade-shell");
    shell.addEventListener("pointerdown",e=>{if(active&&!e.target.closest(".tg-annotation,.tg-annotation-popover"))hide()});
    app.querySelector(".tg-answer-scroll")?.addEventListener("scroll",()=>{if(active)hide()},{passive:true});
    app.querySelector(".tg-whole-scroll")?.addEventListener("scroll",()=>{if(active)hide()},{passive:true});
    app.querySelector("[data-open-logic]")?.addEventListener("click",hide);
  }
  function grade(keepScroll=true){
    page="grade";
    const old=app.querySelector(".tg-answer-scroll"), scroll=keepScroll&&old?old.scrollTop:0;
    const oldWhole=app.querySelector(".tg-whole-scroll"), wholeScroll=keepScroll&&oldWhole?oldWhole.scrollTop:0;
    const r=records[active],hasWhole=r.whole.length>0;
    const total=r.parts.reduce((sum,p)=>sum+(p.score??0),0), allDone=records.every(q=>q.parts.every(p=>p.score!==null));
    renderPreview(`<div class="prototype-shell tg-shell tg-grade-shell"><section class="tg-grade" aria-label="PAD教师端批改页面">
      <header class="tg-green">${status()}<div class="tg-grade-nav"><button data-tg-back>〈 返回</button><button data-tg-back>关闭</button><span>2026-12-16 小学数学试卷</span><button data-tg-grading-mode>按题批改 ▾</button><button data-tg-grading-mode>···</button></div></header>
      <div class="tg-question-tabs" role="tablist" aria-label="大题切换">${records.map((q,i)=>`<button role="tab" aria-selected="${i===active}" data-tg-question="${i}" class="${i===active?"active":""}">第${digits[i]}大题1${q.parts.some(p=>p.score===null)?'<i></i>':""}</button>`).join("")}${mark("01","tg-ann-scenes")}</div>
      <section class="tg-stem ${r.collapsed?"collapsed":""}"><div class="tg-stem-body">${active+1}. (12分) 【2024秋·肇庆期末】如图所示，质量为m的物块甲通过三段轻绳相连，三段轻绳的结点为O，轻绳OB水平B端与水平台面上的物块乙相连，轻绳OA与竖直方向的夹角为θ，物块甲及物块乙均处于静止状态，物块乙与水平面之间的动摩擦因数为μ，重力加速度为g，设最大静摩擦力等于滑动摩擦力。${diagram()}${qs.map((q,i)=>`<p>(${i+1})${q}</p>`).join("")}</div><button class="tg-stem-toggle" data-tg-collapse>${r.collapsed?"展开 ⌄":"收起 ⌃"}</button></section>
      <div class="tg-answer-scroll"><article class="tg-student-card">
      <div class="tg-student-head"><strong>学生A答案</strong><span>得分 <b data-tg-total>${total}</b>/12</span>${mark("02","tg-ann-data")}</div>
      ${hasWhole?imageGroup(r.whole,"whole","整题作答内容"):""}
      <button class="tg-analysis" data-tg-analysis>答案与解析 ${r.analysis?"⌃":"⌄"}</button>
      ${r.analysis?`<div class="tg-analysis-content">${answerLines.map((lines,i)=>`<p><b>(${i+1})</b> ${lines.slice(1).join("；")}</p>`).join("")}</div>`:""}
      ${r.parts.map((p,i)=>partMarkup(p,i,hasWhole)).join("")}
      </article></div>
      <button class="tg-finish ${allDone?"ready":""}" data-tg-finish>批改<br>完成</button>
      <footer class="tg-system-nav" aria-hidden="true"><span>◀</span><span>●</span><span>■</span><span>▼</span></footer>
      <dialog class="tg-dialog"><div class="tg-dialog-head"><strong class="tg-dialog-title"></strong><button data-tg-dialog-close aria-label="关闭">×</button></div><div class="tg-dialog-body"></div></dialog>
      </section><div class="pa-annotation-popover tg-annotation-popover" id="tg-annotation-popover" role="tooltip" hidden></div></div>`);
    const scroller=app.querySelector(".tg-answer-scroll");scroller.scrollTop=scroll;
    const wholeScroller=app.querySelector(".tg-whole-scroll");
    if(wholeScroller){
      wholeScroller.scrollTop=wholeScroll;
      const pages=Array.from(wholeScroller.querySelectorAll("[data-tg-whole-page]"));
      const setTarget=page=>{
        if(!page)return;
        app.querySelectorAll(".tg-whole-tools [data-tg-image]").forEach(button=>{button.dataset.tgImage=page.dataset.tgWholePage});
      };
      const syncTarget=()=>{
        const rect=wholeScroller.getBoundingClientRect();
        let best=pages[0],max=-1;
        for(const page of pages){
          const p=page.getBoundingClientRect(),visible=Math.max(0,Math.min(rect.bottom,p.bottom)-Math.max(rect.top,p.top));
          if(visible>max){max=visible;best=page}
        }
        setTarget(best);
      };
      wholeScroller.addEventListener("scroll",syncTarget,{passive:true});
      pages.forEach(page=>page.addEventListener("pointerdown",e=>{if(e.pointerType!=="touch")setTarget(page)}));
      syncTarget();
    }
    const toolBar=app.querySelector(".terminal-toolbar"), info=document.createElement("span");
    info.className="tg-scene-label";info.textContent="当前场景："+labels[active];toolBar.insertBefore(info,toolBar.querySelector(".logic-toggle"));
    bind("[data-tg-question]",el=>{active=Number(el.dataset.tgQuestion);picks={};grade(false)});
    bind("[data-tg-back]",()=>home());
    bind("[data-tg-collapse]",()=>{r.collapsed=!r.collapsed;grade()});
    bind("[data-tg-grading-mode]",()=>showToast("当前原型仅模拟按题批改"));
    bind("[data-tg-analysis]",()=>{r.analysis=!r.analysis;grade()});
    bind("[data-tg-page]",el=>{if(!el.disabled){picks[el.dataset.tgPage]=Number(el.dataset.tgIndex);grade()}});
    bind("[data-tg-score]",el=>{r.parts[Number(el.dataset.tgPart)].score=Number(el.dataset.tgScore);grade()});
    app.querySelectorAll("[data-tg-input]").forEach(el=>el.addEventListener("change",()=>{const v=el.value;r.parts[Number(el.dataset.tgInput)].score=v===""?null:Math.max(0,Math.min(4,Number(v)));grade()}));
    bind("[data-tg-comment]",el=>openComment(Number(el.dataset.tgComment)));
    bind("[data-tg-delete-note]",el=>{const p=r.parts[Number(el.dataset.tgPart)];p.notes=p.notes.filter(n=>n.id!==Number(el.dataset.tgDeleteNote));grade()});
    bind("[data-tg-note-preview]",el=>{const note=r.parts[Number(el.dataset.tgPart)].notes.find(n=>n.id===Number(el.dataset.tgNotePreview));dialog(noteLabels[note.type],`<div class="tg-note-example">${icon(note.type==="course"?"course":"image")}<p>${escapeText(note.text)}</p><small>原型预览，不含实际资源</small></div>`)});
    bind("[data-tg-audio]",()=>showToast("语音播放示意，未接入音频资源"));
    bind("[data-tg-dialog-close]",()=>app.querySelector(".tg-dialog").close());
    bind("[data-tg-tool]",el=>{const t=el.dataset.tgTool,img=findImage(el.dataset.tgImage);if(!img)return;if(t==="rotate"){img.rotation=(img.rotation+90)%360;grade()}else if(t==="trash"){img.marks=[];grade()}else if(t==="expand"){dialog("作答图片",`<div class="tg-full-image">${answerSvg(img)}</div>`)}else{pen=t;grade()}});
    bind("[data-tg-finish]",()=>{if(!allDone){dialog("尚有小题未批改","<p>请完成三道大题的全部小题评分后再提交。</p>");return}completed=true;dialog("批改完成","<p>全部小题评分已完成（原型示意）。</p><button class='tg-primary' data-tg-finish-back>返回作业列表</button>");bind("[data-tg-finish-back]",()=>home())});
    bindAnnotations();
    inkSetup();
  }
  function openComment(i){
    const p=records[active].parts[i];let type="text";
    const d=dialog("第"+(i+1)+"小题 · 批注",`<div class="tg-note-types">${[["text","文字"],["voice","语音"],["image","图片"],["course","微课"]].map(([t,l])=>`<button data-tg-note-type="${t}" class="${t==="text"?"active":""}">${icon(t)}${l}</button>`).join("")}</div><div class="tg-note-editor"></div><label class="tg-scope-label">发送给 <select data-tg-scope><option>当前学生</option><option>所有学生</option></select></label><div class="tg-note-actions"><button class="tg-outline" data-tg-cancel>取消</button><button class="tg-primary" data-tg-save-note>保存批注</button></div>`);
    function editor(){
      d.querySelector(".tg-note-editor").innerHTML=type==="text"?'<textarea data-tg-note-value placeholder="请输入批注内容" rows="4"></textarea>':`<div class="tg-note-example">${icon(type)}<span>${type==="voice"?"模拟录制一条语音":type==="image"?"模拟添加一张图片":"模拟选择一节微课"}</span><small>仅展示交互效果</small></div><input data-tg-note-value value="${type==="voice"?"语音批注（示意）":type==="image"?"图片批注（示意）":"受力分析与共点力平衡"}">`;
    }
    editor();d.querySelectorAll("[data-tg-note-type]").forEach(b=>b.addEventListener("click",()=>{type=b.dataset.tgNoteType;d.querySelectorAll("[data-tg-note-type]").forEach(x=>x.classList.toggle("active",x===b));editor()}));
    d.querySelector("[data-tg-cancel]").addEventListener("click",()=>d.close());
    d.querySelector("[data-tg-save-note]").addEventListener("click",()=>{const v=d.querySelector("[data-tg-note-value]").value.trim();if(!v){showToast("请输入批注内容");return}p.notes.push({id:++serial,type,text:v,scope:d.querySelector("[data-tg-scope]").value});d.close();grade()});
  }
  function inkSetup(){
    app.querySelectorAll("[data-tg-ink]").forEach(svg=>{
      const img=findImage(svg.dataset.tgInk);let current=null;
      function point(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const matrix=svg.getScreenCTM();if(!matrix)return [0,0];const x=p.matrixTransform(matrix.inverse());return [Math.round(x.x),Math.round(x.y)]}
      function redraw(){svg.lastElementChild.innerHTML=img.marks.map(m=>`<polyline points="${m.points.map(p=>p.join(",")).join(" ")}" stroke="${m.color}" stroke-width="${m.width}"/>`).join("")}
      function erase(p){img.marks=img.marks.filter(m=>!m.points.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<18));redraw()}
      svg.addEventListener("pointerdown",e=>{if(e.button!==0||(e.pointerType==="touch"&&svg.closest(".tg-whole-scroll")))return;e.preventDefault();svg.setPointerCapture(e.pointerId);const p=point(e);if(pen==="eraser"){current={erase:true};erase(p)}else{current={points:[p,[p[0]+.1,p[1]+.1]],color:pen==="pencil"?"#ba554a":"#db3e36",width:pen==="pencil"?1.4:2.8};img.marks.push(current);redraw()}});
      svg.addEventListener("pointermove",e=>{if(!current)return;const p=point(e);if(current.erase)erase(p);else{current.points.push(p);redraw()}});
      ["pointerup","pointercancel","lostpointercapture"].forEach(n=>svg.addEventListener(n,()=>{current=null}));
    });
  }
  return {render(){page==="grade"?grade(false):home()},home};
})();

const reviewPad = (function makeReview(){
  let page="home", menu=1, homeTab="all", sub=0, sheet=0, folded=false, onlyMarked=false, marked=false, rightTab="answer", q=15, group=1;
  const annotationRules={"01":{"title":"学生作答内容展示规则","body":"<h4>适用范围</h4><p>支持大题级纸质答案上传的带子题大题。教师仍按子题维度查看学生作答内容。</p><h4>展示规则</h4><ul><li><b>学生仅大题提交作答：</b>从该大题下任一子题进入查看，均展示学生提交的全部大题级作答图片，按学生上传图片的顺序展示。</li><li><b>学生大题子题混合作答：</b>先展示该大题的全部大题级作答图片（按上传顺序），再展示当前所查看子题独立提交的纸质答案图片或手写作答内容。若当前子题无独立作答内容，则仅展示大题级图片；不展示其他子题的独立作答内容。</li><li><b>学生仅子题作答：</b>沿用原有子题作答内容的读取及展示规则，不做调整。</li></ul><h4>保留规则</h4><p>子题独立图片及手写内容的展示方式、当前子题得分及其他讲评业务逻辑保持不变。</p>"}};
  const title="广东省阳江一中高二（上）大练习数学试卷（六）";
  const buckets=["全错","(0-1]分","(1-2]分","(2-3]分","(3-4)分","全对"];
  const frac=(a,b)=>`<span class="rv-frac"><span>${a}</span><span>${b}</span></span>`;
  const stem=()=>`<div class="rv-formula">在① ${frac("b","a")} = ${frac("cos B + 1","√3 sin A")}，② 2b sin A = a tan B，③ (a − c) sin A + c sin(A + B)，补充在下面的横线上，并加以解答。</div><div class="rv-formula">已知 △ABC 的内角 A，B，C 所对的边分别是 a，b，c，满足____。</div>`;
  function bind(sel,fn){app.querySelectorAll(sel).forEach(el=>el.addEventListener("click",()=>fn(el)))}
  const stat=()=>`<div class="tg-status rv-status"><span>7:23 <small>▣</small></span><span>◉ ◇ ▰ ▴</span></div>`;
  function exit(){currentTerminal="teacher";currentPage="home";renderCurrentPage()}
  function home(){
    page="home";sheet=0;
    const rows=[{time:"11:52",badge:"",done:false,score:"--"},{time:"11:44",badge:"学生自批",done:true,score:"8.5"},{time:"10:58",badge:"AI批改",done:true,score:"0"}];
    renderPreview(`<div class="prototype-shell tg-shell"><section class="tg-home rv-home" aria-label="作业讲评首页">
      <header class="tg-green">${stat()}<div class="tg-home-nav"><button data-rv-exit>〈 返回</button><span>作业</span><span>口语中心</span></div></header>
      <div class="tg-home-tabs"><button data-rv-home-tab="pending" class="${homeTab==="pending"?"active":""}">待批改(40)</button><button data-rv-home-tab="all" class="${homeTab==="all"?"active":""}">全部</button><button class="tg-filter" data-rv-filter>筛选 ▾</button></div>
      <div class="tg-home-list">${rows.map((r,i)=>`<article class="tg-assignment"><div class="tg-assignment-head"><span class="tg-ended">已结束</span><strong>2026年12月16日数学作业</strong><div class="tg-assignment-meta">▤ 一年级(2)班　▣ 2026-12-16 ${r.time} ~ 2026-12-17 ${r.time}</div></div><div class="tg-assignment-body"><div class="tg-file"><span>试卷</span></div><div class="tg-assignment-info"><div class="tg-assignment-title">${title}${r.badge?`<small>${r.badge}</small>`:""}</div><div class="tg-stats">提交人数：<b>1/4</b>　${r.badge==="AI批改"?'AI批改人数：<b>1/1</b>　复批人数：<b>1/1</b>':`批改人数：<b>${r.done?"1":"0"}/1</b>`}　平均分：${r.score}</div></div><div class="rv-more-wrap"><button class="tg-outline" data-rv-more="${i}" aria-expanded="${menu===i}">更多操作 ▾</button>${menu===i?`<div class="rv-menu" role="menu">${["作业报告","抽批","作业讲评","公布答案","错题重做","代交作业","作废"].map(t=>`<button role="menuitem" ${t==="作业讲评"?"data-rv-enter":`data-rv-other="${t}"`}>${t}</button>`).join("")}</div>`:""}</div>${!r.done?'<button class="tg-primary" data-rv-grade>批改</button>':""}</div></article>`).join("")}</div>
      <button class="tg-assign-button" data-rv-assign>布置作业</button>
    </section></div>`);
    bind("[data-rv-more]",el=>{const i=Number(el.dataset.rvMore);menu=menu===i?-1:i;home()});
    bind("[data-rv-enter]",()=>{page="review";q=15;sub=0;sheet=0;rightTab="answer";folded=false;review()});
    bind("[data-rv-home-tab]",el=>{homeTab=el.dataset.rvHomeTab;menu=-1;home()});
    bind("[data-rv-exit]",exit);
    bind("[data-rv-other]",el=>showToast(el.dataset.rvOther+"（非本次原型范围）"));
    bind("[data-rv-filter]",()=>showToast("筛选入口（示意）"));
    bind("[data-rv-grade]",()=>{currentTerminal="teacher";renderCurrentPage()});
    bind("[data-rv-assign]",()=>showToast("布置作业入口（示意）"));
  }
  function chart(){
    return `<div class="rv-chart"><div class="rv-chart-head"><span>正确率 <strong>${sub===0?25:100}%</strong></span><span class="rv-head-divider"></span><span>作答人数 <b>1人</b></span><button data-rv-fold>${folded?"展开 ⌄":"收起 ⌃"}</button></div>${folded?"":`<div class="rv-bars">${buckets.map((s,i)=>{const count=i===(sub===0?1:5)?1:0;return `<button class="rv-bar-row" data-rv-bar="${i}" aria-label="${s} ${count}人 占比${count*100}%"><strong>${s}</strong><span class="rv-bar-track"><i style="width:${count*100}%"></i></span><span class="rv-bar-count">${count}人&nbsp; 占比${count*100}%</span></button>`}).join("")}</div>`}</div>`;
  }
  function examplePicture(){
    return `<div class="rv-example-picture" role="img" aria-label="学生上传的作答图片示意">
      <div class="rv-pic-status"><span>5:29 ···</span><span>◉ ◇ 31%</span></div>
      <div class="rv-pic-nav"><span>〈 返回</span><span>广东省阳江一中高二（... </span><span>···</span></div>
      <div class="rv-pic-number">${Array.from({length:17},(_,i)=>`<span>${i+1}${i<16?'<small>已答</small>':""}</span>`).join("")}<b>用时 03:21</b></div>
      <div class="rv-pic-main"><div><strong>材料题 <small>（共1题，总分10分，本题10分）</small></strong><p>新型冠状病毒感染的肺炎治疗过程中，需要某医药公司生产的某种药品，此药品的年固定成本为250万元，每生产 x 千件需另投入成本为 C(x)，</p><p class="rv-formula">C(x) = ${frac("1","3")}x² + 10x（万元），当年产量不小于80千件时，</p></div><div><strong>第1小题　<small>第2小题</small></strong><p>写出年利润 L(x)（万元）关于年产量 x（千件）的函数解析式；</p><div class="rv-pic-tools"><span>上传纸质答案</span><span>▰　♢　▤　☷</span></div><div class="rv-pic-paper"></div></div></div>
    </div>`;
  }
  function details(){
    const selected=sub===0?1:5;
    if(sheet===1)return `<div class="rv-sheet rv-detail-sheet" role="dialog" aria-modal="true" aria-label="答题详情"><div class="rv-sheet-head"><strong>答题详情</strong><button data-rv-sheet-close aria-label="关闭答题详情">×</button></div><div class="rv-sheet-body">${buckets.map((s,i)=>`<section class="rv-detail-group"><div><strong>${s}</strong>　<b>${i===selected?1:0}人　${i===selected?100:0}%</b></div>${i===selected?`<button class="rv-student-name" data-rv-student>杨莉莉</button>`:"<p>暂无学生</p>"}</section>`).join("")}</div></div>`;
    if(sheet===2)return `<div class="rv-sheet rv-student-sheet" role="dialog" aria-modal="true" aria-label="学生作答内容"><div class="rv-sheet-head"><strong>${buckets[group]} <small>1人 100%</small></strong><button data-rv-sheet-close aria-label="关闭学生作答内容">×</button></div><div class="rv-sheet-body"><span class="rv-student-chip">杨莉莉</span><div class="rv-student-meta"><span>问答题</span><span><b>${q}</b><small>/17题</small></span></div><div class="rv-answer-heading"><div class="rv-answer-title"><strong>作答内容</strong><button type="button" class="rv-annotation" data-rv-annotation="01" aria-label="01 学生作答内容展示规则" aria-expanded="false">01</button></div><span class="rv-red-score">✓ ${sub===0?1:4}</span></div><div class="rv-student-picture">${examplePicture()}</div></div></div>`;
    return "";
  }
  function bindAnnotations(){
    const bubble=app.querySelector(".rv-annotation-popover"), buttons=Array.from(app.querySelectorAll("[data-rv-annotation]"));
    if(!bubble)return;
    let active=null,pinned=false,hideTimer=null;
    function cancelHide(){if(hideTimer!==null){clearTimeout(hideTimer);hideTimer=null}}
    function hide(){
      cancelHide();if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
      active=null;pinned=false;bubble.hidden=true;
    }
    function place(){
      if(!active||bubble.hidden)return;
      const anchor=active.getBoundingClientRect(), viewW=document.documentElement.clientWidth,viewH=document.documentElement.clientHeight;
      const w=bubble.offsetWidth,h=bubble.offsetHeight, gap=9, inset=12;
      let left=anchor.left-w-gap;
      if(left<inset)left=anchor.right+gap;
      left=Math.max(inset,Math.min(left,viewW-w-inset));
      const top=Math.max(68,Math.min(anchor.top+(anchor.height-h)/2,viewH-h-inset));
      bubble.style.left=left+"px";bubble.style.top=top+"px";
    }
    function open(btn){
      cancelHide();
      if(active!==btn){
        if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
        active=btn;pinned=false;
        const id=btn.dataset.rvAnnotation,rule=annotationRules[id];
        bubble.innerHTML=`<div class="pa-annotation-title"><span>${id}</span><strong>${rule.title}</strong></div><div class="pa-annotation-body">${rule.body}</div>`;
        bubble.scrollTop=0;
      }
      btn.setAttribute("aria-expanded","true");btn.setAttribute("aria-describedby","rv-annotation-popover");
      bubble.hidden=false;place();
    }
    function scheduleHide(){cancelHide();if(!pinned)hideTimer=setTimeout(()=>{if(bubble.isConnected)hide()},260)}
    buttons.forEach(btn=>{
      btn.addEventListener("mouseenter",()=>open(btn));
      btn.addEventListener("mouseleave",scheduleHide);
      btn.addEventListener("focus",()=>open(btn));
      btn.addEventListener("blur",scheduleHide);
      btn.addEventListener("click",e=>{e.stopPropagation();if(active===btn&&pinned){hide();return}open(btn);pinned=true});
      btn.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();hide()}});
    });
    bubble.addEventListener("mouseenter",cancelHide);
    bubble.addEventListener("mouseleave",scheduleHide);
    bubble.addEventListener("wheel",e=>e.stopPropagation(),{passive:true});
    const shell=app.querySelector(".tg-shell");
    shell.addEventListener("pointerdown",e=>{if(active&&!e.target.closest(".rv-annotation,.rv-annotation-popover"))hide()});
    app.querySelector(".rv-student-sheet .rv-sheet-body")?.addEventListener("scroll",()=>{if(active)hide()},{passive:true});
    app.querySelector("[data-open-logic]")?.addEventListener("click",hide);
  }
  function review(){
    page="review";
    const scroll=app.querySelector(".rv-right-scroll")?.scrollTop||0;
    renderPreview(`<div class="prototype-shell tg-shell"><section class="rv-frame" aria-label="PAD教师端作业讲评">
      <header class="tg-green">${stat()}<div class="rv-nav"><div><button data-rv-back aria-label="返回">〈</button><button data-rv-back aria-label="关闭">×</button></div><span>${title}</span><div class="rv-nav-right"><label>仅看讲解标记 <button class="rv-switch ${onlyMarked?"on":""}" data-rv-only role="switch" aria-checked="${onlyMarked}"><i></i></button></label><button data-rv-list aria-label="题目列表">▤</button></div></div></header>
      <div class="rv-columns"><section class="rv-left"><div class="rv-question-head"><strong>第一大题</strong><small>（共17题，总分8.5分，该题8分）</small><button data-rv-list><b>${q}</b>/17题 ▾</button></div><div class="rv-question">${stem()}<div class="rv-subtabs" role="tablist">${[0,1].map(i=>`<button role="tab" aria-selected="${sub===i}" class="${sub===i?"active":""}" data-rv-sub="${i}">第${i+1}小题（4分）</button>`).join("")}</div><p>${sub===0?"求角 B；":"若 a + c = 2b，且 △ABC 外接圆的直径为2，求 △ABC 的面积。"}</p></div></section>
      <section class="rv-right"><div class="rv-right-head"><div class="rv-right-tabs"><button class="${rightTab==="answer"?"active":""}" data-rv-right="answer">答案解析</button><button class="${rightTab==="correction"?"active":""}" data-rv-right="correction">订正情况</button></div><button class="rv-mark ${marked?"active":""}" data-rv-mark>⚑ ${marked?"已标记讲解":"标记讲解"}</button></div>
      <div class="rv-right-scroll">${rightTab==="answer"?`${chart()}<div class="rv-answer-box"><strong>【答案】</strong><p class="rv-formula">${sub===0?`若选①： B = ${frac("π","3")}；若选②： B = ${frac("π","3")}；若选③： B = ${frac("π","3")}`:"△ABC 的面积为 √3 / 2（示例）"}</p></div><div class="rv-answer-box"><strong>【解析】</strong><p>${sub===0?"由正弦定理及三角恒等变换，结合三角形内角关系，可得 cos B = 1/2，故 B = π/3。":"结合已知边长关系及正弦定理求解。"}</p></div>`:'<div class="rv-answer-box"><strong>订正情况</strong><p>暂无订正记录（原型示意）</p></div>'}</div>
      <button class="rv-comment" data-rv-comment>批注</button><footer class="rv-footer"><button data-rv-prev>上一题</button><button data-rv-next>下一题</button></footer></section></div>
      ${sheet?`<div class="rv-overlay" data-rv-sheet-close></div>${details()}`:""}
    </section>${sheet===2?'<div class="pa-annotation-popover rv-annotation-popover" id="rv-annotation-popover" role="tooltip" hidden></div>':""}</div>`);
    if(app.querySelector(".rv-right-scroll"))app.querySelector(".rv-right-scroll").scrollTop=scroll;
    bind("[data-rv-back]",()=>{menu=-1;home()});
    bind("[data-rv-sub]",el=>{sub=Number(el.dataset.rvSub);folded=false;review()});
    bind("[data-rv-right]",el=>{rightTab=el.dataset.rvRight;review()});
    bind("[data-rv-fold]",()=>{folded=!folded;review()});
    bind("[data-rv-bar]",el=>{group=Number(el.dataset.rvBar);sheet=1;review()});
    bind("[data-rv-student]",()=>{group=sub===0?1:5;sheet=2;review()});
    bind("[data-rv-sheet-close]",()=>{sheet=sheet===2?1:0;review()});
    bind("[data-rv-mark]",()=>{marked=!marked;review()});
    bind("[data-rv-only]",()=>{onlyMarked=!onlyMarked;review()});
    bind("[data-rv-list]",()=>showToast("题目列表入口（原型示意）"));
    bind("[data-rv-prev]",()=>{if(q>1){q--;sub=0;review()}});
    bind("[data-rv-next]",()=>{if(q<17){q++;sub=0;review()}});
    bind("[data-rv-comment]",()=>showToast("讲评批注入口（原型示意）"));
    if(sheet===2)bindAnnotations();
  }
  return {render(){page==="review"?review():home()}};
})();

const classReviewPad = (function makeClassReview(){
  let page="review",sub=0,question=15,detail="detail",panel=true,selected=false,flowers=0,flags=[false,false,false],tool="pen",showAnswer=true,marks=[];
  const annotationRules={"01":{"title":"学生作答内容展示规则","body":"<h4>适用范围</h4><p>支持大题级纸质答案上传的带子题大题。教师仍按子题维度查看学生作答内容。</p><h4>展示规则</h4><ul><li><b>学生仅大题提交作答：</b>从该大题下任一子题进入查看，均展示学生提交的全部大题级作答图片，按学生上传图片的顺序展示。</li><li><b>学生大题子题混合作答：</b>先展示该大题的全部大题级作答图片（按上传顺序），再展示当前所查看子题独立提交的纸质答案图片或手写作答内容。若当前子题无独立作答内容，则仅展示大题级图片；不展示其他子题的独立作答内容。</li><li><b>学生仅子题作答：</b>沿用原有子题作答内容的读取及展示规则，不做调整。</li></ul><h4>保留规则</h4><p>子题独立图片及手写内容的展示方式、当前子题得分及其他讲评业务逻辑保持不变。</p>"}};
  function mark(pos=""){return `<button type="button" class="cr-annotation ${pos}" data-cr-annotation="01" aria-label="01 学生作答内容展示规则" aria-expanded="false">01</button>`}
  const groups=["全错","(0-1]分","(1-2]分","(2-3]分","(3-4)分","全对"];
  function bind(s,fn){app.querySelectorAll(s).forEach(e=>e.addEventListener("click",()=>fn(e)))}
  const frac=(n,d)=>`<span class="rv-frac"><span>${n}</span><span>${d}</span></span>`;
  function stem(){return `<div>在① ${frac("b","a")} = ${frac("cos B + 1","√3 sin A")}，② 2b sin A = a tan B，③ (a − c) sin A + c sin(A + B)，补充在下面的横线上，并加以解答。</div><div>已知 △ABC 的内角 A，B，C 所对的边分别是 a，b，c，满足____。</div>`}
  function picture(){return `<div class="cr-picture" role="img" aria-label="学生作答图片示意：自适应学习页面"><div class="cr-pic-top"><small>4:31　返回 ···</small><span>自适应学习</span><small>◉ ◇ 88%</small></div><div class="cr-pic-subject">英语　　 <b>数学</b>　　 物理　　 化学　　 生物 <span>学情报告</span></div><div class="cr-pic-layout"><div class="cr-pic-tree"><div class="cr-pic-chapter"><strong>27.2 反比例函数的图象和性质 ⌄</strong><small>人教版 · 九年级上 ⇄</small></div><div class="cr-pic-node-space"><small>切换背景　可溯源</small><div class="cr-pic-nodes">${["反比例函数的性质","反比例函数的图象","反比例函数系数k的几何意义","反比例函数与一次函数的交点问题"].map(n=>`<div><i>◈</i><span><em>常考</em> ${n}</span></div>`).join("")}</div></div><div class="cr-pic-legend">掌握程度 ⓘ　🟢 精通　🔵 熟练掌握　🟡 基本掌握　🟠 初步掌握　⚪ 未练习 <b>学前诊断</b></div></div><div class="cr-pic-side"><section><strong>知识点掌握统计</strong><small>未练习：4</small><div class="cr-robot"><div>◉　◉</div><i></i></div><p>知识点待解锁，快开启首次练习吧</p></section><section class="cr-practice">练习记录</section><section><strong>小乐老师推荐</strong><p>课程中心　›　精选卷</p><div class="cr-pic-course">▣</div></section></div></div></div>`}
  function avatar(){return `<svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="44" fill="#effbf5"/><circle cx="45" cy="32" r="25" fill="#c6efd9"/><path d="M12 77a37 29 0 0 1 66 0A44 44 0 0 1 12 77" fill="#c6efd9"/></svg>`}
  function layout(content,cls,aria){renderPreview(`<div class="prototype-shell tg-shell"><section class="cr-frame ${cls}" aria-label="${aria}">${content}</section>${cls!=="cr-group"?'<div class="pa-annotation-popover cr-annotation-popover" id="cr-annotation-popover" role="tooltip" hidden></div>':""}</div>`);if(cls!=="cr-group")bindAnnotations()}
  function bindAnnotations(){
    const bubble=app.querySelector(".cr-annotation-popover"), buttons=Array.from(app.querySelectorAll("[data-cr-annotation]"));
    if(!bubble)return;
    let active=null,pinned=false,hideTimer=null;
    function cancelHide(){if(hideTimer!==null){clearTimeout(hideTimer);hideTimer=null}}
    function hide(){
      cancelHide();if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
      active=null;pinned=false;bubble.hidden=true;
    }
    function place(){
      if(!active||bubble.hidden)return;
      const anchor=active.getBoundingClientRect(), viewW=document.documentElement.clientWidth,viewH=document.documentElement.clientHeight;
      const w=bubble.offsetWidth,h=bubble.offsetHeight, gap=9, inset=12;
      let left=anchor.left-w-gap;
      if(left<inset)left=anchor.right+gap;
      left=Math.max(inset,Math.min(left,viewW-w-inset));
      const top=Math.max(68,Math.min(anchor.top+(anchor.height-h)/2,viewH-h-inset));
      bubble.style.left=left+"px";bubble.style.top=top+"px";
    }
    function open(btn){
      cancelHide();
      if(active!==btn){
        if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
        active=btn;pinned=false;
        const id=btn.dataset.crAnnotation,rule=annotationRules[id];
        bubble.innerHTML=`<div class="pa-annotation-title"><span>${id}</span><strong>${rule.title}</strong></div><div class="pa-annotation-body">${rule.body}</div>`;
        bubble.scrollTop=0;
      }
      btn.setAttribute("aria-expanded","true");btn.setAttribute("aria-describedby","cr-annotation-popover");
      bubble.hidden=false;place();
    }
    function scheduleHide(){cancelHide();if(!pinned)hideTimer=setTimeout(()=>{if(bubble.isConnected)hide()},260)}
    buttons.forEach(btn=>{
      btn.addEventListener("mouseenter",()=>open(btn));
      btn.addEventListener("mouseleave",scheduleHide);
      btn.addEventListener("focus",()=>open(btn));
      btn.addEventListener("blur",scheduleHide);
      btn.addEventListener("click",e=>{e.stopPropagation();if(active===btn&&pinned){hide();return}open(btn);pinned=true});
      btn.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();hide()}});
    });
    bubble.addEventListener("mouseenter",cancelHide);
    bubble.addEventListener("mouseleave",scheduleHide);
    bubble.addEventListener("wheel",e=>e.stopPropagation(),{passive:true});
    const shell=app.querySelector(".tg-shell");
    shell.addEventListener("pointerdown",e=>{if(active&&!e.target.closest(".cr-annotation,.cr-annotation-popover"))hide()});
    app.querySelectorAll(".cr-question-scroll, .cr-record-scroll").forEach(scroller=>scroller.addEventListener("scroll",()=>{if(active)hide()},{passive:true}));
    app.querySelector("[data-open-logic]")?.addEventListener("click",hide);
  }
  function review(){
    page="review";
    layout(`<header class="cr-header cr-main-header"><div class="cr-left-head"><button data-cr-report>〈 作业报告</button><span>杨莉莉作业讲评</span><span class="cr-class-tag">课中</span></div><div class="cr-toolbar"><button data-cr-tool="pen" class="${tool==="pen"?"active":""}" aria-label="画笔">✎</button><button data-cr-tool="eraser" class="${tool==="eraser"?"active":""}" aria-label="橡皮擦">◇</button><button data-cr-clear aria-label="清空笔迹">▤</button></div><div class="cr-switches">${["标记","答案","同步"].map((x,i)=>`<button class="cr-toggle ${flags[i]?"on":""}" data-cr-flag="${i}" role="switch" aria-checked="${flags[i]}"><i></i>${x}</button>`).join("")}</div><button data-cr-list>作业列表 〉</button></header>
    <div class="cr-review-body ${panel?"":"no-panel"}"><section class="cr-question-pane"><div class="cr-question-title">第一大题 <small>（共17题，总分71分，该题8分）</small></div><div class="cr-question-scroll"><div class="cr-rate">班级正确率：<i></i></div><div class="cr-stem rv-formula">${stem()}</div><div class="cr-subquestion"><span>第${sub+1}小题(4分)</span><p>${sub===0?"求角 B；":"求 △ABC 的面积。"}</p></div><div class="cr-view-answer-row"><button class="cr-view-answer" data-cr-view>${showAnswer?"查看作答":"查看作答"}</button>${mark()}</div>${showAnswer?`<div class="cr-inline-picture">${picture()}</div>`:""}</div></section>
    ${panel?`<aside class="cr-detail-pane"><div class="cr-detail-tabs"><button data-cr-tab="overview" class="${detail==="overview"?"active":""}">答题概览</button><button data-cr-tab="detail" class="${detail==="detail"?"active":""}">答题详情</button><button data-cr-panel aria-label="关闭答题详情">×</button></div><div class="cr-detail-count"><div><button data-cr-prev aria-label="上一题">↶</button> <b>${question}</b>/17题 <button data-cr-next aria-label="下一题">↷</button></div><span>平均正确率：0%</span></div><div class="cr-detail-sub"><button data-cr-sub-prev ${sub===0?"disabled":""} aria-label="上一小题">‹</button><span>第${sub+1}小题　平均得分:0分</span><button data-cr-sub-next ${sub===1?"disabled":""} aria-label="下一小题">›</button></div>${detail==="detail"?`<div class="cr-bars">${groups.map((g,i)=>`<button class="cr-bar" data-cr-group="${i}" ${i?"disabled":""} aria-label="${g} ${i?0:1}人 占比${i?0:100}%"><span>${g}</span><div><i><b style="width:${i?0:100}%"></b></i><small>${i?0:1}人 占比${i?0:100}.0%</small></div></button>`).join("")}</div>`:`<div class="cr-overview"><p>第${question}题　平均正确率：0%</p><button class="tg-primary" data-cr-tab="detail">查看答题详情</button></div>`}</aside>`:`<button class="cr-reopen" data-cr-panel>答题详情</button>`}</div>`,
    "cr-review","PAD教师端课内作业讲评");
    bind("[data-cr-group]",e=>{if(!e.disabled){selected=false;page="group";render()}});
    bind("[data-cr-tab]",e=>{detail=e.dataset.crTab;review()});
    bind("[data-cr-panel]",()=>{panel=!panel;review()});
    bind("[data-cr-prev]",()=>{question=Math.max(1,question-1);review()});
    bind("[data-cr-next]",()=>{question=Math.min(17,question+1);review()});
    bind("[data-cr-sub-prev]",()=>{sub=Math.max(0,sub-1);review()});
    bind("[data-cr-sub-next]",()=>{sub=Math.min(1,sub+1);review()});
    bind("[data-cr-view]",()=>{showAnswer=!showAnswer;review()});
    bind("[data-cr-tool]",e=>{tool=e.dataset.crTool;review()});
    bind("[data-cr-clear]",()=>showToast("笔迹清空入口（示意）"));
    bind("[data-cr-flag]",e=>{const i=Number(e.dataset.crFlag);flags[i]=!flags[i];review()});
    bind("[data-cr-list]",()=>showToast("作业列表入口（非本次原型范围）"));
    bind("[data-cr-report]",()=>{currentTerminal="review";renderCurrentPage()});
  }
  function group(){
    page="group";
    layout(`<header class="cr-header cr-group-header"><button data-cr-back>〈 返回</button><span>单项成绩详情</span><span></span></header><div class="cr-group-body"><p>全错共1人，占比100%</p><button class="cr-avatar ${selected?"selected":""}" data-cr-student aria-label="查看杨莉莉答题记录">${avatar()}<span>杨莉莉</span>${flowers?`<small>红花 ${flowers}</small>`:""}</button></div><footer class="cr-flowers">${[1,2,3,-1,-2,-3].map(n=>`<button data-cr-flower="${n}" ${n<0&&flowers<Math.abs(n)?"disabled":""}>红花${n>0?"+":""}${n}</button>`).join("")}</footer>`,
    "cr-group","单项成绩详情");
    bind("[data-cr-back]",()=>{page="review";render()});
    bind("[data-cr-student]",()=>{page="record";render()});
    bind("[data-cr-flower]",e=>{if(!e.disabled){flowers=Math.max(0,flowers+Number(e.dataset.crFlower));group()}});
  }
  function record(){
    page="record";
    layout(`<header class="cr-header cr-record-header"><span>杨莉莉的答题记录</span><button data-cr-close aria-label="关闭答题记录">×</button></header><div class="cr-record-title"><span>第一大题</span><span><b>${question}</b>/17题</span></div><div class="cr-record-scroll"><div class="cr-record-sub"><span>第${sub+1}小题</span><span><b>${sub+1}</b>/2题</span></div><div class="cr-record-score">× 0</div><div class="cr-record-picture">${mark("cr-ann-record")}${picture()}<svg class="cr-red-marks" viewBox="0 0 100 220" aria-hidden="true"><path d="M91 8Q34 89 18 179M65 46Q20 107 8 159M21 181q4 18 -7 29" stroke="#bd352b" fill="none" stroke-width="2" stroke-linecap="round"/></svg></div></div>`,
    "cr-record","杨莉莉的答题记录");
    bind("[data-cr-close]",()=>{page="group";render()});
  }
  function render(){if(page==="group")group();else if(page==="record")record();else review()}
  return {render};
})();

const pcReport = (function makePcReport(){
  let sub=0, detail="stats", imageOpen=false, markedOnly=false;
  const annotationRules={"01":{"title":"学生作答内容展示规则","body":"<h4>适用范围</h4><p>支持大题级纸质答案上传的带子题大题。教师仍按子题维度查看学生作答内容。</p><h4>展示规则</h4><ul><li><b>学生仅大题提交作答：</b>从该大题下任一子题进入查看，均展示学生提交的全部大题级作答图片，按学生上传图片的顺序展示。</li><li><b>学生大题子题混合作答：</b>先展示该大题的全部大题级作答图片（按上传顺序），再展示当前所查看子题独立提交的纸质答案图片或手写作答内容。若当前子题无独立作答内容，则仅展示大题级图片；不展示其他子题的独立作答内容。</li><li><b>学生仅子题作答：</b>沿用原有子题作答内容的读取及展示规则，不做调整。</li></ul><h4>保留规则</h4><p>子题独立图片及手写内容的展示方式、当前子题得分及其他作业报告业务逻辑保持不变。</p>"}};
  const rates=[100,0,0,0,0,0,0,0,0,50,0,0,0,0,37.5,0,0];
  const buckets=["全错","(0-1]分","(1-2]分","(2-3]分","(3-4)分","全对"];
  const title="广东省阳江一中高二（上）大练习数学试卷（六）";
  const frac=(a,b)=>`<span class="rv-frac"><span>${a}</span><span>${b}</span></span>`;
  function bind(sel,fn){app.querySelectorAll(sel).forEach(el=>el.addEventListener("click",()=>fn(el)))}
  function picture(){return `<svg class="pr-answer-pic" viewBox="0 0 480 300" role="img" aria-label="学生作答图片示意"><rect width="480" height="300" rx="5" fill="#f6f7f7"/><rect width="480" height="30" fill="#60ca91"/><g fill="#fff" font-size="9"><text x="10" y="18">〈 返回</text><text x="240" y="18" text-anchor="middle">广东省阳江一中高二（上）</text></g><rect x="5" y="36" width="230" height="257" rx="4" fill="white"/><rect x="240" y="36" width="235" height="257" rx="4" fill="white"/><g font-size="10" fill="#555"><text x="14" y="53" font-weight="bold">材料题</text><text x="14" y="74">新型冠状病毒感染的肺炎治疗过程中，</text><text x="14" y="88">需要某医药公司生产某种药品。</text><text x="14" y="105">年固定成本为250万元，每生产 x 千件</text><text x="14" y="119">需另投入成本为 C(x)。</text><text x="14" y="142">C(x) = ⅓x² + 10x</text><text x="250" y="53" font-weight="bold">第1小题　　第2小题</text><text x="250" y="76">写出年利润 L(x) 的函数解析式。</text></g><path d="M5 60H235M240 60H475" stroke="#eee"/><path d="M252 61h35" stroke="#60ca91" stroke-width="2"/><rect x="250" y="94" width="70" height="17" rx="2" fill="white" stroke="#60ca91"/><text x="285" y="106" text-anchor="middle" font-size="8" fill="#60ca91">上传纸质答案</text><rect x="250" y="121" width="215" height="160" fill="#fff" stroke="#eee"/>${Array.from({length:6},(_,i)=>`<path d="M258 ${140+i*24}H457" stroke="#eee"/>`).join("")}</svg>`}
  function bindAnnotations(){
    const bubble=app.querySelector(".pr-annotation-popover"), buttons=Array.from(app.querySelectorAll("[data-pr-annotation]"));
    if(!bubble)return;
    let active=null,pinned=false,hideTimer=null;
    function cancelHide(){if(hideTimer!==null){clearTimeout(hideTimer);hideTimer=null}}
    function hide(){
      cancelHide();if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
      active=null;pinned=false;bubble.hidden=true;
    }
    function place(){
      if(!active||bubble.hidden)return;
      const anchor=active.getBoundingClientRect(), viewW=document.documentElement.clientWidth,viewH=document.documentElement.clientHeight;
      const w=bubble.offsetWidth,h=bubble.offsetHeight, gap=9, inset=12;
      let left=anchor.left-w-gap;
      if(left<inset)left=anchor.right+gap;
      left=Math.max(inset,Math.min(left,viewW-w-inset));
      const top=Math.max(68,Math.min(anchor.top+(anchor.height-h)/2,viewH-h-inset));
      bubble.style.left=left+"px";bubble.style.top=top+"px";
    }
    function open(btn){
      cancelHide();
      if(active!==btn){
        if(active){active.setAttribute("aria-expanded","false");active.removeAttribute("aria-describedby")}
        active=btn;pinned=false;
        const id=btn.dataset.prAnnotation,rule=annotationRules[id];
        bubble.innerHTML=`<div class="pa-annotation-title"><span>${id}</span><strong>${rule.title}</strong></div><div class="pa-annotation-body">${rule.body}</div>`;
        bubble.scrollTop=0;
      }
      btn.setAttribute("aria-expanded","true");btn.setAttribute("aria-describedby","pr-annotation-popover");
      bubble.hidden=false;place();
    }
    function scheduleHide(){cancelHide();if(!pinned)hideTimer=setTimeout(()=>{if(bubble.isConnected)hide()},260)}
    buttons.forEach(btn=>{
      btn.addEventListener("mouseenter",()=>open(btn));
      btn.addEventListener("mouseleave",scheduleHide);
      btn.addEventListener("focus",()=>open(btn));
      btn.addEventListener("blur",scheduleHide);
      btn.addEventListener("click",e=>{e.stopPropagation();if(active===btn&&pinned){hide();return}open(btn);pinned=true});
      btn.addEventListener("keydown",e=>{if(e.key==="Escape"){e.preventDefault();hide()}});
    });
    bubble.addEventListener("mouseenter",cancelHide);
    bubble.addEventListener("mouseleave",scheduleHide);
    bubble.addEventListener("wheel",e=>e.stopPropagation(),{passive:true});
    const shell=app.querySelector(".pr-shell");
    shell.addEventListener("pointerdown",e=>{if(active&&!e.target.closest(".pr-annotation,.pr-annotation-popover"))hide()});
    shell.addEventListener("wheel",e=>{if(active&&!e.target.closest(".pr-annotation-popover"))hide()},{passive:true});
    app.querySelector("[data-open-logic]")?.addEventListener("click",hide);
  }
  function render(){
    const scroll=window.scrollY;
    renderPreview(`<div class="prototype-shell pr-shell"><section class="pr-frame" aria-label="PC教师端作业报告">
      <header class="pr-header"><div><svg viewBox="0 0 24 24" aria-hidden="true" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 5h15M7 12h15M7 19h15M2 5h2M2 12h2M2 19h2"/></svg> 作业报告</div></header>
      <main class="pr-main">
      <div class="pr-overview"><div><strong>${title}</strong><p>一年级(2)班&nbsp; | &nbsp;数学&nbsp; | &nbsp;布置时间：2026-12-16 11:44</p></div><div class="pr-dimension"><button data-pr-group>小组维度</button><button class="active">个人维度</button></div></div>
      <div class="pr-columns"><aside class="pr-roster"><div class="pr-roster-title">一年级(2)班</div><div class="pr-names">${["李白","文祥云","杨莉莉","赵梓墨"].map((name,i)=>`<button ${i===2?'class="active"':'data-pr-other-student'}>${name}</button>`).join("")}</div><div class="pr-alphabet"><span>L</span><span>W</span><span class="active">Y</span><span>Z</span></div></aside>
      <div class="pr-content"><section class="pr-card pr-score-card"><h2>成绩概况</h2><div class="pr-score-grid"><div><div class="pr-score-value">8.5 <span>不及格</span></div><div class="pr-score-label">得分</div><div class="pr-score-pill"><span>最高&nbsp; 8.5</span><span>平均&nbsp; 8.5</span></div></div><div><div class="pr-score-value">1'15"</div><div class="pr-score-label">作业用时</div><div class="pr-score-pill"><span>最短&nbsp; 1'15"</span><span>平均&nbsp; 1'15"</span></div></div></div></section>
      <section class="pr-card pr-analysis-card"><div class="pr-analysis-head"><h2>题目分析 <button class="pr-help" data-pr-help aria-label="题目分析说明">?</button></h2><div class="pr-filters"><span class="pr-pen">✎</span> 老师已批注 <span>仅看讲解标记</span><button class="pr-switch ${markedOnly?"on":""}" data-pr-mark role="switch" aria-checked="${markedOnly}"><i></i></button></div></div>
      <div class="pr-question-group"><strong>第一大题</strong> <small>（平均得分8.5）</small></div>
      <div class="pr-grid">${rates.map((rate,i)=>{if(markedOnly&&i!==14)return "";const color=rate===100?"#a6e4c4":rate>0?"#ff8588":"#eee";return `<button class="pr-question-item ${i===14?"active":""}" ${i===14?'data-pr-selected':'data-pr-other-question'} aria-label="第${i+1}题 ${rate}%"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="32" fill="none" stroke="#eee" stroke-width="9"/>${rate?`<circle cx="38" cy="38" r="32" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${rate*2.0106193} 201.06193" transform="rotate(-90 38 38)"/>`:""}<text x="38" y="43" text-anchor="middle" fill="#444" font-size="15">${rate}%</text></svg><span>第${i+1}题</span></button>`}).join("")}</div>
      <section class="pr-question-card"><h2>题目</h2><div class="pr-question-kind"><b>【解答题】</b> <span>分值:8分</span></div>
      <div class="pr-stem rv-formula">在① ${frac("b","a")} = ${frac("cos B + 1","√3 sin A")}，② 2b sin A = a tan B，③ (a − c) sin A + c sin(A + B)，补充在下面的横线上，并加以解答。<div>已知 △ABC 的内角 A，B，C 所对的边分别是 a，b，c，满足____。</div></div>
      <div class="pr-subtabs" role="tablist">${[0,1].map(i=>`<button data-pr-sub="${i}" role="tab" aria-selected="${i===sub}" class="${i===sub?"active":""}">第${i+1}小题</button>`).join("")}</div>
      <div class="pr-sub-content"><div class="pr-sub-head"><div><b>【问答题】</b> <small>分值:4分</small></div><span class="pr-hand-score">✓ ${sub===0?1:2}</span></div><div class="pr-sub-stem rv-formula">${sub===0?"求角 B；":"求 △ABC 的面积。"}</div><div class="pr-answer-label"><strong>作答内容:</strong><button type="button" class="pr-annotation" data-pr-annotation="01" aria-label="01 学生作答内容展示规则" aria-expanded="false">01</button></div><button class="pr-thumbnail" data-pr-image aria-label="查看作答图片">${picture()}</button>
      <div class="pr-detail"><div class="pr-detail-tabs"><button data-pr-detail="stats" class="${detail==="stats"?"active":""}">答题情况</button><button data-pr-detail="analysis" class="${detail==="analysis"?"active":""}">答案解析</button></div><div class="pr-detail-body">${detail==="stats"?buckets.map((g,i)=>`<div>${g}： <span class="${i===(sub===0?1:2)?"green":""}">${i===(sub===0?1:2)?"1人 占比100%":"0人 占比0%"}</span></div>`).join(""):`<div><b>【答案】</b> ${sub===0?`B = ${frac("π","3")}`:"面积为 √3 / 2（示意）"}</div><p>【解析】结合正弦定理和三角恒等关系求解。</p>`}</div></div></div></section>
      </section></div></div></main>
      ${imageOpen?`<div class="pr-modal" role="dialog" aria-label="作答图片预览"><button data-pr-image-close aria-label="关闭图片">×</button><div>${picture()}</div></div>`:""}
      </section><div class="pa-annotation-popover pr-annotation-popover" id="pr-annotation-popover" role="tooltip" hidden></div></div>`);
    window.scrollTo(0,scroll);
    bindAnnotations();
    bind("[data-pr-sub]",el=>{sub=Number(el.dataset.prSub);detail="stats";render()});
    bind("[data-pr-detail]",el=>{detail=el.dataset.prDetail;render()});
    bind("[data-pr-image]",()=>{imageOpen=true;render()});
    bind("[data-pr-image-close]",()=>{imageOpen=false;render()});
    bind("[data-pr-mark]",()=>{markedOnly=!markedOnly;render()});
    bind("[data-pr-group]",()=>showToast("本次复原个人维度页面"));
    bind("[data-pr-other-student]",()=>showToast("本次仅模拟杨莉莉的作业报告"));
    bind("[data-pr-other-question]",()=>showToast("本次仅复原第15题的作答详情"));
    bind("[data-pr-help]",()=>showToast("题目圆环展示对应题目的得分率"));
  }
  return {render};
})();

navigate(currentPage);
