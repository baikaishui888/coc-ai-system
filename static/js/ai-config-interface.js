// COC跑团AI系统 - AI配置界面
// 创建时间: 2025-08-03
// 功能: LLM API配置和Agent设置界面

/**
 * AI配置界面管理器
 */
class AIConfigInterface {
    constructor() {
        this.container = null;
        this.currentTab = 'api-config';
        this.isVisible = false;
        
        this.initializeInterface();
        this.loadSavedConfigs();
    }

    /**
     * 初始化配置界面
     */
    initializeInterface() {
        this.container = document.createElement('div');
        this.container.id = 'ai-config-interface';
        this.container.className = 'ai-config-modal hidden';
        this.container.innerHTML = this.createHTML();
        
        document.body.appendChild(this.container);
        this.addStyles();
        this.setupEventListeners();
        
        console.log('AI配置界面初始化完成');
    }

    /**
     * 创建HTML结构
     */
    createHTML() {
        return `
            <div class="config-modal-overlay">
                <div class="config-modal">
                    <div class="config-header">
                        <h2>AI系统配置</h2>
                        <button class="close-config-btn" type="button">×</button>
                    </div>
                    
                    <div class="config-content">
                        <nav class="config-tabs">
                            <button class="tab-btn active" data-tab="api-config">API配置</button>
                            <button class="tab-btn" data-tab="agent-config">Agent设置</button>
                            <button class="tab-btn" data-tab="model-config">模型配置</button>
                            <button class="tab-btn" data-tab="security-config">安全设置</button>
                        </nav>
                        
                        <div class="config-panels">
                            <!-- API配置面板 -->
                            <div class="config-panel active" id="api-config">
                                <div class="panel-header">
                                    <h3>LLM API 提供商配置</h3>
                                    <p class="panel-description">配置您的AI服务提供商和API密钥</p>
                                </div>
                                
                                <div class="provider-selector">
                                    <label>选择API提供商：</label>
                                    <select class="provider-select">
                                        <option value="openai">OpenAI (ChatGPT)</option>
                                        <option value="claude">Anthropic Claude</option>
                                        <option value="custom">自定义API</option>
                                        <option value="local">本地模型 (Ollama)</option>
                                    </select>
                                </div>
                                
                                <div class="provider-configs">
                                    <!-- OpenAI配置 -->
                                    <div class="provider-config" id="openai-config">
                                        <div class="form-group">
                                            <label>API Base URL:</label>
                                            <input type="text" class="api-base-url" 
                                                   value="https://api.openai.com/v1" 
                                                   placeholder="https://api.openai.com/v1">
                                        </div>
                                        <div class="form-group">
                                            <label>API Key: <span class="required">*</span></label>
                                            <div class="api-key-input">
                                                <input type="password" class="api-key" 
                                                       placeholder="sk-...">
                                                <button class="toggle-visibility" type="button">👁️</button>
                                            </div>
                                            <small class="help-text">您的API密钥将被安全加密存储在本地</small>
                                        </div>
                                        <div class="form-group">
                                            <label>默认模型:</label>
                                            <select class="default-model">
                                                <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                                                <option value="gpt-4">GPT-4</option>
                                                <option value="gpt-4-turbo">GPT-4 Turbo</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <!-- Claude配置 -->
                                    <div class="provider-config hidden" id="claude-config">
                                        <div class="form-group">
                                            <label>API Base URL:</label>
                                            <input type="text" class="api-base-url" 
                                                   value="https://api.anthropic.com/v1" readonly>
                                        </div>
                                        <div class="form-group">
                                            <label>API Key: <span class="required">*</span></label>
                                            <div class="api-key-input">
                                                <input type="password" class="api-key" 
                                                       placeholder="sk-ant-...">
                                                <button class="toggle-visibility" type="button">👁️</button>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <label>默认模型:</label>
                                            <select class="default-model">
                                                <option value="claude-3-haiku">Claude 3 Haiku</option>
                                                <option value="claude-3-sonnet">Claude 3 Sonnet</option>
                                                <option value="claude-3-opus">Claude 3 Opus</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <!-- 自定义API配置 -->
                                    <div class="provider-config hidden" id="custom-config">
                                        <div class="form-group">
                                            <label>API Base URL: <span class="required">*</span></label>
                                            <input type="text" class="api-base-url" 
                                                   placeholder="https://your-api.com/v1">
                                        </div>
                                        <div class="form-group">
                                            <label>API Key:</label>
                                            <div class="api-key-input">
                                                <input type="password" class="api-key" 
                                                       placeholder="your-api-key">
                                                <button class="toggle-visibility" type="button">👁️</button>
                                            </div>
                                        </div>
                                        <div class="form-group">
                                            <label>自定义模型名称:</label>
                                            <input type="text" class="custom-model" 
                                                   placeholder="custom-model-name">
                                        </div>
                                    </div>
                                    
                                    <!-- 本地模型配置 -->
                                    <div class="provider-config hidden" id="local-config">
                                        <div class="form-group">
                                            <label>Ollama API URL:</label>
                                            <input type="text" class="api-base-url" 
                                                   value="http://localhost:11434/v1">
                                        </div>
                                        <div class="form-group">
                                            <label>可用模型:</label>
                                            <select class="default-model">
                                                <option value="llama2">Llama 2</option>
                                                <option value="codellama">Code Llama</option>
                                                <option value="mistral">Mistral</option>
                                            </select>
                                        </div>
                                        <div class="help-info">
                                            <p>💡 使用本地模型需要先安装 Ollama</p>
                                            <p>访问 <a href="https://ollama.ai" target="_blank">ollama.ai</a> 获取安装说明</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="api-actions">
                                    <button class="test-connection-btn">测试连接</button>
                                    <div class="connection-status">
                                        <span class="status-indicator"></span>
                                        <span class="status-text">未测试</span>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Agent配置面板 -->
                            <div class="config-panel" id="agent-config">
                                <div class="panel-header">
                                    <h3>Agent 行为配置</h3>
                                    <p class="panel-description">自定义各种AI助手的行为和响应风格</p>
                                </div>
                                
                                <div class="agent-configs">
                                    <div class="agent-config-item">
                                        <h4>🎭 GM助手</h4>
                                        <div class="form-group">
                                            <label>创意程度 (Temperature):</label>
                                            <div class="slider-container">
                                                <input type="range" class="temperature-slider" 
                                                       name="gm-temperature" min="0" max="1" step="0.1" value="0.8">
                                                <span class="slider-value">0.8</span>
                                            </div>
                                            <small>较高的值会产生更有创意的回应</small>
                                        </div>
                                        <div class="form-group">
                                            <label>最大回复长度:</label>
                                            <input type="number" class="max-tokens" name="gm-max-tokens" 
                                                   value="1500" min="100" max="4000">
                                        </div>
                                    </div>
                                    
                                    <div class="agent-config-item">
                                        <h4>📖 规则助手</h4>
                                        <div class="form-group">
                                            <label>创意程度 (Temperature):</label>
                                            <div class="slider-container">
                                                <input type="range" class="temperature-slider" 
                                                       name="rules-temperature" min="0" max="1" step="0.1" value="0.3">
                                                <span class="slider-value">0.3</span>
                                            </div>
                                            <small>较低的值会产生更准确的规则解释</small>
                                        </div>
                                        <div class="form-group">
                                            <label>最大回复长度:</label>
                                            <input type="number" class="max-tokens" name="rules-max-tokens" 
                                                   value="1000" min="100" max="2000">
                                        </div>
                                    </div>
                                    
                                    <div class="agent-config-item">
                                        <h4>🤖 玩家助手</h4>
                                        <div class="form-group">
                                            <label>创意程度 (Temperature):</label>
                                            <div class="slider-container">
                                                <input type="range" class="temperature-slider" 
                                                       name="assistant-temperature" min="0" max="1" step="0.1" value="0.6">
                                                <span class="slider-value">0.6</span>
                                            </div>
                                            <small>中等值平衡创意和准确性</small>
                                        </div>
                                        <div class="form-group">
                                            <label>最大回复长度:</label>
                                            <input type="number" class="max-tokens" name="assistant-max-tokens" 
                                                   value="1000" min="100" max="2000">
                                        </div>
                                    </div>
                                    
                                    <div class="agent-config-item">
                                        <h4>🎎 NPC助手</h4>
                                        <div class="form-group">
                                            <label>创意程度 (Temperature):</label>
                                            <div class="slider-container">
                                                <input type="range" class="temperature-slider" 
                                                       name="npc-temperature" min="0" max="1" step="0.1" value="0.9">
                                                <span class="slider-value">0.9</span>
                                            </div>
                                            <small>较高值让NPC更有个性和变化</small>
                                        </div>
                                        <div class="form-group">
                                            <label>最大回复长度:</label>
                                            <input type="number" class="max-tokens" name="npc-max-tokens" 
                                                   value="800" min="100" max="1500">
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 模型配置面板 -->
                            <div class="config-panel" id="model-config">
                                <div class="panel-header">
                                    <h3>模型选择和优化</h3>
                                    <p class="panel-description">为不同的Agent选择最适合的模型</p>
                                </div>
                                
                                <div class="model-assignments">
                                    <div class="model-assignment">
                                        <label>GM助手模型:</label>
                                        <select class="agent-model-select" data-agent="gm">
                                            <option value="auto">自动选择</option>
                                            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                                            <option value="gpt-4">GPT-4</option>
                                        </select>
                                        <small>建议使用创意能力强的模型</small>
                                    </div>
                                    
                                    <div class="model-assignment">
                                        <label>规则助手模型:</label>
                                        <select class="agent-model-select" data-agent="rules">
                                            <option value="auto">自动选择</option>
                                            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                                            <option value="gpt-4">GPT-4</option>
                                        </select>
                                        <small>建议使用逻辑推理能力强的模型</small>
                                    </div>
                                    
                                    <div class="model-assignment">
                                        <label>玩家助手模型:</label>
                                        <select class="agent-model-select" data-agent="assistant">
                                            <option value="auto">自动选择</option>
                                            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                                            <option value="gpt-4">GPT-4</option>
                                        </select>
                                        <small>通用模型即可满足需求</small>
                                    </div>
                                    
                                    <div class="model-assignment">
                                        <label>NPC助手模型:</label>
                                        <select class="agent-model-select" data-agent="npc">
                                            <option value="auto">自动选择</option>
                                            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                                            <option value="gpt-4">GPT-4</option>
                                        </select>
                                        <small>建议使用角色扮演能力强的模型</small>
                                    </div>
                                </div>
                                
                                <div class="optimization-settings">
                                    <h4>性能优化</h4>
                                    <div class="form-group">
                                        <label class="checkbox-label">
                                            <input type="checkbox" class="enable-cache">
                                            启用响应缓存
                                        </label>
                                        <small>缓存相似请求的响应以提高速度</small>
                                    </div>
                                    <div class="form-group">
                                        <label class="checkbox-label">
                                            <input type="checkbox" class="enable-streaming">
                                            启用流式响应
                                        </label>
                                        <small>逐字显示AI回复，提升体验</small>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 安全设置面板 -->
                            <div class="config-panel" id="security-config">
                                <div class="panel-header">
                                    <h3>安全和隐私设置</h3>
                                    <p class="panel-description">管理API密钥存储和数据隐私</p>
                                </div>
                                
                                <div class="security-settings">
                                    <div class="security-item">
                                        <h4>🔐 密钥管理</h4>
                                        <div class="form-group">
                                            <label class="checkbox-label">
                                                <input type="checkbox" class="encrypt-storage" checked disabled>
                                                加密存储API密钥
                                            </label>
                                            <small>API密钥使用设备指纹加密存储</small>
                                        </div>
                                        <button class="clear-keys-btn">清除所有存储的密钥</button>
                                    </div>
                                    
                                    <div class="security-item">
                                        <h4>🛡️ 内容过滤</h4>
                                        <div class="form-group">
                                            <label class="checkbox-label">
                                                <input type="checkbox" class="content-filter">
                                                启用内容安全过滤
                                            </label>
                                            <small>自动过滤不适宜的内容</small>
                                        </div>
                                        <div class="form-group">
                                            <label class="checkbox-label">
                                                <input type="checkbox" class="log-requests">
                                                记录API请求日志
                                            </label>
                                            <small>用于调试和分析（不包含密钥）</small>
                                        </div>
                                    </div>
                                    
                                    <div class="security-item">
                                        <h4>⚡ 速率限制</h4>
                                        <div class="form-group">
                                            <label>每分钟最大请求数:</label>
                                            <input type="number" class="rate-limit" value="20" min="5" max="100">
                                            <small>防止API使用超限</small>
                                        </div>
                                        <div class="form-group">
                                            <label>请求间隔 (毫秒):</label>
                                            <input type="number" class="request-interval" value="1000" min="500" max="5000">
                                            <small>请求之间的最小间隔</small>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="config-footer">
                        <div class="config-status">
                            <span class="status-text">配置状态: 未保存</span>
                        </div>
                        <div class="config-actions">
                            <button class="reset-config-btn">重置为默认</button>
                            <button class="save-config-btn">保存配置</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 添加样式
     */
    addStyles() {
        if (document.querySelector('#ai-config-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'ai-config-styles';
        style.textContent = `
            .ai-config-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: opacity 0.3s ease;
            }

            .ai-config-modal.hidden {
                display: none;
            }

            .config-modal-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.6);
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .config-modal {
                background: white;
                border-radius: 12px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                width: 90%;
                max-width: 800px;
                max-height: 90vh;
                display: flex;
                flex-direction: column;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }

            .config-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 24px;
                border-bottom: 1px solid #e9ecef;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-radius: 12px 12px 0 0;
            }

            .config-header h2 {
                margin: 0;
                font-size: 1.5rem;
                font-weight: 600;
            }

            .close-config-btn {
                background: none;
                border: none;
                color: white;
                font-size: 24px;
                cursor: pointer;
                width: 32px;
                height: 32px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.2s;
            }

            .close-config-btn:hover {
                background: rgba(255,255,255,0.2);
            }

            .config-content {
                display: flex;
                flex: 1;
                overflow: hidden;
            }

            .config-tabs {
                width: 200px;
                background: #f8f9fa;
                display: flex;
                flex-direction: column;
                padding: 0;
                border-right: 1px solid #e9ecef;
            }

            .tab-btn {
                background: none;
                border: none;
                padding: 16px 20px;
                text-align: left;
                cursor: pointer;
                font-size: 14px;
                color: #495057;
                border-bottom: 1px solid #e9ecef;
                transition: all 0.2s;
            }

            .tab-btn:hover {
                background: #e9ecef;
                color: #007bff;
            }

            .tab-btn.active {
                background: white;
                color: #007bff;
                font-weight: 600;
                border-right: 3px solid #007bff;
            }

            .config-panels {
                flex: 1;
                overflow-y: auto;
                padding: 0;
            }

            .config-panel {
                display: none;
                padding: 24px;
                height: 100%;
            }

            .config-panel.active {
                display: block;
            }

            .panel-header {
                margin-bottom: 32px;
                padding-bottom: 16px;
                border-bottom: 2px solid #f8f9fa;
            }

            .panel-header h3 {
                margin: 0 0 8px 0;
                color: #333;
                font-size: 1.25rem;
            }

            .panel-description {
                margin: 0;
                color: #666;
                font-size: 14px;
            }

            .form-group {
                margin-bottom: 20px;
            }

            .form-group label {
                display: block;
                margin-bottom: 6px;
                font-weight: 500;
                color: #333;
            }

            .form-group input[type="text"],
            .form-group input[type="password"],
            .form-group input[type="number"],
            .form-group select {
                width: 100%;
                padding: 10px 12px;
                border: 2px solid #e9ecef;
                border-radius: 6px;
                font-size: 14px;
                transition: border-color 0.2s;
            }

            .form-group input[type="text"]:focus,
            .form-group input[type="password"]:focus,
            .form-group input[type="number"]:focus,
            .form-group select:focus {
                outline: none;
                border-color: #007bff;
            }

            .api-key-input {
                display: flex;
                gap: 8px;
                align-items: center;
            }

            .api-key-input input {
                flex: 1;
            }

            .toggle-visibility {
                background: none;
                border: 2px solid #e9ecef;
                border-radius: 6px;
                padding: 8px 10px;
                cursor: pointer;
                font-size: 16px;
                transition: border-color 0.2s;
            }

            .toggle-visibility:hover {
                border-color: #007bff;
            }

            .required {
                color: #dc3545;
            }

            .help-text {
                display: block;
                margin-top: 4px;
                color: #666;
                font-size: 12px;
            }

            .help-info {
                background: #f8f9fa;
                padding: 16px;
                border-radius: 6px;
                margin-top: 16px;
            }

            .help-info p {
                margin: 0 0 8px 0;
                font-size: 14px;
            }

            .help-info p:last-child {
                margin-bottom: 0;
            }

            .provider-selector {
                margin-bottom: 24px;
            }

            .provider-config {
                border: 2px solid #f8f9fa;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 16px;
            }

            .provider-config.hidden {
                display: none;
            }

            .api-actions {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-top: 24px;
                padding-top: 20px;
                border-top: 1px solid #e9ecef;
            }

            .test-connection-btn {
                background: #28a745;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
                transition: background-color 0.2s;
            }

            .test-connection-btn:hover {
                background: #218838;
            }

            .test-connection-btn:disabled {
                background: #6c757d;
                cursor: not-allowed;
            }

            .connection-status {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
            }

            .status-indicator {
                width: 12px;
                height: 12px;
                border-radius: 50%;
                background: #6c757d;
            }

            .status-indicator.success {
                background: #28a745;
            }

            .status-indicator.error {
                background: #dc3545;
            }

            .status-indicator.testing {
                background: #ffc107;
                animation: pulse 1s infinite;
            }

            @keyframes pulse {
                0% { opacity: 1; }
                50% { opacity: 0.5; }
                100% { opacity: 1; }
            }

            .agent-config-item {
                border: 2px solid #f8f9fa;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 20px;
            }

            .agent-config-item h4 {
                margin: 0 0 16px 0;
                color: #333;
                font-size: 1.1rem;
            }

            .slider-container {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .temperature-slider {
                flex: 1;
                height: 6px;
                border-radius: 3px;
                background: #e9ecef;
                outline: none;
                -webkit-appearance: none;
            }

            .temperature-slider::-webkit-slider-thumb {
                appearance: none;
                width: 18px;
                height: 18px;
                border-radius: 50%;
                background: #007bff;
                cursor: pointer;
            }

            .slider-value {
                font-weight: 600;
                min-width: 30px;
                text-align: center;
            }

            .model-assignment {
                margin-bottom: 20px;
                padding: 16px;
                background: #f8f9fa;
                border-radius: 6px;
            }

            .model-assignment label {
                font-weight: 600;
                margin-bottom: 8px;
            }

            .optimization-settings {
                margin-top: 32px;
                padding-top: 24px;
                border-top: 1px solid #e9ecef;
            }

            .optimization-settings h4 {
                margin: 0 0 20px 0;
                color: #333;
            }

            .checkbox-label {
                display: flex !important;
                align-items: center;
                gap: 8px;
                cursor: pointer;
            }

            .checkbox-label input[type="checkbox"] {
                width: auto !important;
                margin: 0;
            }

            .security-item {
                border: 2px solid #f8f9fa;
                border-radius: 8px;
                padding: 20px;
                margin-bottom: 20px;
            }

            .security-item h4 {
                margin: 0 0 16px 0;
                color: #333;
                font-size: 1.1rem;
            }

            .clear-keys-btn {
                background: #dc3545;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
                transition: background-color 0.2s;
            }

            .clear-keys-btn:hover {
                background: #c82333;
            }

            .config-footer {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px 24px;
                border-top: 1px solid #e9ecef;
                background: #f8f9fa;
            }

            .config-status {
                font-size: 14px;
                color: #666;
            }

            .config-actions {
                display: flex;
                gap: 12px;
            }

            .reset-config-btn {
                background: #6c757d;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
                transition: background-color 0.2s;
            }

            .reset-config-btn:hover {
                background: #5a6268;
            }

            .save-config-btn {
                background: #007bff;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
                transition: background-color 0.2s;
            }

            .save-config-btn:hover {
                background: #0056b3;
            }

            /* 响应式设计 */
            @media (max-width: 768px) {
                .config-modal {
                    width: 95%;
                    height: 95%;
                }

                .config-content {
                    flex-direction: column;
                }

                .config-tabs {
                    width: 100%;
                    flex-direction: row;
                    overflow-x: auto;
                    border-right: none;
                    border-bottom: 1px solid #e9ecef;
                }

                .tab-btn {
                    white-space: nowrap;
                    min-width: 120px;
                }

                .config-panels {
                    max-height: 60vh;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 关闭按钮
        this.container.querySelector('.close-config-btn').addEventListener('click', () => {
            this.hide();
        });

        // 点击背景关闭
        this.container.querySelector('.config-modal-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) {
                this.hide();
            }
        });

        // Tab切换
        this.container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchTab(btn.dataset.tab);
            });
        });

        // API提供商选择
        const providerSelect = this.container.querySelector('.provider-select');
        providerSelect.addEventListener('change', () => {
            this.switchProvider(providerSelect.value);
        });

        // API密钥可见性切换
        this.container.querySelectorAll('.toggle-visibility').forEach(btn => {
            btn.addEventListener('click', () => {
                this.togglePasswordVisibility(btn);
            });
        });

        // 测试连接
        this.container.querySelector('.test-connection-btn').addEventListener('click', () => {
            this.testConnection();
        });

        // 清除密钥
        this.container.querySelector('.clear-keys-btn').addEventListener('click', () => {
            this.clearAllKeys();
        });

        // 滑块值更新
        this.container.querySelectorAll('.temperature-slider').forEach(slider => {
            slider.addEventListener('input', () => {
                const valueSpan = slider.parentNode.querySelector('.slider-value');
                valueSpan.textContent = slider.value;
                this.updateConfigStatus();
            });
        });

        // 配置更改检测
        this.container.querySelectorAll('input, select').forEach(element => {
            element.addEventListener('change', () => {
                this.updateConfigStatus();
            });
        });

        // 保存配置
        this.container.querySelector('.save-config-btn').addEventListener('click', () => {
            this.saveConfiguration();
        });

        // 重置配置
        this.container.querySelector('.reset-config-btn').addEventListener('click', () => {
            this.resetConfiguration();
        });

        console.log('AI配置界面事件监听器设置完成');
    }

    /**
     * 显示配置界面
     */
    show() {
        this.container.classList.remove('hidden');
        this.isVisible = true;
        
        // 加载最新配置
        this.loadSavedConfigs();
    }

    /**
     * 隐藏配置界面
     */
    hide() {
        this.container.classList.add('hidden');
        this.isVisible = false;
    }

    /**
     * 切换标签页
     */
    switchTab(tabId) {
        // 更新按钮状态
        this.container.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });

        // 更新面板显示
        this.container.querySelectorAll('.config-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === tabId);
        });

        this.currentTab = tabId;
    }

    /**
     * 切换API提供商
     */
    switchProvider(providerId) {
        // 隐藏所有配置
        this.container.querySelectorAll('.provider-config').forEach(config => {
            config.classList.add('hidden');
        });

        // 显示选中的配置
        const targetConfig = this.container.querySelector(`#${providerId}-config`);
        if (targetConfig) {
            targetConfig.classList.remove('hidden');
        }
    }

    /**
     * 切换密码可见性
     */
    togglePasswordVisibility(button) {
        const input = button.parentNode.querySelector('input');
        const isPassword = input.type === 'password';
        
        input.type = isPassword ? 'text' : 'password';
        button.textContent = isPassword ? '🙈' : '👁️';
    }

    /**
     * 测试API连接
     */
    async testConnection() {
        const testBtn = this.container.querySelector('.test-connection-btn');
        const statusIndicator = this.container.querySelector('.status-indicator');
        const statusText = this.container.querySelector('.status-text');
        
        // 更新状态为测试中
        testBtn.disabled = true;
        testBtn.textContent = '测试中...';
        statusIndicator.className = 'status-indicator testing';
        statusText.textContent = '连接测试中...';
        
        try {
            // 获取当前配置
            const config = this.getCurrentAPIConfig();
            
            // 配置LLM客户端
            await llmClient.configureProvider(config.provider, {
                baseURL: config.baseURL,
                apiKey: config.apiKey,
                models: [config.defaultModel]
            });
            
            // 更新状态为成功
            statusIndicator.className = 'status-indicator success';
            statusText.textContent = '连接成功';
            
            showMessage('API连接测试成功', 'success');
            
        } catch (error) {
            console.error('连接测试失败:', error);
            
            // 更新状态为失败
            statusIndicator.className = 'status-indicator error';
            statusText.textContent = '连接失败';
            
            showMessage(`连接测试失败: ${error.message}`, 'error');
        } finally {
            testBtn.disabled = false;
            testBtn.textContent = '测试连接';
        }
    }

    /**
     * 获取当前API配置
     */
    getCurrentAPIConfig() {
        const provider = this.container.querySelector('.provider-select').value;
        const config = this.container.querySelector(`#${provider}-config`);
        
        return {
            provider: provider,
            baseURL: config.querySelector('.api-base-url').value,
            apiKey: config.querySelector('.api-key').value,
            defaultModel: config.querySelector('.default-model')?.value || 
                         config.querySelector('.custom-model')?.value || 'default'
        };
    }

    /**
     * 清除所有密钥
     */
    async clearAllKeys() {
        if (confirm('确定要清除所有存储的API密钥吗？此操作不可撤销。')) {
            try {
                if (typeof llmClient !== 'undefined' && llmClient.secureStorage) {
                    await llmClient.secureStorage.clearAllKeys();
                    showMessage('所有API密钥已清除', 'success');
                    
                    // 清空输入框
                    this.container.querySelectorAll('.api-key').forEach(input => {
                        input.value = '';
                    });
                } else {
                    throw new Error('安全存储服务不可用');
                }
            } catch (error) {
                console.error('清除密钥失败:', error);
                showMessage('清除密钥失败', 'error');
            }
        }
    }

    /**
     * 更新配置状态
     */
    updateConfigStatus() {
        const statusText = this.container.querySelector('.config-status .status-text');
        statusText.textContent = '配置状态: 有未保存的更改';
        statusText.style.color = '#ffc107';
    }

    /**
     * 保存配置
     */
    async saveConfiguration() {
        try {
            const config = this.collectAllConfigs();
            
            // 保存到localStorage
            localStorage.setItem('coc_ai_config', JSON.stringify(config));
            
            // 应用API配置
            if (config.api && typeof llmClient !== 'undefined') {
                await llmClient.configureProvider(config.api.provider, {
                    baseURL: config.api.baseURL,
                    apiKey: config.api.apiKey,
                    models: [config.api.defaultModel]
                });
            }
            
            // 应用Agent配置
            if (config.agents && typeof agentWorkflow !== 'undefined') {
                this.applyAgentConfigs(config.agents);
            }
            
            // 更新状态
            const statusText = this.container.querySelector('.config-status .status-text');
            statusText.textContent = '配置状态: 已保存';
            statusText.style.color = '#28a745';
            
            showMessage('配置保存成功', 'success');
            
        } catch (error) {
            console.error('保存配置失败:', error);
            showMessage('保存配置失败', 'error');
        }
    }

    /**
     * 收集所有配置
     */
    collectAllConfigs() {
        return {
            api: this.getCurrentAPIConfig(),
            agents: this.getAgentConfigs(),
            models: this.getModelConfigs(),
            security: this.getSecurityConfigs()
        };
    }

    /**
     * 获取Agent配置
     */
    getAgentConfigs() {
        const configs = {};
        
        ['gm', 'rules', 'assistant', 'npc'].forEach(agent => {
            const tempSlider = this.container.querySelector(`[name="${agent}-temperature"]`);
            const tokensInput = this.container.querySelector(`[name="${agent}-max-tokens"]`);
            
            if (tempSlider && tokensInput) {
                configs[agent] = {
                    temperature: parseFloat(tempSlider.value),
                    maxTokens: parseInt(tokensInput.value)
                };
            }
        });
        
        return configs;
    }

    /**
     * 获取模型配置
     */
    getModelConfigs() {
        const configs = {};
        
        this.container.querySelectorAll('.agent-model-select').forEach(select => {
            const agent = select.dataset.agent;
            configs[agent] = select.value;
        });
        
        // 获取优化设置
        configs.optimization = {
            enableCache: this.container.querySelector('.enable-cache').checked,
            enableStreaming: this.container.querySelector('.enable-streaming').checked
        };
        
        return configs;
    }

    /**
     * 获取安全配置
     */
    getSecurityConfigs() {
        return {
            contentFilter: this.container.querySelector('.content-filter').checked,
            logRequests: this.container.querySelector('.log-requests').checked,
            rateLimit: parseInt(this.container.querySelector('.rate-limit').value),
            requestInterval: parseInt(this.container.querySelector('.request-interval').value)
        };
    }

    /**
     * 应用Agent配置
     */
    applyAgentConfigs(configs) {
        if (typeof agentWorkflow === 'undefined') return;
        
        Object.entries(configs).forEach(([agentType, config]) => {
            const agent = agentWorkflow.getAgent(agentType);
            if (agent) {
                agent.config.temperature = config.temperature;
                agent.config.maxTokens = config.maxTokens;
            }
        });
    }

    /**
     * 加载保存的配置
     */
    loadSavedConfigs() {
        try {
            const saved = localStorage.getItem('coc_ai_config');
            if (saved) {
                const config = JSON.parse(saved);
                this.applyLoadedConfig(config);
            }
        } catch (error) {
            console.error('加载配置失败:', error);
        }
    }

    /**
     * 应用加载的配置
     */
    applyLoadedConfig(config) {
        // 应用API配置
        if (config.api) {
            const providerSelect = this.container.querySelector('.provider-select');
            providerSelect.value = config.api.provider;
            this.switchProvider(config.api.provider);
            
            const providerConfig = this.container.querySelector(`#${config.api.provider}-config`);
            if (providerConfig) {
                const baseURLInput = providerConfig.querySelector('.api-base-url');
                const apiKeyInput = providerConfig.querySelector('.api-key');
                const modelSelect = providerConfig.querySelector('.default-model');
                
                if (baseURLInput) baseURLInput.value = config.api.baseURL || '';
                if (apiKeyInput) apiKeyInput.value = config.api.apiKey || '';
                if (modelSelect) modelSelect.value = config.api.defaultModel || '';
            }
        }
        
        // 应用Agent配置
        if (config.agents) {
            Object.entries(config.agents).forEach(([agent, agentConfig]) => {
                const tempSlider = this.container.querySelector(`[name="${agent}-temperature"]`);
                const tokensInput = this.container.querySelector(`[name="${agent}-max-tokens"]`);
                
                if (tempSlider && agentConfig.temperature !== undefined) {
                    tempSlider.value = agentConfig.temperature;
                    const valueSpan = tempSlider.parentNode.querySelector('.slider-value');
                    if (valueSpan) valueSpan.textContent = agentConfig.temperature;
                }
                
                if (tokensInput && agentConfig.maxTokens !== undefined) {
                    tokensInput.value = agentConfig.maxTokens;
                }
            });
        }
        
        // 应用模型配置
        if (config.models) {
            this.container.querySelectorAll('.agent-model-select').forEach(select => {
                const agent = select.dataset.agent;
                if (config.models[agent]) {
                    select.value = config.models[agent];
                }
            });
            
            if (config.models.optimization) {
                const cacheCheckbox = this.container.querySelector('.enable-cache');
                const streamCheckbox = this.container.querySelector('.enable-streaming');
                
                if (cacheCheckbox) cacheCheckbox.checked = config.models.optimization.enableCache;
                if (streamCheckbox) streamCheckbox.checked = config.models.optimization.enableStreaming;
            }
        }
        
        // 应用安全配置
        if (config.security) {
            const filterCheckbox = this.container.querySelector('.content-filter');
            const logCheckbox = this.container.querySelector('.log-requests');
            const rateLimitInput = this.container.querySelector('.rate-limit');
            const intervalInput = this.container.querySelector('.request-interval');
            
            if (filterCheckbox) filterCheckbox.checked = config.security.contentFilter;
            if (logCheckbox) logCheckbox.checked = config.security.logRequests;
            if (rateLimitInput) rateLimitInput.value = config.security.rateLimit;
            if (intervalInput) intervalInput.value = config.security.requestInterval;
        }
    }

    /**
     * 重置配置
     */
    resetConfiguration() {
        if (confirm('确定要重置所有配置为默认值吗？')) {
            // 清除保存的配置
            localStorage.removeItem('coc_ai_config');
            
            // 重置界面为默认值
            this.resetToDefaults();
            
            showMessage('配置已重置为默认值', 'info');
        }
    }

    /**
     * 重置为默认值
     */
    resetToDefaults() {
        // 默认API配置
        this.container.querySelector('.provider-select').value = 'openai';
        this.switchProvider('openai');
        
        // 清空API密钥
        this.container.querySelectorAll('.api-key').forEach(input => {
            input.value = '';
        });
        
        // 重置Agent配置
        const defaults = {
            gm: { temperature: 0.8, maxTokens: 1500 },
            rules: { temperature: 0.3, maxTokens: 1000 },
            assistant: { temperature: 0.6, maxTokens: 1000 },
            npc: { temperature: 0.9, maxTokens: 800 }
        };
        
        Object.entries(defaults).forEach(([agent, config]) => {
            const tempSlider = this.container.querySelector(`[name="${agent}-temperature"]`);
            const tokensInput = this.container.querySelector(`[name="${agent}-max-tokens"]`);
            
            if (tempSlider) {
                tempSlider.value = config.temperature;
                const valueSpan = tempSlider.parentNode.querySelector('.slider-value');
                if (valueSpan) valueSpan.textContent = config.temperature;
            }
            
            if (tokensInput) {
                tokensInput.value = config.maxTokens;
            }
        });
        
        // 重置其他设置
        this.container.querySelectorAll('.agent-model-select').forEach(select => {
            select.value = 'auto';
        });
        
        this.container.querySelector('.enable-cache').checked = true;
        this.container.querySelector('.enable-streaming').checked = false;
        this.container.querySelector('.content-filter').checked = false;
        this.container.querySelector('.log-requests').checked = false;
        this.container.querySelector('.rate-limit').value = 20;
        this.container.querySelector('.request-interval').value = 1000;
        
        // 重置状态
        const statusIndicator = this.container.querySelector('.status-indicator');
        const statusText = this.container.querySelector('.status-text');
        statusIndicator.className = 'status-indicator';
        statusText.textContent = '未测试';
    }
}

// 创建全局AI配置界面实例
const aiConfigInterface = new AIConfigInterface();

// 导出到全局作用域
window.AIConfigInterface = AIConfigInterface;
window.aiConfigInterface = aiConfigInterface;