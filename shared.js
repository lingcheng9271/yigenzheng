/**
 * shared.js — 一根针的日常存档 通用工具函数
 * 包含：权限管理组件、文件上传（视频/文档）
 */

/* =========================================================
   权限选择器
   用法：renderPermSelect(id, defaultVal)
   返回 HTML 字符串，放入表单中；
   getPermValue(id) 获取当前选中值 'public' | 'private'
   ========================================================= */
function renderPermSelect(id, defaultVal='public') {
  return `
    <div class="perm-select-wrap" id="${id}-wrap">
      <div class="perm-label">👁 可见权限</div>
      <div class="perm-btns">
        <button type="button" class="perm-btn ${defaultVal==='public'?'active':''}"
          data-val="public" onclick="__setPermBtn('${id}','public')">
          🌍 公开可见
        </button>
        <button type="button" class="perm-btn ${defaultVal==='private'?'active':''}"
          data-val="private" onclick="__setPermBtn('${id}','private')">
          🔒 仅自己可见
        </button>
      </div>
    </div>`;
}

function __setPermBtn(id, val) {
  const wrap = document.getElementById(id+'-wrap');
  if (!wrap) return;
  wrap.querySelectorAll('.perm-btn').forEach(b => b.classList.toggle('active', b.dataset.val === val));
}

function getPermValue(id) {
  const wrap = document.getElementById(id+'-wrap');
  if (!wrap) return 'public';
  const active = wrap.querySelector('.perm-btn.active');
  return active ? active.dataset.val : 'public';
}

/* =========================================================
   文件上传（视频 / 文档）
   用法：renderFileUpload(id, label, accept, icon)
   getUploadedFiles(id) 返回 [{name, type, dataUrl}]
   ========================================================= */
function renderFileUpload(id, label='上传文件', accept='*', icon='📎') {
  const isVideo = accept.includes('video');
  const isDoc   = accept.includes('.pdf') || accept.includes('.doc') || accept.includes('text');
  const multiple = 'multiple';
  return `
    <div class="file-upload-wrap" id="${id}-upload-wrap">
      <div class="fu-label">${icon} ${label}</div>
      <label class="fu-drop-zone" for="${id}-file-input">
        <span class="fu-drop-icon">${isVideo ? '🎬' : '📄'}</span>
        <span class="fu-drop-text">点击选择或拖拽文件到此处</span>
        <span class="fu-drop-hint">${isVideo ? '支持 MP4 · MOV · AVI · WebM' : '支持 PDF · Word · TXT · PPT'}</span>
        <input type="file" id="${id}-file-input" accept="${accept}" ${multiple}
          style="display:none" onchange="__handleFileChange('${id}', event)" />
      </label>
      <div class="fu-list" id="${id}-fu-list"></div>
    </div>`;
}

const __uploadedFiles = {};

function __handleFileChange(id, event) {
  if (!__uploadedFiles[id]) __uploadedFiles[id] = [];
  const files = Array.from(event.target.files);
  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      __uploadedFiles[id].push({ name: file.name, type: file.type, size: file.size, dataUrl: e.target.result });
      __renderFileList(id);
    };
    reader.readAsDataURL(file);
  });
}

function __renderFileList(id) {
  const list = document.getElementById(id + '-fu-list');
  if (!list || !__uploadedFiles[id]) return;
  list.innerHTML = __uploadedFiles[id].map((f, i) => {
    const isVideo = f.type.startsWith('video/');
    const isImg   = f.type.startsWith('image/');
    const sizeMB  = (f.size / 1048576).toFixed(1);
    let preview = '';
    if (isVideo) {
      preview = `<video src="${f.dataUrl}" class="fu-preview-video" controls></video>`;
    } else if (isImg) {
      preview = `<img src="${f.dataUrl}" class="fu-preview-img" />`;
    } else {
      const ext = f.name.split('.').pop().toUpperCase();
      const docIcon = {PDF:'📕',DOC:'📘',DOCX:'📘',TXT:'📄',PPT:'📙',PPTX:'📙',XLS:'📗',XLSX:'📗'}[ext] || '📎';
      preview = `<span class="fu-doc-icon">${docIcon}</span>`;
    }
    return `
      <div class="fu-item" id="${id}-fu-${i}">
        ${preview}
        <div class="fu-item-info">
          <div class="fu-item-name" title="${f.name}">${f.name}</div>
          <div class="fu-item-meta">${sizeMB} MB</div>
        </div>
        <button class="fu-remove-btn" onclick="__removeFile('${id}',${i})" title="移除">✕</button>
      </div>`;
  }).join('');
}

function __removeFile(id, idx) {
  if (__uploadedFiles[id]) {
    __uploadedFiles[id].splice(idx, 1);
    __renderFileList(id);
  }
}

function getUploadedFiles(id) {
  return __uploadedFiles[id] || [];
}

/* =========================================================
   注入公共样式（只注入一次）
   ========================================================= */
(function injectSharedStyles() {
  if (document.getElementById('shared-styles')) return;
  const style = document.createElement('style');
  style.id = 'shared-styles';
  style.textContent = `
    /* --- 权限选择 --- */
    .perm-select-wrap { margin: 10px 0; }
    .perm-label { font-size: 12px; color: var(--text-light); margin-bottom: 6px; font-weight: 600; }
    .perm-btns { display: flex; gap: 8px; flex-wrap: wrap; }
    .perm-btn {
      padding: 6px 16px;
      border-radius: 18px;
      border: 2px solid var(--lavender-200);
      background: rgba(255,255,255,0.85);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      font-family: inherit;
      color: var(--text-mid);
      transition: all 0.2s;
    }
    .perm-btn:hover { background: var(--lavender-100); border-color: var(--lavender-300); }
    .perm-btn.active {
      background: linear-gradient(135deg, var(--lavender-200), var(--blush));
      border-color: var(--lavender-400);
      color: var(--lavender-700, #6d28d9);
    }

    /* --- 权限角标 --- */
    .perm-badge {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: 600;
    }
    .perm-badge.public  { background: #dcfce7; color: #15803d; }
    .perm-badge.private { background: #fef3c7; color: #92400e; }

    /* --- 文件上传 --- */
    .file-upload-wrap { margin: 10px 0; }
    .fu-label { font-size: 12px; color: var(--text-light); margin-bottom: 6px; font-weight: 600; }
    .fu-drop-zone {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 18px 14px;
      border: 2px dashed var(--lavender-300);
      border-radius: 14px;
      background: rgba(243,232,255,0.25);
      cursor: pointer;
      transition: all 0.2s;
      text-align: center;
    }
    .fu-drop-zone:hover { background: rgba(243,232,255,0.55); border-color: var(--lavender-400); }
    .fu-drop-icon { font-size: 28px; }
    .fu-drop-text { font-size: 13px; color: var(--text-mid); font-weight: 600; }
    .fu-drop-hint { font-size: 11px; color: var(--text-light); }
    .fu-list { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; }
    .fu-item {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(255,255,255,0.85);
      border: 1.5px solid var(--lavender-200);
      border-radius: 12px;
      padding: 8px 12px;
      animation: fadeIn 0.3s ease;
    }
    .fu-preview-video { width: 80px; height: 52px; border-radius: 8px; object-fit: cover; background: #000; }
    .fu-preview-img   { width: 52px; height: 52px; border-radius: 8px; object-fit: cover; }
    .fu-doc-icon { font-size: 32px; min-width: 40px; text-align: center; }
    .fu-item-info { flex: 1; min-width: 0; }
    .fu-item-name { font-size: 12px; font-weight: 600; color: var(--text-mid); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .fu-item-meta { font-size: 10px; color: var(--text-light); margin-top: 2px; }
    .fu-remove-btn {
      background: none; border: none;
      color: var(--text-light); cursor: pointer;
      font-size: 14px; transition: color 0.2s; padding: 4px;
    }
    .fu-remove-btn:hover { color: #e879f9; }

    /* --- 附件展示（在已发布内容里显示） --- */
    .attachment-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .attach-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 10px;
      font-size: 11px;
      background: var(--lavender-50, #faf5ff);
      border: 1.5px solid var(--lavender-200);
      color: var(--lavender-600);
      cursor: pointer;
      text-decoration: none;
      transition: all 0.15s;
    }
    .attach-chip:hover { background: var(--lavender-100); }
    .attach-chip video, .attach-chip img { display: none; }
  `;
  document.head.appendChild(style);
})();
