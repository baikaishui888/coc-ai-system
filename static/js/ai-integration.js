// COC跑团AI系统 - 功能整合模块
// 创建时间: 2025-08-03
// 功能: 连接前端界面与AI系统

/**
 * AI系统功能整合器
 */
class AISystemIntegrator {
    constructor() {
        this.isInitialized = false;
        this.statusUpdateInterval = null;
        
        this.initialize();
    }

    /**
     * 初始化整合系统
     */
    async initialize() {
        try {
            // 等待DOM加载完成
            if (document.readyState !== 'complete') {
                window.addEventListener('load', () => this.initialize());
                return;
            }

            console.log('开始初始化AI系统整合器...');

            // 设置事件监听
            this.setupEventListeners();
            
            // 初始化状态更新
            this.startStatusUpdates();
            
            // 尝试加载保存的配置
            await this.loadSavedState();

            this.isInitialized = true;
            console.log('AI系统整合器初始化完成');

        } catch (error) {
            console.error('AI系统整合器初始化失败:', error);
        }
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 监听Agent工作流事件
        if (typeof agentWorkflow !== 'undefined') {
            agentWorkflow.eventBus.on('workflow:initialized', () => {
                this.updateWorkflowStatus('已初始化');
                this.updateAgentCount();
            });

            agentWorkflow.eventBus.on('agent:responded', (data) => {
                this.incrementMessageCount();
            });
        }

        // 监听LLM客户端事件
        if (typeof window !== 'undefined') {
            window.addEventListener('llm:provider:configured', (e) => {
                this.updateAPIStatus(e.detail);
            });
        }

        // 监听聊天界面事件
        if (typeof aiChatInterface !== 'undefined') {
            // 可以添加聊天相关事件监听
        }

        console.log('AI系统事件监听器设置完成');
    }

    /**
     * 开始状态更新
     */
    startStatusUpdates() {
        // 初始更新
        this.updateAllStatus();

        // 定期更新状态
        this.statusUpdateInterval = setInterval(() => {
            this.updateAllStatus();
        }, 5000); // 每5秒更新一次
    }

    /**
     * 更新所有状态
     */
    updateAllStatus() {
        this.updateAPIStatus();
        this.updateWorkflowStatus();
        this.updateAgentCount();
        this.updateMessageCount();
        this.updateCacheStatus();
    }

    /**
     * 更新API状态
     */
    updateAPIStatus(data = null) {
        const statusElement = document.getElementById('ai-api-status');
        const providerElement = document.getElementById('api-provider-name');
        const configStatusElement = document.getElementById('api-config-status');
        
        if (!statusElement) return;

        if (typeof llmClient !== 'undefined' && llmClient.currentProvider) {
            const provider = llmClient.providers[llmClient.currentProvider];
            statusElement.textContent = '已连接';
            statusElement.className = 'status-value connected';
            
            if (providerElement) {
                providerElement.textContent = provider.name;
            }
            
            if (configStatusElement) {
                configStatusElement.className = 'status-indicator success';
            }
        } else {
            statusElement.textContent = '未配置';
            statusElement.className = 'status-value disconnected';
            
            if (providerElement) {
                providerElement.textContent = '未配置';
            }
            
            if (configStatusElement) {
                configStatusElement.className = 'status-indicator';
            }
        }
    }

    /**
     * 更新工作流状态
     */
    updateWorkflowStatus(status = null) {
        const statusElement = document.getElementById('workflow-status');
        if (!statusElement) return;

        if (status) {
            statusElement.textContent = status;
        } else if (typeof agentWorkflow !== 'undefined' && agentWorkflow.isInitialized) {
            statusElement.textContent = '运行中';
            statusElement.className = 'status-value running';
        } else {
            statusElement.textContent = '待初始化';
            statusElement.className = 'status-value pending';
        }
    }

    /**
     * 更新Agent数量
     */
    updateAgentCount() {
        const countElement = document.getElementById('active-agents-count');
        if (!countElement) return;

        if (typeof agentWorkflow !== 'undefined') {
            const activeCount = Array.from(agentWorkflow.agents.values())
                .filter(agent => agent.status === 'thinking' || agent.status === 'responding')
                .length;
            
            countElement.textContent = `${activeCount}/${agentWorkflow.agents.size}`;
        } else {
            countElement.textContent = '0';
        }
    }

    /**
     * 更新消息计数
     */
    updateMessageCount() {
        const countElement = document.getElementById('message-count');
        if (!countElement) return;

        let totalMessages = 0;
        
        if (typeof aiChatInterface !== 'undefined') {
            totalMessages = aiChatInterface.messages.length;
        }

        if (typeof agentWorkflow !== 'undefined') {
            totalMessages += agentWorkflow.messageHistory.length;
        }

        countElement.textContent = totalMessages.toString();
    }

    /**
     * 更新缓存状态
     */
    updateCacheStatus() {
        const cacheElement = document.getElementById('message-cache-count');
        if (!cacheElement) return;

        let cacheCount = 0;
        
        if (typeof llmClient !== 'undefined' && llmClient.requestCache) {
            cacheCount = llmClient.requestCache.cache.size;
        }

        cacheElement.textContent = cacheCount.toString();
    }

    /**
     * 增加消息计数
     */
    incrementMessageCount() {
        const countElement = document.getElementById('message-count');
        if (countElement) {
            const current = parseInt(countElement.textContent) || 0;
            countElement.textContent = (current + 1).toString();
        }
    }

    /**
     * 加载保存的状态
     */
    async loadSavedState() {
        try {
            // 加载AI配置
            const aiConfig = localStorage.getItem('coc_ai_config');
            if (aiConfig) {
                const config = JSON.parse(aiConfig);
                
                // 更新最后配置时间
                const timeElement = document.getElementById('last-config-time');
                if (timeElement) {
                    timeElement.textContent = new Date().toLocaleString('zh-CN');
                }

                console.log('AI配置加载完成');
            }
            
        } catch (error) {
            console.error('加载保存状态失败:', error);
        }
    }

    /**
     * 销毁整合器
     */
    destroy() {
        if (this.statusUpdateInterval) {
            clearInterval(this.statusUpdateInterval);
        }
        this.isInitialized = false;
    }
}

// ==================== 全局函数定义 ====================

/**
 * 显示AI聊天界面
 */
function showAIChat() {
    if (typeof aiChatInterface === 'undefined') {
        showMessage('AI聊天系统未加载，请刷新页面重试', 'error');
        return;
    }

    // 初始化Agent工作流（如果未初始化）
    if (typeof agentWorkflow !== 'undefined' && !agentWorkflow.isInitialized) {
        agentWorkflow.initialize().then(() => {
            aiChatInterface.show();
        }).catch(error => {
            console.error('Agent工作流初始化失败:', error);
            showMessage('AI系统初始化失败，请检查配置', 'error');
        });
    } else {
        aiChatInterface.show();
    }
}

/**
 * 显示AI配置界面
 */
function showAIConfig(tab = 'api-config') {
    if (typeof aiConfigInterface === 'undefined') {
        showMessage('AI配置系统未加载，请刷新页面重试', 'error');
        return;
    }

    aiConfigInterface.show();
    
    // 切换到指定标签页
    if (tab !== 'api-config') {
        setTimeout(() => {
            aiConfigInterface.switchTab(tab);
        }, 100);
    }
}

/**
 * 测试AI连接
 */
async function testAIConnection() {
    try {
        showMessage('正在测试AI连接...', 'info');
        
        if (typeof llmClient === 'undefined') {
            throw new Error('LLM客户端未初始化');
        }

        if (!llmClient.currentProvider) {
            throw new Error('未配置API提供商');
        }

        // 发送测试消息
        const testMessages = [
            { role: 'user', content: '你好，这是一个连接测试' }
        ];

        const response = await llmClient.generateResponse(testMessages, {
            model: 'auto',
            maxTokens: 50,
            temperature: 0.3
        });

        if (response && response.length > 0) {
            showMessage('AI连接测试成功！', 'success');
            
            // 更新状态
            if (typeof aiSystemIntegrator !== 'undefined') {
                aiSystemIntegrator.updateAPIStatus();
            }
        } else {
            throw new Error('AI返回空响应');
        }

    } catch (error) {
        console.error('AI连接测试失败:', error);
        showMessage(`连接测试失败: ${error.message}`, 'error');
    }
}

/**
 * 导出AI数据
 */
function exportAIData() {
    try {
        const aiData = {
            config: localStorage.getItem('coc_ai_config'),
            chatHistory: typeof aiChatInterface !== 'undefined' ? aiChatInterface.messages : [],
            workflowHistory: typeof agentWorkflow !== 'undefined' ? agentWorkflow.messageHistory : [],
            exportTime: new Date().toISOString(),
            version: '1.0.0'
        };

        const dataStr = JSON.stringify(aiData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `coc_ai_data_${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        
        showMessage('AI数据导出成功', 'success');
        
    } catch (error) {
        console.error('AI数据导出失败:', error);
        showMessage('数据导出失败', 'error');
    }
}

/**
 * 清空AI对话历史
 */
function clearAIChatHistory() {
    if (confirm('确定要清空所有AI对话历史吗？此操作不可撤销。')) {
        if (typeof aiChatInterface !== 'undefined') {
            aiChatInterface.clearMessages();
        }
        
        if (typeof agentWorkflow !== 'undefined') {
            agentWorkflow.messageHistory = [];
        }
        
        showMessage('AI对话历史已清空', 'success');
    }
}

/**
 * 清空AI缓存
 */
function clearAICache() {
    try {
        if (typeof llmClient !== 'undefined' && llmClient.requestCache) {
            llmClient.requestCache.clear();
        }
        
        showMessage('AI缓存已清空', 'success');
        
        // 更新状态
        if (typeof aiSystemIntegrator !== 'undefined') {
            aiSystemIntegrator.updateCacheStatus();
        }
        
    } catch (error) {
        console.error('清空缓存失败:', error);
        showMessage('清空缓存失败', 'error');
    }
}

/**
 * 重置AI配置
 */
async function resetAIConfig() {
    if (confirm('确定要重置所有AI配置吗？这将清除API密钥和所有自定义设置。')) {
        try {
            // 清除配置
            localStorage.removeItem('coc_ai_config');
            localStorage.removeItem('coc_workflow_configs');
            
            // 清除API密钥
            if (typeof llmClient !== 'undefined' && llmClient.secureStorage) {
                await llmClient.secureStorage.clearAllKeys();
            }
            
            showMessage('AI配置已重置', 'success');
            
            // 刷新页面以重新初始化
            setTimeout(() => {
                location.reload();
            }, 1000);
            
        } catch (error) {
            console.error('重置AI配置失败:', error);
            showMessage('重置配置失败', 'error');
        }
    }
}

/**
 * 更新UI中的设置标签页切换
 */
function switchSettingsTab(tabName) {
    // 移除所有活跃状态
    document.querySelectorAll('.settings-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.settings-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    
    // 激活选中的标签页
    const targetTab = document.querySelector(`[data-tab="${tabName}"]`);
    const targetPanel = document.getElementById(`${tabName}-settings`);
    
    if (targetTab && targetPanel) {
        targetTab.classList.add('active');
        targetPanel.classList.add('active');
    }
}

// ==================== 全局初始化 ====================

// 创建AI系统整合器实例
let aiSystemIntegrator;

// 在DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保所有模块加载完成
    setTimeout(() => {
        aiSystemIntegrator = new AISystemIntegrator();
        
        // 设置设置标签页切换事件
        const settingsTabs = document.querySelectorAll('.settings-tab');
        settingsTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                switchSettingsTab(tab.dataset.tab);
            });
        });
        
        console.log('AI系统集成完成');
    }, 1000);
});

// 在页面卸载前清理
window.addEventListener('beforeunload', () => {
    if (aiSystemIntegrator) {
        aiSystemIntegrator.destroy();
    }
});

// 导出到全局作用域
window.AISystemIntegrator = AISystemIntegrator;
window.showAIChat = showAIChat;
window.showAIConfig = showAIConfig;
window.testAIConnection = testAIConnection;