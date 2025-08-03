// COC跑团AI系统 - UI通用函数
// 创建时间: 2025-08-03
// 功能: 提供通用的UI操作函数

// ==================== 页面导航 ====================

/**
 * 显示指定页面部分
 * @param {string} sectionId - 要显示的部分ID
 */
function showSection(sectionId) {
    // 隐藏所有部分
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
    
    // 显示指定部分
    const targetSection = document.getElementById(`${sectionId}-section`);
    if (targetSection) {
        targetSection.style.display = 'block';
        
        // 更新导航栏活跃状态
        updateNavActive(sectionId);
        
        // 根据不同部分加载相应数据
        loadSectionData(sectionId);
    }
}

/**
 * 更新导航栏活跃状态
 * @param {string} activeSection - 活跃的部分
 */
function updateNavActive(activeSection) {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${activeSection}`) {
            link.classList.add('active');
        }
    });
}

/**
 * 根据部分ID加载相应数据
 * @param {string} sectionId - 部分ID
 */
function loadSectionData(sectionId) {
    switch (sectionId) {
        case 'characters':
            loadCharacters();
            break;
        case 'campaigns':
            loadCampaigns();
            break;
        case 'sessions':
            loadSessions();
            break;
        case 'ai-chat':
            loadAISection();
            break;
        case 'settings':
            loadSettings();
            break;
        default:
            break;
    }
}

// ==================== 模态框操作 ====================

/**
 * 显示模态框
 * @param {string} content - 模态框内容HTML
 * @param {string} size - 模态框大小 ('small', 'medium', 'large')
 */
function showModal(content, size = 'medium') {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modal-body');
    const modalContent = modal.querySelector('.modal-content');
    
    // 设置大小
    modalContent.className = `modal-content modal-${size}`;
    
    // 设置内容
    modalBody.innerHTML = content;
    
    // 显示模态框
    modal.style.display = 'flex';
    
    // 添加ESC键关闭功能
    const escapeHandler = (e) => {
        if (e.key === 'Escape') {
            closeModal();
            document.removeEventListener('keydown', escapeHandler);
        }
    };
    document.addEventListener('keydown', escapeHandler);
}

/**
 * 关闭模态框
 */
function closeModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
    
    // 清空内容
    document.getElementById('modal-body').innerHTML = '';
}

/**
 * 显示确认对话框
 * @param {string} message - 确认消息
 * @param {string} title - 对话框标题
 * @returns {Promise<boolean>} - 用户的选择
 */
function showConfirm(message, title = '确认操作') {
    return new Promise((resolve) => {
        const content = `
            <div class="confirm-dialog">
                <h3>${escapeHtml(title)}</h3>
                <p>${escapeHtml(message)}</p>
                <div class="confirm-buttons">
                    <button class="btn-primary" onclick="confirmYes()">确认</button>
                    <button class="btn-secondary" onclick="confirmNo()">取消</button>
                </div>
            </div>
        `;
        
        // 临时存储回调函数
        window.confirmCallback = resolve;
        
        showModal(content, 'small');
    });
}

/**
 * 确认对话框 - 确认
 */
function confirmYes() {
    if (window.confirmCallback) {
        window.confirmCallback(true);
        window.confirmCallback = null;
    }
    closeModal();
}

/**
 * 确认对话框 - 取消
 */
function confirmNo() {
    if (window.confirmCallback) {
        window.confirmCallback(false);
        window.confirmCallback = null;
    }
    closeModal();
}

// ==================== 消息提示 ====================

/**
 * 显示消息提示
 * @param {string} text - 消息文本
 * @param {string} type - 消息类型 ('success', 'error', 'warning', 'info')
 * @param {number} duration - 显示时长(毫秒)，0表示手动关闭
 */
function showMessage(text, type = 'success', duration = 5000) {
    const message = document.getElementById('message');
    const messageText = document.getElementById('message-text');
    
    // 设置消息内容
    messageText.textContent = text;
    
    // 设置消息类型
    message.className = `message ${type}`;
    
    // 显示消息
    message.style.display = 'flex';
    
    // 自动隐藏
    if (duration > 0) {
        setTimeout(() => {
            hideMessage();
        }, duration);
    }
}

/**
 * 隐藏消息提示
 */
function hideMessage() {
    const message = document.getElementById('message');
    message.style.display = 'none';
}

// ==================== 表单处理 ====================

/**
 * 创建表单字段HTML
 * @param {object} field - 字段配置
 * @returns {string} - 字段HTML
 */
function createFormField(field) {
    const {
        name,
        label,
        type = 'text',
        value = '',
        placeholder = '',
        required = false,
        options = [],
        className = 'form-control'
    } = field;
    
    let fieldHtml = '';
    
    switch (type) {
        case 'text':
        case 'email':
        case 'password':
        case 'number':
            fieldHtml = `
                <input 
                    type="${type}" 
                    name="${name}" 
                    id="${name}" 
                    class="${className}"
                    value="${escapeHtml(value)}" 
                    placeholder="${escapeHtml(placeholder)}"
                    ${required ? 'required' : ''}
                />
            `;
            break;
            
        case 'textarea':
            fieldHtml = `
                <textarea 
                    name="${name}" 
                    id="${name}" 
                    class="${className} textarea"
                    placeholder="${escapeHtml(placeholder)}"
                    ${required ? 'required' : ''}
                >${escapeHtml(value)}</textarea>
            `;
            break;
            
        case 'select':
            const optionsHtml = options.map(option => 
                `<option value="${escapeHtml(option.value)}" ${option.value === value ? 'selected' : ''}>
                    ${escapeHtml(option.text)}
                </option>`
            ).join('');
            
            fieldHtml = `
                <select 
                    name="${name}" 
                    id="${name}" 
                    class="${className}"
                    ${required ? 'required' : ''}
                >
                    <option value="">请选择...</option>
                    ${optionsHtml}
                </select>
            `;
            break;
            
        case 'checkbox':
            fieldHtml = `
                <label class="checkbox-label">
                    <input 
                        type="checkbox" 
                        name="${name}" 
                        id="${name}" 
                        value="true"
                        ${value ? 'checked' : ''}
                    />
                    ${escapeHtml(label)}
                </label>
            `;
            break;
    }
    
    if (type === 'checkbox') {
        return `<div class="form-group">${fieldHtml}</div>`;
    }
    
    return `
        <div class="form-group">
            <label for="${name}">${escapeHtml(label)}${required ? ' *' : ''}</label>
            ${fieldHtml}
        </div>
    `;
}

/**
 * 从表单获取数据
 * @param {HTMLFormElement} form - 表单元素
 * @returns {object} - 表单数据对象
 */
function getFormData(form) {
    const formData = new FormData(form);
    const data = {};
    
    for (const [key, value] = formData.entries()) {
        // 处理复选框
        const input = form.querySelector(`[name="${key}"]`);
        if (input && input.type === 'checkbox') {
            data[key] = input.checked;
        } else if (input && input.type === 'number') {
            data[key] = value ? Number(value) : null;
        } else {
            data[key] = value;
        }
    }
    
    return data;
}

/**
 * 设置表单数据
 * @param {HTMLFormElement} form - 表单元素
 * @param {object} data - 数据对象
 */
function setFormData(form, data) {
    for (const [key, value] of Object.entries(data)) {
        const input = form.querySelector(`[name="${key}"]`);
        if (!input) continue;
        
        if (input.type === 'checkbox') {
            input.checked = Boolean(value);
        } else if (input.tagName === 'SELECT') {
            input.value = value;
        } else {
            input.value = value || '';
        }
    }
}

/**
 * 清空表单
 * @param {HTMLFormElement} form - 表单元素
 */
function clearForm(form) {
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        if (input.type === 'checkbox' || input.type === 'radio') {
            input.checked = false;
        } else {
            input.value = '';
        }
    });
}

// ==================== 列表渲染 ====================

/**
 * 渲染项目卡片
 * @param {object} item - 项目数据
 * @param {object} config - 配置选项
 * @returns {string} - 卡片HTML
 */
function renderItemCard(item, config) {
    const {
        title = item.name || item.title,
        subtitle = '',
        description = item.description || '',
        actions = [],
        metadata = [],
        className = 'item-card'
    } = config;
    
    const actionsHtml = actions.map(action => 
        `<button class="btn-${action.type || 'secondary'}" onclick="${action.onClick}">
            ${escapeHtml(action.label)}
        </button>`
    ).join('');
    
    const metadataHtml = metadata.map(meta => 
        `<div class="metadata-item">
            <span class="metadata-label">${escapeHtml(meta.label)}:</span>
            <span class="metadata-value">${escapeHtml(meta.value)}</span>
        </div>`
    ).join('');
    
    return `
        <div class="${className}" data-id="${item.id}">
            <div class="card-header">
                <h3>${escapeHtml(title)}</h3>
                ${subtitle ? `<p class="subtitle">${escapeHtml(subtitle)}</p>` : ''}
            </div>
            ${description ? `<p class="card-description">${escapeHtml(description)}</p>` : ''}
            ${metadataHtml ? `<div class="card-metadata">${metadataHtml}</div>` : ''}
            ${actionsHtml ? `<div class="item-actions">${actionsHtml}</div>` : ''}
        </div>
    `;
}

/**
 * 渲染空状态
 * @param {string} message - 空状态消息
 * @param {string} actionText - 按钮文本
 * @param {string} actionFunction - 按钮函数
 * @returns {string} - 空状态HTML
 */
function renderEmptyState(message, actionText = '', actionFunction = '') {
    const actionHtml = actionText && actionFunction ? 
        `<button class="btn-primary" onclick="${actionFunction}">${escapeHtml(actionText)}</button>` : '';
    
    return `
        <div class="empty-state">
            <div class="empty-icon">📝</div>
            <h3>暂无数据</h3>
            <p>${escapeHtml(message)}</p>
            ${actionHtml}
        </div>
    `;
}

// ==================== 工具函数 ====================

/**
 * 防抖函数
 * @param {Function} func - 要防抖的函数
 * @param {number} delay - 延迟时间(毫秒)
 * @returns {Function} - 防抖后的函数
 */
function debounce(func, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}

/**
 * 节流函数
 * @param {Function} func - 要节流的函数
 * @param {number} delay - 间隔时间(毫秒)
 * @returns {Function} - 节流后的函数
 */
function throttle(func, delay) {
    let lastCall = 0;
    return function (...args) {
        const now = Date.now();
        if (now - lastCall >= delay) {
            lastCall = now;
            func.apply(this, args);
        }
    };
}

/**
 * 深拷贝对象
 * @param {any} obj - 要拷贝的对象
 * @returns {any} - 拷贝的结果
 */
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    if (typeof obj === 'object') {
        const clonedObj = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                clonedObj[key] = deepClone(obj[key]);
            }
        }
        return clonedObj;
    }
}

// ==================== 事件监听器 ====================

// 模态框外部点击关闭
document.addEventListener('click', (e) => {
    const modal = document.getElementById('modal');
    if (e.target === modal) {
        closeModal();
    }
});

// 导航链接点击处理
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                const sectionId = href.substring(1);
                showSection(sectionId);
            }
        });
    });
});

/**
 * 加载AI页面
 */
function loadAISection() {
    // AI页面的特殊逻辑可以在这里处理
    // 例如更新状态、刷新Agent信息等
    
    if (typeof aiSystemIntegrator !== 'undefined') {
        aiSystemIntegrator.updateAllStatus();
    }
    
    console.log('AI页面已加载');
}