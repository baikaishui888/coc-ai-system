// COC跑团AI系统 - AI聊天界面
// 创建时间: 2025-08-03
// 功能: 现代化聊天界面，支持多Agent交互

/**
 * AI聊天界面管理器
 */
class AIChatInterface {
    constructor() {
        this.container = null;
        this.messageContainer = null;
        this.inputContainer = null;
        this.messages = [];
        this.currentSession = null;
        this.isVisible = false;
        this.autoScroll = true;
        this.typingIndicator = null;
        
        this.initializeInterface();
        this.setupEventListeners();
    }

    /**
     * 初始化聊天界面
     */
    initializeInterface() {
        // 创建主容器
        this.container = document.createElement('div');
        this.container.id = 'ai-chat-interface';
        this.container.className = 'ai-chat-interface hidden';
        this.container.innerHTML = this.createHTML();
        
        // 添加到页面
        document.body.appendChild(this.container);
        
        // 获取子元素引用
        this.messageContainer = this.container.querySelector('.chat-messages');
        this.inputContainer = this.container.querySelector('.chat-input-container');
        this.inputField = this.container.querySelector('.message-input');
        this.sendButton = this.container.querySelector('.send-button');
        this.agentSelector = this.container.querySelector('.agent-selector');
        
        // 添加样式
        this.addStyles();
        
        console.log('AI聊天界面初始化完成');
    }

    /**
     * 创建HTML结构
     */
    createHTML() {
        return `
            <div class="chat-header">
                <div class="chat-title">
                    <h3>COC AI助手</h3>
                    <span class="session-indicator">未开始会话</span>
                </div>
                <div class="chat-controls">
                    <div class="agent-selector-container">
                        <label>Agent:</label>
                        <select class="agent-selector">
                            <option value="auto">自动选择</option>
                            <option value="assistant">玩家助手</option>
                            <option value="gm">GM助手</option>
                            <option value="rules">规则助手</option>
                        </select>
                    </div>
                    <button class="chat-toggle-btn" type="button">
                        <span class="toggle-icon">−</span>
                    </button>
                    <button class="chat-close-btn" type="button">
                        <span class="close-icon">×</span>
                    </button>
                </div>
            </div>
            
            <div class="chat-body">
                <div class="chat-messages">
                    <div class="welcome-message">
                        <div class="message system-message">
                            <div class="message-content">
                                <p>欢迎使用COC跑团AI助手！</p>
                                <p>我可以帮助您：</p>
                                <ul>
                                    <li>🎭 协助GM创建剧情和场景</li>
                                    <li>📖 解答COC规则问题</li>
                                    <li>🎲 进行技能检定和计算</li>
                                    <li>🤝 扮演NPC角色</li>
                                    <li>💡 为玩家提供行动建议</li>
                                </ul>
                                <p>选择适合的Agent或直接开始对话吧！</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="agent-status-bar">
                    <div class="active-agents">
                        <span class="status-label">活跃Agent:</span>
                        <div class="agent-indicators"></div>
                    </div>
                    <div class="processing-indicator hidden">
                        <div class="dot-pulse"></div>
                        <span>AI正在思考...</span>
                    </div>
                </div>
            </div>
            
            <div class="chat-footer">
                <div class="chat-input-container">
                    <textarea class="message-input" placeholder="输入您的消息... (Shift+Enter换行，Enter发送)" 
                             rows="1" maxlength="2000"></textarea>
                    <div class="input-actions">
                        <button class="send-button" type="button">
                            <span class="send-icon">→</span>
                        </button>
                    </div>
                </div>
                
                <div class="quick-actions">
                    <button class="quick-action-btn" data-action="rule-query">
                        <span class="action-icon">📖</span>
                        <span class="action-text">规则查询</span>
                    </button>
                    <button class="quick-action-btn" data-action="dice-roll">
                        <span class="action-icon">🎲</span>
                        <span class="action-text">投掷骰子</span>
                    </button>
                    <button class="quick-action-btn" data-action="scene-gen">
                        <span class="action-icon">🎭</span>
                        <span class="action-text">生成场景</span>
                    </button>
                    <button class="quick-action-btn" data-action="clear-chat">
                        <span class="action-icon">🗑️</span>
                        <span class="action-text">清空对话</span>
                    </button>
                </div>
            </div>
        `;
    }

    /**
     * 添加样式
     */
    addStyles() {
        if (document.querySelector('#ai-chat-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'ai-chat-styles';
        style.textContent = `
            .ai-chat-interface {
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 400px;
                max-width: calc(100vw - 40px);
                height: 600px;
                max-height: calc(100vh - 40px);
                background: white;
                border-radius: 16px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.15);
                z-index: 1000;
                display: flex;
                flex-direction: column;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                transition: all 0.3s ease;
            }

            .ai-chat-interface.hidden {
                display: none;
            }

            .ai-chat-interface.minimized {
                height: 60px;
            }

            .ai-chat-interface.minimized .chat-body,
            .ai-chat-interface.minimized .chat-footer {
                display: none;
            }

            /* Header */
            .chat-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 16px 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-radius: 16px 16px 0 0;
                border-bottom: 1px solid rgba(255,255,255,0.2);
            }

            .chat-title h3 {
                margin: 0;
                font-size: 16px;
                font-weight: 600;
            }

            .session-indicator {
                font-size: 12px;
                opacity: 0.8;
                margin-top: 2px;
                display: block;
            }

            .chat-controls {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .agent-selector-container {
                display: flex;
                align-items: center;
                gap: 6px;
                font-size: 12px;
            }

            .agent-selector {
                background: rgba(255,255,255,0.2);
                border: 1px solid rgba(255,255,255,0.3);
                color: white;
                border-radius: 4px;
                padding: 4px 6px;
                font-size: 11px;
            }

            .agent-selector option {
                background: #333;
                color: white;
            }

            .chat-toggle-btn, .chat-close-btn {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background-color 0.2s;
            }

            .chat-toggle-btn:hover, .chat-close-btn:hover {
                background: rgba(255,255,255,0.2);
            }

            /* Body */
            .chat-body {
                flex: 1;
                display: flex;
                flex-direction: column;
                overflow: hidden;
            }

            .chat-messages {
                flex: 1;
                overflow-y: auto;
                padding: 16px;
                scroll-behavior: smooth;
            }

            .chat-messages::-webkit-scrollbar {
                width: 4px;
            }

            .chat-messages::-webkit-scrollbar-track {
                background: #f1f1f1;
            }

            .chat-messages::-webkit-scrollbar-thumb {
                background: #c1c1c1;
                border-radius: 2px;
            }

            /* Messages */
            .message {
                margin-bottom: 16px;
                max-width: 100%;
            }

            .message.user {
                display: flex;
                justify-content: flex-end;
            }

            .message.assistant, .message.gm, .message.rules, .message.npc {
                display: flex;
                justify-content: flex-start;
            }

            .message.system-message {
                display: flex;
                justify-content: center;
            }

            .message-content {
                max-width: 85%;
                padding: 12px 16px;
                border-radius: 16px;
                word-wrap: break-word;
                position: relative;
            }

            .message.user .message-content {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-bottom-right-radius: 4px;
            }

            .message.assistant .message-content {
                background: #f1f3f4;
                color: #333;
                border: 1px solid #e8e8e8;
                border-bottom-left-radius: 4px;
            }

            .message.gm .message-content {
                background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
                color: white;
                border-bottom-left-radius: 4px;
            }

            .message.rules .message-content {
                background: linear-gradient(135deg, #00d2d3 0%, #54a0ff 100%);
                color: white;
                border-bottom-left-radius: 4px;
            }

            .message.npc .message-content {
                background: linear-gradient(135deg, #5f27cd 0%, #341f97 100%);
                color: white;
                border-bottom-left-radius: 4px;
            }

            .message.system-message .message-content {
                background: #fff3cd;
                color: #856404;
                border: 1px solid #ffeaa7;
                text-align: center;
                max-width: 100%;
            }

            .message-header {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 4px;
                font-size: 12px;
                opacity: 0.8;
            }

            .agent-name {
                font-weight: 600;
            }

            .message-time {
                font-size: 10px;
            }

            .message-content p {
                margin: 0 0 8px 0;
            }

            .message-content p:last-child {
                margin-bottom: 0;
            }

            .message-content ul {
                margin: 8px 0;
                padding-left: 20px;
            }

            .message-content ul li {
                margin-bottom: 4px;
            }

            /* Agent Status Bar */
            .agent-status-bar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 16px;
                background: #f8f9fa;
                border-top: 1px solid #e9ecef;
                font-size: 12px;
            }

            .active-agents {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .status-label {
                color: #666;
            }

            .agent-indicators {
                display: flex;
                gap: 4px;
            }

            .agent-indicator {
                padding: 2px 6px;
                border-radius: 10px;
                font-size: 10px;
                font-weight: 500;
            }

            .agent-indicator.assistant {
                background: #e3f2fd;
                color: #1976d2;
            }

            .agent-indicator.gm {
                background: #ffebee;
                color: #d32f2f;
            }

            .agent-indicator.rules {
                background: #e0f2f1;
                color: #00796b;
            }

            .agent-indicator.npc {
                background: #f3e5f5;
                color: #7b1fa2;
            }

            .processing-indicator {
                display: flex;
                align-items: center;
                gap: 6px;
                color: #666;
            }

            .processing-indicator.hidden {
                display: none;
            }

            .dot-pulse {
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background: #666;
                animation: dotPulse 1.4s infinite ease-in-out both;
            }

            .dot-pulse:before,
            .dot-pulse:after {
                content: '';
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background: #666;
                animation: dotPulse 1.4s infinite ease-in-out both;
                position: absolute;
            }

            .dot-pulse:before {
                left: -6px;
                animation-delay: -0.32s;
            }

            .dot-pulse:after {
                left: 6px;
                animation-delay: -0.16s;
            }

            @keyframes dotPulse {
                0%, 80%, 100% {
                    transform: scale(0);
                }
                40% {
                    transform: scale(1);
                }
            }

            /* Footer */
            .chat-footer {
                border-top: 1px solid #e9ecef;
            }

            .chat-input-container {
                padding: 16px;
                display: flex;
                gap: 8px;
                align-items: flex-end;
            }

            .message-input {
                flex: 1;
                border: 1px solid #ddd;
                border-radius: 20px;
                padding: 12px 16px;
                resize: none;
                max-height: 120px;
                font-family: inherit;
                font-size: 14px;
                outline: none;
                transition: border-color 0.2s;
            }

            .message-input:focus {
                border-color: #667eea;
            }

            .send-button {
                width: 40px;
                height: 40px;
                border: none;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border-radius: 50%;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.2s;
            }

            .send-button:hover {
                transform: scale(1.05);
            }

            .send-button:disabled {
                background: #ccc;
                cursor: not-allowed;
                transform: none;
            }

            /* Quick Actions */
            .quick-actions {
                display: flex;
                gap: 8px;
                padding: 8px 16px 16px;
                overflow-x: auto;
            }

            .quick-actions::-webkit-scrollbar {
                height: 2px;
            }

            .quick-actions::-webkit-scrollbar-track {
                background: transparent;
            }

            .quick-actions::-webkit-scrollbar-thumb {
                background: #ddd;
                border-radius: 1px;
            }

            .quick-action-btn {
                display: flex;
                align-items: center;
                gap: 4px;
                padding: 6px 10px;
                border: 1px solid #ddd;
                background: white;
                border-radius: 16px;
                cursor: pointer;
                font-size: 11px;
                white-space: nowrap;
                transition: all 0.2s;
            }

            .quick-action-btn:hover {
                background: #f5f5f5;
                border-color: #bbb;
            }

            .action-icon {
                font-size: 12px;
            }

            /* Typing indicator */
            .typing-indicator {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 12px 16px;
                color: #666;
                font-style: italic;
                font-size: 14px;
            }

            .typing-dots {
                display: flex;
                gap: 2px;
            }

            .typing-dot {
                width: 4px;
                height: 4px;
                border-radius: 50%;
                background: #666;
                animation: typingDot 1.4s infinite ease-in-out;
            }

            .typing-dot:nth-child(1) { animation-delay: -0.32s; }
            .typing-dot:nth-child(2) { animation-delay: -0.16s; }
            .typing-dot:nth-child(3) { animation-delay: 0s; }

            @keyframes typingDot {
                0%, 60%, 100% {
                    transform: translateY(0);
                    opacity: 0.4;
                }
                30% {
                    transform: translateY(-10px);
                    opacity: 1;
                }
            }

            /* Responsive */
            @media (max-width: 768px) {
                .ai-chat-interface {
                    bottom: 0;
                    right: 0;
                    left: 0;
                    width: 100%;
                    height: 100vh;
                    max-height: 100vh;
                    border-radius: 0;
                }

                .chat-header {
                    border-radius: 0;
                }
            }
        `;
        
        document.head.appendChild(style);
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 发送消息
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // 输入框事件
        this.inputField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        this.inputField.addEventListener('input', () => {
            this.autoResizeTextarea();
        });

        // 切换显示/隐藏
        this.container.querySelector('.chat-toggle-btn').addEventListener('click', () => {
            this.toggleMinimize();
        });

        // 关闭聊天
        this.container.querySelector('.chat-close-btn').addEventListener('click', () => {
            this.hide();
        });

        // 快速操作按钮
        this.container.querySelectorAll('.quick-action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleQuickAction(btn.dataset.action);
            });
        });

        // Agent选择
        this.agentSelector.addEventListener('change', () => {
            this.updateAgentIndicator();
        });

        // 监听Agent工作流事件
        if (typeof agentWorkflow !== 'undefined') {
            agentWorkflow.eventBus.on('agent:responded', (data) => {
                this.addMessage({
                    type: data.agentId,
                    content: data.response,
                    timestamp: new Date().toISOString(),
                    agentName: data.agent.name
                });
                this.hideProcessingIndicator();
            });

            agentWorkflow.eventBus.on('agent:status_changed', (data) => {
                this.updateAgentStatus(data.agentId, data.newStatus);
            });
        }
    }

    /**
     * 显示聊天界面
     */
    show() {
        this.container.classList.remove('hidden');
        this.isVisible = true;
        this.focusInput();
        
        // 如果未初始化工作流，先初始化
        if (typeof agentWorkflow !== 'undefined' && !agentWorkflow.isInitialized) {
            agentWorkflow.initialize().catch(error => {
                console.error('工作流初始化失败:', error);
                this.addMessage({
                    type: 'system',
                    content: 'AI系统初始化失败，部分功能可能不可用。',
                    timestamp: new Date().toISOString()
                });
            });
        }
    }

    /**
     * 隐藏聊天界面
     */
    hide() {
        this.container.classList.add('hidden');
        this.isVisible = false;
    }

    /**
     * 切换最小化状态
     */
    toggleMinimize() {
        this.container.classList.toggle('minimized');
        const toggleIcon = this.container.querySelector('.toggle-icon');
        toggleIcon.textContent = this.container.classList.contains('minimized') ? '+' : '−';
    }

    /**
     * 设置当前会话
     */
    setCurrentSession(sessionId, sessionTitle = null) {
        this.currentSession = sessionId;
        const indicator = this.container.querySelector('.session-indicator');
        
        if (sessionId) {
            indicator.textContent = sessionTitle || `会话 #${sessionId}`;
        } else {
            indicator.textContent = '未开始会话';
        }
    }

    /**
     * 发送消息
     */
    async sendMessage() {
        const content = this.inputField.value.trim();
        if (!content) return;

        // 添加用户消息
        this.addMessage({
            type: 'user',
            content: content,
            timestamp: new Date().toISOString()
        });

        // 清空输入框
        this.inputField.value = '';
        this.autoResizeTextarea();

        // 显示处理指示器
        this.showProcessingIndicator();

        try {
            // 构建上下文
            const context = {
                sessionId: this.currentSession,
                campaignId: window.app?.currentCampaignId,
                requester: 'player'
            };

            // 如果有选定的Agent，添加到上下文
            const selectedAgent = this.agentSelector.value;
            if (selectedAgent !== 'auto') {
                context.preferredAgent = selectedAgent;
            }

            // 通过工作流处理消息
            let response;
            if (typeof agentWorkflow !== 'undefined' && agentWorkflow.isInitialized) {
                response = await agentWorkflow.processMessage(content, context);
            } else {
                // 降级处理
                response = await this.handleMessageFallback(content, context);
            }

            // Agent响应会通过事件处理器自动添加，这里不需要手动添加
            
        } catch (error) {
            console.error('消息处理失败:', error);
            this.hideProcessingIndicator();
            this.addMessage({
                type: 'system',
                content: `抱歉，处理您的消息时遇到了问题：${error.message}`,
                timestamp: new Date().toISOString()
            });
        }
    }

    /**
     * 降级消息处理
     */
    async handleMessageFallback(content, context) {
        // 简单的关键词响应
        const lowerContent = content.toLowerCase();
        
        let response = '抱歉，AI助手暂时不可用。';
        
        if (lowerContent.includes('规则')) {
            response = '您提到了规则相关的问题。请参考COC 7版规则手册，或稍后再试。';
        } else if (lowerContent.includes('角色') || lowerContent.includes('技能')) {
            response = '关于角色和技能的问题，建议查看角色管理页面或咨询有经验的玩家。';
        } else if (lowerContent.includes('剧情') || lowerContent.includes('情节')) {
            response = '剧情相关的建议需要AI系统支持。请确保网络连接正常，或联系GM寻求帮助。';
        }

        // 模拟延迟
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        this.addMessage({
            type: 'assistant',
            content: response,
            timestamp: new Date().toISOString(),
            agentName: '基础助手'
        });
        
        this.hideProcessingIndicator();
        
        return response;
    }

    /**
     * 添加消息
     */
    addMessage(message) {
        this.messages.push(message);
        
        const messageElement = this.createMessageElement(message);
        
        // 移除欢迎消息（如果存在）
        const welcomeMessage = this.messageContainer.querySelector('.welcome-message');
        if (welcomeMessage && message.type === 'user') {
            welcomeMessage.remove();
        }
        
        this.messageContainer.appendChild(messageElement);
        
        if (this.autoScroll) {
            this.scrollToBottom();
        }

        // 限制消息数量
        if (this.messages.length > 100) {
            this.messages = this.messages.slice(-50);
            this.removeOldMessages();
        }
    }

    /**
     * 创建消息元素
     */
    createMessageElement(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.type}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        // 添加消息头（如果不是用户消息）
        if (message.type !== 'user' && message.agentName) {
            const headerDiv = document.createElement('div');
            headerDiv.className = 'message-header';
            headerDiv.innerHTML = `
                <span class="agent-name">${escapeHtml(message.agentName)}</span>
                <span class="message-time">${this.formatTime(message.timestamp)}</span>
            `;
            contentDiv.appendChild(headerDiv);
        }
        
        // 处理消息内容
        const processedContent = this.processMessageContent(message.content);
        contentDiv.innerHTML += processedContent;
        
        messageDiv.appendChild(contentDiv);
        
        // 添加动画
        messageDiv.style.opacity = '0';
        messageDiv.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            messageDiv.style.transition = 'all 0.3s ease';
            messageDiv.style.opacity = '1';
            messageDiv.style.transform = 'translateY(0)';
        }, 10);
        
        return messageDiv;
    }

    /**
     * 处理消息内容
     */
    processMessageContent(content) {
        // 转义HTML
        let processed = escapeHtml(content);
        
        // 处理换行
        processed = processed.replace(/\n/g, '<br>');
        
        // 处理Markdown风格的格式
        processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        processed = processed.replace(/\*(.*?)\*/g, '<em>$1</em>');
        processed = processed.replace(/`(.*?)`/g, '<code>$1</code>');
        
        // 处理列表
        processed = processed.replace(/^([•\-\*])\s+(.*$)/gm, '<li>$2</li>');
        processed = processed.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
        
        // 处理骰子投掷结果
        processed = processed.replace(/\[DICE:([^\]]+)\]/g, '<span class="dice-result">🎲 $1</span>');
        
        return processed;
    }

    /**
     * 格式化时间
     */
    formatTime(isoString) {
        const date = new Date(isoString);
        return date.toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    /**
     * 显示处理指示器
     */
    showProcessingIndicator() {
        const indicator = this.container.querySelector('.processing-indicator');
        indicator.classList.remove('hidden');
        
        // 添加输入提示
        if (!this.typingIndicator) {
            this.typingIndicator = document.createElement('div');
            this.typingIndicator.className = 'typing-indicator';
            this.typingIndicator.innerHTML = `
                <div class="typing-dots">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
                <span>AI正在思考...</span>
            `;
            this.messageContainer.appendChild(this.typingIndicator);
            this.scrollToBottom();
        }
    }

    /**
     * 隐藏处理指示器
     */
    hideProcessingIndicator() {
        const indicator = this.container.querySelector('.processing-indicator');
        indicator.classList.add('hidden');
        
        if (this.typingIndicator) {
            this.typingIndicator.remove();
            this.typingIndicator = null;
        }
    }

    /**
     * 处理快速操作
     */
    handleQuickAction(action) {
        switch (action) {
            case 'rule-query':
                this.inputField.value = '请解释COC的技能检定规则';
                this.focusInput();
                break;
                
            case 'dice-roll':
                this.inputField.value = '帮我投掷1D100';
                this.focusInput();
                break;
                
            case 'scene-gen':
                this.inputField.value = '请生成一个调查场景描述';
                this.focusInput();
                break;
                
            case 'clear-chat':
                this.clearMessages();
                break;
        }
    }

    /**
     * 清空消息
     */
    clearMessages() {
        if (confirm('确定要清空所有对话记录吗？')) {
            this.messages = [];
            this.messageContainer.innerHTML = '';
            
            // 重新添加欢迎消息
            this.messageContainer.innerHTML = `
                <div class="welcome-message">
                    <div class="message system-message">
                        <div class="message-content">
                            <p>对话已清空，继续开始新的对话吧！</p>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    /**
     * 更新Agent状态
     */
    updateAgentStatus(agentId, status) {
        const indicators = this.container.querySelector('.agent-indicators');
        let indicator = indicators.querySelector(`[data-agent="${agentId}"]`);
        
        if (status === 'idle') {
            if (indicator) {
                indicator.remove();
            }
        } else {
            if (!indicator) {
                indicator = document.createElement('span');
                indicator.className = `agent-indicator ${agentId}`;
                indicator.dataset.agent = agentId;
                indicators.appendChild(indicator);
            }
            
            const agentNames = {
                'assistant': '助手',
                'gm': 'GM',
                'rules': '规则',
                'npc': 'NPC'
            };
            
            indicator.textContent = `${agentNames[agentId] || agentId}: ${status}`;
        }
    }

    /**
     * 更新Agent指示器
     */
    updateAgentIndicator() {
        const selected = this.agentSelector.value;
        console.log(`选择的Agent: ${selected}`);
    }

    /**
     * 自动调整文本区域高度
     */
    autoResizeTextarea() {
        const textarea = this.inputField;
        textarea.style.height = 'auto';
        
        const maxHeight = 120;
        const newHeight = Math.min(textarea.scrollHeight, maxHeight);
        textarea.style.height = newHeight + 'px';
        
        // 更新发送按钮位置
        this.sendButton.style.alignSelf = newHeight > 40 ? 'flex-end' : 'flex-end';
    }

    /**
     * 聚焦输入框
     */
    focusInput() {
        setTimeout(() => {
            this.inputField.focus();
        }, 100);
    }

    /**
     * 滚动到底部
     */
    scrollToBottom() {
        setTimeout(() => {
            this.messageContainer.scrollTop = this.messageContainer.scrollHeight;
        }, 10);
    }

    /**
     * 移除旧消息
     */
    removeOldMessages() {
        const messageElements = this.messageContainer.querySelectorAll('.message');
        const keepCount = 30;
        
        for (let i = 0; i < messageElements.length - keepCount; i++) {
            messageElements[i].remove();
        }
    }

    /**
     * 获取聊天记录
     */
    exportChatHistory() {
        const history = this.messages.map(msg => ({
            type: msg.type,
            content: msg.content,
            agentName: msg.agentName,
            timestamp: msg.timestamp
        }));
        
        const dataStr = JSON.stringify(history, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `coc_chat_history_${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
    }

    /**
     * 导入聊天记录
     */
    importChatHistory(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const history = JSON.parse(e.target.result);
                
                if (Array.isArray(history)) {
                    this.clearMessages();
                    history.forEach(msg => this.addMessage(msg));
                    showMessage('聊天记录导入成功', 'success');
                } else {
                    throw new Error('格式不正确');
                }
            } catch (error) {
                showMessage(`导入失败：${error.message}`, 'error');
            }
        };
        reader.readAsText(file);
    }
}

// 创建全局聊天界面实例
const aiChatInterface = new AIChatInterface();

// 导出到全局作用域
window.AIChatInterface = AIChatInterface;
window.aiChatInterface = aiChatInterface;