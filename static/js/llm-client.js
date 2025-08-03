// COC跑团AI系统 - LLM API集成模块
// 创建时间: 2025-08-03
// 功能: 100%前端LLM API调用，支持多种API提供商

/**
 * LLM API客户端类
 */
class LLMClient {
    constructor() {
        this.providers = {};
        this.currentProvider = null;
        this.requestQueue = [];
        this.isProcessingQueue = false;
        this.rateLimiter = new RateLimiter();
        
        this.initializeProviders();
    }

    /**
     * 初始化API提供商
     */
    initializeProviders() {
        // OpenAI/Compatible API
        this.providers.openai = {
            name: 'OpenAI',
            baseURL: 'https://api.openai.com/v1',
            models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'],
            maxTokens: 4096,
            supportsFunctions: true,
            headers: (apiKey) => ({
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            })
        };

        // Anthropic Claude API
        this.providers.claude = {
            name: 'Claude',
            baseURL: 'https://api.anthropic.com/v1',
            models: ['claude-3-haiku', 'claude-3-sonnet', 'claude-3-opus'],
            maxTokens: 4096,
            supportsFunctions: false,
            headers: (apiKey) => ({
                'x-api-key': apiKey,
                'Content-Type': 'application/json',
                'anthropic-version': '2023-06-01'
            }),
            formatRequest: (messages, options) => ({
                model: options.model || 'claude-3-sonnet',
                max_tokens: options.maxTokens || 1000,
                messages: messages.filter(m => m.role !== 'system'),
                system: messages.find(m => m.role === 'system')?.content || '',
                temperature: options.temperature || 0.7,
                stream: false
            })
        };

        // 自定义API提供商（支持自定义baseURL）
        this.providers.custom = {
            name: 'Custom',
            baseURL: '',
            models: ['custom-model'],
            maxTokens: 4096,
            supportsFunctions: true,
            headers: (apiKey) => ({
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            })
        };

        // 本地API（Ollama等）
        this.providers.local = {
            name: 'Local',
            baseURL: 'http://localhost:11434/v1',
            models: ['llama2', 'codellama', 'mistral'],
            maxTokens: 2048,
            supportsFunctions: false,
            headers: () => ({
                'Content-Type': 'application/json'
            }),
            requiresAuth: false
        };
    }

    /**
     * 配置API提供商
     */
    async configureProvider(providerId, config) {
        if (!this.providers[providerId]) {
            throw new Error(`未知的API提供商: ${providerId}`);
        }

        const provider = { ...this.providers[providerId], ...config };
        
        // 验证配置
        const isValid = await this.validateProvider(provider, config.apiKey);
        if (!isValid) {
            throw new Error('API配置验证失败');
        }

        this.providers[providerId] = provider;
        this.currentProvider = providerId;
        
        // 加密存储API密钥
        if (config.apiKey) {
            await this.secureStorage.setApiKey(providerId, config.apiKey);
        }

        this.emit('provider:configured', { providerId, provider });
        return true;
    }

    /**
     * 验证API提供商配置
     */
    async validateProvider(provider, apiKey) {
        try {
            const testMessages = [
                { role: 'user', content: 'Hello' }
            ];

            // 发送测试请求
            await this.makeRequest(provider, testMessages, { 
                model: provider.models[0],
                maxTokens: 10,
                temperature: 0.3 
            }, apiKey);

            return true;
        } catch (error) {
            console.error('API验证失败:', error);
            return false;
        }
    }

    /**
     * 生成响应
     */
    async generateResponse(messages, options = {}) {
        if (!this.currentProvider) {
            throw new Error('未配置API提供商');
        }

        const provider = this.providers[this.currentProvider];
        const apiKey = await this.secureStorage.getApiKey(this.currentProvider);

        if (provider.requiresAuth !== false && !apiKey) {
            throw new Error('API密钥未配置');
        }

        // 应用速率限制
        await this.rateLimiter.waitForSlot();

        try {
            const response = await this.makeRequest(provider, messages, options, apiKey);
            return this.parseResponse(provider, response);
        } catch (error) {
            return this.handleApiError(error, provider, messages, options);
        }
    }

    /**
     * 发送API请求
     */
    async makeRequest(provider, messages, options, apiKey) {
        const url = `${provider.baseURL}/chat/completions`;
        
        let requestBody;
        if (provider.formatRequest) {
            requestBody = provider.formatRequest(messages, options);
        } else {
            requestBody = {
                model: options.model || provider.models[0],
                messages: messages,
                temperature: options.temperature || 0.7,
                max_tokens: Math.min(options.maxTokens || 1000, provider.maxTokens),
                stream: false
            };
        }

        const headers = provider.headers ? provider.headers(apiKey) : {};

        const response = await fetch(url, {
            method: 'POST',
            headers: headers,
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API请求失败 (${response.status}): ${errorText}`);
        }

        return await response.json();
    }

    /**
     * 解析API响应
     */
    parseResponse(provider, response) {
        if (provider.name === 'Claude') {
            return response.content[0]?.text || '';
        } else {
            return response.choices?.[0]?.message?.content || '';
        }
    }

    /**
     * 处理API错误
     */
    async handleApiError(error, provider, messages, options) {
        console.error('API请求失败:', error);

        // 如果是速率限制错误，等待后重试
        if (error.message.includes('429') || error.message.includes('rate limit')) {
            await this.rateLimiter.handleRateLimit();
            return this.generateResponse(messages, options);
        }

        // 如果是模型不可用，尝试降级模型
        if (error.message.includes('model') && provider.models.length > 1) {
            const nextModel = provider.models[provider.models.indexOf(options.model) + 1];
            if (nextModel) {
                console.log(`尝试降级模型: ${options.model} -> ${nextModel}`);
                return this.generateResponse(messages, { ...options, model: nextModel });
            }
        }

        // 如果是token超限，尝试缩短消息
        if (error.message.includes('token') && messages.length > 2) {
            console.log('尝试缩短消息历史');
            const shortenedMessages = [
                messages[0], // 保留system message
                ...messages.slice(-3) // 只保留最后3条消息
            ];
            return this.generateResponse(shortenedMessages, options);
        }

        throw error;
    }

    /**
     * 事件系统
     */
    emit(event, data) {
        if (typeof window !== 'undefined' && window.CustomEvent) {
            window.dispatchEvent(new CustomEvent(`llm:${event}`, { detail: data }));
        }
    }
}

/**
 * 速率限制器
 */
class RateLimiter {
    constructor() {
        this.requests = [];
        this.windowMs = 60000; // 1分钟窗口
        this.maxRequests = 20; // 每分钟最大请求数
        this.minInterval = 1000; // 最小请求间隔(毫秒)
        this.lastRequestTime = 0;
    }

    /**
     * 等待请求槽位
     */
    async waitForSlot() {
        const now = Date.now();
        
        // 清理过期的请求记录
        this.requests = this.requests.filter(time => now - time < this.windowMs);
        
        // 检查是否超过速率限制
        if (this.requests.length >= this.maxRequests) {
            const oldestRequest = this.requests[0];
            const waitTime = this.windowMs - (now - oldestRequest);
            if (waitTime > 0) {
                console.log(`速率限制：等待 ${waitTime}ms`);
                await this.sleep(waitTime);
            }
        }

        // 确保最小间隔
        const timeSinceLastRequest = now - this.lastRequestTime;
        if (timeSinceLastRequest < this.minInterval) {
            const waitTime = this.minInterval - timeSinceLastRequest;
            await this.sleep(waitTime);
        }

        // 记录请求时间
        this.requests.push(Date.now());
        this.lastRequestTime = Date.now();
    }

    /**
     * 处理速率限制错误
     */
    async handleRateLimit() {
        const backoffTime = Math.min(5000 * Math.pow(2, this.requests.length / 5), 30000);
        console.log(`速率限制退避：等待 ${backoffTime}ms`);
        await this.sleep(backoffTime);
    }

    /**
     * 睡眠函数
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

/**
 * 安全存储管理器
 */
class SecureStorage {
    constructor() {
        this.keyPrefix = 'coc_llm_';
        this.deviceFingerprint = this.generateDeviceFingerprint();
    }

    /**
     * 生成设备指纹
     */
    generateDeviceFingerprint() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('Device fingerprint', 2, 2);
        
        const fingerprint = canvas.toDataURL() +
            navigator.userAgent +
            navigator.language +
            screen.width + 'x' + screen.height +
            new Date().getTimezoneOffset();
        
        return this.hashCode(fingerprint);
    }

    /**
     * 简单哈希函数
     */
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // 32位整数
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * 简单的XOR加密
     */
    encrypt(text, key) {
        let result = '';
        for (let i = 0; i < text.length; i++) {
            const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
            result += String.fromCharCode(charCode);
        }
        return btoa(result); // Base64编码
    }

    /**
     * XOR解密
     */
    decrypt(encryptedText, key) {
        try {
            const text = atob(encryptedText); // Base64解码
            let result = '';
            for (let i = 0; i < text.length; i++) {
                const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
                result += String.fromCharCode(charCode);
            }
            return result;
        } catch (error) {
            console.error('解密失败:', error);
            return null;
        }
    }

    /**
     * 存储API密钥
     */
    async setApiKey(providerId, apiKey) {
        try {
            const encryptedKey = this.encrypt(apiKey, this.deviceFingerprint);
            localStorage.setItem(`${this.keyPrefix}${providerId}`, encryptedKey);
            return true;
        } catch (error) {
            console.error('存储API密钥失败:', error);
            return false;
        }
    }

    /**
     * 获取API密钥
     */
    async getApiKey(providerId) {
        try {
            const encryptedKey = localStorage.getItem(`${this.keyPrefix}${providerId}`);
            if (!encryptedKey) return null;
            
            return this.decrypt(encryptedKey, this.deviceFingerprint);
        } catch (error) {
            console.error('获取API密钥失败:', error);
            return null;
        }
    }

    /**
     * 删除API密钥
     */
    async removeApiKey(providerId) {
        localStorage.removeItem(`${this.keyPrefix}${providerId}`);
    }

    /**
     * 清除所有密钥
     */
    async clearAllKeys() {
        const keys = Object.keys(localStorage).filter(key => 
            key.startsWith(this.keyPrefix)
        );
        keys.forEach(key => localStorage.removeItem(key));
    }
}

/**
 * CORS代理处理器
 */
class CORSProxyHandler {
    constructor() {
        this.proxyEndpoints = [
            'https://cors-anywhere.herokuapp.com/',
            'https://api.allorigins.win/raw?url=',
            'https://thingproxy.freeboard.io/fetch/'
        ];
        this.currentProxyIndex = 0;
    }

    /**
     * 通过代理发送请求
     */
    async fetchThroughProxy(url, options = {}) {
        let lastError;
        
        for (let attempt = 0; attempt < this.proxyEndpoints.length; attempt++) {
            try {
                const proxyUrl = this.proxyEndpoints[this.currentProxyIndex] + encodeURIComponent(url);
                const response = await fetch(proxyUrl, {
                    ...options,
                    headers: {
                        ...options.headers,
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                });

                if (response.ok) {
                    return response;
                }
            } catch (error) {
                lastError = error;
                this.currentProxyIndex = (this.currentProxyIndex + 1) % this.proxyEndpoints.length;
            }
        }

        throw lastError || new Error('所有CORS代理都不可用');
    }
}

/**
 * 模型配置管理器
 */
class ModelConfigManager {
    constructor() {
        this.configs = new Map();
        this.loadDefaultConfigs();
    }

    /**
     * 加载默认模型配置
     */
    loadDefaultConfigs() {
        // GM Agent默认配置
        this.configs.set('gm', {
            model: 'gpt-3.5-turbo',
            temperature: 0.8,
            maxTokens: 1500,
            systemPromptTemplate: 'coc_gm_prompt'
        });

        // Rules Agent默认配置
        this.configs.set('rules', {
            model: 'gpt-3.5-turbo',
            temperature: 0.3,
            maxTokens: 1000,
            systemPromptTemplate: 'coc_rules_prompt'
        });

        // NPC Agent默认配置
        this.configs.set('npc', {
            model: 'gpt-3.5-turbo',
            temperature: 0.9,
            maxTokens: 800,
            systemPromptTemplate: 'coc_npc_prompt'
        });

        // Assistant Agent默认配置
        this.configs.set('assistant', {
            model: 'gpt-3.5-turbo',
            temperature: 0.6,
            maxTokens: 1000,
            systemPromptTemplate: 'coc_assistant_prompt'
        });
    }

    /**
     * 获取Agent配置
     */
    getConfig(agentType) {
        return this.configs.get(agentType) || this.configs.get('assistant');
    }

    /**
     * 更新Agent配置
     */
    setConfig(agentType, config) {
        const currentConfig = this.configs.get(agentType) || {};
        this.configs.set(agentType, { ...currentConfig, ...config });
    }

    /**
     * 保存配置到localStorage
     */
    saveConfigs() {
        const configsObj = {};
        for (const [key, value] of this.configs.entries()) {
            configsObj[key] = value;
        }
        localStorage.setItem('coc_model_configs', JSON.stringify(configsObj));
    }

    /**
     * 从localStorage加载配置
     */
    loadConfigs() {
        try {
            const saved = localStorage.getItem('coc_model_configs');
            if (saved) {
                const configsObj = JSON.parse(saved);
                for (const [key, value] of Object.entries(configsObj)) {
                    this.configs.set(key, value);
                }
            }
        } catch (error) {
            console.error('加载模型配置失败:', error);
        }
    }
}

/**
 * 请求缓存管理器
 */
class RequestCache {
    constructor() {
        this.cache = new Map();
        this.maxCacheSize = 100;
        this.cacheExpiry = 5 * 60 * 1000; // 5分钟
    }

    /**
     * 生成缓存键
     */
    generateKey(messages, options) {
        const keyData = {
            messages: messages.map(m => ({ role: m.role, content: m.content.substring(0, 100) })),
            model: options.model,
            temperature: options.temperature
        };
        return this.hashCode(JSON.stringify(keyData));
    }

    /**
     * 哈希函数
     */
    hashCode(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash).toString(36);
    }

    /**
     * 获取缓存
     */
    get(messages, options) {
        const key = this.generateKey(messages, options);
        const cached = this.cache.get(key);
        
        if (cached && Date.now() - cached.timestamp < this.cacheExpiry) {
            return cached.response;
        }
        
        return null;
    }

    /**
     * 设置缓存
     */
    set(messages, options, response) {
        const key = this.generateKey(messages, options);
        
        // 清理过期缓存
        this.cleanup();
        
        // 如果缓存太大，删除最老的条目
        if (this.cache.size >= this.maxCacheSize) {
            const firstKey = this.cache.keys().next().value;
            this.cache.delete(firstKey);
        }
        
        this.cache.set(key, {
            response,
            timestamp: Date.now()
        });
    }

    /**
     * 清理过期缓存
     */
    cleanup() {
        const now = Date.now();
        for (const [key, value] of this.cache.entries()) {
            if (now - value.timestamp >= this.cacheExpiry) {
                this.cache.delete(key);
            }
        }
    }

    /**
     * 清空缓存
     */
    clear() {
        this.cache.clear();
    }
}

// 创建全局LLM客户端实例
const llmClient = new LLMClient();
llmClient.secureStorage = new SecureStorage();
llmClient.corsProxy = new CORSProxyHandler();
llmClient.modelConfig = new ModelConfigManager();
llmClient.requestCache = new RequestCache();

// 导出到全局作用域
window.LLMClient = LLMClient;
window.llmClient = llmClient;
window.SecureStorage = SecureStorage;
window.ModelConfigManager = ModelConfigManager;