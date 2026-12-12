window.StudentPortal = {
  init() {
    const searchInput = document.getElementById('studentIdInput');
    const searchForm = document.getElementById('studentLookupForm');
    if (searchInput && !searchForm) {
      searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.doSearch();
      });
    }
    this.renderActiveAnnouncements();
    window.FitnessStore.subscribe(() => this.renderActiveAnnouncements());
  },
  renderActiveAnnouncements() {
    const e = window.SafeUI.escape.bind(window.SafeUI);
    const allAnnouncements = window.FitnessStore.getAnnouncements() || [];
    const today = new Date().toISOString().slice(0, 10);
    const activeList = allAnnouncements.filter(ann => {
      const start = ann.startDate || '2000-01-01';
      const end = ann.endDate || '2099-12-31';
      const isPublished = ann.isPublished !== false;
      return isPublished && start <= today && today <= end;
    });
    activeList.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
    const modalBody = document.getElementById('studentAnnouncementsModalBody');
    if (modalBody) {
      if (activeList.length === 0) {
        modalBody.innerHTML = `<div class="text-center py-12 text-slate-400 font-bold">\u76ee\u524d\u66ab\u7121\u4efb\u4f55\u516c\u544a\u8cc7\u8a0a</div>`;
      } else {
        const badgeColors = {
          '\u91cd\u8981\u901a\u77e5': 'bg-rose-100 text-rose-800 border-rose-200',
          '\u88dc\u6e2c\u516c\u544a': 'bg-indigo-100 text-indigo-800 border-indigo-200',
          '\u7533\u8fa6\u63d0\u9192': 'bg-amber-100 text-amber-800 border-amber-200',
          '\u8ab2\u7a0b\u8cc7\u8a0a': 'bg-emerald-100 text-emerald-800 border-emerald-200'
        };
        const rowsHTML = activeList.map(ann => {
          const badgeClass = badgeColors[ann.category] || 'bg-blue-100 text-blue-800 border-blue-200';
          const isPinnedCard = ann.isPinned;
          const annId = window.SafeUI.domId(ann.id);
          if (!annId) return '';
          return `
            <tr role="button" tabindex="0" class="hover:bg-blue-50/50 transition-colors cursor-pointer ${isPinnedCard ? 'bg-amber-50/40 font-bold' : ''}" onclick="StudentPortal.toggleAnnouncementDetail('${annId}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();StudentPortal.toggleAnnouncementDetail('${annId}')}">
              <td class="py-3.5 px-4 font-mono text-sm text-slate-600 font-semibold whitespace-nowrap align-top">
                ${e(ann.startDate || ann.createdAt?.slice(0, 10) || '')}
              </td>
              <td class="py-3.5 px-3 text-center whitespace-nowrap align-top">
                <span class="text-[13px] font-extrabold px-2.5 py-1 rounded-md border ${badgeClass}">
                  ${e(ann.category || '\u91cd\u8981\u901a\u77e5')}
                </span>
              </td>
              <td class="py-3.5 px-4 text-slate-900 font-bold text-[15px] leading-relaxed align-top">
                <div class="flex items-center gap-1.5 flex-wrap">
                  ${isPinnedCard ? `<span class="bg-rose-100 text-rose-800 border border-rose-200 text-[11px] font-black px-1.5 py-0.5 rounded shrink-0">\ud83d\udccc \u7f6e\u9802</span>` : ''}
                  <span>${e(ann.title)}</span>
                </div>
              </td>
              <td class="py-3.5 px-3 text-center font-bold text-xs text-blue-600 hover:text-blue-800 whitespace-nowrap align-top">
                <span id="annBtn_${annId}">\u89c0\u770b \u25be</span>
              </td>
            </tr>
            <tr id="annDetail_${annId}" class="hidden bg-slate-50/90 border-b border-slate-200">
              <td colspan="4" class="p-4 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium whitespace-pre-line border-t border-slate-200">
                <div class="font-bold text-slate-900 mb-1.5 flex items-center justify-between flex-wrap gap-2">
                  <span class="text-blue-900">\ud83d\udccc \u516c\u544a\u8a73\u7d30\u8aaa\u660e\u5167\u5bb9\uff1a</span>
                  <span class="text-xs font-mono text-slate-500 font-normal">(\u520a\u767b\u8d77\u8a16\u6642\u9593\uff1a${e(ann.startDate)} ~ ${e(ann.endDate)})</span>
                </div>
                <div class="p-3.5 bg-white rounded-xl border border-slate-200 text-slate-800 font-medium shadow-2xs">
                  ${e(ann.content || '\u7121\u8a73\u7d30\u8aaa\u660e')}
                </div>
              </td>
            </tr>
          `;
        }).join('');
        modalBody.innerHTML = `
          <div class="overflow-x-auto rounded-xl border border-slate-200 shadow-2xs">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="border-b border-slate-200 text-sm font-extrabold text-slate-700 bg-slate-100/90">
                  <th class="py-3 px-4 w-28 shrink-0">\u65e5\u671f</th>
                  <th class="py-3 px-3 w-28 text-center shrink-0">\u5206\u985e</th>
                  <th class="py-3 px-4">\u516c\u544a\u6a19\u984c</th>
                  <th class="py-3 px-3 w-20 text-center shrink-0">\u8a73\u60c5</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${rowsHTML}
              </tbody>
            </table>
          </div>
        `;
      }
    }
  },
  toggleAnnouncementDetail(id) {
    const detailRow = document.getElementById(`annDetail_${id}`);
    const btnSpan = document.getElementById(`annBtn_${id}`);
    if (detailRow) {
      if (detailRow.classList.contains('hidden')) {
        detailRow.classList.remove('hidden');
        if (btnSpan) btnSpan.textContent = '\u6536\u8d77 \u25b4';
      } else {
        detailRow.classList.add('hidden');
        if (btnSpan) btnSpan.textContent = '\u89c0\u770b \u25be';
      }
    }
  },
  openAnnouncementsModal() {
    this.renderActiveAnnouncements();
    const modal = document.getElementById('studentAnnouncementsModal');
    if (modal) modal.classList.remove('hidden');
  },
  closeAnnouncementsModal() {
    const modal = document.getElementById('studentAnnouncementsModal');
    if (modal) modal.classList.add('hidden');
  },
  clearSearch() {
    const input = document.getElementById('studentIdInput');
    if (input) {
      input.value = '';
      input.focus();
    }
    const resultContainer = document.getElementById('studentQueryResult');
    const emptyNotice = document.getElementById('studentQueryEmpty');
    this.chartObserver?.disconnect();
    if (resultContainer) {
      resultContainer.replaceChildren();
      resultContainer.classList.add('hidden');
    }
    if (emptyNotice) {
      emptyNotice.classList.remove('hidden');
      emptyNotice.innerHTML = `
        <div class="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl mx-auto flex items-center justify-center mb-3">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
        </div>
        <h3 class="text-base font-bold text-slate-800 mb-1.5">\u8acb\u8f38\u5165\u5b78\u865f\u67e5\u8a62</h3>
        <p class="text-sm text-slate-600 font-normal max-w-md mx-auto leading-relaxed">
          \ud83d\udccc \u672c\u7cfb\u7d71\u76ee\u524d\u50c5\u958b\u653e\u7576\u5b78\u671f\u300c\u4e09\u3001\u56db\u5e74\u7d1a\u5b78\u751f\u300d\u67e5\u8a62\u9ad4\u9069\u80fd\u8207\u7562\u696d\u9580\u6abb\u8cc7\u6599\uff1b\u5982\u6709\u76f8\u95dc\u7591\u554f\uff0c\u8acb\u6d3d\u5b78\u52d9\u8655\u9ad4\u80b2\u53ca\u6d3b\u52d5\u7d44(\u5206\u6a5f\uff1a2213)\u3002
        </p>
      `;
    }
  },
  maskStudentName(name) {
    if (!name || typeof name !== 'string') return '';
    const str = name.trim();
    if (str.length <= 1) return str;
    if (str.length === 2) return str[0] + '\u3007';
    if (str.length === 3) return str[0] + '\u3007' + str[2];
    return str[0] + '\u3007' + str.slice(2);
  },
  async doSearch() {
    const input = document.getElementById('studentIdInput');
    const rawQuery = input ? input.value.trim() : '';
    const query = window.SafeUI.studentId(rawQuery);
    const resultContainer = document.getElementById('studentQueryResult');
    const emptyNotice = document.getElementById('studentQueryEmpty');
    if (!rawQuery) {
      this.showToast('\u8acb\u8f38\u5165\u5b78\u865f\u9032\u884c\u67e5\u8a62', 'warning');
      return;
    }
    if (!query) {
      this.showToast('\u5b78\u865f\u50c5\u80fd\u8f38\u5165 6 \u81f3 12 \u78bc\u6578\u5b57', 'warning');
      return;
    }
    const searchButton = document.querySelector('[data-student-search-button]');
    if (searchButton) {
      searchButton.disabled = true;
      searchButton.setAttribute('aria-busy', 'true');
    }
    let student = window.AdminPortal?.isAdminLoggedIn
      ? window.FitnessStore.getStudentById(query)
      : null;
    let lookupRecords = student ? window.FitnessStore.getFitnessRecords(query) : [];
    if (!student) {
      const lookup = await window.FitnessFirebase.loadStudentLookup(query);
      student = lookup?.student || null;
      lookupRecords = Array.isArray(lookup?.records) ? lookup.records : [];
    }
    if (searchButton) {
      searchButton.disabled = false;
      searchButton.removeAttribute('aria-busy');
    }
    if (!student) {
      this.chartObserver?.disconnect();
      resultContainer.replaceChildren();
      resultContainer.classList.add('hidden');
      emptyNotice.classList.remove('hidden');
      emptyNotice.innerHTML = `
        <div class="p-8 text-center bg-rose-50 border border-rose-200 rounded-lg">
          <div class="w-12 h-12 bg-white text-rose-500 rounded-full border border-rose-200 mx-auto flex items-center justify-center mb-3">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </div>
          <h3 class="text-base font-bold text-slate-900 mb-1.5">\u67e5\u7121\u5b78\u865f [${window.SafeUI.escape(query)}] \u4e4b\u9ad4\u9069\u80fd\u6aa2\u6e2c\u7d00\u9304</h3>
          <p class="text-sm text-slate-600 font-normal max-w-md mx-auto">
            \ud83d\udccc \u672c\u7cfb\u7d71\u76ee\u524d\u50c5\u958b\u653e\u7576\u5b78\u671f\u300c\u4e09\u3001\u56db\u5e74\u7d1a\u5b78\u751f\u300d\u67e5\u8a62\u9ad4\u9069\u80fd\u8207\u7562\u696d\u9580\u6abb\u8cc7\u6599\uff1b\u5982\u6709\u76f8\u95dc\u7591\u554f\uff0c\u8acb\u6d3d\u5b78\u52d9\u8655\u9ad4\u80b2\u53ca\u6d3b\u52d5\u7d44(\u5206\u6a5f\uff1a2213)\u3002
          </p>
        </div>
      `;
      return;
    }
    emptyNotice.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    this.renderResultCard(student, lookupRecords);
  },
  renderResultCard(student, lookupRecords = null) {
    const e = window.SafeUI.escape.bind(window.SafeUI);
    const store = window.FitnessStore;
    const required = Number(store.settings.requiredPassCount) || 2;
    const passed = student.status === '\u901a\u904e';
    const count = Math.max(0, Number(student.passCount) || 0);
    const remaining = Math.max(0, required - count);
    const percent = passed ? 100 : Math.min(100, Math.round(count / required * 100));
    const year = student.enrollYear || store.getEnrollYearFromStudentId(student.studentId);
    const records = lookupRecords ?? store.getFitnessRecords(student.studentId);
    const metrics = [
      ['standingLongJump', '\u7acb\u5b9a\u8df3\u9060 (cm)'], ['sitAndReach', '\u5750\u59ff\u9ad4\u524d\u5f4e (cm)'],
      ['sitUps', '\u4ef0\u81e5\u8d77\u5750 (\u6b21/\u5206)'], ['cardio', '\u5fc3\u80ba\u8010\u529b\u767b\u968e']
    ];
    const termKey = value => String(value ?? '').trim().replace(/^(\d{2,3})[-/]([12])$/, '$1$2');
    const terms = new Map();
    for (const [key, flag] of Object.entries(student.semesters || {})) {
      if (Number(flag) === 1) terms.set(termKey(key), { result: '\u5df2\u901a\u904e' });
    }
    for (const record of records) {
      const term = termKey(record.semester);
      if (!term) continue;
      const status = record.status || record.testResult;
      let result = '\u5c1a\u7121\u7d50\u679c';
      if (['\u5408\u683c', '\u4e0d\u5408\u683c', '\u7f3a\u6e2c'].includes(status)) result = status;
      else if (status === '\u514d\u6e2c' || record.isPassed === true) result = '\u5df2\u901a\u904e';
      else if (record.isPassed === false) result = '\u4e0d\u5408\u683c';
      terms.set(term, { result, scores: record.scores });
    }
    const rows = Array.from(terms, ([term, data]) => ({ term, ...data }))
      .sort((a, b) => b.term.localeCompare(a.term, 'zh-TW', { numeric: true }));
    const badge = result => {
      const color = result === '\u4e0d\u5408\u683c' ? 'fail' : ['\u5408\u683c', '\u5df2\u901a\u904e'].includes(result) ? 'pass' : 'neutral';
      return `<span class="fit-badge ${color}">${result}</span>`;
    };
    const score = (row, key) => {
      if (row.result === '\u7f3a\u6e2c') return '';
      return String(row.scores?.[key] ?? '').replace(/^\u767b\u968e[:\uff1a]/, '').trim();
    };
    const message = passed ? '\u5df2\u9054\u6210\u7562\u696d\u9580\u6abb' : remaining ? `\u5c1a\u9700 ${remaining} \u6b21\u5373\u53ef\u9054\u6210\u9580\u6abb` : '\u6b21\u6578\u5df2\u9054\u6a19\uff0c\u8acb\u78ba\u8a8d\u9580\u6abb\u72c0\u614b';
    const container = document.getElementById('studentQueryResult');
    container.innerHTML = `
      <div class="fit-dashboard">
        <section class="fit-summary fit-panel">
          <div>
            <h3>${e(this.maskStudentName(student.name))}</h3>
            <dl>${[['\u5b78\u865f', student.studentId], ['\u73ed\u7d1a', student.className], ['\u5165\u5b78\u5e74\u5ea6', year]].map(([k,v]) =>
              `<dt>${k}</dt><dd>${e(v || '\u2014')}</dd>`).join('')}</dl>
          </div>
          <div class="fit-progress" style="--progress:${percent}%;--accent:${passed ? '#059669' : '#2563eb'}">
            <div class="fit-ring"><strong>${percent}%</strong></div>
            <div><h3>\u7562\u696d\u9580\u6abb\u9032\u5ea6</h3>${passed && remaining ? '\u5df2\u6838\u5b9a\u901a\u904e' : `\u5df2\u901a\u904e ${count} / ${required} \u6b21`}</div>
          </div>
          <div class="fit-note ${passed ? 'done' : ''}" role="status">
            <strong>${message}</strong>
            ${passed ? '' : remaining ? '<button type="button">\u67e5\u770b\u88dc\u6e2c\u516c\u544a \u2192</button>' : '\u8acb\u6d3d\u9ad4\u80b2\u53ca\u6d3b\u52d5\u7d44\uff08\u5206\u6a5f 2213\uff09'}
          </div>
        </section>
        <section class="fit-panel"><h3>\u6b77\u5b78\u671f\u6aa2\u6e2c\u7d50\u679c</h3>
          <ol class="fit-history">${rows.map(r => `<li>${e(r.term.replace(/^(\d{2,3})([12])$/, '$1 \u5b78\u5e74\u5ea6\u7b2c $2 \u5b78\u671f'))}${badge(r.result)}</li>`).join('')}</ol>
          ${rows.length ? '' : '\u76ee\u524d\u5c1a\u7121\u6aa2\u6e2c\u7d00\u9304'}
        </section>
        <section class="fit-panel">
          <div class="fit-head">
            <h3>\u6210\u7e3e\u8da8\u52e2</h3>
            <div class="fixed-select">
              <label for="trendMetric">\u6aa2\u6e2c\u9805\u76ee</label>
              <select id="trendMetric">${metrics.map(([key,name]) => `<option value="${key}">${name}</option>`).join('')}</select>
            </div>
          </div>
          <div class="fit-chart" aria-live="polite"></div>
        </section>
        <details class="fit-panel"><summary>\u6b77\u5b78\u671f\u6aa2\u6e2c\u6210\u7e3e\u660e\u7d30</summary>
          <div style="overflow-x:auto"><table><thead><tr><th>\u5b78\u671f</th>${metrics.map(([,name]) => `<th>${name}</th>`).join('')}<th>\u7d50\u679c</th></tr></thead>
          <tbody>${rows.map(r => `<tr><th>${e(r.term)}</th>${metrics.map(([key]) => `<td>${e(score(r,key) || '\u2014')}</td>`).join('')}<td>${badge(r.result)}</td></tr>`).join('')}</tbody></table></div>
          ${rows.length ? '' : '\u76ee\u524d\u5c1a\u7121\u6aa2\u6e2c\u7d00\u9304'}
        </details>
        ${passed ? '' : '<details class="fit-panel"><summary>\u5982\u4f55\u9054\u6210\u7562\u696d\u9580\u6abb\uff1f</summary>\u6bcf\u5b78\u671f\u53ef\u5831\u540d\u5168\u6821\u9ad4\u9069\u80fd\u6aa2\u6e2c\u3002\u4fee\u7562\u9ad4\u9069\u80fd\u88dc\u6551\u8ab2\u7a0b\u4e14\u6210\u7e3e\u53ca\u683c\uff0c\u4e5f\u53ef\u7533\u8acb\u8a8d\u5217\u3002\u5176\u4ed6\u8cc7\u683c\u8207\u6210\u7e3e\u7591\u554f\u8acb\u6d3d\u9ad4\u80b2\u53ca\u6d3b\u52d5\u7d44\uff08\u5206\u6a5f 2213\uff09\u3002</details>'}
      </div>`;
    container.querySelector('.fit-note button')?.addEventListener('click', () => {
      window.App.switchTab('announcements');
      this.clearAnnouncementSearch();
      this.filterAnnouncementCategory('\u88dc\u6e2c\u516c\u544a');
    });
    const select = container.querySelector('select');
    const chart = container.querySelector('.fit-chart');
    const draw = () => {
      const points = rows.slice().reverse().map(r => ({
        term: r.term.replace(/^(\d{2,3})([12])$/, '$1-$2'), value: score(r, select.value)
      })).filter(p => p.value && Number.isFinite(Number(p.value)));
      if (!points.length) {
        chart.textContent = '\u6b64\u9805\u76ee\u5c1a\u7121\u6210\u7e3e';
        return;
      }
      const values = points.map(p => Number(p.value));
      const min = Math.min(...values);
      const range = Math.max(...values) - min;
      const width = Math.max(220, chart.clientWidth, points.length * 72);
      const coords = points.map((p,i) => ({
        x: points.length === 1 ? width/2 : 38 + i * (width - 76) / (points.length - 1),
        y: range ? 125 - (Number(p.value) - min) / range * 88 : 82
      }));
      chart.innerHTML = `<svg width="${width}" height="176" viewBox="0 0 ${width} 176" role="img" aria-label="${e(points.map(p=>p.term+' \u5b78\u671f '+p.value).join('\uff0c'))}">
        ${[37,81,125].map(y=>`<path d="M0 ${y} H${width}" stroke="#dbe5f3" stroke-dasharray="4 4"/>`).join('')}
        <polyline points="${coords.map(p=>p.x+','+p.y).join(' ')}" fill="none" stroke="#2563eb" stroke-width="3"/>
        ${coords.map(({x,y},i)=>`<circle cx="${x}" cy="${y}" r="5" fill="white" stroke="#2563eb" stroke-width="3"/>
          <text x="${x}" y="${y-13}">${e(points[i].value)}</text><text x="${x}" y="161">${e(points[i].term)}</text>`).join('')}
      </svg>`;
      chart.scrollLeft = chart.scrollWidth;
    };
    select.addEventListener('change', draw);
    this.chartObserver?.disconnect();
    this.chartObserver = new ResizeObserver(draw);
    this.chartObserver.observe(chart);
    draw();
  },
  showToast(msg, type = 'info') {
    if (window.App && window.App.showToast) window.App.showToast(msg, type);
    else alert(msg);
  },
  activeAnnouncementCategory: 'ALL',
  announcementSearchKeyword: '',
  filterAnnouncementCategory(cat) {
    this.activeAnnouncementCategory = cat;
    document.querySelectorAll('.ann-cat-pill').forEach(btn => {
      if (btn.getAttribute('data-ann-cat') === cat) {
        btn.className = 'ann-cat-pill active px-4 py-2 rounded-xl text-sm font-extrabold bg-blue-600 text-white shadow-2xs transition-all cursor-pointer whitespace-nowrap';
      } else {
        btn.className = 'ann-cat-pill px-4 py-2 rounded-xl text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all cursor-pointer whitespace-nowrap';
      }
    });
    this.renderAnnouncementsPage();
  },
  handleAnnouncementSearch() {
    const input = document.getElementById('announcementSearchInput');
    const clearBtn = document.getElementById('announcementSearchClearBtn');
    if (input) {
      this.announcementSearchKeyword = input.value.trim().toLowerCase();
      if (clearBtn) {
        if (input.value.length > 0) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
      }
    }
    this.renderAnnouncementsPage();
  },
  clearAnnouncementSearch() {
    const input = document.getElementById('announcementSearchInput');
    const clearBtn = document.getElementById('announcementSearchClearBtn');
    if (input) input.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    this.announcementSearchKeyword = '';
    this.renderAnnouncementsPage();
  },
  renderAnnouncementsPage() {
    const e = window.SafeUI.escape.bind(window.SafeUI);
    const container = document.getElementById('announcementsPageTableContainer');
    if (!container) return;
    const allAnnouncements = window.FitnessStore.getAnnouncements() || [];
    const today = new Date().toISOString().slice(0, 10);
    let list = allAnnouncements.filter(ann => {
      const start = ann.startDate || '2000-01-01';
      const end = ann.endDate || '2099-12-31';
      const isPublished = ann.isPublished !== false;
      return isPublished && start <= today && today <= end;
    });
    if (this.activeAnnouncementCategory !== 'ALL') {
      list = list.filter(ann => ann.category === this.activeAnnouncementCategory);
    }
    if (this.announcementSearchKeyword) {
      const kw = this.announcementSearchKeyword;
      list = list.filter(ann => (ann.title || '').toLowerCase().includes(kw) || (ann.content || '').toLowerCase().includes(kw));
    }
    list.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
    if (list.length === 0) {
      container.innerHTML = `<div class="bg-slate-50 rounded-xl border border-slate-200 border-dashed p-10 text-center text-slate-400 font-bold">\u7121\u7b26\u5408\u689d\u4ef6\u4e4b\u6700\u65b0\u516c\u544a\u4e8b\u9805</div>`;
      return;
    }
    const badgeColors = {
      '\u91cd\u8981\u901a\u77e5': 'bg-rose-50 text-rose-700 border-rose-200',
      '\u88dc\u6e2c\u516c\u544a': 'bg-blue-50 text-blue-700 border-blue-200',
      '\u7533\u8fa6\u63d0\u9192': 'bg-amber-50 text-amber-800 border-amber-200',
      '\u8ab2\u7a0b\u8cc7\u8a0a': 'bg-emerald-50 text-emerald-800 border-emerald-200'
    };
    const rowsHTML = list.map(ann => {
      const badgeClass = badgeColors[ann.category] || 'bg-slate-100 text-slate-700 border-slate-200';
      const isPinnedCard = ann.isPinned;
      const annId = window.SafeUI.domId(ann.id);
      if (!annId) return '';
      return `
        <tr role="button" tabindex="0" class="hover:bg-slate-50/80 transition-colors cursor-pointer ${isPinnedCard ? 'bg-amber-50/30' : ''}" onclick="StudentPortal.toggleAnnouncementDetail('${annId}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();StudentPortal.toggleAnnouncementDetail('${annId}')}">
          <td class="py-4 px-5 font-mono text-sm text-slate-600 font-semibold whitespace-nowrap align-top">
            ${e(ann.startDate || ann.createdAt?.slice(0, 10) || '')}
          </td>
          <td class="py-4 px-4 text-center whitespace-nowrap align-top">
            <span class="text-[13px] font-extrabold px-3 py-1 rounded-md border ${badgeClass}">
              ${e(ann.category || '\u91cd\u8981\u901a\u77e5')}
            </span>
          </td>
          <td class="py-4 px-5 text-slate-900 font-bold text-[15px] leading-relaxed align-top">
            <div class="flex items-center gap-2 flex-wrap">
              ${isPinnedCard ? `<span class="bg-rose-600 text-white text-[11px] font-black px-2 py-0.5 rounded-md shadow-2xs shrink-0 tracking-wider">\u7f6e\u9802</span>` : ''}
              <span class="hover:text-blue-600 transition-colors">${e(ann.title)}</span>
            </div>
          </td>
        </tr>
        <tr id="annDetail_${annId}" class="hidden bg-slate-50 border-b border-slate-200">
          <td colspan="3" class="p-5 text-sm text-slate-700 leading-relaxed font-medium border-t border-slate-200">
            <div class="font-extrabold text-slate-900 mb-2 flex items-center justify-between flex-wrap gap-2">
              <span class="text-blue-900 text-base">\ud83d\udccc \u516c\u544a\u8a73\u7d30\u8aaa\u660e\u5167\u5bb9\uff1a</span>
              <span class="text-xs font-mono text-slate-500 font-normal">(\u520a\u767b\u8d77\u8a16\u6642\u9593\uff1a${e(ann.startDate)} ~ ${e(ann.endDate)})</span>
            </div>
            <div class="p-4 bg-white rounded-xl border border-slate-200 text-slate-800 font-medium shadow-2xs leading-relaxed whitespace-pre-line">${e((ann.content || '\u7121\u8a73\u7d30\u8aaa\u660e').trim())}</div>
          </td>
        </tr>
      `;
    }).join('');
    container.innerHTML = `
      <div class="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-slate-200 text-sm font-extrabold text-slate-700 bg-slate-50">
              <th class="py-3.5 px-5 w-32 shrink-0">\u65e5\u671f</th>
              <th class="py-3.5 px-4 w-36 text-center shrink-0">\u5206\u985e</th>
              <th class="py-3.5 px-5">\u6a19\u984c</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${rowsHTML}
          </tbody>
        </table>
      </div>
    `;
  },
  toggleAnnouncementDetail(id) {
    const targetRow = document.getElementById(`annDetail_${id}`);
    if (!targetRow) return;
    const isCurrentlyHidden = targetRow.classList.contains('hidden');
    document.querySelectorAll('[id^="annDetail_"]').forEach(el => el.classList.add('hidden'));
    if (isCurrentlyHidden) {
      targetRow.classList.remove('hidden');
    }
  }
};
document.addEventListener('DOMContentLoaded', () => {
  window.StudentPortal.init();
});
