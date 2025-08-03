// COC跑团AI系统 - 会话管理模块
// 创建时间: 2025-08-03
// 功能: 处理游戏会话相关的所有操作

// ==================== 会话数据管理 ====================

/**
 * 加载会话列表
 */
async function loadSessions() {
    const container = document.getElementById('sessions-list');
    
    try {
        // 显示加载状态
        container.innerHTML = '<div class="loading-container"><div class="loading"></div><span>加载会话列表...</span></div>';
        
        const response = await api.getSessions();
        
        if (response.status === 'success' && response.data) {
            if (response.data.length === 0) {
                container.innerHTML = renderEmptyState(
                    '还没有创建任何会话，点击按钮创建您的第一个会话',
                    '创建会话',
                    'showCreateSessionForm()'
                );
            } else {
                renderSessionsList(response.data);
            }
        } else {
            throw new Error('获取会话列表失败');
        }
        
    } catch (error) {
        console.error('加载会话失败:', error);
        container.innerHTML = '<div class="error-state">加载会话列表失败，请稍后重试</div>';
        handleApiError(error, '加载会话列表');
    }
}

/**
 * 渲染会话列表
 * @param {Array} sessions - 会话数据数组
 */
function renderSessionsList(sessions) {
    const container = document.getElementById('sessions-list');
    
    const sessionsHtml = sessions.map(session => {
        const sessionData = session.session_data || {};
        
        // 状态显示
        const statusMap = {
            'planned': '计划中',
            'running': '进行中',
            'completed': '已完成',
            'cancelled': '已取消'
        };
        
        // 计算会话时长（如果有开始和结束时间）
        let duration = '';
        if (session.start_time && session.end_time) {
            const start = new Date(session.start_time);
            const end = new Date(session.end_time);
            const diffMs = end - start;
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            duration = `${diffHours}小时${diffMinutes}分钟`;
        }
        
        return renderItemCard(session, {
            title: session.title,
            subtitle: `状态: ${statusMap[session.status] || session.status}`,
            description: session.description ? 
                (session.description.length > 150 ? 
                    session.description.substring(0, 150) + '...' : 
                    session.description) : 
                '暂无描述',
            metadata: [
                { label: '创建时间', value: formatDateTime(session.created_at) },
                { label: '日志数量', value: session.log_count || 0 },
                ...(duration ? [{ label: '会话时长', value: duration }] : []),
                ...(sessionData.location ? [{ label: '地点', value: sessionData.location }] : [])
            ],
            actions: [
                { label: '查看', type: 'secondary', onClick: `viewSession(${session.id})` },
                { label: '编辑', type: 'primary', onClick: `editSession(${session.id})` },
                { label: '日志', type: 'secondary', onClick: `viewSessionLogs(${session.id})` },
                { label: '删除', type: 'danger', onClick: `deleteSession(${session.id})` }
            ]
        });
    }).join('');
    
    container.innerHTML = sessionsHtml;
}

// ==================== 会话操作函数 ====================

/**
 * 显示创建会话表单
 * @param {number} campaignId - 可选的战役ID
 */
function showCreateSessionForm(campaignId = null) {
    // 如果没有指定战役ID，需要先加载战役列表
    if (!campaignId) {
        loadCampaignsForSession().then(campaigns => {
            if (campaigns.length === 0) {
                showMessage('请先创建一个战役', 'warning');
                return;
            }
            showSessionForm(campaigns, null, campaignId);
        });
    } else {
        showSessionForm([], null, campaignId);
    }
}

/**
 * 加载战役列表用于会话创建
 * @returns {Promise<Array>} - 战役列表
 */
async function loadCampaignsForSession() {
    try {
        const response = await api.getCampaigns();
        return response.status === 'success' ? response.data : [];
    } catch (error) {
        console.error('加载战役列表失败:', error);
        return [];
    }
}

/**
 * 显示会话表单
 * @param {Array} campaigns - 战役列表
 * @param {object} session - 会话数据（编辑模式）
 * @param {number} defaultCampaignId - 默认战役ID
 */
function showSessionForm(campaigns, session = null, defaultCampaignId = null) {
    const isEdit = !!session;
    const title = isEdit ? `编辑会话: ${session.title}` : '创建新会话';
    const submitHandler = isEdit ? `handleUpdateSession(event, ${session.id})` : 'handleCreateSession(event)';
    
    let campaignOptions = [];
    if (campaigns.length > 0) {
        campaignOptions = campaigns.map(campaign => ({
            value: campaign.id,
            text: campaign.title
        }));
    }
    
    const formHtml = `
        <form id="session-form" onsubmit="${submitHandler}">
            <h3>${title}</h3>
            
            ${defaultCampaignId || campaigns.length === 0 ? '' : createFormField({
                name: 'campaign_id',
                label: '所属战役',
                type: 'select',
                required: true,
                value: session?.campaign_id || defaultCampaignId,
                options: campaignOptions
            })}
            
            ${defaultCampaignId ? `<input type="hidden" name="campaign_id" value="${defaultCampaignId}">` : ''}
            
            ${createFormField({
                name: 'title',
                label: '会话标题',
                type: 'text',
                required: true,
                value: session?.title || '',
                placeholder: '请输入会话标题'
            })}
            
            ${createFormField({
                name: 'description',
                label: '会话描述',
                type: 'textarea',
                value: session?.description || '',
                placeholder: '描述本次会话的主要内容和目标...'
            })}
            
            ${createFormField({
                name: 'status',
                label: '会话状态',
                type: 'select',
                value: session?.status || 'planned',
                options: [
                    { value: 'planned', text: '计划中' },
                    { value: 'running', text: '进行中' },
                    { value: 'completed', text: '已完成' },
                    { value: 'cancelled', text: '已取消' }
                ]
            })}
            
            <div class="session-details">
                <h4>会话详情</h4>
                
                <div class="form-row">
                    ${createFormField({
                        name: 'location',
                        label: '游戏地点',
                        type: 'text',
                        value: session?.session_data?.location || '',
                        placeholder: '如：波士顿、阿卡姆镇等'
                    })}
                    
                    ${createFormField({
                        name: 'time_period',
                        label: '时间背景',
                        type: 'text',
                        value: session?.session_data?.time_period || '',
                        placeholder: '如：1920年代、现代等'
                    })}
                </div>
                
                <div class="form-row">
                    ${createFormField({
                        name: 'weather',
                        label: '天气情况',
                        type: 'select',
                        value: session?.session_data?.weather || '',
                        options: [
                            { value: '', text: '请选择...' },
                            { value: '晴朗', text: '晴朗' },
                            { value: '多云', text: '多云' },
                            { value: '阴雨', text: '阴雨' },
                            { value: '暴风雨', text: '暴风雨' },
                            { value: '雾霾', text: '雾霾' },
                            { value: '雪天', text: '雪天' }
                        ]
                    })}
                    
                    ${createFormField({
                        name: 'atmosphere',
                        label: '氛围设定',
                        type: 'select',
                        value: session?.session_data?.atmosphere || '',
                        options: [
                            { value: '', text: '请选择...' },
                            { value: '神秘', text: '神秘' },
                            { value: '恐怖', text: '恐怖' },
                            { value: '紧张', text: '紧张' },
                            { value: '悬疑', text: '悬疑' },
                            { value: '轻松', text: '轻松' },
                            { value: '严肃', text: '严肃' }
                        ]
                    })}
                </div>
                
                ${createFormField({
                    name: 'main_npcs',
                    label: '主要NPC',
                    type: 'textarea',
                    value: session?.session_data?.npcs ? session.session_data.npcs.join(', ') : '',
                    placeholder: '列出本次会话的重要NPC，用逗号分隔'
                })}
                
                ${createFormField({
                    name: 'session_notes',
                    label: '会话笔记',
                    type: 'textarea',
                    value: session?.session_data?.notes || '',
                    placeholder: '记录会话的特殊规则、重要信息等'
                })}
            </div>
            
            <div class="form-actions">
                <button type="submit" class="btn-primary">${isEdit ? '保存修改' : '创建会话'}</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">取消</button>
            </div>
        </form>
    `;
    
    showModal(formHtml, 'large');
}

/**
 * 处理创建会话表单提交
 * @param {Event} event - 提交事件
 */
async function handleCreateSession(event) {
    event.preventDefault();
    
    try {
        const form = event.target;
        const formData = getFormData(form);
        
        // 验证表单数据
        const validationErrors = validateSessionForm(formData);
        if (validationErrors.length > 0) {
            showMessage(validationErrors.join('\n'), 'error');
            return;
        }
        
        // 构造会话数据
        const sessionData = {
            campaign_id: parseInt(formData.campaign_id),
            title: formData.title,
            description: formData.description || '',
            status: formData.status || 'planned',
            session_data: extractSessionData(formData)
        };
        
        const response = await api.createSession(sessionData);
        
        if (response.status === 'success') {
            showMessage('会话创建成功', 'success');
            closeModal();
            loadSessions(); // 重新加载会话列表
        } else {
            throw new Error(response.message || '会话创建失败');
        }
        
    } catch (error) {
        console.error('创建会话失败:', error);
        handleApiError(error, '创建会话');
    }
}

/**
 * 处理更新会话表单提交
 * @param {Event} event - 提交事件
 * @param {number} sessionId - 会话ID
 */
async function handleUpdateSession(event, sessionId) {
    event.preventDefault();
    
    try {
        const form = event.target;
        const formData = getFormData(form);
        
        // 验证表单数据
        const validationErrors = validateSessionForm(formData);
        if (validationErrors.length > 0) {
            showMessage(validationErrors.join('\n'), 'error');
            return;
        }
        
        // 构造更新数据
        const updateData = {
            title: formData.title,
            description: formData.description || '',
            status: formData.status,
            session_data: extractSessionData(formData)
        };
        
        const response = await api.updateSession(sessionId, updateData);
        
        if (response.status === 'success') {
            showMessage('会话更新成功', 'success');
            closeModal();
            loadSessions(); // 重新加载会话列表
        } else {
            throw new Error(response.message || '会话更新失败');
        }
        
    } catch (error) {
        console.error('更新会话失败:', error);
        handleApiError(error, '更新会话');
    }
}

/**
 * 验证会话表单
 * @param {object} formData - 表单数据
 * @returns {Array} - 验证错误数组
 */
function validateSessionForm(formData) {
    const errors = [];
    
    if (!formData.title || formData.title.trim().length < 3) {
        errors.push('会话标题至少需要3个字符');
    }
    
    if (!formData.campaign_id) {
        errors.push('请选择所属战役');
    }
    
    const campaignId = parseInt(formData.campaign_id);
    if (isNaN(campaignId)) {
        errors.push('无效的战役ID');
    }
    
    return errors;
}

/**
 * 从表单数据中提取会话数据
 * @param {object} formData - 表单数据
 * @returns {object} - 会话数据对象
 */
function extractSessionData(formData) {
    const sessionData = {};
    
    if (formData.location) sessionData.location = formData.location;
    if (formData.time_period) sessionData.time_period = formData.time_period;
    if (formData.weather) sessionData.weather = formData.weather;
    if (formData.atmosphere) sessionData.atmosphere = formData.atmosphere;
    if (formData.session_notes) sessionData.notes = formData.session_notes;
    
    // 处理NPC列表
    if (formData.main_npcs) {
        const npcs = formData.main_npcs.split(',').map(npc => npc.trim()).filter(npc => npc);
        if (npcs.length > 0) sessionData.npcs = npcs;
    }
    
    return sessionData;
}

/**
 * 查看会话详情
 * @param {number} sessionId - 会话ID
 */
async function viewSession(sessionId) {
    try {
        const response = await api.getSession(sessionId);
        
        if (response.status === 'success') {
            const session = response.data;
            showSessionDetails(session, false); // false表示只读模式
        } else {
            throw new Error('获取会话详情失败');
        }
        
    } catch (error) {
        console.error('查看会话失败:', error);
        handleApiError(error, '查看会话');
    }
}

/**
 * 编辑会话
 * @param {number} sessionId - 会话ID
 */
async function editSession(sessionId) {
    try {
        const [sessionResponse, campaignsResponse] = await Promise.all([
            api.getSession(sessionId),
            api.getCampaigns()
        ]);
        
        if (sessionResponse.status === 'success' && campaignsResponse.status === 'success') {
            const session = sessionResponse.data;
            const campaigns = campaignsResponse.data;
            showSessionForm(campaigns, session);
        } else {
            throw new Error('获取会话或战役信息失败');
        }
        
    } catch (error) {
        console.error('编辑会话失败:', error);
        handleApiError(error, '获取会话信息');
    }
}

/**
 * 显示会话详情
 * @param {object} session - 会话数据
 * @param {boolean} editMode - 是否为编辑模式
 */
function showSessionDetails(session, editMode = false) {
    const sessionData = session.session_data || {};
    
    // 状态映射
    const statusMap = {
        'planned': '计划中',
        'running': '进行中',
        'completed': '已完成',
        'cancelled': '已取消'
    };
    
    const detailsHtml = `
        <div class="session-details">
            <div class="session-header">
                <h2>${escapeHtml(session.title)}</h2>
                <span class="session-status status-${session.status}">
                    ${statusMap[session.status] || session.status}
                </span>
            </div>
            
            <div class="session-content">
                ${session.description ? `
                    <div class="session-section">
                        <h3>会话描述</h3>
                        <p>${escapeHtml(session.description)}</p>
                    </div>
                ` : ''}
                
                <div class="session-section">
                    <h3>会话信息</h3>
                    <div class="info-grid">
                        ${sessionData.location ? `
                            <div class="info-item">
                                <span class="info-label">地点:</span>
                                <span class="info-value">${escapeHtml(sessionData.location)}</span>
                            </div>
                        ` : ''}
                        ${sessionData.time_period ? `
                            <div class="info-item">
                                <span class="info-label">时间背景:</span>
                                <span class="info-value">${escapeHtml(sessionData.time_period)}</span>
                            </div>
                        ` : ''}
                        ${sessionData.weather ? `
                            <div class="info-item">
                                <span class="info-label">天气:</span>
                                <span class="info-value">${escapeHtml(sessionData.weather)}</span>
                            </div>
                        ` : ''}
                        ${sessionData.atmosphere ? `
                            <div class="info-item">
                                <span class="info-label">氛围:</span>
                                <span class="info-value">${escapeHtml(sessionData.atmosphere)}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                ${sessionData.npcs && sessionData.npcs.length > 0 ? `
                    <div class="session-section">
                        <h3>主要NPC</h3>
                        <ul class="npcs-list">
                            ${sessionData.npcs.map(npc => `<li>${escapeHtml(npc)}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
                
                ${sessionData.notes ? `
                    <div class="session-section">
                        <h3>会话笔记</h3>
                        <div class="session-notes">
                            <p>${escapeHtml(sessionData.notes)}</p>
                        </div>
                    </div>
                ` : ''}
                
                <div class="session-section">
                    <h3>统计信息</h3>
                    <div class="stats-grid">
                        <div class="stat-item">
                            <span class="stat-label">创建时间:</span>
                            <span class="stat-value">${formatDateTime(session.created_at)}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">最后更新:</span>
                            <span class="stat-value">${formatDateTime(session.updated_at)}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-label">日志数量:</span>
                            <span class="stat-value">${session.log_count || 0}</span>
                        </div>
                        ${session.start_time ? `
                            <div class="stat-item">
                                <span class="stat-label">开始时间:</span>
                                <span class="stat-value">${formatDateTime(session.start_time)}</span>
                            </div>
                        ` : ''}
                        ${session.end_time ? `
                            <div class="stat-item">
                                <span class="stat-label">结束时间:</span>
                                <span class="stat-value">${formatDateTime(session.end_time)}</span>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>
            
            <div class="session-actions">
                <button class="btn-primary" onclick="editSession(${session.id})">编辑会话</button>
                <button class="btn-secondary" onclick="viewSessionLogs(${session.id})">查看日志</button>
                <button class="btn-secondary" onclick="closeModal()">关闭</button>
            </div>
        </div>
    `;
    
    showModal(detailsHtml, 'large');
}

/**
 * 查看会话日志
 * @param {number} sessionId - 会话ID
 */
async function viewSessionLogs(sessionId) {
    try {
        const response = await api.getGameLogs(sessionId);
        
        if (response.status === 'success') {
            const logs = response.data;
            
            if (logs.length === 0) {
                const emptyHtml = `
                    <div class="session-logs">
                        <h3>会话日志</h3>
                        <div class="empty-state">
                            <p>此会话还没有任何日志记录</p>
                            <button class="btn-primary" onclick="addSessionLog(${sessionId})">
                                添加第一条日志
                            </button>
                        </div>
                        <div class="modal-actions">
                            <button class="btn-secondary" onclick="closeModal()">关闭</button>
                        </div>
                    </div>
                `;
                showModal(emptyHtml, 'medium');
                return;
            }
            
            // 按类型分组日志
            const logsByType = logs.reduce((groups, log) => {
                const type = log.log_type;
                if (!groups[type]) groups[type] = [];
                groups[type].push(log);
                return groups;
            }, {});
            
            // 类型映射
            const typeMap = {
                'chat': '聊天记录',
                'dice_roll': '骰子投掷',
                'action': '行动记录',
                'system': '系统消息'
            };
            
            let logsHtml = '';
            for (const [type, typeLogs] of Object.entries(logsByType)) {
                logsHtml += `
                    <div class="log-type-section">
                        <h4>${typeMap[type] || type} (${typeLogs.length}条)</h4>
                        <div class="logs-container">
                            ${typeLogs.map(log => renderLogItem(log)).join('')}
                        </div>
                    </div>
                `;
            }
            
            const modalHtml = `
                <div class="session-logs">
                    <h3>会话日志</h3>
                    <div class="logs-content">
                        ${logsHtml}
                    </div>
                    <div class="modal-actions">
                        <button class="btn-primary" onclick="addSessionLog(${sessionId})">添加日志</button>
                        <button class="btn-secondary" onclick="closeModal()">关闭</button>
                    </div>
                </div>
            `;
            
            showModal(modalHtml, 'large');
            
        } else {
            throw new Error('获取会话日志失败');
        }
        
    } catch (error) {
        console.error('获取会话日志失败:', error);
        handleApiError(error, '获取会话日志');
    }
}

/**
 * 渲染日志项目
 * @param {object} log - 日志数据
 * @returns {string} - 日志HTML
 */
function renderLogItem(log) {
    const metadata = log.metadata || {};
    
    let metadataHtml = '';
    if (log.log_type === 'dice_roll' && metadata.skill) {
        metadataHtml = `
            <div class="log-metadata">
                <span>技能: ${metadata.skill}</span>
                <span>目标值: ${metadata.target || '未知'}</span>
                <span>结果: ${metadata.result}</span>
                <span class="result-${metadata.success ? 'success' : 'failure'}">
                    ${metadata.success ? '成功' : '失败'}
                </span>
            </div>
        `;
    }
    
    return `
        <div class="log-item log-${log.log_type}">
            <div class="log-content">
                <p>${escapeHtml(log.content)}</p>
                ${metadataHtml}
            </div>
            <div class="log-time">${formatDateTime(log.created_at)}</div>
        </div>
    `;
}

/**
 * 添加会话日志
 * @param {number} sessionId - 会话ID
 */
function addSessionLog(sessionId) {
    const formHtml = `
        <form id="log-form" onsubmit="handleAddLog(event, ${sessionId})">
            <h3>添加会话日志</h3>
            
            ${createFormField({
                name: 'log_type',
                label: '日志类型',
                type: 'select',
                required: true,
                options: [
                    { value: 'chat', text: '聊天记录' },
                    { value: 'dice_roll', text: '骰子投掷' },
                    { value: 'action', text: '行动记录' },
                    { value: 'system', text: '系统消息' }
                ]
            })}
            
            ${createFormField({
                name: 'content',
                label: '日志内容',
                type: 'textarea',
                required: true,
                placeholder: '请输入日志内容...'
            })}
            
            <div class="form-actions">
                <button type="submit" class="btn-primary">添加日志</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">取消</button>
            </div>
        </form>
    `;
    
    showModal(formHtml, 'medium');
}

/**
 * 处理添加日志表单提交
 * @param {Event} event - 提交事件
 * @param {number} sessionId - 会话ID
 */
async function handleAddLog(event, sessionId) {
    event.preventDefault();
    
    try {
        const form = event.target;
        const formData = getFormData(form);
        
        if (!formData.content || formData.content.trim().length === 0) {
            showMessage('请输入日志内容', 'error');
            return;
        }
        
        const logData = {
            session_id: sessionId,
            log_type: formData.log_type,
            content: formData.content.trim(),
            metadata: {}
        };
        
        const response = await api.createGameLog(logData);
        
        if (response.status === 'success') {
            showMessage('日志添加成功', 'success');
            closeModal();
            // 可以选择重新打开日志查看窗口
        } else {
            throw new Error(response.message || '日志添加失败');
        }
        
    } catch (error) {
        console.error('添加日志失败:', error);
        handleApiError(error, '添加日志');
    }
}

/**
 * 删除会话
 * @param {number} sessionId - 会话ID
 */
async function deleteSession(sessionId) {
    try {
        // 先获取会话信息用于确认
        const response = await api.getSession(sessionId);
        if (response.status !== 'success') {
            throw new Error('获取会话信息失败');
        }
        
        const session = response.data;
        const confirmed = await showConfirm(
            `确定要删除会话"${session.title}"吗？此操作将同时删除所有相关的日志记录，且不可撤销。`,
            '删除会话'
        );
        
        if (confirmed) {
            const deleteResponse = await api.deleteSession(sessionId);
            
            if (deleteResponse && deleteResponse.status === 'success') {
                showMessage('会话删除成功', 'success');
                loadSessions(); // 重新加载会话列表
            } else {
                throw new Error(deleteResponse?.message || '删除失败');
            }
        }
        
    } catch (error) {
        console.error('删除会话失败:', error);
        handleApiError(error, '删除会话');
    }
}