const app = document.getElementById('app');
let treeData = [];
let expandedIds = new Set();
let selectedId = null;
let focusedId = null;
let filterQuery = '';
let visibleItems = [];

const iconMap = {
  folder: '📁',
  file: '📄'
};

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
          <div class="brand-mark">SV</div>
          <div>
            <h1>SecureVault Explorer</h1>
            <p>Cyber-secure folder navigation for legal and finance teams.</p>
          </div>
        </div>
        <div class="search-bar">
          <label for="search-input">Search vault</label>
          <input id="search-input" type="search" value="${escapeHtml(filterQuery)}" placeholder="Type to filter folders and files" autocomplete="off" />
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

  const treeRoot = app.querySelector('.tree');
  treeRoot.addEventListener('click', handleTreeClick);
  const searchInput = app.querySelector('#search-input');
  searchInput.addEventListener('input', handleSearchInput);
  const detailsPanel = app.querySelector('.details');
  detailsPanel?.addEventListener('click', handleDetailsClick);

  ensureFocusedItem();
}

function renderTree(items, depth, effectiveExpanded) {
  return items.map(item => {
    const isFolder = item.type === 'folder';
    const isExpanded = effectiveExpanded.has(item.id);
    const matchesFilter = filterQuery.trim() ? itemMatchesFilter(item, filterQuery.trim().toLowerCase()) : true;
    const isSelected = selectedId === item.id;
    const isFocused = focusedId === item.id;

    if (!matchesFilter && !hasMatchingDescendant(item, filterQuery.trim().toLowerCase())) {
      return '';
    }

    visibleItems.push(item.id);

    const folderToggle = isFolder
      ? `<button class="toggle" aria-label="Toggle ${escapeHtml(item.name)}" aria-expanded="${isExpanded}" data-action="toggle" data-id="${item.id}">${isExpanded ? '▾' : '▸'}</button>`
      : `<span class="spacer"></span>`;

    const selectionClass = item.type === 'file' && isSelected ? 'selected' : '';
    const focusClass = isFocused ? 'focused' : '';
    const nameClass = item.type === 'folder' ? 'name folder-name' : 'name file-name';

    return `
      <div class="tree-row ${selectionClass} ${focusClass}" role="treeitem" aria-expanded="${isFolder ? isExpanded : 'false'}" aria-selected="${isSelected}" tabindex="-1" data-id="${item.id}" data-type="${item.type}" style="padding-left: ${16 + depth * 18}px;">
        ${folderToggle}
        <span class="icon">${iconMap[item.type]}</span>
        <span class="${nameClass}">${escapeHtml(item.name)}</span>
        ${item.type === 'file' ? `<span class="meta">${escapeHtml(item.size)}</span>` : ''}
      </div>
      ${isFolder && isExpanded ? `<div class="children">${renderTree(item.children || [], depth + 1, effectiveExpanded)}</div>` : ''}
    `;
  }).join('');
}

function handleTreeClick(event) {
  const row = event.target.closest('.tree-row');
  if (!row) return;
  const itemId = row.dataset.id;
  const itemType = row.dataset.type;
  focusedId = itemId;

  const toggleButton = event.target.closest('[data-action="toggle"]');
  if (toggleButton && itemType === 'folder') {
    toggleFolder(itemId);
    return;
  }

  if (itemType === 'file') {
    selectFile(itemId);
  }
}

function handleSearchInput(event) {
  filterQuery = event.target.value;
  if (!filterQuery.trim()) {
    focusedId = null;
  }
  render();
}

function toggleFolder(itemId) {
  if (expandedIds.has(itemId)) {
    expandedIds.delete(itemId);
  } else {
    expandedIds.add(itemId);
  }
  render();
}

function selectFile(itemId) {
  selectedId = itemId;
  render();
}

function handleKeyboardNavigation(event) {
  if (!visibleItems.length) return;
  const currentIndex = focusedId ? visibleItems.indexOf(focusedId) : -1;

  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      focusItemByIndex(Math.min(currentIndex + 1, visibleItems.length - 1));
      break;
    case 'ArrowUp':
      event.preventDefault();
      focusItemByIndex(Math.max(currentIndex - 1, 0));
      break;
    case 'ArrowRight':
      event.preventDefault();
      if (!focusedId) return;
      const currentItem = findItemById(treeData, focusedId);
      if (currentItem?.type === 'folder') {
        expandedIds.add(currentItem.id);
        render();
      }
      break;
    case 'ArrowLeft':
      event.preventDefault();
      if (!focusedId) return;
      const activeItem = findItemById(treeData, focusedId);
      if (activeItem?.type === 'folder' && expandedIds.has(activeItem.id)) {
        expandedIds.delete(activeItem.id);
        render();
        return;
      }
      const parent = findParentItem(treeData, focusedId);
      if (parent) {
        focusedId = parent.id;
        render();
      }
      break;
    case 'Enter':
      if (!focusedId) return;
      const focusedItem = findItemById(treeData, focusedId);
      if (focusedItem?.type === 'file') {
        selectFile(focusedId);
      } else if (focusedItem?.type === 'folder') {
        toggleFolder(focusedId);
      }
      break;
    default:
      break;
  }
}

function focusItemByIndex(index) {
  if (index < 0 || index >= visibleItems.length) return;
  focusedId = visibleItems[index];
  render();
}

function ensureFocusedItem() {
  if (!focusedId || !visibleItems.includes(focusedId)) {
    focusedId = visibleItems[0] || null;
  }
  if (!focusedId) return;
  const row = app.querySelector(`.tree-row[data-id="${focusedId}"]`);
  if (row) {
    row.focus();
  }
}

function renderDetails(item) {
  const path = getItemPath(treeData, item.id).join(' / ');
  return `
    <div class="detail-card">
      <div class="detail-row detail-path-row">
        <span>Path</span>
        <strong class="path-value"><code>${escapeHtml(path)}</code></strong>
        <button class="copy-path" type="button" data-action="copy-path" data-path="${escapeHtml(path)}">Copy</button>
      </div>
      <div class="detail-row"><span>Name</span><strong>${escapeHtml(item.name)}</strong></div>
      <div class="detail-row"><span>Type</span><strong>${escapeHtml(item.type)}</strong></div>
      <div class="detail-row"><span>Size</span><strong>${escapeHtml(item.size || '—')}</strong></div>
      <div class="detail-row"><span>ID</span><strong>${escapeHtml(item.id)}</strong></div>
    </div>
  `;
}

function renderPlaceholder() {
  return `
    <div class="empty-state">
      <p>Select a file to inspect metadata.</p>
      <p>Use <strong>Arrow</strong> keys to move, <strong>Right</strong> to expand, <strong>Left</strong> to collapse, and <strong>Enter</strong> to select.</p>
    </div>
  `;
}

function handleDetailsClick(event) {
  const button = event.target.closest('[data-action="copy-path"]');
  if (!button) return;
  const path = button.dataset.path || '';
  if (!path) return;

  navigator.clipboard.writeText(path).then(() => {
    const original = button.textContent;
    button.textContent = 'Copied';
    setTimeout(() => { button.textContent = original; }, 1200);
  }).catch(() => {
    button.textContent = 'Copy';
  });
}

function findItemById(items, id) {
  if (!id) return null;
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const result = findItemById(item.children, id);
      if (result) return result;
    }
  }
  return null;
}

function findParentItem(items, childId, parent = null) {
  for (const item of items) {
    if (item.id === childId) return parent;
    if (item.children) {
      const result = findParentItem(item.children, childId, item);
      if (result) return result;
    }
  }
  return null;
}

function getItemPath(items, id, path = []) {
  for (const item of items) {
    const currentPath = [...path, item.name];
    if (item.id === id) return currentPath;
    if (item.children) {
      const result = getItemPath(item.children, id, currentPath);
      if (result.length) return result;
    }
  }
  return [];
}

function itemMatchesFilter(item, query) {
  return item.name.toLowerCase().includes(query);
}

function hasMatchingDescendant(item, query) {
  if (!item.children) return false;
  return item.children.some(child => itemMatchesFilter(child, query) || hasMatchingDescendant(child, query));
}

function collectAutoExpandedIds(items, query, expandedSet) {
  for (const item of items) {
    if (item.children && item.children.some(child => itemMatchesFilter(child, query) || hasMatchingDescendant(child, query))) {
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
