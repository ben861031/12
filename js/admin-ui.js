(() => {
  const byId = id => document.getElementById(id);
  const filterTitles = {
    EnrollYear: '\u5e74\u7d1a', Class: '\u73ed\u7d1a', TrueYear: '\u5165\u5b78\u5e74', Admission: '\u5165\u5b78\u65b9\u5f0f',
    Identity: '\u8eab\u5206', RosterStatus: '\u5b78\u7c4d\u72c0\u614b', Status: '\u5b78\u7c4d\u72c0\u614b', Semester: '\u5b78\u671f',
    Result: '\u6aa2\u6e2c\u7d50\u679c', Operator: '\u64cd\u4f5c\u4eba', Action: '\u64cd\u4f5c\u9805\u76ee'
  };
  function setupSelect(select) {
    const key = select.id.replace(/^(roster|threshold|records|risk|audit)/, '').replace(/Filter$/, '');
    const label = document.createElement('label');
    label.htmlFor = select.id;
    label.textContent = select.id === 'thresholdStatusFilter' ? '\u9580\u6abb'
      : select.id === 'auditResultFilter' ? '\u64cd\u4f5c\u7d50\u679c' : filterTitles[key];
    const field = document.createElement('div');
    field.className = 'admin-filter';
    select.before(field);
    field.append(select, label);
  }
  function setupTabs(root) {
    const tabs = [...root.querySelectorAll('.settings-tabs button')];
    function activate(next) {
      closeDanger();
      for (const tab of tabs) {
        const active = next === tab;
        tab.tabIndex = active ? 0 : -1;
        tab.setAttribute('aria-selected', String(active));
        byId(tab.getAttribute('aria-controls')).hidden = !active;
      }
      if (next.id === 'tab-parameters') refreshParameters();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', event => {
        const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        const next = tabs[(target + tabs.length) % tabs.length];
        activate(next);
        next.focus();
      });
    });
  }
  function closeDanger() {
    const details = document.querySelector('.settings-danger');
    if (details) details.open = false;
  }
  function refreshParameters() {
    const settings = window.FitnessStore.settings;
    byId('paramPass').textContent = (settings.requiredPassCount || 2) + ' \u6b21';
    const semester = window.FitnessStore.getLatestImportedSemester();
    byId('paramSemester').textContent = semester
      ? `${semester.slice(0, 3)} \u5b78\u5e74\u5ea6\u7b2c ${semester[3]} \u5b78\u671f\uff08${semester}\uff09`
      : '\u5c1a\u7121\u532f\u5165\u8cc7\u6599';
    byId('paramDomain').textContent = settings.schoolDomain || '\u672a\u8a2d\u5b9a';
    byId('paramRows').textContent = window.AdminPortal.rosterPageSize + ' \u7b46';
  }
  function syncFilters(view, outcome, count) {
    const row = byId(view + 'MoreFiltersRow');
    const active = [...row.querySelectorAll('select')].filter(s => s.value).length;
    const button = document.querySelector('[aria-controls="' + row.id + '"]');
    button.querySelector('span').textContent = active ? '\u66f4\u591a\u7be9\u9078 (' + active + ')' : '\u66f4\u591a\u7be9\u9078';
    button.classList.toggle('has-filters', active > 0);
    if (window.AdminPortal.activeView !== view) return;
    for (const card of document.querySelectorAll('#adminHeaderStatContainer [data-outcome]')) {
      card.setAttribute('aria-pressed', String(card.dataset.outcome === outcome));
    }
    if (outcome) byId('adminPageSubtitle').textContent =
      (outcome === '\u4e0d\u901a\u904e' ? '\u672a\u5408\u683c' : outcome) + ' \u00b7 \u5171 ' + count.toLocaleString() + ' \u7b46\u5b78\u751f\u8cc7\u6599';
  }
  function setupEditor(modal) {
    modal.classList.add('admin-editor');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    const heading = modal.querySelector('h3');
    heading.id ||= modal.id + 'Title';
    modal.setAttribute('aria-labelledby', heading.id);
    const header = heading.closest('.flex.justify-between');
    header.classList.add('editor-head');
    const close = header.querySelector('button');
    close.setAttribute('aria-label', '\u95dc\u9589');
    close.textContent = '\u00d7';
    const cancel = [...modal.querySelectorAll('button')].find(b => b.textContent.trim() === '\u53d6\u6d88');
    cancel?.parentElement.classList.add('editor-actions');
    for (const input of modal.querySelectorAll('input:not([type=checkbox]),select,textarea')) {
      const label = input.previousElementSibling;
      if (!input.id || (!label?.matches('label') && input.id !== 'editRecordSemester')) continue;
      if (label.matches('label')) label.htmlFor = input.id;
      label.classList.add('editor-caption');
      input.parentElement.classList.add('editor-field');
      if (label.textContent.includes('*') || input.id === 'editRecordSemester') {
        label.querySelector('.text-rose-500')?.remove();
        input.setAttribute('aria-required', 'true');
      }
      if (input.matches('input[type=text],input[type=number],input[type=password],textarea') && !input.placeholder)
        input.placeholder = ' ';
    }
    const value = el => el.type === 'checkbox' ? el.checked : el.value;
    let original = new Map();
    const capture = () => {
      original.clear();
      modal.querySelectorAll('.is-edited').forEach(el => el.classList.remove('is-edited'));
      if (modal.classList.contains('hidden')) return;
      if (modal.id === 'adminAccountEditModal') {
        byId('accountInputPassword').setAttribute('aria-required', String(!byId('accountInputUsername').disabled));
      }
      for (const el of modal.querySelectorAll('input, select, textarea')) {
        original.set(el, el.type === 'password' ? '' : value(el));
      }
    };
    const mark = ({target}) => {
      if (original.has(target)) target.classList.toggle('is-edited', original.get(target) !== value(target));
    };
    modal.addEventListener('input', mark);
    modal.addEventListener('change', mark);
    new MutationObserver(capture).observe(modal, {attributeFilter: ['class']});
  }
  function init(root) {
    root.querySelectorAll('#adminPortalSection select[id$="Filter"]').forEach(setupSelect);
    root.querySelectorAll('#adminHeaderStatContainer button').forEach(button => {
      button.addEventListener('click', () => window.AdminPortal.selectOutcome(button.dataset.outcome));
    });
    setupTabs(root);
    for (const id of ['rosterEditModal','thresholdEditModal','recordEditModal','addRecordModal',
                       'announcementEditModal','adminAccountEditModal','selfPasswordModal']) {
      setupEditor(byId(id));
    }
  }
  window.AdminUI = { init, closeDanger, refreshParameters, syncFilters };
})();
