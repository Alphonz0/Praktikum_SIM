/* ==========================================================================
   StaySync — Shared CRUD Kit
   Utilitas bersama untuk penyimpanan localStorage, dialog modal,
   rendering DOM aman (textContent), dan pengontrol tabel CRUD.
   ========================================================================== */
(function (global) {
  'use strict';

  function $(id) {
    return document.getElementById(id);
  }

  function cloneList(list) {
    return list.map(function (item) {
      return Object.assign({}, item);
    });
  }

  function load(key, seed) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      /* penyimpanan tidak tersedia atau rusak */
    }
    return cloneList(seed);
  }

  function loadObject(key, seed) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return Object.assign({}, seed, parsed);
        }
      }
    } catch (e) {
      /* penyimpanan tidak tersedia atau rusak */
    }
    return Object.assign({}, seed);
  }

  function save(key, data, onError) {
    try {
      global.localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      if (typeof onError === 'function') {
        onError('Data tidak bisa disimpan di browser ini.');
      }
      return false;
    }
  }

  function uid(prefix) {
    return (prefix || 'id') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function rupiah(n) {
    return 'Rp' + Number(n || 0).toLocaleString('id-ID');
  }

  function openDialog(dlg) {
    if (!dlg) { return; }
    if (typeof dlg.showModal === 'function') {
      if (!dlg.open) { dlg.showModal(); }
    } else {
      dlg.setAttribute('open', '');
    }
  }

  function closeDialog(dlg) {
    if (!dlg) { return; }
    if (typeof dlg.close === 'function') {
      if (dlg.open) { dlg.close(); }
    } else {
      dlg.removeAttribute('open');
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined && text !== null) { node.textContent = String(text); }
    return node;
  }

  function cell(tr, text) {
    var td = el('td', '', text);
    tr.appendChild(td);
    return td;
  }

  function badgeCell(tr, text, variant) {
    var td = document.createElement('td');
    var badge = el('span', 'badge badge--' + (variant || 'neutral'), text);
    td.appendChild(badge);
    tr.appendChild(td);
    return td;
  }

  function actionButton(text, action, id, cls) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--sm' + (cls ? ' ' + cls : '');
    b.textContent = text;
    b.setAttribute('data-action', action);
    b.setAttribute('data-id', id);
    return b;
  }

  function actionCell(tr, id, buttons) {
    var td = document.createElement('td');
    var wrap = el('div', 'row-actions');
    (buttons || [
      { label: 'Ubah', action: 'edit', cls: '' },
      { label: 'Hapus', action: 'delete', cls: 'btn--danger' }
    ]).forEach(function (cfg) {
      wrap.appendChild(actionButton(cfg.label, cfg.action, id, cfg.cls));
    });
    td.appendChild(wrap);
    tr.appendChild(td);
    return td;
  }

  function fillSelect(sel, options) {
    if (!sel) { return; }
    sel.textContent = '';
    options.forEach(function (opt) {
      var o = document.createElement('option');
      if (typeof opt === 'string') {
        o.value = opt;
        o.textContent = opt;
      } else {
        o.value = opt.value;
        o.textContent = opt.label;
      }
      sel.appendChild(o);
    });
  }

  /**
   * Membangun dialog form dan dialog konfirmasi hapus secara dinamis,
   * atau mengikatnya ke elemen yang sudah ada di HTML.
   */
  function ensureFormModal(opts) {
    var dlg = $(opts.dialogId || 'crud-dialog');
    if (dlg) { return dlg; }

    dlg = el('dialog', 'modal modal--form');
    dlg.id = opts.dialogId || 'crud-dialog';
    dlg.setAttribute('aria-labelledby', opts.titleId || 'crud-dlg-title');

    var form = el('form', 'stack');
    form.id = opts.formId || 'crud-form';
    form.setAttribute('novalidate', '');

    var h2 = el('h2', '', opts.title || 'Tambah Data');
    h2.id = opts.titleId || 'crud-dlg-title';
    form.appendChild(h2);

    /* Field dibungkus .form-grid: dua kolom di layar lebar. */
    var grid = el('div', 'form-grid');
    (opts.fields || []).forEach(function (f) {
      var wrap = el('div', 'field');
      var label = el('label', '', f.label);
      label.setAttribute('for', f.id);
      wrap.appendChild(label);

      var input;
      if (f.type === 'select') {
        input = el('select', 'input');
        fillSelect(input, f.options || []);
      } else if (f.type === 'textarea') {
        input = el('textarea', 'input');
        input.rows = f.rows || 3;
      } else {
        input = el('input', 'input');
        input.type = f.type || 'text';
        if (f.min !== undefined) { input.min = f.min; }
        if (f.max !== undefined) { input.max = f.max; }
        if (f.step !== undefined) { input.step = f.step; }
        if (f.maxlength !== undefined) { input.maxLength = f.maxlength; }
        if (f.placeholder) { input.placeholder = f.placeholder; }
      }
      input.id = f.id;
      input.name = f.name || f.id;
      wrap.appendChild(input);
      grid.appendChild(wrap);
    });
    form.appendChild(grid);

    var err = el('p', 'err');
    err.id = opts.errorId || 'crud-form-error';
    err.setAttribute('role', 'alert');
    form.appendChild(err);

    var actions = el('div', 'actions');
    var btnCancel = el('button', 'btn', 'Batal');
    btnCancel.type = 'button';
    btnCancel.id = opts.cancelId || 'crud-btn-cancel';
    var btnSave = el('button', 'btn btn--primary', 'Simpan');
    btnSave.type = 'submit';
    actions.appendChild(btnCancel);
    actions.appendChild(btnSave);
    form.appendChild(actions);

    dlg.appendChild(form);
    document.body.appendChild(dlg);
    return dlg;
  }

  function ensureDeleteModal(opts) {
    var dlg = $(opts.delDialogId || 'crud-del-dialog');
    if (dlg) { return dlg; }

    dlg = el('dialog', 'modal');
    dlg.id = opts.delDialogId || 'crud-del-dialog';
    dlg.setAttribute('aria-labelledby', 'crud-del-title');

    var stack = el('div', 'stack');
    var h2 = el('h2', '', opts.delTitle || 'Hapus Data');
    h2.id = 'crud-del-title';
    var p = el('p', '');
    p.id = opts.delTextId || 'crud-del-text';

    var actions = el('div', 'actions');
    var btnCancel = el('button', 'btn', 'Batal');
    btnCancel.type = 'button';
    btnCancel.id = opts.delCancelId || 'crud-del-cancel';
    var btnOk = el('button', 'btn btn--danger', 'Ya, hapus');
    btnOk.type = 'button';
    btnOk.id = opts.delOkId || 'crud-del-ok';

    actions.appendChild(btnCancel);
    actions.appendChild(btnOk);
    stack.appendChild(h2);
    stack.appendChild(p);
    stack.appendChild(actions);
    dlg.appendChild(stack);
    document.body.appendChild(dlg);
    return dlg;
  }

  /**
   * Menginisialisasi pengontrol CRUD berbasis tabel dan modal.
   */
  function createTableCrud(cfg) {
    var items = load(cfg.key, cfg.seed);
    var editingId = null;
    var deletingId = null;

    var dlg = ensureFormModal(cfg);
    var delDlg = ensureDeleteModal(cfg);
    var form = $(cfg.formId || 'crud-form');
    var errEl = $(cfg.errorId || 'crud-form-error');
    var titleEl = $(cfg.titleId || 'crud-dlg-title');
    var msgEl = cfg.msgId ? $(cfg.msgId) : null;
    var tbody = $(cfg.tbodyId);
    var emptyEl = cfg.emptyId ? $(cfg.emptyId) : null;
    var wrapEl = cfg.wrapId ? $(cfg.wrapId) : null;

    function say(text) {
      if (msgEl) { msgEl.textContent = text; }
    }

    function persist() {
      var ok = save(cfg.key, items, say);
      /* Beri tahu halaman lain (mis. dashboard) bahwa data telah berubah. */
      try {
        window.dispatchEvent(new CustomEvent('staysync:changed', { detail: { key: cfg.key } }));
      } catch (e) { /* CustomEvent tidak didukung */ }
      /* Dorong ke Supabase bila tersambung (opsional, fire-and-forget). */
      if (ok && window.StaySyncStore && cfg.key === window.StaySyncStore.RES_KEY) {
        window.StaySyncStore.pushRemote(items);
      }
      return ok;
    }

    function find(id) {
      return items.filter(function (x) { return x.id === id; })[0];
    }

    function getFiltered() {
      if (typeof cfg.filter === 'function') {
        return items.filter(cfg.filter);
      }
      return items.slice();
    }

    function renderAll() {
      var list = getFiltered();
      if (typeof cfg.sort === 'function') {
        list.sort(cfg.sort);
      }
      if (tbody) {
        tbody.textContent = '';
        list.forEach(function (item) {
          var tr = cfg.renderRow(item, {
            cell: cell,
            badgeCell: badgeCell,
            actionCell: actionCell,
            rupiah: rupiah,
            el: el
          });
          tbody.appendChild(tr);
        });
      }
      if (emptyEl) { emptyEl.hidden = list.length > 0; }
      if (wrapEl) { wrapEl.hidden = list.length === 0; }
      if (typeof cfg.onRender === 'function') {
        cfg.onRender(items, list);
      }
    }

    function openForm(item) {
      editingId = item ? item.id : null;
      if (titleEl) {
        titleEl.textContent = item ? (cfg.editTitle || 'Ubah Data') : (cfg.addTitle || 'Tambah Data');
      }
      (cfg.fields || []).forEach(function (f) {
        var input = $(f.id);
        if (!input) { return; }
        if (item) {
          input.value = item[f.key] !== undefined && item[f.key] !== null ? item[f.key] : '';
        } else {
          input.value = f.defaultValue !== undefined ? f.defaultValue : (f.type === 'select' && f.options && f.options.length ? (typeof f.options[0] === 'string' ? f.options[0] : f.options[0].value) : '');
        }
      });
      if (errEl) { errEl.textContent = ''; }
      openDialog(dlg);
      if (cfg.fields && cfg.fields[0] && $(cfg.fields[0].id)) {
        $(cfg.fields[0].id).focus();
      }
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var values = {};
      (cfg.fields || []).forEach(function (f) {
        var input = $(f.id);
        values[f.key] = input ? input.value : '';
      });
      var res = cfg.validate ? cfg.validate(values, editingId, items) : { ok: values };
      if (!res.ok) {
        if (errEl) { errEl.textContent = res.e || 'Periksa kembali isian.'; }
        if (res.f && $(res.f)) { $(res.f).focus(); }
        return;
      }
      if (editingId) {
        var existing = find(editingId);
        if (existing) {
          Object.assign(existing, res.ok);
          say(cfg.onEditMsg ? cfg.onEditMsg(existing) : 'Data diperbarui.');
        }
      } else {
        var created = Object.assign(
          { id: uid(cfg.idPrefix || 'item') },
          res.ok,
          { createdAt: new Date().toISOString() }
        );
        items.unshift(created);
        say(cfg.onAddMsg ? cfg.onAddMsg(created) : 'Data ditambahkan.');
      }
      persist();
      renderAll();
      closeDialog(dlg);
    });

    if (tbody) {
      tbody.addEventListener('click', function (ev) {
        var btn = ev.target.closest('button[data-action]');
        if (!btn) { return; }
        var id = btn.getAttribute('data-id');
        var action = btn.getAttribute('data-action');
        var item = find(id);
        if (!item) { return; }
        if (action === 'edit') {
          openForm(item);
          return;
        }
        if (action === 'delete') {
          deletingId = item.id;
          var delText = $(cfg.delTextId || 'crud-del-text');
          if (delText) {
            delText.textContent = cfg.deleteConfirm ? cfg.deleteConfirm(item) : 'Hapus data ini? Tindakan tidak bisa dibatalkan.';
          }
          openDialog(delDlg);
          return;
        }
        if (typeof cfg.onAction === 'function') {
          var changed = cfg.onAction(action, item, items, { say: say, openForm: openForm });
          if (changed) {
            persist();
            renderAll();
          }
        }
      });
    }

    var addBtn = cfg.addBtnId ? $(cfg.addBtnId) : null;
    if (addBtn) {
      addBtn.addEventListener('click', function () { openForm(null); });
    }
    var cancelBtn = $(cfg.cancelId || 'crud-btn-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function () { closeDialog(dlg); });
    }
    var delCancelBtn = $(cfg.delCancelId || 'crud-del-cancel');
    if (delCancelBtn) {
      delCancelBtn.addEventListener('click', function () { closeDialog(delDlg); });
    }
    var delOkBtn = $(cfg.delOkId || 'crud-del-ok');
    if (delOkBtn) {
      delOkBtn.addEventListener('click', function () {
        var target = find(deletingId);
        items = items.filter(function (x) { return x.id !== deletingId; });
        if (target) {
          say(cfg.onDeleteMsg ? cfg.onDeleteMsg(target) : 'Data dihapus.');
        }
        persist();
        renderAll();
        closeDialog(delDlg);
      });
    }
    var resetBtn = cfg.resetBtnId ? $(cfg.resetBtnId) : null;
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        items = cloneList(cfg.seed);
        persist();
        renderAll();
        say('Data contoh dikembalikan.');
      });
    }

    renderAll();

    /* Perubahan dari halaman lain (mis. Reservasi) memuat ulang data
       dari penyimpanan agar tampilan tetap sinkron. */
    window.addEventListener('staysync:changed', function (ev) {
      if (!ev || !ev.detail || ev.detail.key !== cfg.key) return;
      items = load(cfg.key, cfg.seed);
      renderAll();
    });

    return {
      render: renderAll,
      getItems: function () { return items; },
      setItems: function (next) { items = next; persist(); renderAll(); },
      openForm: openForm,
      say: say
    };
  }

  global.StaySyncCrud = {
    $: $,
    cloneList: cloneList,
    load: load,
    loadObject: loadObject,
    save: save,
    uid: uid,
    rupiah: rupiah,
    openDialog: openDialog,
    closeDialog: closeDialog,
    el: el,
    cell: cell,
    badgeCell: badgeCell,
    actionButton: actionButton,
    actionCell: actionCell,
    fillSelect: fillSelect,
    ensureFormModal: ensureFormModal,
    ensureDeleteModal: ensureDeleteModal,
    createTableCrud: createTableCrud
  };
})(window);
