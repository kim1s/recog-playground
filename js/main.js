/* 인지 놀이터 - 프로토타입 공통 스크립트
   서버/DB 없이 localStorage로 로그인 상태(역할)를 시뮬레이션합니다. */

const RP = {
  ROLE_KEY: "rp_role",
  NAME_KEY: "rp_name",

  getRole() {
    return localStorage.getItem(this.ROLE_KEY) || "guest";
  },
  getName() {
    return localStorage.getItem(this.NAME_KEY) || "";
  },
  setSession(role, name) {
    localStorage.setItem(this.ROLE_KEY, role);
    localStorage.setItem(this.NAME_KEY, name || this.defaultName(role));
  },
  defaultName(role) {
    return { general: "김중년", organization: "복지관 담당자", admin: "운영 관리자" }[role] || "회원";
  },
  logout() {
    localStorage.removeItem(this.ROLE_KEY);
    localStorage.removeItem(this.NAME_KEY);
    location.href = this.rootPath() + "index.html";
  },
  isLoggedIn() {
    return this.getRole() !== "guest";
  },
  /* 현재 페이지가 위치한 깊이에 따라 루트 경로를 계산 (organization/, admin/, mypage/ 하위 폴더 대응) */
  rootPath() {
    const depth = document.body.getAttribute("data-depth") || "0";
    return "../".repeat(parseInt(depth, 10));
  },
  redirect(path) {
    location.href = this.rootPath() + path;
  },
};

function renderHeader() {
  const root = RP.rootPath();
  const role = RP.getRole();
  const active = document.body.getAttribute("data-nav") || "";
  const header = document.getElementById("site-header");
  if (!header) return;

  const navItems = [
    { key: "landing", label: "서비스 소개", href: root + "index.html" },
    { key: "products", label: "상품", href: root + "products.html" },
    { key: "faq", label: "FAQ", href: root + "faq.html" },
    { key: "contact", label: "문의하기", href: root + "contact.html" },
  ];

  let rightArea = "";
  if (!RP.isLoggedIn()) {
    rightArea = `<a href="${root}login.html" class="btn btn-secondary btn-sm">로그인</a>
                  <a href="${root}signup.html" class="btn btn-primary btn-sm">회원가입</a>`;
  } else {
    const dest =
      role === "organization" ? root + "organization/index.html" :
      role === "admin" ? root + "admin/index.html" :
      root + "mypage/index.html";
    const label =
      role === "organization" ? "기관 관리자 페이지" :
      role === "admin" ? "관리자 페이지" : "마이페이지";
    rightArea = `<span class="role-badge">${RP.getName()} 님</span>
                  <a href="${dest}" class="btn btn-secondary btn-sm">${label}</a>
                  <a href="#" id="logout-link" class="btn btn-ghost btn-sm">로그아웃</a>`;
  }

  header.innerHTML = `
    <div class="container">
      <a href="${root}index.html" class="logo"><img src="${root}assets/logo.png" alt="인지놀이터" class="logo-img"></a>
      <nav class="main-nav" id="main-nav">
        ${navItems.map(i => `<a href="${i.href}" class="${active === i.key ? "active" : ""}">${i.label}</a>`).join("")}
      </nav>
      <div class="nav-actions">
        ${rightArea}
        <button class="menu-toggle" id="menu-toggle" aria-label="메뉴 열기">☰</button>
      </div>
    </div>
  `;

  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  toggle.addEventListener("click", () => nav.classList.toggle("open"));

  const logoutLink = document.getElementById("logout-link");
  if (logoutLink) {
    logoutLink.addEventListener("click", (e) => {
      e.preventDefault();
      RP.logout();
    });
  }
}

function renderFooter() {
  const root = RP.rootPath();
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  footer.innerHTML = `
    <div class="container footer-grid">
      <div class="col" style="flex:1 1 240px">
        <h4>인지놀이터</h4>
        <p style="font-size:13px; color:#8FA39C;">시니어를 위한 인지훈련 서비스<br/>주식회사 인지놀이터 | 대표 홍길동<br/>사업자등록번호 000-00-00000</p>
      </div>
      <div class="col">
        <h4>서비스</h4>
        <a href="${root}products.html">상품 소개</a>
        <a href="${root}faq.html">FAQ</a>
        <a href="${root}contact.html">기관 문의</a>
      </div>
      <div class="col">
        <h4>고객지원</h4>
        <a href="${root}privacy.html">개인정보처리방침</a>
        <a href="${root}terms.html">이용약관</a>
      </div>
    </div>
    <div class="container footer-bottom">
      © 2026 인지놀이터. All rights reserved. (프로토타입 / 실제 서비스 아님)
    </div>
  `;
}

/* 데모용 역할 전환 위젯 - 실제 서버 인증이 없으므로 화면에서 직접 역할을 바꿔볼 수 있게 함 */
function renderRoleSwitcher() {
  if (document.body.getAttribute("data-hide-switcher") === "true") return;
  const div = document.createElement("div");
  div.className = "role-switcher";
  div.innerHTML = `
    <div class="ttl">🧪 프로토타입 데모 도구</div>
    <div>현재 역할: <strong id="rs-current"></strong></div>
    <select id="rs-select">
      <option value="guest">비회원 (Public)</option>
      <option value="general">일반 회원 (General)</option>
      <option value="organization">기관 관리자 (Organization)</option>
      <option value="admin">내부 관리자 (Admin)</option>
    </select>
  `;
  document.body.appendChild(div);
  const sel = div.querySelector("#rs-select");
  const cur = div.querySelector("#rs-current");
  const roleLabel = { guest: "비회원", general: "일반 회원", organization: "기관 관리자", admin: "내부 관리자" };
  sel.value = RP.getRole();
  cur.textContent = roleLabel[RP.getRole()];
  sel.addEventListener("change", () => {
    if (sel.value === "guest") {
      RP.logout();
    } else {
      RP.setSession(sel.value);
      location.reload();
    }
  });
}

/* 페이지 접근 제어: body[data-require]="general|organization|admin" */
function guardPage() {
  const require = document.body.getAttribute("data-require");
  if (!require) return;
  const role = RP.getRole();
  const allowed = require.split(",");
  if (!allowed.includes(role)) {
    alert("접근 권한이 없습니다. 로그인 화면으로 이동합니다.");
    RP.redirect("login.html");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  guardPage();
  renderHeader();
  renderFooter();
  renderRoleSwitcher();
});
