const app = document.getElementById('app');
let treeData = [];
let expandedIds = new Set();
let selectedId = null;
let focusedId = null;
let filterQuery = '';
let visibleItems = [];

// ── Icons ─────────────────────────────────────────────────────────────────────
// Outline SVGs matching the design system file explorer icons.
// folder  : classic tab-top folder outline
// file    : document with folded top-right corner
// lock    : padlock (used for .sig files to signal sensitivity)

const icons = {
  folder: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M1.5 5.5C1.5 4.948 1.948 4.5 2.5 4.5H6.086C6.351 4.5 6.605 4.605 6.793 4.793L7.207 5.207C7.395 5.395 7.649 5.5 7.914 5.5H13.5C14.052 5.5 14.5 5.948 14.5 6.5V12.5C14.5 13.052 14.052 13.5 13.5 13.5H2.5C1.948 13.5 1.5 13.052 1.5 12.5V5.5Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>
  </svg>`,

  file: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M3.5 2.5H9.5L12.5 5.5V13.5C12.5 14.052 12.052 14.5 11.5 14.5H3.5C2.948 14.5 2.5 14.052 2.5 13.5V3.5C2.5 2.948 2.948 2.5 3.5 2.5Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>
    <path d="M9.5 2.5V5.5H12.5" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>
  </svg>`,

  lock: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="2.5" y="7.5" width="11" height="7" rx="1.5" stroke="currentColor" stroke-width="1.25"/>
    <path d="M5 7.5V5.5C5 3.843 6.343 2.5 8 2.5C9.657 2.5 11 3.843 11 5.5V7.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>
    <circle cx="8" cy="11" r="1" fill="currentColor"/>
  </svg>`,
};

// .sig files get the lock icon; everything else uses file or folder
function getIcon(item) {
  if (item.type === 'folder') return icons.folder;
  if (item.name.endsWith('.sig')) return icons.lock;
  return icons.file;
}

// ── Init ──────────────────────────────────────────────────────────────────────

async function init() {
  try {
    const response = await fetch('./data.json');
    treeData = await response.json();
  } catch (error) {
    console.error('Unable to load data.json:', error);
    app.innerHTML = `<div class="error">Failed to load data. Make sure the app is served from a local or static server.</div>`;
    return;
  }

  render();
  document.addEventListener('keydown', handleKeyboardNavigation);
}

// ── Render ────────────────────────────────────────────────────────────────────

function render() {
  const effectiveExpanded = new Set(expandedIds);
  if (filterQuery.trim()) {
    collectAutoExpandedIds(treeData, filterQuery.trim().toLowerCase(), effectiveExpanded);
  }

  visibleItems = [];
  const treeHtml = renderTree(treeData, 0, effectiveExpanded);
  const selectedItem = findItemById(treeData, selectedId);

  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="brand">
          <svg class="brand-logo" width="20" height="22" viewBox="0 0 20 22" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M10 1L18.5 4.5V10C18.5 15 14.5 19.5 10 21C5.5 19.5 1.5 15 1.5 10V4.5L10 1Z" stroke="var(--primary)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
          </svg>
          <h1 class="brand-name">VAULTFS</h1>
        </div>
        <div class="search-bar">
          <label for="search-input" class="visually-hidden">Search vault</label>
          <svg class="search-icon" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" stroke-width="1.5"/>
            <path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <input id="search-input" type="search" value="${escapeHtml(filterQuery)}" placeholder="Search files and folders..." autocomplete="off" />
        </div>
      </header>

      <main class="layout">
        <section class="panel explorer" aria-label="File explorer">
          <div class="panel-title">Vault Tree</div>
          <div class="tree" role="tree" tabindex="0">
            ${treeHtml}
          </div>
        </section>

        <aside class="panel details" aria-label="File properties">
          <div class="panel-title">Properties</div>
          ${selectedItem ? renderDetails(selectedItem) : renderPlaceholder()}
        </aside>
      </main>
    </div>
  `;

  app.querySelector('.tree').addEventListener('click', handleTreeClick);
  app.querySelector('#search-input').addEventListener('input', handleSearchInput);
  app.querySelector('.details')?.addEventListener('click', handleDetailsClick);

  ensureFocusedItem();
}

function renderTree(items, depth, effectiveExpanded) {
  return items.map(item => {
    const isFolder = item.type === 'folder';
    const isExpanded = effectiveExpanded.has(item.id);
    const isSelected = selectedId === item.id;
    const isFocused = focusedId === item.id;

    const matchesFilter = filterQuery.trim()
      ? itemMatchesFilter(item, filterQuery.trim().toLowerCase())
      : true;

    if (!matchesFilter && !hasMatchingDescendant(item, filterQuery.trim().toLowerCase())) {
      return '';
    }

    visibleItems.push(item.id);

    const toggle = isFolder
      ? `<button class="toggle" aria-label="${isExpanded ? 'Collapse' : 'Expand'} ${escapeHtml(item.name)}" aria-expanded="${isExpanded}" data-action="toggle" data-id="${item.id}">
           <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
             <path d="${isExpanded ? 'M2 3.5L5 6.5L8 3.5' : 'M3.5 2L6.5 5L3.5 8'}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
           </svg>
         </button>`
      : `<span class="spacer"></span>`;

    const classes = [
      'tree-row',
      isSelected ? 'selected' : '',
      isFocused  ? 'focused'  : '',
    ].filter(Boolean).join(' ');

    const nameClass = isFolder ? 'name folder-name' : 'name file-name';
    const meta = isFolder
      ? `<span class="meta dir-badge">DIR</span>`
      : `<span class="meta">${escapeHtml(item.size)}</span>`;

    return `
      <div class="${classes}" role="treeitem" aria-expanded="${isFolder ? isExpanded : undefined}" aria-selected="${isSelected}" tabindex="-1" data-id="${item.id}" data-type="${item.type}" style="padding-left:${16 + depth * 18}px">
        ${toggle}
        <span class="icon">${getIcon(item)}</span>
        <span class="${nameClass}">${escapeHtml(item.name)}</span>
        ${meta}
      </div>
      ${isFolder && isExpanded ? `<div class="children">${renderTree(item.children || [], depth + 1, effectiveExpanded)}</div>` : ''}
    `;
  }).join('');
}

// ── Event handlers ────────────────────────────────────────────────────────────

function handleTreeClick(event) {
  const row = event.target.closest('.tree-row');
  if (!row) return;
  const { id: itemId, type: itemType } = row.dataset;
  focusedId = itemId;

  if (itemType === 'folder') {
    toggleFolder(itemId);
  } else if (itemType === 'file') {
    selectFile(itemId);
  }
}

function handleSearchInput(event) {
  filterQuery = event.target.value;
  if (!filterQuery.trim()) focusedId = null;
  render();
}

function toggleFolder(itemId) {
  expandedIds.has(itemId) ? expandedIds.delete(itemId) : expandedIds.add(itemId);
  render();
}

function selectFile(itemId) {
  selectedId = itemId;
  render();
}

function handleKeyboardNavigation(event) {
  if (!visibleItems.length) return;
  const idx = focusedId ? visibleItems.indexOf(focusedId) : -1;

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      focusItemByIndex(Math.min(idx + 1, visibleItems.length - 1));
      break;
    case 'ArrowUp':
      event.preventDefault();
      focusItemByIndex(Math.max(idx - 1, 0));
      break;
    case 'ArrowRight': {
      event.preventDefault();
      if (!focusedId) return;
      const item = findItemById(treeData, focusedId);
      if (item?.type === 'folder' && !expandedIds.has(item.id)) {
        expandedIds.add(item.id);
        render();
      }
      break;
    }
    case 'ArrowLeft': {
      event.preventDefault();
      if (!focusedId) return;
      const item = findItemById(treeData, focusedId);
      if (item?.type === 'folder' && expandedIds.has(item.id)) {
        expandedIds.delete(item.id);
        render();
        return;
      }
      const parent = findParentItem(treeData, focusedId);
      if (parent) { focusedId = parent.id; render(); }
      break;
    }
    case 'Enter': {
      if (!focusedId) return;
      const item = findItemById(treeData, focusedId);
      if (item?.type === 'file') selectFile(focusedId);
      else if (item?.type === 'folder') toggleFolder(focusedId);
      break;
    }
  }
}

function focusItemByIndex(index) {
  if (index < 0 || index >= visibleItems.length) return;
  focusedId = visibleItems[index];
  render();
}

function ensureFocusedItem() {
  // Only initialise focus on first load — never reset during filter/expand
  if (!focusedId) focusedId = visibleItems[0] || null;
  if (!focusedId) return;
  app.querySelector(`.tree-row[data-id="${focusedId}"]`)?.focus({ preventScroll: false });
}

// ── Detail panel ──────────────────────────────────────────────────────────────

function renderDetails(item) {
  const pathParts = getItemPath(treeData, item.id);
  const fullPath = pathParts.join(' / ');
  const ext = item.name.includes('.') ? item.name.split('.').pop().toUpperCase() : '—';

  return `
    <div class="detail-card">

      <div class="detail-header">
        <span class="detail-file-icon">${getIcon(item)}</span>
        <div class="detail-header-text">
          <p class="detail-filename">${escapeHtml(item.name)}</p>
          <p class="detail-type-badge">${escapeHtml(item.type === 'folder' ? 'Directory' : ext + ' file')}</p>
        </div>
      </div>

      <div class="detail-divider"></div>

      <div class="detail-rows">
        <div class="detail-row">
          <span class="detail-label">Size</span>
          <span class="detail-value">${escapeHtml(item.size || '—')}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">ID</span>
          <span class="detail-value detail-mono">${escapeHtml(item.id)}</span>
        </div>
      </div>

      <div class="detail-divider"></div>

      <div class="detail-path-block">
        <div class="detail-path-label">
          <span class="detail-label">Path</span>
          <button class="copy-path" type="button" data-action="copy-path" data-path="${escapeHtml(fullPath)}">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
              <path d="M10.5 5.5V3.5C10.5 2.948 10.052 2.5 9.5 2.5H2.5C1.948 2.5 1.5 2.948 1.5 3.5V10.5C1.5 11.052 1.948 11.5 2.5 11.5H5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            Copy
          </button>
        </div>
        <code class="detail-path-value">${escapeHtml(fullPath)}</code>
      </div>

    </div>
  `;
}

function renderPlaceholder() {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="6" y="5" width="14" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/>
          <path d="M20 5V11H26" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M20 5L26 11V27C26 27.552 25.552 28 25 28H7C6.448 28 6 27.552 6 27V7C6 5.895 6.895 5 8 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <p class="empty-state-title">No file selected</p>
      <p class="empty-state-hint">Click any file in the tree to inspect its metadata.</p>
      <div class="empty-state-keys">
        <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
        <span><kbd>→</kbd><kbd>←</kbd> Expand / Collapse</span>
        <span><kbd>Enter</kbd> Select</span>
      </div>
    </div>
  `;
}

function handleDetailsClick(event) {
  const button = event.target.closest('[data-action="copy-path"]');
  if (!button) return;
  const path = button.dataset.path || '';
  navigator.clipboard.writeText(path).then(() => {
    const orig = button.textContent;
    button.textContent = 'Copied!';
    setTimeout(() => { button.textContent = orig; }, 1200);
  });
}

// ── Tree utilities ────────────────────────────────────────────────────────────

function findItemById(items, id) {
  if (!id) return null;
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findItemById(item.children, id);
      if (found) return found;
    }
  }
  return null;
}

function findParentItem(items, childId, parent = null) {
  for (const item of items) {
    if (item.id === childId) return parent;
    if (item.children) {
      const found = findParentItem(item.children, childId, item);
      if (found) return found;
    }
  }
  return null;
}

function getItemPath(items, id, path = []) {
  for (const item of items) {
    const curr = [...path, item.name];
    if (item.id === id) return curr;
    if (item.children) {
      const found = getItemPath(item.children, id, curr);
      if (found.length) return found;
    }
  }
  return [];
}

function itemMatchesFilter(item, query) {
  return item.name.toLowerCase().includes(query);
}

function hasMatchingDescendant(item, query) {
  return item.children?.some(c => itemMatchesFilter(c, query) || hasMatchingDescendant(c, query)) ?? false;
}

function collectAutoExpandedIds(items, query, expandedSet) {
  for (const item of items) {
    if (item.children?.some(c => itemMatchesFilter(c, query) || hasMatchingDescendant(c, query))) {
      expandedSet.add(item.id);
      collectAutoExpandedIds(item.children, query, expandedSet);
    }
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

init();
