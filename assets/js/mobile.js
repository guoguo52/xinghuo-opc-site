/* 星火聚落 · 微信小程序移动版交互 */
(function () {
  "use strict";

  var services = [
    ["人才引进政策", "人才认定、落户、安居补贴与子女入学咨询。"],
    ["亲情在线", "政务咨询、帮办代办与远程视频指导。"],
    ["大学生创业补贴", "一次性创业补贴、场租补贴与贷款贴息。"],
    ["浙里办打通", "统一身份认证、事项跳转与进度回传。"],
    ["营业执照", "名称核准、设立登记、刻章开户与电子执照。"],
    ["发行渠道", "抖音、快手、B 站、视频号与海外平台发行。"],
    ["项目商单", "企业需求发布、服务商匹配与订单闭环。"],
    ["虚拟交易", "虚拟订单托管、分阶段结算与交易记录。"],
    ["人才评级", "作品评审、技能认证与人才档案推荐。"]
  ];
  var courses = [
    ["AI 短视频入门", "4 课时 · 线上 · 免费", "免费"],
    ["AI 短剧实战营", "24 课时 · 线上+线下 · ¥1,980", "进阶"],
    ["数字人商业视频", "12 课时 · 线上 · ¥1,280", "专项"],
    ["品牌 TVC 导演课", "32 课时 · 线下实训 · ¥3,980", "高阶"],
    ["矩阵切片与分销", "10 课时 · 线上 · ¥980", "变现"],
    ["企业 AI 内容内训", "按需定制 · 企业团队", "定制"]
  ];
  var certs = [
    ["初级 · AI 短视频创作师", "1 支作品 + 理论测试 60 分"],
    ["中级 · AI 短剧制作师", "3 支作品或 1 个完整项目"],
    ["高级 · AI 内容导演", "1 个商业项目 + 答辩"]
  ];

  var orderFilter = "all";
  var SP = window.SparkPlatform;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function chip(kind, status) {
    var map = {
      order: { dispatching: ["待分派", "warn"], in_progress: ["执行中", "info"], accepting: ["待验收", "warn"], settling: ["待结算", "warn"], settled: ["已完成", "ok"] },
      application: { pending: ["待受理", "warn"], contacting: ["对接中", "info"], approved: ["已通过", "ok"], rejected: ["已驳回", ""] },
      enrollment: { pending: ["待确认", "warn"], confirmed: ["已报名", "info"], completed: ["已完成", "ok"] }
    };
    var m = (map[kind] || {})[status] || [status, ""];
    return '<span class="m-chip ' + m[1] + '">' + m[0] + "</span>";
  }
  function switchTab(name) {
    Array.prototype.forEach.call(document.querySelectorAll(".m-tab"), function (tab) {
      tab.classList.toggle("is-active", tab.getAttribute("data-tab") === name);
    });
    Array.prototype.forEach.call(document.querySelectorAll(".m-tabbar button"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab-target") === name);
    });
    if (history.replaceState) history.replaceState(null, "", "#" + name);
    window.scrollTo(0, 0);
  }

  function renderServices() {
    var host = document.getElementById("m-service-list");
    if (!host) return;
    host.innerHTML = services.map(function (s) {
      return '<div class="m-service" data-service-card="' + esc(s[0]) + '"><div class="top"><h3>' + esc(s[0]) +
        '</h3><span class="m-chip">在线办理</span></div><p>' + esc(s[1]) +
        '</p><div class="acts"><button class="m-btn primary sm" data-mapply="' + esc(s[0]) + '">在线申请</button></div></div>';
    }).join("");
  }

  function applyService(name) {
    SP.openForm({
      title: "申请：" + name,
      submitText: "提交申请",
      fields: [
        { name: "name", label: "联系人", required: true },
        { name: "phone", label: "手机号", required: true },
        { name: "company", label: "企业 / 团队" },
        { name: "note", label: "需求说明", type: "textarea", full: true }
      ],
      onSubmit: function (data) {
        var db = SP.load();
        var id = "ZX-" + new Date().getFullYear() + "-" + String(Date.now()).slice(-6);
        db.applications.unshift({ id: id, service: name, name: data.name, phone: data.phone, company: data.company, status: "pending", note: data.note, createdAt: new Date().toISOString().slice(0, 10) });
        SP.save(db);
        SP.toast("已提交：" + id);
        var out = document.getElementById("m-progress-result");
        if (out) out.innerHTML = "已提交 <b>" + esc(id) + "</b>（" + esc(name) + "），请记录编号用于查询。";
        renderSummary();
      }
    });
  }

  function orderSteps(status) {
    var idx = { dispatching: 2, in_progress: 3, accepting: 4, settling: 5, settled: 5 }[status] || 1;
    var names = ["发布", "分派", "执行", "验收", "结算"];
    return '<div class="m-steps">' + names.map(function (n, i) {
      var cls = i < idx - 1 ? "done" : (i === idx - 1 ? "now" : "");
      return "<span class='" + cls + "'>" + n + "</span>";
    }).join("") + "</div>";
  }
  function renderOrders() {
    var db = SP.load();
    var stats = document.getElementById("m-order-stats");
    if (stats) {
      var dispatching = db.orders.filter(function (o) { return o.status === "dispatching"; }).length;
      var accepting = db.orders.filter(function (o) { return o.status === "accepting"; }).length;
      var settling = db.orders.filter(function (o) { return o.status === "settling"; }).reduce(function (s, o) { return s + o.budget; }, 0);
      var settled = db.orders.filter(function (o) { return o.status === "settled"; }).reduce(function (s, o) { return s + o.budget; }, 0);
      stats.innerHTML =
        "<div><b>" + dispatching + "</b><span>待分派</span></div>" +
        "<div><b>" + accepting + "</b><span>待验收</span></div>" +
        "<div><b>" + SP.money(settling) + "</b><span>待结算</span></div>" +
        "<div><b>" + SP.money(settled) + "</b><span>已完成</span></div>";
    }
    var host = document.getElementById("m-order-list");
    if (!host) return;
    var list = db.orders.filter(function (o) { return orderFilter === "all" || o.status === orderFilter; });
    host.innerHTML = list.length ? list.map(function (o) {
      var act = "";
      if (o.status === "dispatching") act = '<select data-mprovider="' + o.id + '"><option>星火影像组</option><option>青芒剪辑组</option><option>良渚镜界</option></select><button class="m-btn primary sm" data-morder="assign" data-id="' + o.id + '">确认分派</button>';
      else if (o.status === "in_progress") act = '<button class="m-btn primary sm" data-morder="submit" data-id="' + o.id + '">提交验收</button>';
      else if (o.status === "accepting") act = '<button class="m-btn primary sm" data-morder="accept" data-id="' + o.id + '">通过验收</button>';
      else if (o.status === "settling") act = '<button class="m-btn primary sm" data-morder="settle" data-id="' + o.id + '">确认结算</button>';
      else act = '<span class="m-chip ok">已结算</span>';
      return '<article class="m-order"><div class="row"><span class="id">' + esc(o.id) + "</span>" + chip("order", o.status) +
        "</div><h3>" + esc(o.title) + '</h3><div class="meta"><span><b>' + esc(o.enterprise) + "</b></span><span>" +
        SP.money(o.budget) + "</span><span>" + esc(o.due) + "</span></div>" + orderSteps(o.status) +
        '<div class="acts">' + act + "</div></article>";
    }).join("") : '<div class="m-card"><p>当前没有该状态的订单。</p></div>';
  }

  function renderCourses() {
    var host = document.getElementById("m-course-list");
    if (host) {
      host.innerHTML = courses.map(function (c) {
        return '<div class="m-course"><div class="row"><h3>' + esc(c[0]) + '</h3><span class="m-chip">' + esc(c[2]) +
          '</span></div><p>' + esc(c[1]) + '</p><button class="m-btn primary sm" data-mcourse="' + esc(c[0]) + '">报名学习</button></div>';
      }).join("");
    }
    var certHost = document.getElementById("m-cert-list");
    if (certHost) {
      certHost.innerHTML = certs.map(function (c) {
        return '<div class="m-cert"><b>' + esc(c[0]) + "</b><p>" + esc(c[1]) +
          '</p><button class="m-btn sm" data-mcert="' + esc(c[0]) + '">报名考证</button></div>';
      }).join("");
    }
  }
  function renderLearning() {
    var host = document.getElementById("m-learning");
    if (!host) return;
    var list = SP.load().enrollments;
    host.innerHTML = list.length ? list.map(function (e) {
      return '<div class="item" style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--m-line);font-size:11px"><span>' +
        esc(e.course) + "<br><small style='color:var(--m-muted)'>" + esc(e.name) + "</small></span>" + chip("enrollment", e.status) + "</div>";
    }).join("") : "<p>还没有报名记录。</p>";
  }
  function renderSummary() {
    var host = document.getElementById("m-summary");
    if (!host) return;
    var db = SP.load();
    host.innerHTML =
      "<h3>我的申请</h3>" + (db.applications.length ? db.applications.slice(0, 3).map(function (a) {
        return '<div class="item"><span>' + esc(a.service) + " · " + esc(a.id) + "</span>" + chip("application", a.status) + "</div>";
      }).join("") : '<div class="item"><span>暂无申请</span></div>') +
      "<h3>我的订单</h3>" + (db.orders.length ? db.orders.slice(0, 3).map(function (o) {
        return '<div class="item"><span>' + esc(o.title) + " · " + esc(o.id) + "</span>" + chip("order", o.status) + "</div>";
      }).join("") : '<div class="item"><span>暂无订单</span></div>') +
      "<h3>我的学习</h3>" + (db.enrollments.length ? db.enrollments.slice(0, 3).map(function (e) {
        return '<div class="item"><span>' + esc(e.course) + "</span>" + chip("enrollment", e.status) + "</div>";
      }).join("") : '<div class="item"><span>暂无课程</span></div>');
  }

  function initRail() {
    var rail = document.getElementById("m-rail");
    var count = document.getElementById("m-rail-count");
    if (!rail || !count) return;
    var cards = Array.prototype.slice.call(rail.querySelectorAll(".m-rail-card"));
    if (!cards.length) return;
    var ticking = false;
    function update() {
      var center = rail.scrollLeft + rail.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      cards.forEach(function (card, i) {
        var cardCenter = card.offsetLeft + card.clientWidth / 2;
        var dist = Math.abs(cardCenter - center);
        if (dist < bestDist) { bestDist = dist; best = i; }
      });
      cards.forEach(function (card, i) { card.classList.toggle("is-focus", i === best); });
      count.textContent = String(best + 1).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
      ticking = false;
    }
    rail.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function enroll(name) {
    SP.openForm({
      title: "报名：" + name,
      submitText: "提交报名",
      fields: [
        { name: "name", label: "姓名", required: true },
        { name: "phone", label: "手机号", required: true },
        { name: "note", label: "学习目标", type: "textarea", full: true }
      ],
      onSubmit: function (data) {
        var db = SP.load();
        var id = "EN-" + new Date().getFullYear() + "-" + String(Date.now()).slice(-6);
        db.enrollments.unshift({ id: id, course: name, name: data.name, phone: data.phone, status: "pending", createdAt: new Date().toISOString().slice(0, 10) });
        SP.save(db);
        SP.toast("报名已提交：" + id);
        renderLearning();
        renderSummary();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderServices();
    renderOrders();
    renderCourses();
    renderLearning();
    renderSummary();
    initRail();

    var hash = (location.hash || "#home").slice(1);
    if (["home", "services", "orders", "academy", "me"].indexOf(hash) > -1) switchTab(hash);

    document.addEventListener("click", function (e) {
      var tabBtn = e.target.closest("[data-tab-target]");
      if (tabBtn) { switchTab(tabBtn.getAttribute("data-tab-target")); return; }

      var quick = e.target.closest("[data-service-jump]");
      if (quick) {
        var name = quick.getAttribute("data-service-jump");
        switchTab("services");
        setTimeout(function () {
          var card = document.querySelector('[data-service-card="' + name + '"]');
          if (card) { card.scrollIntoView({ behavior: "smooth", block: "center" }); card.style.outline = "2px solid var(--m-accent)"; setTimeout(function () { card.style.outline = ""; }, 1600); }
        }, 60);
        return;
      }
      var apply = e.target.closest("[data-mapply]");
      if (apply) { applyService(apply.getAttribute("data-mapply")); return; }

      var filter = e.target.closest("[data-mfilter]");
      if (filter) {
        orderFilter = filter.getAttribute("data-mfilter");
        Array.prototype.forEach.call(document.querySelectorAll("[data-mfilter]"), function (b) { b.classList.remove("on"); });
        filter.classList.add("on");
        renderOrders();
        return;
      }
      var orderBtn = e.target.closest("[data-morder]");
      if (orderBtn) {
        var db = SP.load();
        var id = orderBtn.getAttribute("data-id");
        var order = db.orders.filter(function (o) { return o.id === id; })[0];
        if (!order) return;
        var act = orderBtn.getAttribute("data-morder");
        if (act === "assign") {
          var sel = document.querySelector('[data-mprovider="' + id + '"]');
          order.provider = sel ? sel.value : "星火影像组";
          order.status = "in_progress";
        } else if (act === "submit") order.status = "accepting";
        else if (act === "accept") order.status = "settling";
        else if (act === "settle") order.status = "settled";
        SP.save(db);
        renderOrders();
        renderSummary();
        SP.toast("订单状态已更新");
        return;
      }
      if (e.target.closest("[data-mpublish]")) {
        SP.openForm({
          title: "发布 OPC 需求",
          submitText: "发布需求",
          fields: [
            { name: "title", label: "项目名称", required: true, full: true },
            { name: "enterprise", label: "企业 / 团队", required: true },
            { name: "budget", label: "预算（元）", type: "number", required: true },
            { name: "due", label: "期望交付日", type: "date", required: true },
            { name: "note", label: "需求说明", type: "textarea", full: true }
          ],
          onSubmit: function (data) {
            var db = SP.load();
            var id = "OPC-" + new Date().getFullYear() + "-" + String(Date.now()).slice(-6);
            db.orders.unshift({ id: id, title: data.title, enterprise: data.enterprise, budget: Number(data.budget || 0), due: data.due, status: "dispatching", provider: "", createdAt: new Date().toISOString().slice(0, 10) });
            SP.save(db);
            renderOrders();
            renderSummary();
            SP.toast("需求已发布：" + id);
          }
        });
        return;
      }
      var course = e.target.closest("[data-mcourse]");
      if (course) { enroll(course.getAttribute("data-mcourse")); return; }
      var cert = e.target.closest("[data-mcert]");
      if (cert) { enroll(cert.getAttribute("data-mcert")); return; }
    });

    var qBtn = document.getElementById("m-progress-query");
    var qInput = document.getElementById("m-progress-id");
    if (qBtn && qInput) {
      qBtn.addEventListener("click", function () {
        var id = qInput.value.trim().toUpperCase();
        var item = SP.load().applications.filter(function (a) { return a.id.toUpperCase() === id; })[0];
        document.getElementById("m-progress-result").innerHTML = item
          ? "编号 <b>" + esc(item.id) + "</b> · " + esc(item.service) + " · " + chip("application", item.status) +
            '<div style="margin-top:5px">提交时间：' + esc(item.createdAt) + "</div>"
          : "未找到该编号，请核对后重试。";
      });
    }
  });
})();
