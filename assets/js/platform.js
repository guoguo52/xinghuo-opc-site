/* =========================================================
   星火聚落 · 园区业务平台层（前端演示数据 + localStorage）
   政务服务 / OPC 订单 / 企业合作 / AI 学院 / 运营后台
   ========================================================= */
(function () {
  "use strict";

  var KEY = "spark_platform_v1";
  var seed = {
    orders: [
      { id: "OPC-2026-1201", title: "秋冬羽绒服品牌短剧 · 3 集", enterprise: "良渚衣刻服饰", budget: 68000, due: "2026-12-20", status: "dispatching", provider: "", createdAt: "2026-12-01" },
      { id: "OPC-2026-1202", title: "园区招商数字人讲解片", enterprise: "良渚数字园运营中心", budget: 32000, due: "2026-12-16", status: "in_progress", provider: "星火影像组", createdAt: "2026-11-29" },
      { id: "OPC-2026-1203", title: "大学生创业品牌直播切片", enterprise: "青禾工作室", budget: 18000, due: "2026-12-12", status: "accepting", provider: "青芒剪辑组", createdAt: "2026-11-26" },
      { id: "OPC-2026-1204", title: "园区开放日纪录短片", enterprise: "星火聚落", budget: 26000, due: "2026-11-28", status: "settled", provider: "良渚镜界", createdAt: "2026-11-08" }
    ],
    applications: [
      { id: "ZX-2026-1128", service: "人才引进政策", name: "王女士", phone: "138****2210", company: "杭州衣刻", status: "pending", note: "高层次人才认定咨询", createdAt: "2026-11-28" },
      { id: "ZX-2026-1129", service: "大学生创业补贴", name: "李先生", phone: "150****6631", company: "青禾工作室", status: "contacting", note: "毕业 3 年内创业补贴", createdAt: "2026-11-29" },
      { id: "ZX-2026-1130", service: "营业执照", name: "周女士", phone: "137****9082", company: "良渚数创", status: "approved", note: "新设企业营业执照代办", createdAt: "2026-11-30" }
    ],
    consultations: [
      { id: "CS-2026-1201", name: "张先生", contact: "137****1120", topic: "企业入驻与空间", status: "new", createdAt: "2026-12-01" },
      { id: "CS-2026-1202", name: "陈女士", contact: "158****4471", topic: "品牌短剧合作", status: "contacted", createdAt: "2026-11-30" },
      { id: "CS-2026-1203", name: "林先生", contact: "186****0913", topic: "AI 学院企业内训", status: "closed", createdAt: "2026-11-27" }
    ],
    projects: [
      { id: "BP-2026-1201", title: "新春品牌短剧专项", company: "良渚衣刻服饰", budget: 68000, status: "pending", createdAt: "2026-12-01" },
      { id: "BP-2026-1202", title: "园区数字人导览", company: "良渚数字园运营中心", budget: 32000, status: "approved", createdAt: "2026-11-29" },
      { id: "BP-2026-1203", title: "大学生创业直播季", company: "青禾工作室", budget: 18000, status: "pending", createdAt: "2026-11-28" }
    ],
    enrollments: [
      { id: "EN-2026-1201", course: "AI 短剧实战营", name: "王同学", phone: "139****7781", status: "confirmed", createdAt: "2026-11-30" },
      { id: "EN-2026-1202", course: "AI 短视频初级认证", name: "李同学", phone: "152****3345", status: "pending", createdAt: "2026-12-01" }
    ]
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { localStorage.setItem(KEY, JSON.stringify(seed)); return clone(seed); }
      var db = JSON.parse(raw);
      ["orders", "applications", "consultations", "projects", "enrollments"].forEach(function (k) {
        if (!Array.isArray(db[k])) db[k] = clone(seed[k]);
      });
      return db;
    } catch (e) {
      return clone(seed);
    }
  }
  function save(db) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
    window.dispatchEvent(new CustomEvent("spark:update"));
  }
  function reset() { save(clone(seed)); }
  function uid(prefix) {
    var d = new Date();
    return prefix + "-" + d.getFullYear() + "-" + String(Date.now()).slice(-6);
  }
  function money(n) { return "¥" + Number(n || 0).toLocaleString("zh-CN"); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function statusMeta(kind, status) {
    var map = {
      order: { dispatching: ["待分派", "warn"], in_progress: ["执行中", "info"], accepting: ["待验收", "warn"], settling: ["待结算", "warn"], settled: ["已完成", "ok"] },
      application: { pending: ["待受理", "warn"], contacting: ["对接中", "info"], approved: ["已通过", "ok"], rejected: ["已驳回", "muted"] },
      consultation: { new: ["新咨询", "warn"], contacted: ["已联系", "info"], closed: ["已关闭", "muted"] },
      project: { pending: ["待审核", "warn"], approved: ["已通过", "ok"], rejected: ["已驳回", "muted"] },
      enrollment: { pending: ["待确认", "warn"], confirmed: ["已报名", "info"], completed: ["已完成", "ok"] }
    };
    var m = (map[kind] || {})[status] || [status, "muted"];
    return '<span class="pf-badge ' + m[1] + '">' + m[0] + "</span>";
  }

  var toastEl;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "pf-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }

  function openForm(opts) {
    var old = document.querySelector(".pf-modal");
    if (old) old.remove();
    var modal = document.createElement("div");
    modal.className = "pf-modal open";
    var fields = (opts.fields || []).map(function (f) {
      var input;
      if (f.type === "select") {
        input = '<select name="' + f.name + '">' + f.options.map(function (o) {
          return '<option value="' + esc(o) + '">' + esc(o) + "</option>";
        }).join("") + "</select>";
      } else if (f.type === "textarea") {
        input = '<textarea name="' + f.name + '" rows="3" placeholder="' + esc(f.placeholder || "") + '"></textarea>';
      } else {
        input = '<input name="' + f.name + '" type="' + (f.type || "text") + '" placeholder="' + esc(f.placeholder || "") + '"' + (f.required ? " required" : "") + ">";
      }
      return '<div class="pf-field' + (f.full ? " full" : "") + '"><label>' + esc(f.label) + "</label>" + input + "</div>";
    }).join("");
    modal.innerHTML =
      '<div class="pf-modal-panel"><div class="pf-modal-head"><h3>' + esc(opts.title) + "</h3>" +
      '<button type="button" class="pf-modal-close" aria-label="关闭">×</button></div>' +
      '<form class="pf-form-grid">' + fields +
      '<div class="full" style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px">' +
      '<button type="button" class="pf-btn ghost" data-cancel>取消</button>' +
      '<button type="submit" class="pf-btn primary">' + esc(opts.submitText || "提交") + "</button></div></form></div>";
    document.body.appendChild(modal);
    function close() { modal.remove(); }
    modal.querySelector(".pf-modal-close").addEventListener("click", close);
    modal.querySelector("[data-cancel]").addEventListener("click", close);
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    modal.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var data = {};
      Array.prototype.forEach.call(this.elements, function (el) {
        if (el.name) data[el.name] = el.value.trim();
      });
      if (opts.onSubmit) opts.onSubmit(data);
      close();
    });
  }

  /* ---------- 政务服务 ---------- */
  function initServices() {
    var db = load();

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-apply-service]");
      if (!btn) return;
      var service = btn.getAttribute("data-apply-service");
      openForm({
        title: "申请：" + service,
        submitText: "提交申请",
        fields: [
          { name: "name", label: "联系人", required: true },
          { name: "phone", label: "手机号", required: true },
          { name: "company", label: "企业 / 团队" },
          { name: "note", label: "需求说明", type: "textarea", full: true, placeholder: "请简要说明办理事项与当前进度" }
        ],
        onSubmit: function (data) {
          db = load();
          var id = uid("ZX");
          db.applications.unshift({
            id: id, service: service, name: data.name, phone: data.phone,
            company: data.company, status: "pending", note: data.note, createdAt: today()
          });
          save(db);
          toast("申请已提交，编号 " + id);
          var result = document.getElementById("apply-result");
          if (result) {
            result.innerHTML = "已提交：<b>" + esc(id) + "</b>（" + esc(service) + "）。请记录编号用于进度查询。";
          }
        }
      });
    });

    var queryBtn = document.getElementById("progress-query");
    var queryInput = document.getElementById("progress-id");
    if (queryBtn && queryInput) {
      queryBtn.addEventListener("click", function () {
        var id = queryInput.value.trim().toUpperCase();
        var item = load().applications.filter(function (a) { return a.id.toUpperCase() === id; })[0];
        var out = document.getElementById("progress-result");
        if (!out) return;
        out.innerHTML = item
          ? "编号 <b>" + esc(item.id) + "</b> · " + esc(item.service) + " · " + statusMeta("application", item.status) +
            '<div style="margin-top:6px;color:var(--muted);font-size:12px">提交时间：' + esc(item.createdAt) + "</div>"
          : "未找到该编号，请核对后重试。";
      });
    }
  }

  /* ---------- OPC 订单 ---------- */
  var orderFilter = "all";
  function orderMilestones(status) {
    var idx = { dispatching: 1, in_progress: 2, accepting: 3, settling: 4, settled: 5 }[status] || 1;
    var steps = ["发布", "分派", "执行", "验收", "结算"];
    return '<div class="order-milestones">' + steps.map(function (s, i) {
      var cls = i < idx - 1 ? "done" : (i === idx - 1 ? "now" : "");
      return '<div class="milestone ' + cls + '">' + s + "</div>";
    }).join("") + "</div>";
  }
  function renderOrders() {
    var db = load();
    var list = db.orders.filter(function (o) { return orderFilter === "all" || o.status === orderFilter; });
    var statsEl = document.getElementById("order-stats");
    if (statsEl) {
      var dispatching = db.orders.filter(function (o) { return o.status === "dispatching"; }).length;
      var accepting = db.orders.filter(function (o) { return o.status === "accepting"; }).length;
      var settling = db.orders.filter(function (o) { return o.status === "settling"; }).reduce(function (s, o) { return s + o.budget; }, 0);
      var settled = db.orders.filter(function (o) { return o.status === "settled"; }).reduce(function (s, o) { return s + o.budget; }, 0);
      statsEl.innerHTML =
        '<div class="order-stat"><b>' + dispatching + '</b><span>待分派订单</span></div>' +
        '<div class="order-stat"><b>' + accepting + '</b><span>待验收</span></div>' +
        '<div class="order-stat"><b>' + money(settling) + '</b><span>待结算金额</span></div>' +
        '<div class="order-stat"><b>' + money(settled) + '</b><span>已完成金额</span></div>';
    }
    var host = document.getElementById("order-list");
    if (!host) return;
    host.innerHTML = list.length ? list.map(function (o) {
      var actions = "";
      if (o.status === "dispatching") {
        actions = '<select class="pf-field" style="padding:8px 10px;border:1px solid var(--line-strong);border-radius:8px;background:var(--bg-1)" data-provider="' + o.id + '">' +
          '<option value="星火影像组">星火影像组 · 短剧 / 品牌片</option>' +
          '<option value="青芒剪辑组">青芒剪辑组 · 切片 / 直播</option>' +
          '<option value="良渚镜界">良渚镜界 · 纪录 / 空间</option></select>' +
          '<button class="pf-btn primary sm" data-order-action="assign" data-id="' + o.id + '">确认分派</button>';
      } else if (o.status === "in_progress") {
        actions = '<button class="pf-btn primary sm" data-order-action="submit" data-id="' + o.id + '">提交验收</button>';
      } else if (o.status === "accepting") {
        actions = '<button class="pf-btn primary sm" data-order-action="accept" data-id="' + o.id + '">通过验收</button>';
      } else if (o.status === "settling") {
        actions = '<button class="pf-btn primary sm" data-order-action="settle" data-id="' + o.id + '">确认结算</button>';
      } else {
        actions = '<span class="pf-badge ok">已结算 ' + money(o.budget) + "</span>";
      }
      return '<article class="order-card"><div class="order-top"><div><div class="order-id">' + esc(o.id) + '</div>' +
        "<h3>" + esc(o.title) + "</h3>" +
        '<div class="order-sub"><span>企业 <b>' + esc(o.enterprise) + "</b></span><span>预算 <b>" + money(o.budget) +
        "</b></span><span>交付 " + esc(o.due) + "</span><span>服务商 <b>" + esc(o.provider || "待分派") + "</b></span></div></div>" +
        statusMeta("order", o.status) + "</div>" + orderMilestones(o.status) +
        '<div class="order-actions">' + actions + "</div></article>";
    }).join("") : '<p style="color:var(--muted);font-size:13px">当前没有该状态的订单。</p>';
  }
  function initOrders() {
    var db = load();
    renderOrders();
    document.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-order-filter]");
      if (tab) {
        orderFilter = tab.getAttribute("data-order-filter");
        Array.prototype.forEach.call(document.querySelectorAll("[data-order-filter]"), function (b) { b.classList.remove("on"); });
        tab.classList.add("on");
        renderOrders();
        return;
      }
      var actionBtn = e.target.closest("[data-order-action]");
      if (actionBtn) {
        db = load();
        var id = actionBtn.getAttribute("data-id");
        var order = db.orders.filter(function (o) { return o.id === id; })[0];
        if (!order) return;
        var action = actionBtn.getAttribute("data-order-action");
        if (action === "assign") {
          var sel = document.querySelector('[data-provider="' + id + '"]');
          order.provider = sel ? sel.value : "星火影像组";
          order.status = "in_progress";
          toast("已分派给 " + order.provider);
        } else if (action === "submit") {
          order.status = "accepting";
          toast("已提交验收");
        } else if (action === "accept") {
          order.status = "settling";
          toast("验收通过，进入结算");
        } else if (action === "settle") {
          order.status = "settled";
          toast("结算完成 " + money(order.budget));
        }
        save(db);
        renderOrders();
        return;
      }
      if (e.target.closest("[data-publish-order]")) {
        openForm({
          title: "发布 OPC 业务需求",
          submitText: "发布需求",
          fields: [
            { name: "title", label: "项目名称", required: true, full: true },
            { name: "enterprise", label: "企业 / 团队", required: true },
            { name: "budget", label: "预算（元）", type: "number", required: true },
            { name: "due", label: "期望交付日", type: "date", required: true },
            { name: "note", label: "需求说明", type: "textarea", full: true }
          ],
          onSubmit: function (data) {
            db = load();
            var id = uid("OPC");
            db.orders.unshift({
              id: id, title: data.title, enterprise: data.enterprise,
              budget: Number(data.budget || 0), due: data.due, status: "dispatching",
              provider: "", createdAt: today()
            });
            save(db);
            renderOrders();
            toast("需求已发布：" + id);
          }
        });
      }
    });
    window.addEventListener("spark:update", renderOrders);
  }

  /* ---------- 运营后台 ---------- */
  function renderAdmin() {
    var db = load();
    var stats = document.getElementById("admin-stats");
    if (stats) {
      var newConsult = db.consultations.filter(function (c) { return c.status === "new"; }).length;
      var pendingProjects = db.projects.filter(function (p) { return p.status === "pending"; }).length;
      var dispatchOrders = db.orders.filter(function (o) { return o.status === "dispatching"; }).length;
      var settleAmount = db.orders.filter(function (o) { return o.status === "settling"; }).reduce(function (s, o) { return s + o.budget; }, 0);
      stats.innerHTML =
        '<div class="admin-stat"><b>' + newConsult + '</b><span>待处理咨询</span></div>' +
        '<div class="admin-stat"><b>' + pendingProjects + '</b><span>待审项目</span></div>' +
        '<div class="admin-stat"><b>' + dispatchOrders + '</b><span>待分派订单</span></div>' +
        '<div class="admin-stat"><b>' + money(settleAmount) + '</b><span>待结算金额</span></div>';
    }
    var consultBody = document.getElementById("admin-consult-body");
    if (consultBody) {
      consultBody.innerHTML = db.consultations.map(function (c) {
        return "<tr><td>" + esc(c.id) + "</td><td>" + esc(c.name) + "<br><small>" + esc(c.contact) + "</small></td><td>" +
          esc(c.topic) + "</td><td>" + statusMeta("consultation", c.status) + "</td><td>" + esc(c.createdAt) +
          '</td><td><div class="row-actions">' +
          (c.status === "new" ? '<button class="pf-btn sm" data-admin="consult-contact" data-id="' + c.id + '">受理</button>' : "") +
          (c.status !== "closed" ? '<button class="pf-btn ghost sm" data-admin="consult-close" data-id="' + c.id + '">关闭</button>' : "") +
          "</div></td></tr>";
      }).join("");
    }
    var projectBody = document.getElementById("admin-project-body");
    if (projectBody) {
      projectBody.innerHTML = db.projects.map(function (p) {
        return "<tr><td>" + esc(p.id) + "</td><td>" + esc(p.title) + "<br><small>" + esc(p.company) + "</small></td><td>" +
          money(p.budget) + "</td><td>" + statusMeta("project", p.status) + "</td><td>" + esc(p.createdAt) +
          '</td><td><div class="row-actions">' +
          (p.status === "pending" ? '<button class="pf-btn sm" data-admin="project-approve" data-id="' + p.id + '">通过</button>' +
            '<button class="pf-btn ghost sm" data-admin="project-reject" data-id="' + p.id + '">驳回</button>' : "") +
          "</div></td></tr>";
      }).join("");
    }
    var orderBody = document.getElementById("admin-order-body");
    if (orderBody) {
      orderBody.innerHTML = db.orders.map(function (o) {
        var action = "";
        if (o.status === "dispatching") action = '<button class="pf-btn sm" data-admin="order-assign" data-id="' + o.id + '">分派</button>';
        else if (o.status === "in_progress") action = '<button class="pf-btn sm" data-admin="order-submit" data-id="' + o.id + '">提交验收</button>';
        else if (o.status === "accepting") action = '<button class="pf-btn sm" data-admin="order-accept" data-id="' + o.id + '">验收</button>';
        else if (o.status === "settling") action = '<button class="pf-btn sm" data-admin="order-settle" data-id="' + o.id + '">结算</button>';
        return "<tr><td>" + esc(o.id) + "</td><td>" + esc(o.title) + "<br><small>" + esc(o.enterprise) + "</small></td><td>" +
          esc(o.provider || "待分派") + "</td><td>" + money(o.budget) + "</td><td>" + statusMeta("order", o.status) +
          '</td><td><div class="row-actions">' + action + "</div></td></tr>";
      }).join("");
    }
    var enrollBody = document.getElementById("admin-enroll-body");
    if (enrollBody) {
      enrollBody.innerHTML = db.enrollments.map(function (e) {
        return "<tr><td>" + esc(e.id) + "</td><td>" + esc(e.course) + "</td><td>" + esc(e.name) + "<br><small>" + esc(e.phone) +
          "</small></td><td>" + statusMeta("enrollment", e.status) + "</td><td>" + esc(e.createdAt) +
          '</td><td><div class="row-actions">' +
          (e.status === "pending" ? '<button class="pf-btn sm" data-admin="enroll-confirm" data-id="' + e.id + '">确认报名</button>' : "") +
          (e.status === "confirmed" ? '<button class="pf-btn sm" data-admin="enroll-complete" data-id="' + e.id + '">标记完成</button>' : "") +
          "</div></td></tr>";
      }).join("");
    }
  }
  function initAdmin() {
    renderAdmin();
    document.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-admin-tab]");
      if (tab) {
        var name = tab.getAttribute("data-admin-tab");
        Array.prototype.forEach.call(document.querySelectorAll("[data-admin-tab]"), function (b) { b.classList.remove("on"); });
        tab.classList.add("on");
        Array.prototype.forEach.call(document.querySelectorAll(".admin-panel"), function (p) { p.classList.remove("on"); });
        var panel = document.getElementById("admin-panel-" + name);
        if (panel) panel.classList.add("on");
        return;
      }
      var actionBtn = e.target.closest("[data-admin]");
      if (actionBtn) {
        var db = load();
        var id = actionBtn.getAttribute("data-id");
        var action = actionBtn.getAttribute("data-admin");
        var find = function (arr) { return arr.filter(function (x) { return x.id === id; })[0]; };
        if (action.indexOf("consult") === 0) {
          var c = find(db.consultations);
          if (c) c.status = action === "consult-close" ? "closed" : "contacted";
        } else if (action.indexOf("project") === 0) {
          var p = find(db.projects);
          if (p) p.status = action === "project-reject" ? "rejected" : "approved";
        } else if (action.indexOf("order") === 0) {
          var o = find(db.orders);
          if (o) {
            if (action === "order-assign") { o.provider = o.provider || "星火影像组"; o.status = "in_progress"; }
            else if (action === "order-submit") o.status = "accepting";
            else if (action === "order-accept") o.status = "settling";
            else if (action === "order-settle") o.status = "settled";
          }
        } else if (action.indexOf("enroll") === 0) {
          var en = find(db.enrollments);
          if (en) en.status = action === "enroll-complete" ? "completed" : "confirmed";
        }
        save(db);
        renderAdmin();
        toast("已更新");
        return;
      }
      if (e.target.closest("[data-reset-demo]")) {
        reset();
        renderAdmin();
        toast("演示数据已重置");
      }
    });
    window.addEventListener("spark:update", renderAdmin);
  }

  /* ---------- AI 学院 ---------- */
  function renderLearning() {
    var host = document.getElementById("my-learning-list");
    if (!host) return;
    var db = load();
    host.innerHTML = db.enrollments.length ? db.enrollments.map(function (e) {
      return '<div class="learning-row"><span>' + esc(e.course) + " · " + esc(e.name) + "</span>" + statusMeta("enrollment", e.status) + "</div>";
    }).join("") : '<p style="color:var(--muted);font-size:12.5px">还没有报名记录。</p>';
  }
  function initAcademy() {
    renderLearning();
    document.addEventListener("click", function (e) {
      var enroll = e.target.closest("[data-course-enroll]");
      var cert = e.target.closest("[data-cert-enroll]");
      var target = enroll || cert;
      if (!target) return;
      var course = enroll ? enroll.getAttribute("data-course-enroll") : cert.getAttribute("data-cert-enroll");
      openForm({
        title: "报名：" + course,
        submitText: "提交报名",
        fields: [
          { name: "name", label: "姓名", required: true },
          { name: "phone", label: "手机号", required: true },
          { name: "note", label: "学习目标", type: "textarea", full: true }
        ],
        onSubmit: function (data) {
          var db = load();
          var id = uid("EN");
          db.enrollments.unshift({ id: id, course: course, name: data.name, phone: data.phone, status: "pending", createdAt: today() });
          save(db);
          renderLearning();
          toast("报名已提交：" + id);
        }
      });
    });
    window.addEventListener("spark:update", renderLearning);
  }

  /* ---------- 企业合作 ---------- */
  function initEnterprises() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-enterprise-contact]");
      if (!btn) return;
      var topic = btn.getAttribute("data-enterprise-contact");
      openForm({
        title: "合作洽谈：" + topic,
        submitText: "提交洽谈",
        fields: [
          { name: "name", label: "联系人", required: true },
          { name: "contact", label: "电话 / 微信", required: true },
          { name: "note", label: "合作需求", type: "textarea", full: true }
        ],
        onSubmit: function (data) {
          var db = load();
          db.consultations.unshift({
            id: uid("CS"), name: data.name, contact: data.contact, topic: topic, status: "new", createdAt: today()
          });
          save(db);
          toast("洽谈需求已提交，运营人员会跟进");
        }
      });
    });
  }

  window.SparkPlatform = { load: load, save: save, reset: reset, money: money, toast: toast, openForm: openForm };

  document.addEventListener("DOMContentLoaded", function () {
    var page = document.body.getAttribute("data-page");
    if (page === "services") initServices();
    else if (page === "orders") initOrders();
    else if (page === "admin") initAdmin();
    else if (page === "academy") initAcademy();
    else if (page === "enterprises") initEnterprises();
  });
})();
