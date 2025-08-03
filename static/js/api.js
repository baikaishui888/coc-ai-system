// COC跑团AI系统 - API接口封装
// 创建时间: 2025-08-03
// 功能: 封装后端API调用

class APIClient {
    constructor() {
        this.baseURL = window.location.origin;
        this.apiPrefix = '/api';
    }

    /**
     * 发送HTTP请求的通用方法
     * @param {string} method - HTTP方法
     * @param {string} endpoint - API端点
     * @param {object} data - 请求数据
     * @param {object} options - 额外选项
     */
    async request(method, endpoint, data = null, options = {}) {
        const url = `${this.baseURL}${this.apiPrefix}${endpoint}`;
        
        const config = {
            method: method.toUpperCase(),
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                ...options.headers
            },
            ...options
        };

        if (data && method.toUpperCase() !== 'GET') {
            config.body = JSON.stringify(data);
        }

        try {
            showLoading();
            const response = await fetch(url, config);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            hideLoading();
            
            return result;
        } catch (error) {
            hideLoading();
            console.error(`API请求失败 [${method.toUpperCase()} ${endpoint}]:`, error);
            throw error;
        }
    }

    // GET请求
    async get(endpoint, options = {}) {
        return this.request('GET', endpoint, null, options);
    }

    // POST请求
    async post(endpoint, data, options = {}) {
        return this.request('POST', endpoint, data, options);
    }

    // PUT请求
    async put(endpoint, data, options = {}) {
        return this.request('PUT', endpoint, data, options);
    }

    // DELETE请求
    async delete(endpoint, options = {}) {
        return this.request('DELETE', endpoint, null, options);
    }

    // ==================== 系统API ==================== 

    /**
     * 健康检查
     */
    async healthCheck() {
        return this.get('/health');
    }

    /**
     * 获取系统配置
     */
    async getConfig() {
        return this.get('/config');
    }

    /**
     * 更新系统配置
     * @param {object} configData - 配置数据
     */
    async updateConfig(configData) {
        return this.post('/config', configData);
    }

    // ==================== 角色管理API ==================== 

    /**
     * 获取所有角色
     */
    async getCharacters() {
        return this.get('/characters');
    }

    /**
     * 获取特定角色
     * @param {number} characterId - 角色ID
     */
    async getCharacter(characterId) {
        return this.get(`/characters/${characterId}`);
    }

    /**
     * 创建新角色
     * @param {object} characterData - 角色数据
     */
    async createCharacter(characterData) {
        return this.post('/characters', characterData);
    }

    /**
     * 更新角色
     * @param {number} characterId - 角色ID
     * @param {object} characterData - 更新的角色数据
     */
    async updateCharacter(characterId, characterData) {
        return this.put(`/characters/${characterId}`, characterData);
    }

    /**
     * 删除角色
     * @param {number} characterId - 角色ID
     */
    async deleteCharacter(characterId) {
        return this.delete(`/characters/${characterId}`);
    }

    // ==================== 战役管理API ==================== 

    /**
     * 获取所有战役
     */
    async getCampaigns() {
        return this.get('/campaigns');
    }

    /**
     * 获取特定战役
     * @param {number} campaignId - 战役ID
     */
    async getCampaign(campaignId) {
        return this.get(`/campaigns/${campaignId}`);
    }

    /**
     * 创建新战役
     * @param {object} campaignData - 战役数据
     */
    async createCampaign(campaignData) {
        return this.post('/campaigns', campaignData);
    }

    /**
     * 更新战役
     * @param {number} campaignId - 战役ID
     * @param {object} campaignData - 更新的战役数据
     */
    async updateCampaign(campaignId, campaignData) {
        return this.put(`/campaigns/${campaignId}`, campaignData);
    }

    /**
     * 删除战役
     * @param {number} campaignId - 战役ID
     */
    async deleteCampaign(campaignId) {
        return this.delete(`/campaigns/${campaignId}`);
    }

    // ==================== 会话管理API ==================== 

    /**
     * 获取会话列表
     * @param {number} campaignId - 可选的战役ID过滤
     */
    async getSessions(campaignId = null) {
        const endpoint = campaignId ? `/sessions?campaign_id=${campaignId}` : '/sessions';
        return this.get(endpoint);
    }

    /**
     * 获取特定会话
     * @param {number} sessionId - 会话ID
     */
    async getSession(sessionId) {
        return this.get(`/sessions/${sessionId}`);
    }

    /**
     * 创建新会话
     * @param {object} sessionData - 会话数据
     */
    async createSession(sessionData) {
        return this.post('/sessions', sessionData);
    }

    /**
     * 更新会话
     * @param {number} sessionId - 会话ID
     * @param {object} sessionData - 更新的会话数据
     */
    async updateSession(sessionId, sessionData) {
        return this.put(`/sessions/${sessionId}`, sessionData);
    }

    /**
     * 删除会话
     * @param {number} sessionId - 会话ID
     */
    async deleteSession(sessionId) {
        return this.delete(`/sessions/${sessionId}`);
    }

    // ==================== 游戏日志API ==================== 

    /**
     * 获取游戏日志
     * @param {number} sessionId - 会话ID
     */
    async getGameLogs(sessionId) {
        return this.get(`/logs?session_id=${sessionId}`);
    }

    /**
     * 创建游戏日志
     * @param {object} logData - 日志数据
     */
    async createGameLog(logData) {
        return this.post('/logs', logData);
    }

    /**
     * 删除游戏日志
     * @param {number} logId - 日志ID
     */
    async deleteGameLog(logId) {
        return this.delete(`/logs/${logId}`);
    }
}

// ==================== 工具函数 ====================

/**
 * 显示加载状态
 */
function showLoading() {
    const existingLoader = document.getElementById('global-loader');
    if (existingLoader) return;

    const loader = document.createElement('div');
    loader.id = 'global-loader';
    loader.className = 'loading-overlay';
    loader.innerHTML = `
        <div class="loading-container">
            <div class="loading"></div>
            <span>加载中...</span>
        </div>
    `;
    
    // 添加加载样式
    const style = document.createElement('style');
    style.textContent = `
        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
        }
        .loading-container {
            background: white;
            padding: 2rem;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            gap: 1rem;
        }
    `;
    
    if (!document.querySelector('#loading-style')) {
        style.id = 'loading-style';
        document.head.appendChild(style);
    }
    
    document.body.appendChild(loader);
}

/**
 * 隐藏加载状态
 */
function hideLoading() {
    const loader = document.getElementById('global-loader');
    if (loader) {
        loader.remove();
    }
}

/**
 * 格式化日期时间
 * @param {string} dateString - ISO日期字符串
 */
function formatDateTime(dateString) {
    if (!dateString) return '-';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMinutes < 1) {
        return '刚刚';
    } else if (diffMinutes < 60) {
        return `${diffMinutes}分钟前`;
    } else if (diffHours < 24) {
        return `${diffHours}小时前`;
    } else if (diffDays < 7) {
        return `${diffDays}天前`;
    } else {
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

/**
 * 安全的HTML转义
 * @param {string} text - 要转义的文本
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 处理API错误
 * @param {Error} error - 错误对象
 * @param {string} operation - 操作描述
 */
function handleApiError(error, operation = '操作') {
    console.error(`${operation}失败:`, error);
    
    let message = `${operation}失败`;
    
    if (error.message.includes('404')) {
        message = '请求的资源不存在';
    } else if (error.message.includes('500')) {
        message = '服务器内部错误，请稍后重试';
    } else if (error.message.includes('Network')) {
        message = '网络连接失败，请检查网络';
    } else if (error.message.includes('timeout')) {
        message = '请求超时，请稍后重试';
    }
    
    showMessage(message, 'error');
}

/**
 * 验证表单数据
 * @param {object} data - 表单数据
 * @param {object} rules - 验证规则
 */
function validateFormData(data, rules) {
    const errors = [];
    
    for (const [field, rule] of Object.entries(rules)) {
        const value = data[field];
        
        if (rule.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
            errors.push(`${rule.label || field} 是必填项`);
            continue;
        }
        
        if (value && rule.minLength && value.length < rule.minLength) {
            errors.push(`${rule.label || field} 长度不能少于 ${rule.minLength} 个字符`);
        }
        
        if (value && rule.maxLength && value.length > rule.maxLength) {
            errors.push(`${rule.label || field} 长度不能超过 ${rule.maxLength} 个字符`);
        }
        
        if (value && rule.pattern && !rule.pattern.test(value)) {
            errors.push(`${rule.label || field} 格式不正确`);
        }
        
        if (value && rule.min && value < rule.min) {
            errors.push(`${rule.label || field} 不能小于 ${rule.min}`);
        }
        
        if (value && rule.max && value > rule.max) {
            errors.push(`${rule.label || field} 不能大于 ${rule.max}`);
        }
    }
    
    return errors;
}

// 创建全局API客户端实例
const api = new APIClient();