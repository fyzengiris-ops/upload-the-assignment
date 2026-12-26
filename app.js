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
        <button class="terminal-option ${currentTerminal === "pad" ? "active" : ""}" type="button" data-terminal="pad">PAD学生端</button>
        <button class="terminal-option ${currentTerminal === "teacher" ? "active" : ""}" type="button" data-terminal="teacher">PAD教师端-批改</button>
        <button class="terminal-option ${currentTerminal === "review" ? "active" : ""}" type="button" data-terminal="review">PAD教师端-作业讲评</button>
        <button class="terminal-option ${currentTerminal === "classReview" ? "active" : ""}" type="button" data-terminal="classReview">PAD教师端-课内作业讲评</button>
        <button class="terminal-option ${currentTerminal === "pcReport" ? "active" : ""}" type="button" data-terminal="pcReport">PC教师端-作业报告</button>
      </div>
      <button class="logic-toggle" type="button" data-open-logic>业务逻辑</button>
    </div>
  `;
}

function logicSidebar() {
  if(currentTerminal==="pcReport") return `<div class="logic-overlay" data-logic-overlay hidden></div><aside class="logic-sidebar" data-logic-sidebar aria-label="PC作业报告影响范围" aria-hidden="true"><div class="logic-sidebar-header"><div><span class="logic-sidebar-eyebrow">关联业务</span><h2>PC教师端-作业报告</h2></div><button class="logic-close" data-close-logic aria-label="关闭">×</button></div><div class="logic-sidebar-content"><h3>现有业务</h3><p>个人维度作业报告 → 题目分析 → 选择大题及小题 → 查看作答内容。</p><h3>关联影响</h3><p>学生作答方式调整后，需关注小题详情中整道大题作答图片与小题独立作答图片的读取和展示。本次仅复原现有个人维度页面，兼容规则待确认。</p><p>截图中的统计、作答图片及学生信息为原型示例，未接入业务服务。</p></div></aside>`;
  if(currentTerminal==="classReview") return `<div class="logic-overlay" data-logic-overlay hidden></div><aside class="logic-sidebar" data-logic-sidebar aria-label="课内作业讲评影响范围" aria-hidden="true"><div class="logic-sidebar-header"><div><span class="logic-sidebar-eyebrow">关联业务</span><h2>课内作业讲评</h2></div><button class="logic-close" data-close-logic aria-label="关闭">×</button></div><div class="logic-sidebar-content"><h3>现有操作链路</h3><p>课内作业讲评 → 答题详情分值统计条 → 单项成绩详情 → 点击学生头像 → 学生答题记录。</p><h3>关联影响</h3><p>按小题查看学生答题记录时，需考虑大题级作答图片与小题级独立作答内容的展示。此处暂复原现有业务，具体兼容规则待确认。</p><p>统计、图片及课堂操作均为原型示例，不接入真实业务服务。</p></div></aside>`;
  if(currentTerminal==="review") return `
    <div class="logic-overlay" data-logic-overlay hidden></div><aside class="logic-sidebar" data-logic-sidebar aria-label="作业讲评影响范围" aria-hidden="true"><div class="logic-sidebar-header"><div><span class="logic-sidebar-eyebrow">关联业务</span><h2>作业讲评</h2></div><button class="logic-close" data-close-logic aria-label="关闭">×</button></div><div class="logic-sidebar-content"><h3>现有操作链路</h3><p>作业首页 → 更多操作 → 作业讲评 → 点击分值分布 → 答题详情 → 点击学生姓名 → 查看学生作答内容。</p><h3>本次调整影响</h3><p>讲评按小题查看学生作答时，需关注大题级答案和子题级独立答案的读取及展示规则。本入口用于展示受影响的现有业务链路，具体兼容规则待确认。</p><p>示例数据及学生作答图片为原型模拟，不连接真实服务。</p></div></aside>`;
  if(currentTerminal==="teacher") return `
    <div class="logic-overlay" data-logic-overlay hidden></div>
    <aside class="logic-sidebar" data-logic-sidebar aria-label="教师端批改业务规则" aria-hidden="true">
      <div class="logic-sidebar-header"><div><span class="logic-sidebar-eyebrow">教师端批改调整</span><h2>大题与子题作答展示规则</h2></div><button class="logic-close" data-close-logic aria-label="关闭业务逻辑">×</button></div>
      <div class="logic-sidebar-content"><h3>一、大题级作答</h3><ul><li>存在大题级作答图片时，在学生答案区域顶部统一展示，按上传顺序纵向排列；作答图片区域高度固定，超出时在区域内上下滚动查看，不在各小题下重复展示。</li><li>不存在大题级作答图片时，不展示大题作答区域。</li></ul><h3>二、子题级作答</h3><ul><li>有独立纸质答案或有效手写内容时，沿用原有子题作答图片展示及批改方式。</li><li>无独立作答且有大题级作答时，不展示子题作答图片区，只保留评分及批注。</li><li>大题、子题均无作答时，沿用未作答展示逻辑。</li></ul><h3>三、评分与批注</h3><ul><li>各小题独立评分，批注及批注结果展示在对应小题下方；大题得分为各小题得分之和。</li><li>大题图片批改笔迹归属于大题图片；子题图片笔迹归属于对应子题图片。</li></ul><h3>四、原型场景</h3><p>第一大题：仅大题作答；第二大题：混合作答；第三大题：仅子题作答。示例题干相同，用于对比布局。</p><p>图像、学生信息、语音、微课为模拟数据，不连接实际业务服务。</p></div>
    </aside>`;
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
  if(currentTerminal === "pcReport"){pcReport.render();return;}
  if(currentTerminal === "classReview"){classReviewPad.render();return;}
  if(currentTerminal === "review"){reviewPad.render();return;}
  if(currentTerminal === "teacher"){teacherPad.render();return;}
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

const teacherPad = (function makeTeacher(){
  const qs=["求轻绳OA、OB的拉力大小；","求物块乙对水平台面的摩擦力；","欲使物块乙在水平台面上不滑动，求物块乙的最小质量。"];
  const labels=["仅大题作答","混合作答","仅子题作答"], digits=["一","二","三"];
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
      <div class="tg-image-heading"><span class="tg-section-name">${title}</span></div>
      <div class="tg-image-tools tg-whole-tools">${images.length>1?'<span class="tg-whole-current" data-tg-whole-current>第1张</span>':""}${[["rotate","旋转"],["pen","批改笔"],["pencil","铅笔"],["eraser","橡皮擦"],["trash","清空笔迹"],["expand","放大"]].map(([t,l])=>`<button aria-label="${l}" title="${l}" data-tg-tool="${t}" data-tg-image="${img.id}" class="${pen===t?"active":""}">${icon(t)}</button>`).join("")}</div>
      <div class="tg-whole-scroll" tabindex="0" role="region" aria-label="整题作答图片，上下滚动查看">${images.map((im,i)=>{
        const h=Math.max(170,55+im.lines.length*28),sideways=im.rotation%180!==0;
        return `<div class="tg-whole-page" data-tg-whole-page="${im.id}" data-tg-whole-index="${i}" style="aspect-ratio:${sideways?h:560}/${sideways?560:h};--tg-rotated-width:${sideways?560/h*100:100}%">${answerSvg(im,true)}</div>`;
      }).join("")}</div>
    </div>`;
  }
  function imageGroup(images,key,title){
    if(!images.length)return "";
    if(key==="whole")return wholeImageGroup(images,title);
    const index=Math.min(picks[key]||0,images.length-1),img=images[index];
    return `<div class="tg-image-group">
      <div class="tg-image-heading"><span class="tg-section-name">${title}</span><span class="tg-image-type">${title==="作答内容"&&key!=="whole"?img.type:""}</span></div>
      <div class="tg-image-tools">${[["rotate","旋转"],["pen","批改笔"],["pencil","铅笔"],["eraser","橡皮擦"],["trash","清空笔迹"],["expand","放大"]].map(([t,l])=>`<button aria-label="${l}" title="${l}" data-tg-tool="${t}" data-tg-image="${img.id}" class="${pen===t?"active":""}">${icon(t)}</button>`).join("")}</div>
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
      ${part.images.length||!hasWhole?`<div class="tg-part-title">（${i+1}） (4分)</div>${part.images.length?imageGroup(part.images,"p"+i,"作答内容"):'<div class="tg-no-answer">作答内容：未作答</div>'}`:""}
      <div class="tg-score-row">${part.images.length||!hasWhole?"":`<span class="tg-score-label">（${i+1}）(4分)</span>`}<div class="tg-score-buttons">${[0,1,2,3,4].map(s=>`<button data-tg-score="${s}" data-tg-part="${i}" class="${part.score===s?"active":""}">${s===4?"满分":s+"分"}</button>`).join("")}</div><input class="tg-score-input" data-tg-input="${i}" type="number" min="0" max="4" step="0.5" value="${part.score??""}" placeholder="—" aria-label="第${i+1}小题得分"><button class="tg-comment" data-tg-comment="${i}">批注</button></div>
      ${part.notes.map(n=>noteMarkup(n,i)).join("")}
      </section>`;
  }
  function allImages(){const r=records[active];return r.whole.concat(...r.parts.map(p=>p.images))}
  function findImage(id){return allImages().find(i=>i.id===id)}
  function dialog(title,body){
    const d=app.querySelector(".tg-dialog");
    d.querySelector(".tg-dialog-title").textContent=title;d.querySelector(".tg-dialog-body").innerHTML=body;d.showModal();return d;
  }
  function grade(keepScroll=true){
    page="grade";
    const old=app.querySelector(".tg-answer-scroll"), scroll=keepScroll&&old?old.scrollTop:0;
    const oldWhole=app.querySelector(".tg-whole-scroll"), wholeScroll=keepScroll&&oldWhole?oldWhole.scrollTop:0;
    const r=records[active],hasWhole=r.whole.length>0;
    const total=r.parts.reduce((sum,p)=>sum+(p.score??0),0), allDone=records.every(q=>q.parts.every(p=>p.score!==null));
    renderPreview(`<div class="prototype-shell tg-shell tg-grade-shell"><section class="tg-grade" aria-label="PAD教师端批改页面">
      <header class="tg-green">${status()}<div class="tg-grade-nav"><button data-tg-back>〈 返回</button><button data-tg-back>关闭</button><span>2026-12-16 小学数学试卷</span><button data-tg-grading-mode>按题批改 ▾</button><button data-tg-grading-mode>···</button></div></header>
      <div class="tg-question-tabs" role="tablist" aria-label="大题切换">${records.map((q,i)=>`<button role="tab" aria-selected="${i===active}" data-tg-question="${i}" class="${i===active?"active":""}">第${digits[i]}大题1${q.parts.some(p=>p.score===null)?'<i></i>':""}</button>`).join("")}</div>
      <section class="tg-stem ${r.collapsed?"collapsed":""}"><div class="tg-stem-body">${active+1}. (12分) 【2024秋·肇庆期末】如图所示，质量为m的物块甲通过三段轻绳相连，三段轻绳的结点为O，轻绳OB水平B端与水平台面上的物块乙相连，轻绳OA与竖直方向的夹角为θ，物块甲及物块乙均处于静止状态，物块乙与水平面之间的动摩擦因数为μ，重力加速度为g，设最大静摩擦力等于滑动摩擦力。${diagram()}${qs.map((q,i)=>`<p>(${i+1})${q}</p>`).join("")}</div><button class="tg-stem-toggle" data-tg-collapse>${r.collapsed?"展开 ⌄":"收起 ⌃"}</button></section>
      <div class="tg-answer-scroll"><article class="tg-student-card">
      <div class="tg-student-head"><strong>学生A答案</strong><span>得分 <b data-tg-total>${total}</b>/12</span></div>
      ${hasWhole?imageGroup(r.whole,"whole","整题作答内容"):""}
      <button class="tg-analysis" data-tg-analysis>答案与解析 ${r.analysis?"⌃":"⌄"}</button>
      ${r.analysis?`<div class="tg-analysis-content">${answerLines.map((lines,i)=>`<p><b>(${i+1})</b> ${lines.slice(1).join("；")}</p>`).join("")}</div>`:""}
      ${r.parts.map((p,i)=>partMarkup(p,i,hasWhole)).join("")}
      </article></div>
      <button class="tg-finish ${allDone?"ready":""}" data-tg-finish>批改<br>完成</button>
      <footer class="tg-system-nav" aria-hidden="true"><span>◀</span><span>●</span><span>■</span><span>▼</span></footer>
      <dialog class="tg-dialog"><div class="tg-dialog-head"><strong class="tg-dialog-title"></strong><button data-tg-dialog-close aria-label="关闭">×</button></div><div class="tg-dialog-body"></div></dialog>
      </section></div>`);
    const scroller=app.querySelector(".tg-answer-scroll");scroller.scrollTop=scroll;
    const wholeScroller=app.querySelector(".tg-whole-scroll");
    if(wholeScroller){
      wholeScroller.scrollTop=wholeScroll;
      const pages=Array.from(wholeScroller.querySelectorAll("[data-tg-whole-page]"));
      const setTarget=page=>{
        if(!page)return;
        app.querySelectorAll(".tg-whole-tools [data-tg-image]").forEach(button=>{button.dataset.tgImage=page.dataset.tgWholePage});
        const label=app.querySelector("[data-tg-whole-current]");
        if(label)label.textContent="第"+(Number(page.dataset.tgWholeIndex)+1)+"张";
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
    if(sheet===2)return `<div class="rv-sheet rv-student-sheet" role="dialog" aria-modal="true" aria-label="学生作答内容"><div class="rv-sheet-head"><strong>${buckets[group]} <small>1人 100%</small></strong><button data-rv-sheet-close aria-label="关闭学生作答内容">×</button></div><div class="rv-sheet-body"><span class="rv-student-chip">杨莉莉</span><div class="rv-student-meta"><span>问答题</span><span><b>${q}</b><small>/17题</small></span></div><div class="rv-answer-heading"><strong>作答内容</strong><span class="rv-red-score">✓ ${sub===0?1:4}</span></div><div class="rv-student-picture">${examplePicture()}</div></div></div>`;
    return "";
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
    </section></div>`);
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
  }
  return {render(){page==="review"?review():home()}};
})();

const classReviewPad = (function makeClassReview(){
  let page="review",sub=0,question=15,detail="detail",panel=true,selected=false,flowers=0,flags=[false,false,false],tool="pen",showAnswer=true,marks=[];
  const groups=["全错","(0-1]分","(1-2]分","(2-3]分","(3-4)分","全对"];
  function bind(s,fn){app.querySelectorAll(s).forEach(e=>e.addEventListener("click",()=>fn(e)))}
  const frac=(n,d)=>`<span class="rv-frac"><span>${n}</span><span>${d}</span></span>`;
  function stem(){return `<div>在① ${frac("b","a")} = ${frac("cos B + 1","√3 sin A")}，② 2b sin A = a tan B，③ (a − c) sin A + c sin(A + B)，补充在下面的横线上，并加以解答。</div><div>已知 △ABC 的内角 A，B，C 所对的边分别是 a，b，c，满足____。</div>`}
  function picture(){return `<div class="cr-picture" role="img" aria-label="学生作答图片示意：自适应学习页面"><div class="cr-pic-top"><small>4:31　返回 ···</small><span>自适应学习</span><small>◉ ◇ 88%</small></div><div class="cr-pic-subject">英语　　 <b>数学</b>　　 物理　　 化学　　 生物 <span>学情报告</span></div><div class="cr-pic-layout"><div class="cr-pic-tree"><div class="cr-pic-chapter"><strong>27.2 反比例函数的图象和性质 ⌄</strong><small>人教版 · 九年级上 ⇄</small></div><div class="cr-pic-node-space"><small>切换背景　可溯源</small><div class="cr-pic-nodes">${["反比例函数的性质","反比例函数的图象","反比例函数系数k的几何意义","反比例函数与一次函数的交点问题"].map(n=>`<div><i>◈</i><span><em>常考</em> ${n}</span></div>`).join("")}</div></div><div class="cr-pic-legend">掌握程度 ⓘ　🟢 精通　🔵 熟练掌握　🟡 基本掌握　🟠 初步掌握　⚪ 未练习 <b>学前诊断</b></div></div><div class="cr-pic-side"><section><strong>知识点掌握统计</strong><small>未练习：4</small><div class="cr-robot"><div>◉　◉</div><i></i></div><p>知识点待解锁，快开启首次练习吧</p></section><section class="cr-practice">练习记录</section><section><strong>小乐老师推荐</strong><p>课程中心　›　精选卷</p><div class="cr-pic-course">▣</div></section></div></div></div>`}
  function avatar(){return `<svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="44" fill="#effbf5"/><circle cx="45" cy="32" r="25" fill="#c6efd9"/><path d="M12 77a37 29 0 0 1 66 0A44 44 0 0 1 12 77" fill="#c6efd9"/></svg>`}
  function layout(content,cls,aria){renderPreview(`<div class="prototype-shell tg-shell"><section class="cr-frame ${cls}" aria-label="${aria}">${content}</section></div>`)}
  function review(){
    page="review";
    layout(`<header class="cr-header cr-main-header"><div class="cr-left-head"><button data-cr-report>〈 作业报告</button><span>杨莉莉作业讲评</span><span class="cr-class-tag">课中</span></div><div class="cr-toolbar"><button data-cr-tool="pen" class="${tool==="pen"?"active":""}" aria-label="画笔">✎</button><button data-cr-tool="eraser" class="${tool==="eraser"?"active":""}" aria-label="橡皮擦">◇</button><button data-cr-clear aria-label="清空笔迹">▤</button></div><div class="cr-switches">${["标记","答案","同步"].map((x,i)=>`<button class="cr-toggle ${flags[i]?"on":""}" data-cr-flag="${i}" role="switch" aria-checked="${flags[i]}"><i></i>${x}</button>`).join("")}</div><button data-cr-list>作业列表 〉</button></header>
    <div class="cr-review-body ${panel?"":"no-panel"}"><section class="cr-question-pane"><div class="cr-question-title">第一大题 <small>（共17题，总分71分，该题8分）</small></div><div class="cr-question-scroll"><div class="cr-rate">班级正确率：<i></i></div><div class="cr-stem rv-formula">${stem()}</div><div class="cr-subquestion"><span>第${sub+1}小题(4分)</span><p>${sub===0?"求角 B；":"求 △ABC 的面积。"}</p></div><button class="cr-view-answer" data-cr-view>${showAnswer?"查看作答":"查看作答"}</button>${showAnswer?`<div class="cr-inline-picture">${picture()}</div>`:""}</div></section>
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
    layout(`<header class="cr-header cr-record-header"><span>杨莉莉的答题记录</span><button data-cr-close aria-label="关闭答题记录">×</button></header><div class="cr-record-title"><span>第一大题</span><span><b>${question}</b>/17题</span></div><div class="cr-record-scroll"><div class="cr-record-sub"><span>第${sub+1}小题</span><span><b>${sub+1}</b>/2题</span></div><div class="cr-record-score">× 0</div><div class="cr-record-picture">${picture()}<svg class="cr-red-marks" viewBox="0 0 100 220" aria-hidden="true"><path d="M91 8Q34 89 18 179M65 46Q20 107 8 159M21 181q4 18 -7 29" stroke="#bd352b" fill="none" stroke-width="2" stroke-linecap="round"/></svg></div></div>`,
    "cr-record","杨莉莉的答题记录");
    bind("[data-cr-close]",()=>{page="group";render()});
  }
  function render(){if(page==="group")group();else if(page==="record")record();else review()}
  return {render};
})();

const pcReport = (function makePcReport(){
  let sub=0, detail="stats", imageOpen=false, markedOnly=false;
  const rates=[100,0,0,0,0,0,0,0,0,50,0,0,0,0,37.5,0,0];
  const buckets=["全错","(0-1]分","(1-2]分","(2-3]分","(3-4)分","全对"];
  const title="广东省阳江一中高二（上）大练习数学试卷（六）";
  const frac=(a,b)=>`<span class="rv-frac"><span>${a}</span><span>${b}</span></span>`;
  function bind(sel,fn){app.querySelectorAll(sel).forEach(el=>el.addEventListener("click",()=>fn(el)))}
  function picture(){return `<svg class="pr-answer-pic" viewBox="0 0 480 300" role="img" aria-label="学生作答图片示意"><rect width="480" height="300" rx="5" fill="#f6f7f7"/><rect width="480" height="30" fill="#60ca91"/><g fill="#fff" font-size="9"><text x="10" y="18">〈 返回</text><text x="240" y="18" text-anchor="middle">广东省阳江一中高二（上）</text></g><rect x="5" y="36" width="230" height="257" rx="4" fill="white"/><rect x="240" y="36" width="235" height="257" rx="4" fill="white"/><g font-size="10" fill="#555"><text x="14" y="53" font-weight="bold">材料题</text><text x="14" y="74">新型冠状病毒感染的肺炎治疗过程中，</text><text x="14" y="88">需要某医药公司生产某种药品。</text><text x="14" y="105">年固定成本为250万元，每生产 x 千件</text><text x="14" y="119">需另投入成本为 C(x)。</text><text x="14" y="142">C(x) = ⅓x² + 10x</text><text x="250" y="53" font-weight="bold">第1小题　　第2小题</text><text x="250" y="76">写出年利润 L(x) 的函数解析式。</text></g><path d="M5 60H235M240 60H475" stroke="#eee"/><path d="M252 61h35" stroke="#60ca91" stroke-width="2"/><rect x="250" y="94" width="70" height="17" rx="2" fill="white" stroke="#60ca91"/><text x="285" y="106" text-anchor="middle" font-size="8" fill="#60ca91">上传纸质答案</text><rect x="250" y="121" width="215" height="160" fill="#fff" stroke="#eee"/>${Array.from({length:6},(_,i)=>`<path d="M258 ${140+i*24}H457" stroke="#eee"/>`).join("")}</svg>`}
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
      <div class="pr-sub-content"><div class="pr-sub-head"><div><b>【问答题】</b> <small>分值:4分</small></div><span class="pr-hand-score">✓ ${sub===0?1:2}</span></div><div class="pr-sub-stem rv-formula">${sub===0?"求角 B；":"求 △ABC 的面积。"}</div><strong class="pr-answer-label">作答内容:</strong><button class="pr-thumbnail" data-pr-image aria-label="查看作答图片">${picture()}</button>
      <div class="pr-detail"><div class="pr-detail-tabs"><button data-pr-detail="stats" class="${detail==="stats"?"active":""}">答题情况</button><button data-pr-detail="analysis" class="${detail==="analysis"?"active":""}">答案解析</button></div><div class="pr-detail-body">${detail==="stats"?buckets.map((g,i)=>`<div>${g}： <span class="${i===(sub===0?1:2)?"green":""}">${i===(sub===0?1:2)?"1人 占比100%":"0人 占比0%"}</span></div>`).join(""):`<div><b>【答案】</b> ${sub===0?`B = ${frac("π","3")}`:"面积为 √3 / 2（示意）"}</div><p>【解析】结合正弦定理和三角恒等关系求解。</p>`}</div></div></div></section>
      </section></div></div></main>
      ${imageOpen?`<div class="pr-modal" role="dialog" aria-label="作答图片预览"><button data-pr-image-close aria-label="关闭图片">×</button><div>${picture()}</div></div>`:""}
      </section></div>`);
    window.scrollTo(0,scroll);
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
