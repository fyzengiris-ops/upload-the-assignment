const app = document.querySelector("#app");

const pages = {
  home: {
    label: "首页",
    hotspotLabel: "上传作业",
    next: "photo",
    assets: {
      pad: {
        image: "./原图/首页.jpg",
        frameClass: "landscape",
        hotspotClass: "home-upload",
      },
      mobile: {
        image: "./原图/首页1.jpg",
        frameClass: "mobile-portrait",
        hotspotClass: "mobile-home-upload",
      },
    },
  },
  photo: {
    label: "拍照",
    hotspotLabel: "去切题",
    next: "cut",
    assets: {
      pad: {
        image: "./原图/拍照.jpg",
        frameClass: "portrait",
        hotspotClass: "photo-to-cut",
      },
      mobile: {
        image: "./原图/拍照1.jpg",
        frameClass: "mobile-portrait",
        hotspotClass: "mobile-photo-to-cut",
      },
    },
  },
  cut: {
    label: "切题",
    hotspotLabel: "保存",
    next: "submit",
    assets: {
      pad: {
        image: "./原图/切题.jpg",
        frameClass: "portrait",
        hotspotClass: "cut-save",
      },
      mobile: {
        image: "./原图/切题1.jpg",
        frameClass: "mobile-portrait",
        hotspotClass: "mobile-cut-save",
      },
    },
  },
};

let currentPage = "home";
let currentTerminal = "pad";

function terminalToolbar() {
  return `
    <div class="terminal-toolbar" aria-label="终端预览切换">
      <span class="terminal-toolbar-label">查看终端</span>
      <div class="terminal-switch" role="group" aria-label="选择查看终端">
        <button class="terminal-option ${currentTerminal === "pad" ? "active" : ""}" type="button" data-terminal="pad">PAD端</button>
        <button class="terminal-option ${currentTerminal === "mobile" ? "active" : ""}" type="button" data-terminal="mobile">手机端</button>
      </div>
      <button class="logic-toggle" type="button" data-open-logic>业务逻辑</button>
    </div>
  `;
}

function logicSidebar() {
  return `
    <div class="logic-overlay" data-logic-overlay hidden></div>
    <aside class="logic-sidebar" data-logic-sidebar aria-label="带子题大题的作答与批改业务规则" aria-hidden="true">
      <div class="logic-sidebar-header">
        <div>
          <span class="logic-sidebar-eyebrow">本次交互调整</span>
          <h2>带子题大题的作答与批改业务规则</h2>
        </div>
        <button class="logic-close" type="button" data-close-logic aria-label="关闭业务逻辑">×</button>
      </div>
      <div class="logic-sidebar-content">
        <h3>一、题目展示规则</h3>
        <h4>1. 带子题的大题</h4>
        <ul>
          <li class="logic-highlight">进入检查题目页面时，默认展开完整题干。</li>
          <li>展示内容包括大题题干及全部子题，按照原题顺序排列。</li>
          <li>大题题干区域底部提供【收起】入口，点击后恢复摘要展示；点击【展开】可重新查看完整内容。</li>
          <li class="logic-highlight">全部题干及子题内容之后，仅展示一个统一的【作答内容】区域，不再为各子题单独展示作答区域或图片上传入口。</li>
        </ul>
        <h4>2. 普通题目</h4>
        <ul>
          <li>没有子题的普通题目，保持原有题目展示及图片上传方式不变。</li>
        </ul>

        <h3>二、作答图片管理规则</h3>
        <h4>1. 图片归属</h4>
        <ul>
          <li>带子题的大题以大题作为作答图片的唯一归属对象，不区分图片对应的具体子题。</li>
          <li>一张图片可以包含多个子题的作答内容。</li>
        </ul>
        <h4>2. 图片上传</h4>
        <ul>
          <li>首次上传时，图片添加至当前大题的作答图片列表。</li>
          <li>已存在作答图片时，上传按钮显示为【继续上传答案】。</li>
          <li>点击后在当前大题下追加图片，不覆盖已有图片。</li>
          <li>图片按照成功上传的先后顺序排列，不支持手动调整顺序。</li>
        </ul>
        <h4>3. 图片删除及异常处理</h4>
        <ul>
          <li>删除图片时，仅删除当前大题图片列表中的对应图片。</li>
          <li>单张图片上传失败时，不影响其他已成功上传的图片；失败图片不进入作答图片列表。</li>
        </ul>

        <h3>三、切题与识别匹配规则</h3>
        <h4>1. 切题维度</h4>
        <ul>
          <li>带子题的大题以完整大题为切题单位，不按子题拆分切题。</li>
          <li>一个切题区域对应一个完整大题，范围包含大题题干及其全部子题内容。</li>
        </ul>
        <h4>2. 识别结果匹配</h4>
        <ul>
          <li>点击保存后，将识别到的作答图片匹配至对应的大题。</li>
          <li>识别结果统一展示在该大题的【作答内容】区域。</li>
          <li>识别提示词需明确：识别区域可能包含多个子题的作答内容，匹配对象为所属大题，而非单个子题。</li>
        </ul>

        <h3>四、提交校验与未提交统计规则</h3>
        <h4>1. 校验维度</h4>
        <ul>
          <li>带子题的大题统一按照大题维度进行提交校验，不再逐个判断子题是否存在作答图片。</li>
          <li>仅判断当前大题是否存在有效作答图片。</li>
        </ul>
        <h4>2. 未提交统计</h4>
        <ul>
          <li>大题不存在有效作答图片时，计为一个未提交大题。</li>
          <li>一个大题无论包含多少个子题，未提交统计均只计一次。</li>
          <li>其他题型的提交校验及未提交统计逻辑保持不变。</li>
        </ul>

        <h3>五、教师端批改展示规则</h3>
        <ul>
          <li>教师端继续按照子题维度进行批改，不调整现有批改流程及交互。</li>
          <li>批改某个子题时，展示该子题所属大题提交的全部作答图片。</li>
          <li>同一大题下，各子题展示的图片内容及顺序保持一致，均按照学生在该大题下的实际上传顺序排列。</li>
        </ul>

        <h3>六、历史数据兼容规则</h3>
        <p class="logic-emphasis">采用<strong>兼容读取、不做历史数据迁移</strong>的方案。</p>
        <h4>1. 新数据存储规则</h4>
        <ul>
          <li>新提交的带子题大题，作答图片统一按照大题维度保存。</li>
          <li>教师端读取新数据时，将所属大题的全部作答图片展示在该大题下的每个子题中。</li>
        </ul>
        <h4>2. 历史数据读取规则</h4>
        <ul>
          <li>历史作业继续按照原有子题维度读取和展示作答图片。</li>
          <li>不对历史数据进行批量迁移、重新拆分或合并。</li>
          <li>历史作业原有的批改结果、图片关联关系及提交状态均保持不变。</li>
        </ul>
        <h4>3. 新旧数据兼容</h4>
        <ul>
          <li>教师端根据作业数据类型，区分新旧数据的图片读取方式。</li>
          <li>新数据：按照大题维度读取图片，并映射展示至所属子题。</li>
          <li>历史数据：按照原有子题维度读取图片，保持原有展示逻辑。</li>
        </ul>

        <h3>核心业务规则</h3>
        <p>学生端以大题为单位进行题干展示、作答图片管理、识别匹配及提交校验；教师端仍以子题为单位进行批改，但每个子题均展示所属大题的全部作答图片，且图片顺序与学生上传顺序一致。</p>
        <p>新数据采用大题级图片存储，历史数据保留原有子题级存储结构，通过读取逻辑兼容新旧数据。</p>
      </div>
    </aside>
  `;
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
      currentTerminal = button.dataset.terminal;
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

function renderImagePage(pageName) {
  const page = pages[pageName];
  const asset = page.assets[currentTerminal];

  renderPreview(`
    <div class="prototype-shell">
      <section class="image-screen ${asset.frameClass} ${currentTerminal}" aria-label="${page.label}页面">
        <img src="${asset.image}" alt="${page.label}页面原图" />
        <button class="hotspot ${asset.hotspotClass}" type="button" aria-label="${page.hotspotLabel}"></button>
        ${pageName === "home" && currentTerminal === "pad" ? '<button class="hotspot home-answer" type="button" aria-label="答题" data-home-answer></button>' : ""}
      </section>
    </div>
  `);

  app.querySelector(".hotspot").addEventListener("click", () => navigate(page.next));
  app.querySelector("[data-home-answer]")?.addEventListener("click", () => navigate("answer"));
}

function answerBox(id) {
  return `
    <div class="answer-box" data-answer-box="${id}">
      <div class="answer-heading">作答内容</div>
      <div class="upload-hint" data-upload-count hidden></div>
      <div class="uploaded-list" data-uploaded-list></div>
      <button class="continue-upload" type="button" data-upload>
        ▣ <span data-upload-label>上传答案</span>
      </button>
    </div>
  `;
}

function questionCard(number, title) {
  return `
    <article class="question-card simple-question">
      <div class="question-title">
        <span>${number}.${title}</span>
        <button class="expand-button" type="button" data-expand>展开⌄</button>
      </div>
      ${answerBox(`question-${number}`)}
    </article>
  `;
}

function compoundQuestionCard(number, title, stem, subQuestions) {
  return `
    <article class="question-card compound-question">
      <div class="question-title">
        <span>${number}.${title}</span>
        <button class="expand-button" type="button" data-expand>收起⌃</button>
      </div>
      <div class="question-details">
        <div class="question-stem">${stem}</div>
        <div class="subquestion-list">
          ${subQuestions.map((item, index) => `
            <div class="subquestion-item">
              <span class="subquestion-number">（${index + 1}）</span>
              <span>${item}</span>
            </div>
          `).join("")}
        </div>
      </div>
      ${answerBox(`question-${number}`)}
    </article>
  `;
}

function renderSubmitPage() {
  renderPreview(`
    <div class="prototype-shell">
      <section class="coded-page ${currentTerminal}-coded-page" aria-label="检查题目页面">
        <div class="status-bar">
          <span>2:55</span>
          <span class="status-icons">▣ ◉ ◇ 95</span>
        </div>
        <header class="app-header">
          <button class="back-button" type="button" data-back>‹ 返回</button>
          <h1>检查题目</h1>
          <span aria-hidden="true"></span>
        </header>
        <div class="coded-content">
          <div class="notice">
            <span class="notice-icon">!</span>
            <span>请检查拍照内容匹配是否正确</span>
          </div>
          ${questionCard(14, "设函数【图片】，若关于【图片】的不等式【图片】有且仅有一个整数解...")}
          ${compoundQuestionCard(
            15,
            "在①【图片】，②【图片】，③【图片】，补充在下面的横线上，并加以解答。",
            "已知 △ABC 的内角 A、B、C 所对的边分别是 a、b、c，满足____。",
            [
              "求角 B；",
              "若 a + c = 2b，且 △ABC 外接圆的直径为 2，求 △ABC 的面积。",
            ],
          )}
          ${questionCard(16, "新型冠状病毒感染的肺炎治疗过程中，需要某医药公司生产的某种药...")}
          ${questionCard(17, "设数列【图片】的前【图片】项和为【图片】，已知【图片】，...")}
        </div>
        <footer class="bottom-actions">
          <button class="action-button secondary" type="button" data-retake>再拍一页</button>
          <button class="action-button primary" type="button" data-submit>提交</button>
        </footer>
      </section>
    </div>
  `);

  app.querySelector("[data-back]").addEventListener("click", () => navigate("cut"));
  app.querySelector("[data-retake]").addEventListener("click", () => navigate("photo"));
  app.querySelector("[data-submit]").addEventListener("click", () => showToast("已点击提交"));

  app.querySelectorAll("[data-expand]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".question-card");
      const details = card.querySelector(".question-details");

      if (!details) {
        showToast("普通题目无需展开题干");
        return;
      }

      const collapsed = details.hidden;
      details.hidden = !collapsed;
      button.textContent = collapsed ? "收起⌃" : "展开⌄";
    });
  });

  app.querySelectorAll("[data-upload]").forEach((button) => {
    button.addEventListener("click", () => addUploadedPlaceholder(button.closest("[data-answer-box]")));
  });
}

function addUploadedPlaceholder(answerBoxElement) {
  const list = answerBoxElement.querySelector("[data-uploaded-list]");
  const imageNumber = list.children.length + 1;
  const preview = document.createElement("div");
  preview.className = "uploaded-preview";
  preview.innerHTML = `
    <div class="placeholder-sheet" aria-hidden="true">
      <span class="placeholder-title">学生作答图片</span>
      <span class="placeholder-line"></span>
      <span class="placeholder-line short"></span>
      <span class="placeholder-line"></span>
    </div>
    <div class="placeholder-label">已上传图片 ${imageNumber}</div>
    <button class="remove-upload" type="button" aria-label="删除第${imageNumber}张图片">×</button>
  `;

  preview.querySelector(".remove-upload").addEventListener("click", () => {
    preview.remove();
    updateUploadState(answerBoxElement);
  });

  list.append(preview);
  updateUploadState(answerBoxElement);
}

function updateUploadState(answerBoxElement) {
  const imageCount = answerBoxElement.querySelector("[data-uploaded-list]").children.length;
  const label = answerBoxElement.querySelector("[data-upload-label]");
  const count = answerBoxElement.querySelector("[data-upload-count]");

  label.textContent = imageCount > 0 ? "继续上传答案" : "上传答案";
  count.hidden = imageCount === 0;
  count.textContent = imageCount > 0 ? `已上传 ${imageCount} 张答案图片` : "";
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
  if (currentPage === "answer") {
    if (currentTerminal === "pad") { padAnswer.render(); return; }
    currentPage = "home";
  }
  if (currentPage === "submit") {
    renderSubmitPage();
    return;
  }
  renderImagePage(currentPage);
}

function navigate(pageName) {
  currentPage = pageName;
  renderCurrentPage();
}

const padAnswer = (function makePadAnswer(){
  let plan=1, mode="paper", sub=0, tool="pen", ruled=true, seq=0;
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
  function paperCard(){
    const wide=plan===2;
    if(!wide){
      return `<section class="pa-paper pa-paper-compact" aria-label="本大题纸质答案">
        <div class="pa-paper-head"><div><strong>纸质答案</strong><p>上传整道大题的答案</p></div>${photos.length?"":`<button class="pa-upload pa-upload-outline" data-pa-upload>${icon("upload")}上传答案</button>`}</div>
        ${photos.length?`<div class="pa-photos">${photos.map((id,i)=>`<div class="pa-photo"><button class="pa-photo-preview" data-pa-preview="${id}" aria-label="查看第${i+1}张图片">${icon("photo")}<span>答案图片 ${i+1}</span></button><button class="pa-photo-remove" data-pa-remove="${id}" aria-label="删除第${i+1}张图片">×</button></div>`).join("")}<button class="pa-photo pa-photo-add" data-pa-upload aria-label="继续上传答案"><span aria-hidden="true">＋</span><small>继续上传</small></button></div>`:""}
      </section>`
    }

    return `<section class="pa-paper pa-paper-wide" aria-label="本大题纸质答案">
      ${photos.length?`<div class="pa-photo-count">已上传 ${photos.length} 张图片</div><div class="pa-photos">${photos.map((id,i)=>`<div class="pa-photo"><button class="pa-photo-preview" data-pa-preview="${id}" aria-label="查看第${i+1}张图片">${icon("photo")}<span>答案图片 ${i+1}</span></button><button class="pa-photo-remove" data-pa-remove="${id}" aria-label="删除第${i+1}张图片">×</button></div>`).join("")}</div><div><button class="pa-upload pa-upload-more" data-pa-upload>${icon("upload")}继续上传答案</button><p>上传整道大题的答案</p></div>`:`<div class="pa-paper-empty"><div class="pa-empty-icon">${icon("photo")}</div><button class="pa-upload" data-pa-upload>${icon("upload")}上传纸质答案</button><span>上传整道大题的答案</span></div>`}
    </section>`
  }
  function pathMarkup(s){return `<polyline points="${s.points.map(p=>p.join(",")).join(" ")}" stroke="${s.color}" stroke-width="${s.width}" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`}
  function subPaperCards(){
    const items=subPhotos[sub];
    return items.length?`<div class="pa-photos pa-sub-photos" aria-label="当前小题的纸质答案">${items.map((id,i)=>`<div class="pa-photo"><button class="pa-photo-preview" data-pa-sub-preview="${id}" aria-label="查看当前小题第${i+1}张图片">${icon("photo")}<span>答案图片 ${i+1}</span></button><button class="pa-photo-remove" data-pa-sub-remove="${id}" aria-label="删除当前小题第${i+1}张图片">×</button></div>`).join("")}</div>`:"";
  }
  function handCard(){return `<section class="pa-hand">
    <div class="pa-subtabs" role="tablist" aria-label="选择小题">${questions.map((q,i)=>`<button role="tab" aria-selected="${i===sub}" class="${i===sub?"is-active":""}" data-pa-sub="${i}">第${i+1}小题(4分)</button>`).join("")}</div>
    <div class="pa-hand-content"><div class="pa-subquestion">${questions[sub]}</div>
    <div class="pa-tools" aria-label="手写工具">${plan===3?`<button class="pa-sub-upload" data-pa-sub-upload>${subPhotos[sub].length?"继续上传答案":"上传纸质答案"}</button>`:""}${[["pen","签字笔"],["pencil","铅笔"],["eraser","橡皮擦"],["trash","清空当前小题"],["lines","切换横线"]].map(([name,label])=>`<button data-pa-tool="${name}" class="${tool===name?"is-active":""}" title="${label}" aria-label="${label}">${icon(name)}</button>`).join("")}</div>
    ${plan===3?subPaperCards():""}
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
  function render(){
    renderPreview(`<div class="prototype-shell pa-shell"><section class="pa-frame" aria-label="PAD答题页面">
      <header class="pa-header"><div class="pa-status"><span>2:13 <small>● ◦ ◦ ···</small></span><span class="pa-status-right">◉ ▰ ◇ 24%</span></div><div class="pa-nav"><button data-pa-back>〈 返回 03:20</button><span>2026-12-16...</span><span class="pa-nav-icons" aria-hidden="true">▣　◇　⋯</span></div></header>
      <div class="pa-main"><section class="pa-left"><div class="pa-question-head"><strong>第一大题</strong><span>（共1题，总分12分，该题12分）</span><button class="pa-ask" data-pa-ask>ⓘ 提问</button><span class="pa-counter"><b>1</b>/1题</span></div>
      <div class="pa-stem"><p>【2024秋·肇庆期末】如图所示，质量为m的物块甲通过三段轻绳相连，三段轻绳的结点为O，轻绳OB水平B端与水平台面上的物块乙相连，轻绳OA与竖直方向的夹角为θ，物块甲及物块乙均处于静止状态，物块乙与水平面之间的动摩擦因数为μ，重力加速度为g，设最大静摩擦力等于滑动摩擦力。</p>${diagram()}<ol>${questions.map(q=>`<li>${q}</li>`).join("")}</ol></div></section>
      <section class="pa-right"><div class="pa-right-scroll">
        ${plan!==2?paperCard()+handCard():`<div class="pa-modes" role="tablist" aria-label="选择作答方式"><button role="tab" aria-selected="${mode==="paper"}" data-pa-mode="paper" class="${mode==="paper"?"is-active":""}">纸质作答</button><button role="tab" aria-selected="${mode==="hand"}" data-pa-mode="hand" class="${mode==="hand"?"is-active":""}">手写作答</button></div>${mode==="paper"?paperCard():handCard()}`}
      </div><footer class="pa-footer"><button class="pa-progress" data-pa-progress>${icon("list")}<span>答题情况</span></button><button class="pa-next" data-pa-next>下一题</button></footer></section></div>
      <dialog class="pa-dialog"><div class="pa-dialog-head"><strong class="pa-dialog-title"></strong><button data-pa-close aria-label="关闭">×</button></div><div class="pa-dialog-body"></div></dialog>
    </section></div>`);
    const toolbar=app.querySelector(".terminal-toolbar");
    const control=document.createElement("div");control.className="pa-plan-control";control.setAttribute("aria-label","方案对比");control.innerHTML=`<span>答题方案</span><button data-pa-plan="1" class="${plan===1?"is-active":""}">方案1</button><button data-pa-plan="2" class="${plan===2?"is-active":""}">方案2</button><button data-pa-plan="3" class="${plan===3?"is-active":""}">方案3</button>`;toolbar.insertBefore(control,toolbar.querySelector(".logic-toggle"));
    control.querySelectorAll("[data-pa-plan]").forEach(b=>b.addEventListener("click",()=>{plan=Number(b.dataset.paPlan);render()}));
    app.querySelector("[data-pa-back]").addEventListener("click",()=>navigate("home"));
    app.querySelector("[data-pa-ask]").addEventListener("click",()=>showToast("提问入口示意"));
    app.querySelectorAll("[data-pa-mode]").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.paMode;render()}));
    app.querySelectorAll("[data-pa-sub]").forEach(b=>b.addEventListener("click",()=>{sub=Number(b.dataset.paSub);render()}));
    app.querySelectorAll("[data-pa-upload]").forEach(b=>b.addEventListener("click",()=>{photos.push(++seq);render()}));
    app.querySelectorAll("[data-pa-remove]").forEach(b=>b.addEventListener("click",()=>{const i=photos.indexOf(Number(b.dataset.paRemove));if(i>=0)photos.splice(i,1);render()}));
    app.querySelectorAll("[data-pa-preview]").forEach(b=>b.addEventListener("click",()=>{const i=photos.indexOf(Number(b.dataset.paPreview));showDialog("答案图片 "+(i+1),`<div class="pa-mock-preview">${icon("photo")}<p>学生纸质作答图片（原型示意）</p></div>`)}));
    app.querySelectorAll("[data-pa-sub-upload]").forEach(b=>b.addEventListener("click",()=>{subPhotos[sub].push(++seq);render()}));
    app.querySelectorAll("[data-pa-sub-remove]").forEach(b=>b.addEventListener("click",()=>{const i=subPhotos[sub].indexOf(Number(b.dataset.paSubRemove));if(i>=0)subPhotos[sub].splice(i,1);render()}));
    app.querySelectorAll("[data-pa-sub-preview]").forEach(b=>b.addEventListener("click",()=>{const i=subPhotos[sub].indexOf(Number(b.dataset.paSubPreview));showDialog("第"+(sub+1)+"小题 · 答案图片 "+(i+1),`<div class="pa-mock-preview">${icon("photo")}<p>当前小题纸质作答图片（原型示意）</p></div>`)}));
    app.querySelectorAll("[data-pa-tool]").forEach(b=>b.addEventListener("click",()=>{const t=b.dataset.paTool;if(t==="trash")strokes[sub]=[];else if(t==="lines")ruled=!ruled;else tool=t;render()}));
    app.querySelector("[data-pa-progress]").addEventListener("click",()=>showDialog("答题情况",`<p>纸质答案：${photos.length?"已上传 "+photos.length+" 张图片":"未上传"}</p>${questions.map((q,i)=>`<p>第${i+1}小题手写作答：${strokes[i].length?"已作答":"未作答"}${plan===3?`；纸质答案：${subPhotos[i].length?"已上传 "+subPhotos[i].length+" 张图片":"未上传"}`:""}</p>`).join("")}`));
    app.querySelector("[data-pa-next]").addEventListener("click",()=>{if((plan!==2||mode==="hand")&&sub<2){sub++;render()}else showToast("当前原型仅包含这一道大题")});
    app.querySelector("[data-pa-close]").addEventListener("click",()=>app.querySelector(".pa-dialog").close());
    drawSetup();
  }
  return {render};
})();

navigate(currentPage);
