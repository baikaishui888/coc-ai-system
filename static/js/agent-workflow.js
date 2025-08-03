// COC跑团AI系统 - Agent工作流管理器
// 创建时间: 2025-08-03
// 功能: Agent协作和工作流编排

/**
 * Agent工作流管理器
 */
class AgentWorkflowManager {
    constructor() {
        this.agents = new Map();
        this.workflows = new Map();
        this.messageHistory = [];
        this.eventBus = new EventBus();
        this.contextManager = new ContextManager();
        this.isInitialized = false;
        
        this.initializeWorkflows();
    }

    /**
     * 初始化系统
     */
    async initialize() {
        if (this.isInitialized) return;

        try {
            // 创建默认Agent实例
            await this.createDefaultAgents();
            
            // 设置事件监听
            this.setupEventListeners();
            
            // 加载工作流配置
            await this.loadWorkflowConfigs();
            
            this.isInitialized = true;
            this.eventBus.emit('workflow:initialized', { manager: this });
            
            console.log('Agent工作流系统初始化完成');
        } catch (error) {
            console.error('Agent工作流系统初始化失败:', error);
            throw error;
        }
    }

    /**
     * 创建默认Agent实例
     */
    async createDefaultAgents() {
        // 创建GM Agent
        const gmAgent = new GMAgent({
            temperature: 0.8,
            maxTokens: 1500
        });
        this.registerAgent('gm', gmAgent);

        // 创建Rules Agent
        const rulesAgent = new RulesAgent({
            temperature: 0.3,
            maxTokens: 1000
        });
        this.registerAgent('rules', rulesAgent);

        // 创建Assistant Agent
        const assistantAgent = new AssistantAgent({
            temperature: 0.6,
            maxTokens: 1000
        });
        this.registerAgent('assistant', assistantAgent);

        console.log('默认Agent创建完成');
    }

    /**
     * 注册Agent
     */
    registerAgent(id, agent) {
        this.agents.set(id, agent);
        
        // 设置Agent事件监听
        agent.on('message:responded', (data) => {
            this.handleAgentResponse(id, data);
        });
        
        agent.on('status:changed', (data) => {
            this.eventBus.emit('agent:status_changed', { agentId: id, ...data });
        });

        this.eventBus.emit('agent:registered', { agentId: id, agent });
    }

    /**
     * 获取Agent
     */
    getAgent(id) {
        return this.agents.get(id);
    }

    /**
     * 创建NPC Agent
     */
    createNPCAgent(npcData) {
        const npcAgent = new NPCAgent(npcData, {
            temperature: 0.9,
            maxTokens: 800
        });
        
        const agentId = `npc_${npcData.name.toLowerCase().replace(/\s+/g, '_')}`;
        this.registerAgent(agentId, npcAgent);
        
        return agentId;
    }

    /**
     * 初始化工作流定义
     */
    initializeWorkflows() {
        // 单Agent响应工作流
        this.workflows.set('single_agent', {
            name: '单Agent响应',
            description: '由单个Agent处理用户请求',
            steps: [
                { type: 'route_to_agent', agent: 'auto' },
                { type: 'generate_response' },
                { type: 'return_result' }
            ]
        });

        // GM辅助工作流
        this.workflows.set('gm_assistance', {
            name: 'GM辅助',
            description: 'GM请求辅助时的工作流',
            steps: [
                { type: 'analyze_request' },
                { type: 'route_to_agent', agent: 'gm' },
                { type: 'generate_response' },
                { type: 'enhance_with_rules', optional: true },
                { type: 'return_result' }
            ]
        });

        // 规则查询工作流
        this.workflows.set('rules_query', {
            name: '规则查询',
            description: '处理COC规则相关问题',
            steps: [
                { type: 'route_to_agent', agent: 'rules' },
                { type: 'generate_response' },
                { type: 'validate_rules' },
                { type: 'return_result' }
            ]
        });

        // 多Agent协作工作流
        this.workflows.set('collaborative', {
            name: '多Agent协作',
            description: '多个Agent协作处理复杂请求',
            steps: [
                { type: 'analyze_request' },
                { type: 'determine_agents' },
                { type: 'parallel_processing' },
                { type: 'synthesize_responses' },
                { type: 'return_result' }
            ]
        });

        // NPC对话工作流
        this.workflows.set('npc_dialogue', {
            name: 'NPC对话',
            description: '处理与NPC的对话交互',
            steps: [
                { type: 'identify_npc' },
                { type: 'route_to_agent', agent: 'npc' },
                { type: 'generate_response' },
                { type: 'update_npc_state' },
                { type: 'return_result' }
            ]
        });
    }

    /**
     * 处理用户消息
     */
    async processMessage(message, context = {}) {
        try {
            // 更新上下文
            const fullContext = await this.contextManager.buildContext(context);
            
            // 选择合适的工作流
            const workflowId = this.selectWorkflow(message, fullContext);
            const workflow = this.workflows.get(workflowId);
            
            if (!workflow) {
                throw new Error(`未找到工作流: ${workflowId}`);
            }

            // 执行工作流
            const result = await this.executeWorkflow(workflow, message, fullContext);
            
            // 记录消息历史
            this.addToHistory({
                type: 'user_message',
                content: message,
                context: fullContext,
                workflow: workflowId,
                result: result,
                timestamp: new Date().toISOString()
            });

            return result;
            
        } catch (error) {
            console.error('消息处理失败:', error);
            return this.handleProcessingError(error, message, context);
        }
    }

    /**
     * 选择合适的工作流
     */
    selectWorkflow(message, context) {
        const lowerMessage = message.toLowerCase();
        
        // 检查是否是NPC对话
        if (context.targetNPC || lowerMessage.includes('@npc:')) {
            return 'npc_dialogue';
        }

        // 检查是否是规则查询
        if (lowerMessage.includes('规则') || lowerMessage.includes('检定') || 
            lowerMessage.includes('技能') || lowerMessage.includes('属性计算')) {
            return 'rules_query';
        }

        // 检查是否是GM请求
        if (context.requester === 'gm' || lowerMessage.includes('gm') || 
            lowerMessage.includes('主持') || lowerMessage.includes('剧情')) {
            return 'gm_assistance';
        }

        // 检查是否需要多Agent协作
        if (this.needsCollaboration(message, context)) {
            return 'collaborative';
        }

        // 默认使用单Agent工作流
        return 'single_agent';
    }

    /**
     * 判断是否需要多Agent协作
     */
    needsCollaboration(message, context) {
        const lowerMessage = message.toLowerCase();
        
        // 包含多个关键词的复杂请求
        const keywords = ['规则', '剧情', '角色扮演', 'npc', '战斗', '调查'];
        const matchedKeywords = keywords.filter(keyword => 
            lowerMessage.includes(keyword)
        );
        
        return matchedKeywords.length >= 2;
    }

    /**
     * 执行工作流
     */
    async executeWorkflow(workflow, message, context) {
        let result = null;
        let workflowState = {
            message,
            context,
            agents: [],
            responses: [],
            metadata: {}
        };

        for (const step of workflow.steps) {
            try {
                result = await this.executeWorkflowStep(step, workflowState);
                workflowState.lastStepResult = result;
            } catch (error) {
                if (!step.optional) {
                    throw error;
                }
                console.warn(`可选步骤执行失败: ${step.type}`, error);
            }
        }

        return result;
    }

    /**
     * 执行工作流步骤
     */
    async executeWorkflowStep(step, state) {
        switch (step.type) {
            case 'analyze_request':
                return this.analyzeRequest(state.message, state.context);

            case 'route_to_agent':
                const agentId = step.agent === 'auto' ? 
                    this.selectAgentForMessage(state.message, state.context) : step.agent;
                state.selectedAgent = agentId;
                return agentId;

            case 'generate_response':
                const agent = this.getAgent(state.selectedAgent);
                if (!agent) {
                    throw new Error(`Agent不存在: ${state.selectedAgent}`);
                }
                
                const response = await agent.processMessage(state.message, state.context);
                state.responses.push({
                    agent: state.selectedAgent,
                    response: response
                });
                return response;

            case 'enhance_with_rules':
                return this.enhanceResponseWithRules(state.lastStepResult, state.context);

            case 'validate_rules':
                return this.validateRulesResponse(state.lastStepResult, state.context);

            case 'determine_agents':
                const agents = this.determineRequiredAgents(state.message, state.context);
                state.agents = agents;
                return agents;

            case 'parallel_processing':
                return this.processWithMultipleAgents(state.agents, state.message, state.context);

            case 'synthesize_responses':
                return this.synthesizeResponses(state.responses, state.context);

            case 'identify_npc':
                return this.identifyTargetNPC(state.message, state.context);

            case 'update_npc_state':
                return this.updateNPCState(state.selectedAgent, state.lastStepResult, state.context);

            case 'return_result':
                return state.lastStepResult;

            default:
                throw new Error(`未知的工作流步骤类型: ${step.type}`);
        }
    }

    /**
     * 分析用户请求
     */
    analyzeRequest(message, context) {
        return {
            intent: this.extractIntent(message),
            entities: this.extractEntities(message, context),
            complexity: this.assessComplexity(message, context),
            priority: this.assessPriority(message, context)
        };
    }

    /**
     * 为消息选择合适的Agent
     */
    selectAgentForMessage(message, context) {
        const lowerMessage = message.toLowerCase();

        // 规则相关 -> Rules Agent
        if (lowerMessage.includes('规则') || lowerMessage.includes('检定') || 
            lowerMessage.includes('技能') || lowerMessage.includes('属性')) {
            return 'rules';
        }

        // GM相关 -> GM Agent
        if (lowerMessage.includes('剧情') || lowerMessage.includes('场景') || 
            lowerMessage.includes('描述') || lowerMessage.includes('npc交互')) {
            return 'gm';
        }

        // 默认 -> Assistant Agent
        return 'assistant';
    }

    /**
     * 使用规则增强响应
     */
    async enhanceResponseWithRules(response, context) {
        const rulesAgent = this.getAgent('rules');
        if (!rulesAgent) return response;

        try {
            const enhancementQuery = `以下回复是否涉及COC规则？如果是，请提供相关规则说明：\n\n${response}`;
            const enhancement = await rulesAgent.processMessage(enhancementQuery, context);
            
            if (enhancement && enhancement.length > 20) { // 有实际内容
                return `${response}\n\n**规则说明：**\n${enhancement}`;
            }
        } catch (error) {
            console.warn('规则增强失败:', error);
        }

        return response;
    }

    /**
     * 验证规则响应
     */
    validateRulesResponse(response, context) {
        // 检查响应是否包含必要的规则元素
        const validationChecks = [
            { pattern: /\d+d\d+/i, description: '骰子表达式' },
            { pattern: /成功|失败|检定/i, description: '检定结果' },
            { pattern: /\d+%|\d+点/i, description: '数值信息' }
        ];

        const passedChecks = validationChecks.filter(check => 
            check.pattern.test(response)
        );

        // 如果通过的检查太少，可能需要补充
        if (passedChecks.length < 2 && response.length < 100) {
            return `${response}\n\n补充：如需更详细的规则说明，请提供具体的情况描述。`;
        }

        return response;
    }

    /**
     * 确定需要的Agent
     */
    determineRequiredAgents(message, context) {
        const agents = [];
        const lowerMessage = message.toLowerCase();

        // 基础分析
        if (lowerMessage.includes('规则') || lowerMessage.includes('检定')) {
            agents.push('rules');
        }

        if (lowerMessage.includes('剧情') || lowerMessage.includes('场景')) {
            agents.push('gm');
        }

        // 如果没有特定Agent，添加助手
        if (agents.length === 0) {
            agents.push('assistant');
        }

        return agents;
    }

    /**
     * 多Agent并行处理
     */
    async processWithMultipleAgents(agentIds, message, context) {
        const promises = agentIds.map(async (agentId) => {
            const agent = this.getAgent(agentId);
            if (!agent) return null;

            try {
                const response = await agent.processMessage(message, {
                    ...context,
                    collaborationMode: true,
                    requestedAgents: agentIds
                });

                return {
                    agentId,
                    agentName: agent.name,
                    response,
                    status: 'success'
                };
            } catch (error) {
                console.error(`Agent ${agentId} 处理失败:`, error);
                return {
                    agentId,
                    agentName: agent.name,
                    response: null,
                    error: error.message,
                    status: 'error'
                };
            }
        });

        const results = await Promise.all(promises);
        return results.filter(result => result !== null);
    }

    /**
     * 综合多个Agent的响应
     */
    synthesizeResponses(responses, context) {
        if (responses.length === 1) {
            return responses[0].response || responses[0];
        }

        const validResponses = responses.filter(r => 
            r.status === 'success' && r.response
        );

        if (validResponses.length === 0) {
            return '抱歉，暂时无法处理您的请求。';
        }

        // 根据Agent类型组织响应
        let synthesized = '';
        
        const gmResponse = validResponses.find(r => r.agentId === 'gm');
        const rulesResponse = validResponses.find(r => r.agentId === 'rules');
        const assistantResponse = validResponses.find(r => r.agentId === 'assistant');

        if (gmResponse) {
            synthesized += `**剧情描述：**\n${gmResponse.response}\n\n`;
        }

        if (rulesResponse) {
            synthesized += `**规则说明：**\n${rulesResponse.response}\n\n`;
        }

        if (assistantResponse && !gmResponse) {
            synthesized += `${assistantResponse.response}\n\n`;
        }

        // 添加其他Agent的响应
        validResponses.forEach(r => {
            if (!['gm', 'rules', 'assistant'].includes(r.agentId)) {
                synthesized += `**${r.agentName}：**\n${r.response}\n\n`;
            }
        });

        return synthesized.trim();
    }

    /**
     * 识别目标NPC
     */
    identifyTargetNPC(message, context) {
        // 从消息中提取NPC名称
        const npcMatch = message.match(/@npc:(\w+)/i);
        if (npcMatch) {
            return npcMatch[1];
        }

        // 从上下文获取当前NPC
        if (context.targetNPC) {
            return context.targetNPC;
        }

        // 从消息内容推断
        const registeredNPCs = Array.from(this.agents.keys()).filter(id => 
            id.startsWith('npc_')
        );

        for (const npcId of registeredNPCs) {
            const agent = this.getAgent(npcId);
            if (agent.npcData && message.includes(agent.npcData.name)) {
                return npcId;
            }
        }

        return null;
    }

    /**
     * 更新NPC状态
     */
    updateNPCState(npcAgentId, response, context) {
        const npcAgent = this.getAgent(npcAgentId);
        if (!npcAgent || !npcAgent.npcData) {
            return response;
        }

        // 可以在这里添加NPC状态更新逻辑
        // 例如：更新NPC的情绪、关系、已知信息等

        this.eventBus.emit('npc:state_updated', {
            npcId: npcAgentId,
            npcData: npcAgent.npcData,
            response: response
        });

        return response;
    }

    /**
     * 处理Agent响应
     */
    handleAgentResponse(agentId, data) {
        this.eventBus.emit('agent:responded', {
            agentId,
            agent: data.agent,
            response: data.response,
            originalMessage: data.originalMessage,
            context: data.context
        });

        // 记录到消息历史
        this.addToHistory({
            type: 'agent_response',
            agentId,
            content: data.response,
            originalMessage: data.originalMessage,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 监听Agent状态变化
        this.eventBus.on('agent:status_changed', (data) => {
            console.log(`Agent ${data.agentId} 状态变化: ${data.oldStatus} -> ${data.newStatus}`);
        });

        // 监听NPC状态更新
        this.eventBus.on('npc:state_updated', (data) => {
            console.log(`NPC ${data.npcId} 状态已更新`);
        });
    }

    /**
     * 添加到消息历史
     */
    addToHistory(entry) {
        this.messageHistory.push(entry);
        
        // 限制历史记录长度
        if (this.messageHistory.length > 1000) {
            this.messageHistory = this.messageHistory.slice(-500);
        }

        this.eventBus.emit('history:added', { entry });
    }

    /**
     * 获取消息历史
     */
    getHistory(limit = 50) {
        return this.messageHistory.slice(-limit);
    }

    /**
     * 处理处理错误
     */
    handleProcessingError(error, message, context) {
        console.error('工作流处理错误:', error);
        
        // 尝试使用备用Agent处理
        const assistantAgent = this.getAgent('assistant');
        if (assistantAgent) {
            return assistantAgent.processMessage(
                `抱歉，系统遇到了一些问题。原始请求：${message}`,
                context
            ).catch(() => {
                return '很抱歉，系统暂时无法处理您的请求。请稍后再试。';
            });
        }

        return '系统错误，请稍后重试。';
    }

    /**
     * 提取意图
     */
    extractIntent(message) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('规则') || lowerMessage.includes('如何')) {
            return 'query';
        } else if (lowerMessage.includes('创建') || lowerMessage.includes('生成')) {
            return 'create';
        } else if (lowerMessage.includes('修改') || lowerMessage.includes('更新')) {
            return 'modify';
        } else {
            return 'chat';
        }
    }

    /**
     * 提取实体
     */
    extractEntities(message, context) {
        const entities = [];
        
        // 提取角色名称
        const characterNames = context.characters?.map(c => c.name) || [];
        characterNames.forEach(name => {
            if (message.includes(name)) {
                entities.push({ type: 'character', value: name });
            }
        });

        // 提取技能名称
        const skills = ['侦察', '聆听', '图书馆使用', '心理学', '医学', '神秘学'];
        skills.forEach(skill => {
            if (message.includes(skill)) {
                entities.push({ type: 'skill', value: skill });
            }
        });

        return entities;
    }

    /**
     * 评估复杂度
     */
    assessComplexity(message, context) {
        let complexity = 1;
        
        // 消息长度影响复杂度
        complexity += Math.floor(message.length / 100);
        
        // 包含的实体数量
        complexity += this.extractEntities(message, context).length;
        
        // 包含多个问号或请求
        complexity += (message.match(/[?？]/g) || []).length;
        
        return Math.min(complexity, 10);
    }

    /**
     * 评估优先级
     */
    assessPriority(message, context) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('紧急') || lowerMessage.includes('立即')) {
            return 'high';
        } else if (lowerMessage.includes('规则') || lowerMessage.includes('检定')) {
            return 'medium';
        } else {
            return 'low';
        }
    }

    /**
     * 加载工作流配置
     */
    async loadWorkflowConfigs() {
        try {
            const saved = localStorage.getItem('coc_workflow_configs');
            if (saved) {
                const configs = JSON.parse(saved);
                for (const [id, workflow] of Object.entries(configs)) {
                    this.workflows.set(id, workflow);
                }
            }
        } catch (error) {
            console.warn('加载工作流配置失败:', error);
        }
    }

    /**
     * 保存工作流配置
     */
    saveWorkflowConfigs() {
        try {
            const configs = {};
            for (const [id, workflow] of this.workflows.entries()) {
                configs[id] = workflow;
            }
            localStorage.setItem('coc_workflow_configs', JSON.stringify(configs));
        } catch (error) {
            console.error('保存工作流配置失败:', error);
        }
    }

    /**
     * 获取系统状态
     */
    getSystemStatus() {
        const agentStatuses = {};
        for (const [id, agent] of this.agents.entries()) {
            agentStatuses[id] = {
                name: agent.name,
                type: agent.type,
                status: agent.status,
                historyCount: agent.messageHistory.length
            };
        }

        return {
            initialized: this.isInitialized,
            agentCount: this.agents.size,
            workflowCount: this.workflows.size,
            historyCount: this.messageHistory.length,
            agents: agentStatuses
        };
    }
}

/**
 * 事件总线
 */
class EventBus {
    constructor() {
        this.listeners = new Map();
    }

    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`事件处理器执行失败 [${event}]:`, error);
                }
            });
        }
    }

    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }
}

/**
 * 上下文管理器
 */
class ContextManager {
    constructor() {
        this.contextCache = new Map();
        this.maxCacheSize = 50;
    }

    /**
     * 构建完整上下文
     */
    async buildContext(baseContext = {}) {
        const contextKey = this.generateContextKey(baseContext);
        
        // 检查缓存
        if (this.contextCache.has(contextKey)) {
            return this.contextCache.get(contextKey);
        }

        const fullContext = {
            sessionId: baseContext.sessionId,
            campaignId: baseContext.campaignId,
            characters: await this.getCharacters(baseContext.campaignId),
            gameLogs: await this.getRecentGameLogs(baseContext.sessionId),
            cocRules: this.getCOCRules(),
            currentScene: baseContext.currentScene,
            targetNPC: baseContext.targetNPC,
            requester: baseContext.requester || 'player',
            timestamp: new Date().toISOString(),
            ...baseContext
        };

        // 添加到缓存
        this.addToCache(contextKey, fullContext);
        
        return fullContext;
    }

    /**
     * 生成上下文键
     */
    generateContextKey(context) {
        const keyParts = [
            context.sessionId || 'no_session',
            context.campaignId || 'no_campaign',
            Date.now().toString().slice(0, -3) // 精确到秒
        ];
        return keyParts.join('_');
    }

    /**
     * 获取角色信息
     */
    async getCharacters(campaignId) {
        if (!campaignId) return [];
        
        try {
            const response = await api.getCharacters();
            if (response.status === 'success') {
                return response.data.filter(char => 
                    char.campaign_id === campaignId || !char.campaign_id
                );
            }
        } catch (error) {
            console.warn('获取角色信息失败:', error);
        }
        
        return [];
    }

    /**
     * 获取最近的游戏日志
     */
    async getRecentGameLogs(sessionId) {
        if (!sessionId) return [];
        
        try {
            const response = await api.getGameLogs(sessionId);
            if (response.status === 'success') {
                return response.data.slice(-10); // 最近10条记录
            }
        } catch (error) {
            console.warn('获取游戏日志失败:', error);
        }
        
        return [];
    }

    /**
     * 获取COC规则信息
     */
    getCOCRules() {
        return {
            version: '7th',
            system: 'percentile',
            basicAttributes: ['STR', 'DEX', 'INT', 'CON', 'APP', 'POW', 'SIZ', 'EDU'],
            commonSkills: ['侦察', '聆听', '心理学', '图书馆使用', '魅惑', '恐吓', '说服']
        };
    }

    /**
     * 添加到缓存
     */
    addToCache(key, context) {
        if (this.contextCache.size >= this.maxCacheSize) {
            const firstKey = this.contextCache.keys().next().value;
            this.contextCache.delete(firstKey);
        }
        
        this.contextCache.set(key, context);
    }

    /**
     * 清除缓存
     */
    clearCache() {
        this.contextCache.clear();
    }
}

// 创建全局工作流管理器实例
const agentWorkflow = new AgentWorkflowManager();

// 导出到全局作用域
window.AgentWorkflowManager = AgentWorkflowManager;
window.EventBus = EventBus;
window.ContextManager = ContextManager;
window.agentWorkflow = agentWorkflow;