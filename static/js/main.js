// COC跑团AI系统 - 主应用脚本
// 创建时间: 2025-08-03
// 功能: 应用程序主要逻辑和初始化

class COCApplication {
    constructor() {
        this.currentSection = 'welcome';
        this.systemConfig = {};
        this.init();
    }

    /**
     * 初始化应用程序
     */
    async init() {
        console.log('COC跑团AI系统启动中...');
        
        try {
            // 检查系统状态
            await this.checkSystemHealth();
            
            // 加载系统配置
            await this.loadSystemConfig();
            
            // 绑定事件监听器
            this.bindEventListeners();
            
            // 显示欢迎页面
            showSection('welcome');
            
            console.log('COC跑团AI系统启动完成');
            showMessage('系统启动成功', 'success');
            
        } catch (error) {
            console.error('系统启动失败:', error);
            this.handleStartupError(error);
        }
    }

    /**
     * 检查系统健康状态
     */
    async checkSystemHealth() {
        try {
            const response = await api.healthCheck();
            
            if (response.status === 'success') {
                this.updateSystemStatus('backend', 'online');
                this.updateSystemStatus('database', 'online');
                console.log('系统健康检查通过:', response.message);
            } else {
                throw new Error('健康检查失败');
            }
            
        } catch (error) {
            this.updateSystemStatus('backend', 'offline');
            this.updateSystemStatus('database', 'offline');
            throw new Error(`后端服务连接失败: ${error.message}`);
        }
    }

    /**
     * 加载系统配置
     */
    async loadSystemConfig() {
        try {
            const response = await api.getConfig();
            
            if (response.status === 'success') {
                this.systemConfig = response.data;
                console.log('系统配置加载成功');
            } else {
                console.warn('系统配置加载失败，使用默认配置');
                this.systemConfig = this.getDefaultConfig();
            }
            
        } catch (error) {
            console.warn('无法加载系统配置，使用默认配置:', error);
            this.systemConfig = this.getDefaultConfig();
        }
    }

    /**
     * 获取默认配置
     */
    getDefaultConfig() {
        return {
            system_name: { value: 'COC跑团AI系统', description: '系统名称' },
            max_players: { value: '8', description: '最大玩家数量' },
            auto_save: { value: 'true', description: '自动保存功能' },
            log_level: { value: 'INFO', description: '日志级别' }
        };
    }

    /**
     * 更新系统状态显示
     */
    updateSystemStatus(component, status) {
        const statusElement = document.getElementById(`${component}-status`);
        if (statusElement) {
            statusElement.className = `status-value status-${status}`;
            
            switch (status) {
                case 'online':
                    statusElement.textContent = '正常';
                    break;
                case 'offline':
                    statusElement.textContent = '离线';
                    break;
                case 'warning':
                    statusElement.textContent = '警告';
                    break;
                default:
                    statusElement.textContent = '未知';
            }
        }
    }

    /**
     * 处理启动错误
     */
    handleStartupError(error) {
        showMessage('系统启动失败，请检查后端服务是否正常运行', 'error', 0);
        
        // 更新状态为离线
        this.updateSystemStatus('backend', 'offline');
        this.updateSystemStatus('database', 'offline');
        
        // 显示错误详情
        const errorDetails = `
            <div class="error-details">
                <h3>系统启动失败</h3>
                <p>错误信息: ${escapeHtml(error.message)}</p>
                <h4>可能的解决方案:</h4>
                <ul>
                    <li>确保Flask后端服务正在运行</li>
                    <li>检查端口5000是否被占用</li>
                    <li>检查数据库连接是否正常</li>
                    <li>查看服务器日志获取详细错误信息</li>
                </ul>
                <div class="error-actions">
                    <button class="btn-primary" onclick="location.reload()">重新加载</button>
                    <button class="btn-secondary" onclick="closeModal()">关闭</button>
                </div>
            </div>
        `;
        
        showModal(errorDetails, 'large');
    }

    /**
     * 绑定事件监听器
     */
    bindEventListeners() {
        // 页面可见性变化监听
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                // 页面重新可见时刷新状态
                this.refreshSystemStatus();
            }
        });
        
        // 窗口大小变化监听
        window.addEventListener('resize', debounce(() => {
            this.handleWindowResize();
        }, 250));
        
        // 全局错误处理
        window.addEventListener('error', (event) => {
            console.error('全局错误:', event.error);
            this.handleGlobalError(event.error);
        });
        
        // 全局Promise rejection处理
        window.addEventListener('unhandledrejection', (event) => {
            console.error('未处理的Promise拒绝:', event.reason);
            this.handleGlobalError(event.reason);
        });
    }

    /**
     * 刷新系统状态
     */
    async refreshSystemStatus() {
        try {
            await this.checkSystemHealth();
        } catch (error) {
            console.error('状态刷新失败:', error);
        }
    }

    /**
     * 处理窗口大小变化
     */
    handleWindowResize() {
        // 可以在这里添加响应式布局调整逻辑
        console.log('窗口大小变化');
    }

    /**
     * 处理全局错误
     */
    handleGlobalError(error) {
        // 避免显示过多的错误提示
        if (!this.lastErrorTime || Date.now() - this.lastErrorTime > 5000) {
            showMessage('发生了一个意外错误', 'error');
            this.lastErrorTime = Date.now();
        }
    }

    /**
     * 获取系统配置值
     */
    getConfigValue(key, defaultValue = '') {
        const config = this.systemConfig[key];
        return config ? config.value : defaultValue;
    }

    /**
     * 设置系统配置值
     */
    async setConfigValue(key, value, description = '') {
        try {
            const configData = {
                [key]: { value, description }
            };
            
            const response = await api.updateConfig(configData);
            
            if (response.status === 'success') {
                this.systemConfig[key] = { value, description };
                console.log(`配置更新成功: ${key} = ${value}`);
                return true;
            } else {
                throw new Error('配置更新失败');
            }
            
        } catch (error) {
            console.error('配置更新失败:', error);
            handleApiError(error, '配置更新');
            return false;
        }
    }

    /**
     * 导出数据
     */
    async exportData(dataType = 'all') {
        try {
            showMessage('正在导出数据...', 'info');
            
            const data = {};
            
            if (dataType === 'all' || dataType === 'characters') {
                const charactersResponse = await api.getCharacters();
                if (charactersResponse.status === 'success') {
                    data.characters = charactersResponse.data;
                }
            }
            
            if (dataType === 'all' || dataType === 'campaigns') {
                const campaignsResponse = await api.getCampaigns();
                if (campaignsResponse.status === 'success') {
                    data.campaigns = campaignsResponse.data;
                }
            }
            
            if (dataType === 'all' || dataType === 'sessions') {
                const sessionsResponse = await api.getSessions();
                if (sessionsResponse.status === 'success') {
                    data.sessions = sessionsResponse.data;
                }
            }
            
            // 创建下载文件
            const dataStr = JSON.stringify(data, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
            
            const exportFileName = `coc_system_export_${new Date().toISOString().slice(0,10)}.json`;
            
            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileName);
            linkElement.click();
            
            showMessage('数据导出成功', 'success');
            
        } catch (error) {
            console.error('数据导出失败:', error);
            handleApiError(error, '数据导出');
        }
    }

    /**
     * 重置系统
     */
    async resetSystem() {
        const confirmed = await showConfirm(
            '此操作将删除所有数据，包括角色、战役、会话等。此操作不可撤销！',
            '重置系统'
        );
        
        if (confirmed) {
            try {
                showMessage('正在重置系统...', 'warning');
                
                // 这里可以添加重置API调用
                // await api.resetSystem();
                
                // 暂时显示提示信息
                showMessage('系统重置功能需要在后端API中实现', 'info');
                
            } catch (error) {
                console.error('系统重置失败:', error);
                handleApiError(error, '系统重置');
            }
        }
    }
}

// ==================== 全局函数 ====================

/**
 * 加载设置页面
 */
async function loadSettings() {
    const settingsContainer = document.getElementById('settings-content');
    
    try {
        const config = app.systemConfig;
        
        const settingsHtml = `
            <div class="settings-grid">
                <div class="settings-section">
                    <h3>基本设置</h3>
                    <div class="form-group">
                        <label for="system_name">系统名称</label>
                        <input type="text" id="system_name" name="system_name" class="form-control" 
                               value="${escapeHtml(config.system_name?.value || 'COC跑团AI系统')}">
                    </div>
                    <div class="form-group">
                        <label for="max_players">最大玩家数量</label>
                        <input type="number" id="max_players" name="max_players" class="form-control" 
                               value="${config.max_players?.value || '8'}" min="1" max="20">
                    </div>
                </div>
                
                <div class="settings-section">
                    <h3>游戏设置</h3>
                    <div class="form-group">
                        <label class="checkbox-label">
                            <input type="checkbox" id="auto_save" name="auto_save" 
                                   ${config.auto_save?.value === 'true' ? 'checked' : ''}>
                            启用自动保存
                        </label>
                    </div>
                    <div class="form-group">
                        <label for="log_level">日志级别</label>
                        <select id="log_level" name="log_level" class="form-control">
                            <option value="DEBUG" ${config.log_level?.value === 'DEBUG' ? 'selected' : ''}>调试</option>
                            <option value="INFO" ${config.log_level?.value === 'INFO' ? 'selected' : ''}>信息</option>
                            <option value="WARNING" ${config.log_level?.value === 'WARNING' ? 'selected' : ''}>警告</option>
                            <option value="ERROR" ${config.log_level?.value === 'ERROR' ? 'selected' : ''}>错误</option>
                        </select>
                    </div>
                </div>
                
                <div class="settings-section">
                    <h3>数据管理</h3>
                    <div class="data-actions">
                        <button class="btn-secondary" onclick="app.exportData('all')">导出所有数据</button>
                        <button class="btn-secondary" onclick="app.exportData('characters')">导出角色数据</button>
                        <button class="btn-secondary" onclick="app.exportData('campaigns')">导出战役数据</button>
                        <button class="btn-danger" onclick="app.resetSystem()">重置系统</button>
                    </div>
                </div>
            </div>
        `;
        
        settingsContainer.innerHTML = settingsHtml;
        
    } catch (error) {
        console.error('加载设置失败:', error);
        settingsContainer.innerHTML = '<p class="error">加载设置失败，请稍后重试</p>';
    }
}

/**
 * 保存设置
 */
async function saveSettings() {
    try {
        const form = document.querySelector('#settings-content');
        const inputs = form.querySelectorAll('input, select');
        
        const updates = {};
        
        inputs.forEach(input => {
            let value;
            if (input.type === 'checkbox') {
                value = input.checked ? 'true' : 'false';
            } else {
                value = input.value;
            }
            
            const currentConfig = app.systemConfig[input.name];
            updates[input.name] = {
                value: value,
                description: currentConfig?.description || ''
            };
        });
        
        const response = await api.updateConfig(updates);
        
        if (response.status === 'success') {
            // 更新本地配置
            Object.assign(app.systemConfig, updates);
            showMessage('设置保存成功', 'success');
        } else {
            throw new Error('设置保存失败');
        }
        
    } catch (error) {
        console.error('保存设置失败:', error);
        handleApiError(error, '设置保存');
    }
}

// ==================== 应用启动 ====================

// 创建全局应用实例
let app;

// DOM加载完成后启动应用
document.addEventListener('DOMContentLoaded', () => {
    app = new COCApplication();
});

// 导出到全局作用域以便调试
if (typeof window !== 'undefined') {
    window.COCApp = COCApplication;
    window.app = app;
}