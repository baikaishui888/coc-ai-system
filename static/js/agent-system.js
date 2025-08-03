// COC跑团AI系统 - Agent系统核心
// 创建时间: 2025-08-03
// 功能: 多Agent工作流系统实现

/**
 * 基础Agent类 - 所有Agent的基类
 */
class BaseAgent {
    constructor(name, type, config = {}) {
        this.id = this.generateId();
        this.name = name;
        this.type = type;
        this.status = 'idle'; // idle, thinking, responding, error
        this.config = {
            model: 'gpt-3.5-turbo',
            temperature: 0.7,
            maxTokens: 1000,
            systemPrompt: '',
            ...config
        };
        this.messageHistory = [];
        this.listeners = new Map();
        
        this.initAgent();
    }

    /**
     * 生成唯一Agent ID
     */
    generateId() {
        return `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * 初始化Agent
     */
    initAgent() {
        console.log(`Agent ${this.name} (${this.type}) 已初始化`);
        this.emit('agent:initialized', { agent: this });
    }

    /**
     * 设置系统提示词
     */
    setSystemPrompt(prompt) {
        this.config.systemPrompt = prompt;
    }

    /**
     * 更新Agent状态
     */
    setStatus(status) {
        const oldStatus = this.status;
        this.status = status;
        this.emit('status:changed', { agent: this, oldStatus, newStatus: status });
    }

    /**
     * 处理用户消息
     */
    async processMessage(message, context = {}) {
        this.setStatus('thinking');
        
        try {
            // 添加消息到历史记录
            this.addToHistory('user', message);
            
            // 构建完整的消息上下文
            const fullContext = {
                sessionId: context.sessionId,
                campaignId: context.campaignId,
                characters: context.characters || [],
                gameLogs: context.gameLogs || [],
                cocRules: context.cocRules || {},
                ...context
            };

            // 生成响应
            const response = await this.generateResponse(message, fullContext);
            
            this.addToHistory('assistant', response);
            this.setStatus('idle');
            
            // 触发响应事件
            this.emit('message:responded', {
                agent: this,
                originalMessage: message,
                response: response,
                context: fullContext
            });

            return response;
            
        } catch (error) {
            console.error(`Agent ${this.name} 处理消息失败:`, error);
            this.setStatus('error');
            throw error;
        }
    }

    /**
     * 生成响应（由子类实现）
     */
    async generateResponse(message, context) {
        throw new Error('generateResponse方法必须由子类实现');
    }

    /**
     * 添加消息到历史记录
     */
    addToHistory(role, content) {
        const message = {
            role,
            content,
            timestamp: new Date().toISOString(),
            agentId: this.id
        };
        
        this.messageHistory.push(message);
        
        // 限制历史记录长度
        if (this.messageHistory.length > 50) {
            this.messageHistory.shift();
        }

        this.emit('history:added', { agent: this, message });
    }

    /**
     * 获取消息历史
     */
    getHistory(limit = 20) {
        return this.messageHistory.slice(-limit);
    }

    /**
     * 清空消息历史
     */
    clearHistory() {
        this.messageHistory = [];
        this.emit('history:cleared', { agent: this });
    }

    /**
     * 事件监听
     */
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    /**
     * 触发事件
     */
    emit(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`事件回调执行失败 [${event}]:`, error);
                }
            });
        }
    }

    /**
     * 移除事件监听
     */
    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    /**
     * 序列化Agent状态
     */
    serialize() {
        return {
            id: this.id,
            name: this.name,
            type: this.type,
            status: this.status,
            config: this.config,
            messageHistory: this.messageHistory
        };
    }

    /**
     * 反序列化Agent状态
     */
    static deserialize(data) {
        const agent = new this(data.name, data.type, data.config);
        agent.id = data.id;
        agent.status = data.status;
        agent.messageHistory = data.messageHistory || [];
        return agent;
    }
}

/**
 * GM Agent - 游戏主持Agent
 */
class GMAgent extends BaseAgent {
    constructor(config = {}) {
        super('GM助手', 'gm', {
            systemPrompt: `你是一个专业的COC（克苏鲁的呼唤）游戏主持人助手。你的职责包括：
1. 协助GM创建引人入胜的恐怖氛围和故事情节
2. 管理游戏进程，确保故事流畅进行  
3. 提供场景描述、NPC对话和剧情推进建议
4. 帮助解释COC规则和调整游戏难度
5. 维护游戏的恐怖氛围和克苏鲁神话的世界观

请使用中文回应，保持专业、引人入胜且恰当的恐怖风格。`,
            temperature: 0.8,
            maxTokens: 1500,
            ...config
        });

        this.sceneTemplates = this.initSceneTemplates();
        this.npcTemplates = this.initNPCTemplates();
    }

    /**
     * 初始化场景模板
     */
    initSceneTemplates() {
        return {
            investigation: {
                name: '调查场景',
                description: '需要玩家收集线索的场景',
                prompts: [
                    '这里有什么可疑的地方？',
                    '仔细搜索可能会发现什么？',
                    '环境中有什么异常的细节？'
                ]
            },
            encounter: {
                name: '遭遇场景',
                description: '与NPC或怪物的互动场景',
                prompts: [
                    '突然出现的声音让人不安',
                    '阴暗中有什么在移动',
                    '一个神秘的身影出现了'
                ]
            },
            revelation: {
                name: '揭示场景',
                description: '真相揭开的关键时刻',
                prompts: [
                    '真相终于浮现',
                    '一切都开始变得清晰',
                    '恐怖的事实被揭露'
                ]
            }
        };
    }

    /**
     * 初始化NPC模板
     */
    initNPCTemplates() {
        return {
            informant: {
                name: '线人',
                description: '提供信息的NPC',
                traits: ['谨慎', '知情', '不安']
            },
            witness: {
                name: '目击者',
                description: '见过关键事件的NPC',
                traits: ['惊恐', '混乱', '记忆模糊']
            },
            cultist: {
                name: '邪教徒',
                description: '神秘邪教的成员',
                traits: ['狂热', '神秘', '危险']
            },
            scholar: {
                name: '学者',
                description: '研究相关领域的专家',
                traits: ['博学', '理性', '好奇']
            }
        };
    }

    /**
     * 生成GM响应
     */
    async generateResponse(message, context) {
        const messages = this.buildPromptMessages(message, context);
        
        try {
            const response = await llmClient.generateResponse(messages, {
                model: this.config.model,
                temperature: this.config.temperature,
                maxTokens: this.config.maxTokens
            });

            // 解析响应，看是否包含特殊指令
            return this.parseGMResponse(response, context);
            
        } catch (error) {
            console.error('GM Agent生成响应失败:', error);
            return this.getFallbackResponse(message, context);
        }
    }

    /**
     * 构建提示消息
     */
    buildPromptMessages(message, context) {
        const messages = [
            { role: 'system', content: this.config.systemPrompt }
        ];

        // 添加游戏上下文
        if (context.sessionId) {
            messages.push({
                role: 'system',
                content: `当前会话ID: ${context.sessionId}`
            });
        }

        if (context.characters && context.characters.length > 0) {
            const charactersInfo = context.characters.map(char => 
                `${char.name} (${char.occupation}, 年龄${char.age})`
            ).join(', ');
            
            messages.push({
                role: 'system',
                content: `当前玩家角色: ${charactersInfo}`
            });
        }

        // 添加最近的游戏日志上下文
        if (context.gameLogs && context.gameLogs.length > 0) {
            const recentLogs = context.gameLogs.slice(-5);
            const logsText = recentLogs.map(log => 
                `[${log.log_type}] ${log.content}`
            ).join('\n');
            
            messages.push({
                role: 'system',
                content: `最近的游戏记录:\n${logsText}`
            });
        }

        // 添加消息历史
        const history = this.getHistory(10);
        messages.push(...history.map(h => ({
            role: h.role,
            content: h.content
        })));

        // 添加当前用户消息
        messages.push({ role: 'user', content: message });

        return messages;
    }

    /**
     * 解析GM响应
     */
    parseGMResponse(response, context) {
        // 检查是否包含特殊指令（如骰子投掷、NPC行动等）
        const diceRollMatch = response.match(/\[DICE:([^\]]+)\]/g);
        const npcActionMatch = response.match(/\[NPC:([^\]]+)\]/g);
        
        let processedResponse = response;
        const actions = [];

        // 处理骰子投掷指令
        if (diceRollMatch) {
            diceRollMatch.forEach(match => {
                const diceCommand = match.match(/\[DICE:([^\]]+)\]/)[1];
                actions.push({
                    type: 'dice_roll',
                    command: diceCommand
                });
                processedResponse = processedResponse.replace(match, '');
            });
        }

        // 处理NPC行动指令
        if (npcActionMatch) {
            npcActionMatch.forEach(match => {
                const npcAction = match.match(/\[NPC:([^\]]+)\]/)[1];
                actions.push({
                    type: 'npc_action',
                    action: npcAction
                });
                processedResponse = processedResponse.replace(match, '');
            });
        }

        // 如果有特殊动作，触发相应事件
        if (actions.length > 0) {
            this.emit('gm:actions', {
                agent: this,
                actions: actions,
                context: context
            });
        }

        return processedResponse.trim();
    }

    /**
     * 获取备用响应
     */
    getFallbackResponse(message, context) {
        const fallbacks = [
            '让我想想这个情况...',
            '这里的气氛变得有些诡异...',
            '你们注意到周围环境有什么变化吗？',
            '继续仔细观察，可能会有新的发现...'
        ];
        
        return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    /**
     * 生成场景描述
     */
    async generateSceneDescription(sceneType, details = {}) {
        const template = this.sceneTemplates[sceneType];
        if (!template) {
            throw new Error(`未知的场景类型: ${sceneType}`);
        }

        const prompt = `作为COC游戏的GM，请根据以下信息生成一个${template.description}：
场景类型: ${template.name}
详细信息: ${JSON.stringify(details)}

请提供大约150-300字的场景描述，要有恰当的恐怖氛围和细节描述。`;

        try {
            const response = await llmClient.generateResponse([
                { role: 'system', content: this.config.systemPrompt },
                { role: 'user', content: prompt }
            ], {
                model: this.config.model,
                temperature: this.config.temperature,
                maxTokens: 800
            });

            return response;
        } catch (error) {
            console.error('生成场景描述失败:', error);
            return `一个${template.description}正在展开，空气中弥漫着不安的气息...`;
        }
    }

    /**
     * 生成NPC对话
     */
    async generateNPCDialogue(npcType, situation, playerInput) {
        const template = this.npcTemplates[npcType];
        if (!template) {
            throw new Error(`未知的NPC类型: ${npcType}`);
        }

        const prompt = `你现在扮演一个${template.description}，具有以下特征：${template.traits.join('、')}。

当前情况: ${situation}
玩家说: "${playerInput}"

请生成这个NPC的回应，要符合其性格特征且推进剧情发展。回应应该在50-150字左右。`;

        try {
            const response = await llmClient.generateResponse([
                { role: 'system', content: this.config.systemPrompt },
                { role: 'user', content: prompt }
            ], {
                model: this.config.model,
                temperature: 0.9,
                maxTokens: 400
            });

            return response;
        } catch (error) {
            console.error('生成NPC对话失败:', error);
            return `${template.name}看起来有些${template.traits[0]}，似乎不知道该说什么...`;
        }
    }
}

/**
 * Rules Agent - 规则裁判Agent
 */
class RulesAgent extends BaseAgent {
    constructor(config = {}) {
        super('规则助手', 'rules', {
            systemPrompt: `你是一个专业的COC（克苏鲁的呼唤）规则助手。你精通COC 7版规则，职责包括：
1. 解释游戏规则和机制
2. 协助进行技能检定和属性判定
3. 计算伤害、理智值损失等数值
4. 提供平衡的游戏建议
5. 确保游戏按规则进行

请使用中文回应，提供准确、清晰的规则解释和建议。`,
            temperature: 0.3,
            maxTokens: 1000,
            ...config
        });

        this.cocRules = this.initCOCRules();
        this.difficultyLevels = this.initDifficultyLevels();
    }

    /**
     * 初始化COC规则数据
     */
    initCOCRules() {
        return {
            // 基础属性
            attributes: {
                STR: { name: '力量', range: [15, 90], description: '物理力量和肌肉强度' },
                DEX: { name: '敏捷', range: [15, 90], description: '反应速度和身体协调性' },
                INT: { name: '智力', range: [40, 90], description: '推理能力和记忆力' },
                CON: { name: '体质', range: [15, 90], description: '健康状况和体力' },
                APP: { name: '外貌', range: [15, 90], description: '身体魅力和社交印象' },
                POW: { name: '意志', range: [15, 90], description: '精神力量和魔法潜力' },
                SIZ: { name: '体型', range: [40, 90], description: '身高和体重的综合' },
                EDU: { name: '教育', range: [40, 90], description: '正规教育水平和知识储备' }
            },

            // 派生属性计算
            derivedAttributes: {
                HP: (con, siz) => Math.floor((con + siz) / 10),
                MP: (pow) => Math.floor(pow / 5),
                SAN: (pow) => pow,
                DB: (str, siz) => {
                    const total = str + siz;
                    if (total < 65) return '-2';
                    if (total < 85) return '-1';
                    if (total < 125) return '0';
                    if (total < 165) return '+1D4';
                    if (total < 205) return '+1D6';
                    return '+2D6';
                },
                BUILD: (str, siz) => {
                    const total = str + siz;
                    if (total < 65) return -2;
                    if (total < 85) return -1;
                    if (total < 125) return 0;
                    if (total < 165) return 1;
                    if (total < 205) return 2;
                    return 3;
                },
                MOV: (str, dex, siz, age) => {
                    let mov = 8;
                    if (dex < siz && str < siz) mov = 7;
                    if (dex >= siz && str >= siz) mov = 9;
                    
                    // 年龄调整
                    if (age >= 40) mov -= Math.floor((age - 40) / 10);
                    return Math.max(mov, 1);
                }
            },

            // 技能分类
            skillCategories: {
                investigation: {
                    name: '调查技能',
                    skills: ['图书馆使用', '发现', '聆听', '侦察', '追踪']
                },
                interpersonal: {
                    name: '人际交往技能',
                    skills: ['魅惑', '恐吓', '说服', '快速交谈', '心理学']
                },
                physical: {
                    name: '身体技能',
                    skills: ['攀爬', '闪避', '跳跃', '游泳', '投掷']
                },
                combat: {
                    name: '战斗技能',
                    skills: ['格斗', '手枪', '步枪', '霰弹枪', '冲锋枪']
                }
            }
        };
    }

    /**
     * 初始化难度等级
     */
    initDifficultyLevels() {
        return {
            regular: { name: '常规', multiplier: 1, description: '标准技能值' },
            hard: { name: '困难', multiplier: 0.5, description: '技能值的一半' },
            extreme: { name: '极难', multiplier: 0.2, description: '技能值的五分之一' },
            critical: { name: '大成功', description: '投掷1-5或技能值的十分之一（取高者）' },
            fumble: { name: '大失败', description: '投掷96-100或技能值高于50时投掷100' }
        };
    }

    /**
     * 生成规则响应
     */
    async generateResponse(message, context) {
        // 检查是否是特定的规则查询
        const ruleQuery = this.parseRuleQuery(message);
        
        if (ruleQuery) {
            return this.handleSpecificRuleQuery(ruleQuery, context);
        }

        // 一般规则咨询
        const messages = this.buildRulePromptMessages(message, context);
        
        try {
            const response = await llmClient.generateResponse(messages, {
                model: this.config.model,
                temperature: this.config.temperature,
                maxTokens: this.config.maxTokens
            });

            return response;
        } catch (error) {
            console.error('Rules Agent生成响应失败:', error);
            return this.getRuleFallbackResponse(message);
        }
    }

    /**
     * 解析规则查询
     */
    parseRuleQuery(message) {
        const lowerMessage = message.toLowerCase();
        
        // 技能检定查询
        if (lowerMessage.includes('技能检定') || lowerMessage.includes('投掷')) {
            const skillMatch = message.match(/(\w+)技能|（(\w+)）|检定(\w+)/);
            if (skillMatch) {
                return {
                    type: 'skill_check',
                    skill: skillMatch[1] || skillMatch[2] || skillMatch[3]
                };
            }
        }

        // 属性计算查询
        if (lowerMessage.includes('属性') || lowerMessage.includes('计算')) {
            return { type: 'attribute_calculation' };
        }

        // 战斗规则查询
        if (lowerMessage.includes('战斗') || lowerMessage.includes('攻击') || lowerMessage.includes('伤害')) {
            return { type: 'combat_rules' };
        }

        // 理智值查询
        if (lowerMessage.includes('理智') || lowerMessage.includes('san值')) {
            return { type: 'sanity_rules' };
        }

        return null;
    }

    /**
     * 处理特定规则查询
     */
    handleSpecificRuleQuery(query, context) {
        switch (query.type) {
            case 'skill_check':
                return this.explainSkillCheck(query.skill, context);
            
            case 'attribute_calculation':
                return this.explainAttributeCalculation();
            
            case 'combat_rules':
                return this.explainCombatRules();
            
            case 'sanity_rules':
                return this.explainSanityRules();
            
            default:
                return '抱歉，我无法理解你的规则查询。请尝试更具体的问题。';
        }
    }

    /**
     * 解释技能检定规则
     */
    explainSkillCheck(skill, context) {
        const explanation = `**${skill || '技能'}检定规则说明：**

**基础检定流程：**
1. 投掷1D100
2. 结果小于等于技能值 = 成功
3. 结果大于技能值 = 失败

**困难等级：**
• 常规检定：≤ 技能值
• 困难检定：≤ 技能值 ÷ 2
• 极难检定：≤ 技能值 ÷ 5

**特殊结果：**
• 大成功：投掷1-5，或 ≤ 技能值÷10（取高者）
• 大失败：投掷96-100，或技能值≥50时投掷100

需要我为你进行具体的技能检定吗？请提供角色的技能值。`;

        // 如果有角色上下文，提供具体建议
        if (context.characters && context.characters.length > 0) {
            const char = context.characters[0];
            if (char.skills && char.skills[skill]) {
                const skillValue = char.skills[skill];
                return explanation + `\n\n**${char.name}的${skill}技能值为${skillValue}**\n` +
                    `• 常规成功：≤ ${skillValue}\n` +
                    `• 困难成功：≤ ${Math.floor(skillValue / 2)}\n` +
                    `• 极难成功：≤ ${Math.floor(skillValue / 5)}\n` +
                    `• 大成功：≤ ${Math.max(5, Math.floor(skillValue / 10))}`;
            }
        }

        return explanation;
    }

    /**
     * 解释属性计算规则
     */
    explainAttributeCalculation() {
        return `**COC属性计算规则：**

**派生属性计算公式：**
• HP（生命值）= (体质 + 体型) ÷ 10
• MP（魔法值）= 意志 ÷ 5
• 理智值 = 意志值
• DB（伤害奖励）根据力量+体型总和确定
• 体格 = DB对应的数值
• MOV（移动率）= 基础8，根据属性和年龄调整

**伤害奖励对照表：**
• 力量+体型 < 65：-2
• 65-84：-1
• 85-124：0
• 125-164：+1D4
• 165-204：+1D6
• 205+：+2D6

需要我帮你计算特定角色的派生属性吗？`;
    }

    /**
     * 解释战斗规则
     */
    explainCombatRules() {
        return `**COC战斗规则要点：**

**战斗回合顺序：**
1. 声明行动
2. 按敏捷值高低行动
3. 解决攻击和伤害

**攻击检定：**
• 投掷1D100 ≤ 武器技能
• 防御方可选择闪避或反击

**伤害计算：**
• 伤害 = 武器伤害 + 伤害奖励
• 护甲减免相应伤害
• HP降至0以下角色昏迷

**特殊情况：**
• 突袭：+20%命中奖励
• 瞄准：+20%命中奖励
• 全自动武器：可进行连射

需要我解释特定武器或战斗情况吗？`;
    }

    /**
     * 解释理智规则
     */
    explainSanityRules() {
        return `**理智值(SAN)规则：**

**理智值损失：**
• 初始理智值 = 意志值
• 最大理智值 = 99 - 克苏鲁神话技能值

**理智检定：**
• 遇到恐怖时投掷1D100 ≤ 当前理智值
• 失败时损失相应理智值
• 格式通常为 失败损失/成功损失（如1D10/1D4）

**疯狂状态：**
• 短期疯狂：一次损失5+理智值
• 不定性疯狂：一次损失20+理智值
• 永久疯狂：总理智值降至0

**理智恢复：**
• 成功完成调查：1D6理智值
• 消灭重要威胁：1D10理智值
• 治疗可恢复部分理智值

需要我处理特定的理智检定吗？`;
    }

    /**
     * 构建规则提示消息
     */
    buildRulePromptMessages(message, context) {
        const messages = [
            { role: 'system', content: this.config.systemPrompt }
        ];

        // 添加COC规则上下文
        messages.push({
            role: 'system',
            content: `COC 7版核心规则要点：
- 基础检定：1D100 ≤ 技能值
- 困难等级：常规、困难(÷2)、极难(÷5)
- 对抗检定：双方投掷比较成功等级
- 奖励骰：额外投掷1D10取十位数最小值
- 惩罚骰：额外投掷1D10取十位数最大值`
        });

        // 添加角色信息
        if (context.characters && context.characters.length > 0) {
            const charInfo = context.characters.map(char => ({
                name: char.name,
                attributes: char.attributes,
                skills: Object.keys(char.skills || {}).slice(0, 10) // 限制技能数量
            }));
            
            messages.push({
                role: 'system',
                content: `当前角色信息：${JSON.stringify(charInfo)}`
            });
        }

        messages.push({ role: 'user', content: message });

        return messages;
    }

    /**
     * 获取规则备用响应
     */
    getRuleFallbackResponse(message) {
        const fallbacks = [
            '让我查一下相关的规则条文...',
            '根据COC 7版规则，这种情况需要进行技能检定',
            '这个问题涉及到游戏平衡性，建议GM根据具体情况判断',
            '请提供更多细节，我可以给出更准确的规则建议'
        ];
        
        return fallbacks[Math.floor(Math.random() * fallbacks.length)];
    }

    /**
     * 计算技能检定成功率
     */
    calculateSuccessRate(skillValue, difficulty = 'regular') {
        const difficultyData = this.difficultyLevels[difficulty];
        if (!difficultyData || !difficultyData.multiplier) {
            return null;
        }

        const targetValue = Math.floor(skillValue * difficultyData.multiplier);
        const successRate = Math.min(targetValue, 95); // 最高95%成功率
        
        return {
            difficulty: difficultyData.name,
            skillValue,
            targetValue,
            successRate,
            criticalSuccess: Math.max(5, Math.floor(skillValue / 10)),
            fumbleRange: skillValue >= 50 ? [100, 100] : [96, 100]
        };
    }

    /**
     * 模拟骰子投掷
     */
    rollDice(diceExpression) {
        // 解析骰子表达式，如 "1D100", "2D6+3", "1D4-1"
        const match = diceExpression.match(/(\d+)?[dD](\d+)([+-]\d+)?/i);
        
        if (!match) {
            throw new Error(`无效的骰子表达式: ${diceExpression}`);
        }

        const count = parseInt(match[1]) || 1;
        const sides = parseInt(match[2]);
        const modifier = parseInt(match[3]) || 0;

        let total = 0;
        const rolls = [];

        for (let i = 0; i < count; i++) {
            const roll = Math.floor(Math.random() * sides) + 1;
            rolls.push(roll);
            total += roll;
        }

        total += modifier;

        return {
            expression: diceExpression,
            rolls,
            modifier,
            total,
            timestamp: new Date().toISOString()
        };
    }
}

/**
 * NPC Agent - NPC扮演Agent
 */
class NPCAgent extends BaseAgent {
    constructor(npcData = {}, config = {}) {
        super(npcData.name || 'NPC助手', 'npc', {
            systemPrompt: '',
            temperature: 0.9,
            maxTokens: 800,
            ...config
        });

        this.npcData = {
            name: 'Unknown NPC',
            occupation: '',
            personality: [],
            background: '',
            appearance: '',
            secrets: [],
            motivations: [],
            relationships: {},
            ...npcData
        };

        this.updateSystemPrompt();
    }

    /**
     * 更新系统提示词
     */
    updateSystemPrompt() {
        this.config.systemPrompt = `你正在扮演一个名为"${this.npcData.name}"的NPC角色。

角色信息：
• 姓名：${this.npcData.name}
• 职业：${this.npcData.occupation}
• 性格特征：${this.npcData.personality.join('、')}
• 背景：${this.npcData.background}
• 外貌：${this.npcData.appearance}
• 动机：${this.npcData.motivations.join('、')}

${this.npcData.secrets.length > 0 ? `秘密信息：${this.npcData.secrets.join('；')}` : ''}

扮演要求：
1. 始终保持角色的性格一致性
2. 根据背景和动机做出合理反应
3. 适当透露或隐瞒信息
4. 使用符合角色身份的语言风格
5. 在COC的恐怖氛围中保持角色特色

请用中文回应，并完全依照角色设定进行对话。`;
    }

    /**
     * 生成NPC响应
     */
    async generateResponse(message, context) {
        const messages = this.buildNPCPromptMessages(message, context);
        
        try {
            const response = await llmClient.generateResponse(messages, {
                model: this.config.model,
                temperature: this.config.temperature,
                maxTokens: this.config.maxTokens
            });

            return this.processNPCResponse(response, context);
        } catch (error) {
            console.error('NPC Agent生成响应失败:', error);
            return this.getNPCFallbackResponse(message);
        }
    }

    /**
     * 构建NPC提示消息
     */
    buildNPCPromptMessages(message, context) {
        const messages = [
            { role: 'system', content: this.config.systemPrompt }
        ];

        // 添加场景上下文
        if (context.currentScene) {
            messages.push({
                role: 'system',
                content: `当前场景：${context.currentScene}`
            });
        }

        // 添加玩家角色信息
        if (context.characters && context.characters.length > 0) {
            const playerNames = context.characters.map(c => c.name).join('、');
            messages.push({
                role: 'system',
                content: `对话的玩家角色：${playerNames}`
            });
        }

        // 添加关系信息
        if (Object.keys(this.npcData.relationships).length > 0) {
            const relationshipsInfo = Object.entries(this.npcData.relationships)
                .map(([person, relation]) => `对${person}：${relation}`)
                .join('；');
            
            messages.push({
                role: 'system',
                content: `人际关系：${relationshipsInfo}`
            });
        }

        // 添加消息历史（最近几轮对话）
        const history = this.getHistory(6);
        messages.push(...history.map(h => ({
            role: h.role,
            content: h.content
        })));

        messages.push({ role: 'user', content: message });

        return messages;
    }

    /**
     * 处理NPC响应
     */
    processNPCResponse(response, context) {
        // 检查是否包含NPC特殊行动
        const actionMatch = response.match(/\[ACTION:([^\]]+)\]/g);
        
        if (actionMatch) {
            let processedResponse = response;
            const actions = [];

            actionMatch.forEach(match => {
                const action = match.match(/\[ACTION:([^\]]+)\]/)[1];
                actions.push({
                    type: 'npc_action',
                    npc: this.npcData.name,
                    action: action
                });
                processedResponse = processedResponse.replace(match, '');
            });

            // 触发NPC行动事件
            if (actions.length > 0) {
                this.emit('npc:actions', {
                    agent: this,
                    npc: this.npcData,
                    actions: actions,
                    context: context
                });
            }

            return processedResponse.trim();
        }

        return response;
    }

    /**
     * 更新NPC数据
     */
    updateNPCData(newData) {
        this.npcData = { ...this.npcData, ...newData };
        this.name = this.npcData.name;
        this.updateSystemPrompt();
        
        this.emit('npc:updated', { agent: this, npcData: this.npcData });
    }

    /**
     * 获取NPC备用响应
     */
    getNPCFallbackResponse(message) {
        const personality = this.npcData.personality[0] || '谨慎';
        
        const fallbacks = {
            '谨慎': ['我需要想想...', '让我考虑一下这个问题', '这件事比较复杂...'],
            '友好': ['很高兴和你聊天', '有什么我可以帮助你的吗？', '请继续说下去'],
            '神秘': ['有些事情不便多说...', '这其中有你不知道的秘密', '真相并非表面所见'],
            '恐惧': ['那件事太可怕了...', '我不敢细想', '请不要问我那些事情'],
            '狂热': ['你必须相信！', '这是真理！', '只有这样才能获得救赎！']
        };

        const responses = fallbacks[personality] || fallbacks['谨慎'];
        return responses[Math.floor(Math.random() * responses.length)];
    }
}

/**
 * Assistant Agent - 玩家辅助Agent
 */
class AssistantAgent extends BaseAgent {
    constructor(config = {}) {
        super('玩家助手', 'assistant', {
            systemPrompt: `你是一个专业的COC游戏玩家辅助助手。你的职责包括：
1. 帮助玩家理解游戏情况和选项
2. 提供行动建议和策略指导
3. 解释复杂的游戏机制
4. 协助角色扮演和决策制定
5. 提醒重要的游戏信息和线索

请使用中文回应，保持客观中立，不要直接透露剧情秘密。`,
            temperature: 0.6,
            maxTokens: 1000,
            ...config
        });

        this.suggestionTypes = this.initSuggestionTypes();
    }

    /**
     * 初始化建议类型
     */
    initSuggestionTypes() {
        return {
            investigation: {
                name: '调查建议',
                prompts: [
                    '尝试使用调查技能收集更多信息',
                    '仔细观察环境中的细节',
                    '向相关人员询问情况'
                ]
            },
            social: {
                name: '社交建议',
                prompts: [
                    '考虑使用魅惑或说服技能',
                    '观察对方的反应和情绪',
                    '选择合适的沟通方式'
                ]
            },
            combat: {
                name: '战斗建议',
                prompts: [
                    '评估敌人的威胁程度',
                    '考虑撤退的可能性',
                    '选择最有效的攻击方式'
                ]
            },
            survival: {
                name: '生存建议',
                prompts: [
                    '注意理智值的变化',
                    '保存体力和资源',
                    '寻找安全的休息地点'
                ]
            }
        };
    }

    /**
     * 生成助手响应
     */
    async generateResponse(message, context) {
        const messages = this.buildAssistantPromptMessages(message, context);
        
        try {
            const response = await llmClient.generateResponse(messages, {
                model: this.config.model,
                temperature: this.config.temperature,
                maxTokens: this.config.maxTokens
            });

            return this.enhanceAssistantResponse(response, context);
        } catch (error) {
            console.error('Assistant Agent生成响应失败:', error);
            return this.getAssistantFallbackResponse(message, context);
        }
    }

    /**
     * 构建助手提示消息
     */
    buildAssistantPromptMessages(message, context) {
        const messages = [
            { role: 'system', content: this.config.systemPrompt }
        ];

        // 添加角色状态信息
        if (context.characters && context.characters.length > 0) {
            const charStatus = context.characters.map(char => {
                const hp = char.attributes?.HP || '未知';
                const san = char.attributes?.SAN || '未知';
                return `${char.name}: HP=${hp}, SAN=${san}`;
            }).join(', ');
            
            messages.push({
                role: 'system',
                content: `当前角色状态：${charStatus}`
            });
        }

        // 添加最近的行动历史
        if (context.gameLogs && context.gameLogs.length > 0) {
            const recentActions = context.gameLogs.slice(-3).map(log => 
                `[${log.log_type}] ${log.content}`
            ).join('\n');
            
            messages.push({
                role: 'system',
                content: `最近的行动：\n${recentActions}`
            });
        }

        // 添加消息历史
        const history = this.getHistory(8);
        messages.push(...history.map(h => ({
            role: h.role,
            content: h.content
        })));

        messages.push({ role: 'user', content: message });

        return messages;
    }

    /**
     * 增强助手响应
     */
    enhanceAssistantResponse(response, context) {
        // 分析响应内容，决定是否添加额外建议
        const lowerResponse = response.toLowerCase();
        
        let enhancedResponse = response;
        
        // 如果涉及技能使用，添加成功率信息
        if (lowerResponse.includes('技能') && context.characters && context.characters.length > 0) {
            const char = context.characters[0];
            
            // 查找提到的技能
            for (const [skillName, skillValue] of Object.entries(char.skills || {})) {
                if (response.includes(skillName)) {
                    enhancedResponse += `\n\n💡 ${char.name}的${skillName}技能值为${skillValue}，常规成功率：${skillValue}%`;
                    break;
                }
            }
        }

        // 如果涉及危险情况，提醒理智值
        if (lowerResponse.includes('危险') || lowerResponse.includes('恐怖') || lowerResponse.includes('怪物')) {
            enhancedResponse += '\n\n⚠️ 注意：这种情况可能触发理智检定，请做好心理准备。';
        }

        return enhancedResponse;
    }

    /**
     * 获取助手备用响应
     */
    getAssistantFallbackResponse(message, context) {
        // 根据上下文选择合适的建议类型
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('调查') || lowerMessage.includes('线索')) {
            return this.suggestionTypes.investigation.prompts[0];
        } else if (lowerMessage.includes('说话') || lowerMessage.includes('交流')) {
            return this.suggestionTypes.social.prompts[0];
        } else if (lowerMessage.includes('战斗') || lowerMessage.includes('攻击')) {
            return this.suggestionTypes.combat.prompts[0];
        } else {
            return '让我分析一下当前的情况，然后给你一些建议...';
        }
    }

    /**
     * 生成行动建议
     */
    generateActionSuggestions(situation, character) {
        const suggestions = [];
        
        // 基于角色技能推荐行动
        if (character.skills) {
            const highSkills = Object.entries(character.skills)
                .filter(([skill, value]) => value >= 60)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3);
            
            highSkills.forEach(([skill, value]) => {
                suggestions.push({
                    type: 'skill_use',
                    skill: skill,
                    value: value,
                    description: `使用${skill}技能（成功率：${value}%）`
                });
            });
        }

        // 基于情况类型推荐通用行动
        if (situation.includes('调查')) {
            suggestions.push({
                type: 'investigation',
                description: '仔细搜索现场寻找线索'
            });
        }

        if (situation.includes('对话')) {
            suggestions.push({
                type: 'social',
                description: '观察对方的表情和语调'
            });
        }

        return suggestions;
    }
}

// 导出所有Agent类
window.BaseAgent = BaseAgent;
window.GMAgent = GMAgent;
window.RulesAgent = RulesAgent;
window.NPCAgent = NPCAgent;
window.AssistantAgent = AssistantAgent;