// COC跑团AI系统 - 战役管理模块
// 创建时间: 2025-08-03
// 功能: 处理战役相关的所有操作

// ==================== 战役数据管理 ====================

/**
 * 加载战役列表
 */
async function loadCampaigns() {
    const container = document.getElementById('campaigns-list');
    
    try {
        // 显示加载状态
        container.innerHTML = '<div class="loading-container"><div class="loading"></div><span>加载战役列表...</span></div>';
        
        const response = await api.getCampaigns();
        
        if (response.status === 'success' && response.data) {
            if (response.data.length === 0) {
                container.innerHTML = renderEmptyState(
                    '还没有创建任何战役，点击按钮创建您的第一个战役',
                    '创建战役',
                    'showCreateCampaignForm()'
                );
            } else {
                renderCampaignsList(response.data);
            }
        } else {
            throw new Error('获取战役列表失败');
        }
        
    } catch (error) {
        console.error('加载战役失败:', error);
        container.innerHTML = '<div class="error-state">加载战役列表失败，请稍后重试</div>';
        handleApiError(error, '加载战役列表');
    }
}

/**
 * 渲染战役列表
 * @param {Array} campaigns - 战役数据数组
 */
function renderCampaignsList(campaigns) {
    const container = document.getElementById('campaigns-list');
    
    const campaignsHtml = campaigns.map(campaign => {
        const settings = campaign.settings || {};
        
        // 状态显示
        const statusMap = {
            'planning': '筹备中',
            'running': '进行中',
            'completed': '已完成',
            'paused': '已暂停'
        };
        
        return renderItemCard(campaign, {
            title: campaign.title,
            subtitle: `状态: ${statusMap[campaign.status] || campaign.status}`,
            description: campaign.description ? 
                (campaign.description.length > 150 ? 
                    campaign.description.substring(0, 150) + '...' : 
                    campaign.description) : 
                '暂无描述',
            metadata: [
                { label: '创建时间', value: formatDateTime(campaign.created_at) },
                { label: '会话数量', value: campaign.session_count || 0 },
                { label: '最大玩家', value: settings.max_players || 6 }
            ],
            actions: [
                { label: '查看', type: 'secondary', onClick: `viewCampaign(${campaign.id})` },
                { label: '编辑', type: 'primary', onClick: `editCampaign(${campaign.id})` },
                { label: '删除', type: 'danger', onClick: `deleteCampaign(${campaign.id})` }
            ]
        });
    }).join('');
    
    container.innerHTML = campaignsHtml;
}

// ==================== 战役操作函数 ====================

/**
 * 显示创建战役表单
 */
function showCreateCampaignForm() {
    const formHtml = `
        <form id="campaign-form" onsubmit="handleCreateCampaign(event)">
            <h3>创建新战役</h3>
            
            ${createFormField({
                name: 'title',
                label: '战役标题',
                type: 'text',
                required: true,
                placeholder: '请输入战役标题'
            })}
            
            ${createFormField({
                name: 'description',
                label: '战役描述',
                type: 'textarea',
                placeholder: '描述战役背景、主题和大致情节...'
            })}
            
            ${createFormField({
                name: 'gm_notes',
                label: '守密人笔记',
                type: 'textarea',
                placeholder: '记录重要的剧情信息、NPC资料等...'
            })}
            
            <div class="campaign-settings">
                <h4>战役设置</h4>
                
                <div class="form-row">
                    ${createFormField({
                        name: 'rule_system',
                        label: '规则系统',
                        type: 'select',
                        value: 'COC_7th',
                        options: [
                            { value: 'COC_7th', text: 'Call of Cthulhu 7th Edition' },
                            { value: 'COC_6th', text: 'Call of Cthulhu 6th Edition' },
                            { value: 'Pulp_Cthulhu', text: 'Pulp Cthulhu' }
                        ]
                    })}
                    
                    ${createFormField({
                        name: 'max_players',
                        label: '最大玩家数',
                        type: 'number',
                        value: '6',
                        min: '1',
                        max: '8'
                    })}
                </div>
                
                <div class="form-row">
                    ${createFormField({
                        name: 'difficulty',
                        label: '难度等级',
                        type: 'select',
                        value: 'normal',
                        options: [
                            { value: 'easy', text: '简单' },
                            { value: 'normal', text: '普通' },
                            { value: 'hard', text: '困难' },
                            { value: 'nightmare', text: '噩梦' }
                        ]
                    })}
                    
                    ${createFormField({
                        name: 'sanity_loss_multiplier',
                        label: '理智损失倍率',
                        type: 'number',
                        value: '1.0',
                        min: '0.5',
                        max: '2.0',
                        step: '0.1'
                    })}
                </div>
                
                <div class="form-group">
                    <label class="checkbox-label">
                        <input type="checkbox" name="auto_success" checked>
                        启用自动成功机制（大成功自动成功）
                    </label>
                </div>
                
                <div class="form-group">
                    <label class="checkbox-label">
                        <input type="checkbox" name="group_advancement" checked>
                        启用团队成长系统
                    </label>
                </div>
            </div>
            
            <div class="form-actions">
                <button type="submit" class="btn-primary">创建战役</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">取消</button>
            </div>
        </form>
    `;
    
    showModal(formHtml, 'large');
}

/**
 * 处理创建战役表单提交
 * @param {Event} event - 提交事件
 */
async function handleCreateCampaign(event) {
    event.preventDefault();
    
    try {
        const form = event.target;
        const formData = getFormData(form);
        
        // 验证表单数据
        const validationErrors = validateCampaignForm(formData);
        if (validationErrors.length > 0) {
            showMessage(validationErrors.join('\n'), 'error');
            return;
        }
        
        // 构造战役数据
        const campaignData = {
            title: formData.title,
            description: formData.description || '',
            gm_notes: formData.gm_notes || '',
            settings: extractCampaignSettings(formData)
        };
        
        const response = await api.createCampaign(campaignData);
        
        if (response.status === 'success') {
            showMessage('战役创建成功', 'success');
            closeModal();
            loadCampaigns(); // 重新加载战役列表
        } else {
            throw new Error(response.message || '战役创建失败');
        }
        
    } catch (error) {
        console.error('创建战役失败:', error);
        handleApiError(error, '创建战役');
    }
}

/**
 * 验证战役表单
 * @param {object} formData - 表单数据
 * @returns {Array} - 验证错误数组
 */
function validateCampaignForm(formData) {
    const errors = [];
    
    if (!formData.title || formData.title.trim().length < 3) {
        errors.push('战役标题至少需要3个字符');
    }
    
    const maxPlayers = parseInt(formData.max_players);
    if (isNaN(maxPlayers) || maxPlayers < 1 || maxPlayers > 8) {
        errors.push('最大玩家数必须在1-8之间');
    }
    
    const sanityMultiplier = parseFloat(formData.sanity_loss_multiplier);
    if (isNaN(sanityMultiplier) || sanityMultiplier < 0.5 || sanityMultiplier > 2.0) {
        errors.push('理智损失倍率必须在0.5-2.0之间');
    }
    
    return errors;
}

/**
 * 从表单数据中提取战役设置
 * @param {object} formData - 表单数据
 * @returns {object} - 设置对象
 */
function extractCampaignSettings(formData) {
    return {
        rule_system: formData.rule_system || 'COC_7th',
        max_players: parseInt(formData.max_players) || 6,
        difficulty: formData.difficulty || 'normal',
        sanity_loss_multiplier: parseFloat(formData.sanity_loss_multiplier) || 1.0,
        auto_success: formData.auto_success || false,
        group_advancement: formData.group_advancement || false,
        dice_system: 'percentile'
    };
}

/**
 * 查看战役详情
 * @param {number} campaignId - 战役ID
 */
async function viewCampaign(campaignId) {
    try {
        const response = await api.getCampaign(campaignId);
        
        if (response.status === 'success') {
            const campaign = response.data;
            showCampaignDetails(campaign, false); // false表示只读模式
        } else {
            throw new Error('获取战役详情失败');
        }
        
    } catch (error) {
        console.error('查看战役失败:', error);
        handleApiError(error, '查看战役');
    }
}

/**
 * 编辑战役
 * @param {number} campaignId - 战役ID
 */
async function editCampaign(campaignId) {
    try {
        const response = await api.getCampaign(campaignId);
        
        if (response.status === 'success') {
            const campaign = response.data;
            showCampaignDetails(campaign, true); // true表示编辑模式
        } else {
            throw new Error('获取战役详情失败');
        }
        
    } catch (error) {
        console.error('编辑战役失败:', error);
        handleApiError(error, '获取战役信息');
    }
}

/**
 * 显示战役详情
 * @param {object} campaign - 战役数据
 * @param {boolean} editMode - 是否为编辑模式
 */
function showCampaignDetails(campaign, editMode = false) {
    const detailsHtml = editMode ? 
        generateEditCampaignForm(campaign) : 
        generateViewCampaignDetails(campaign);
    
    showModal(detailsHtml, 'large');
}

/**
 * 生成查看战役详情HTML
 * @param {object} campaign - 战役数据
 * @returns {string} - HTML字符串
 */
function generateViewCampaignDetails(campaign) {
    const settings = campaign.settings || {};
    
    // 状态映射
    const statusMap = {
        'planning': '筹备中',
        'running': '进行中',
        'completed': '已完成',
        'paused': '已暂停'
    };
    
    const difficultyMap = {
        'easy': '简单',
        'normal': '普通',
        'hard': '困难',
        'nightmare': '噩梦'
    };
    
    return `
        <div class="campaign-details">
            <div class="campaign-header">
                <h2>${escapeHtml(campaign.title)}</h2>
                <span class="campaign-status status-${campaign.status}">
                    ${statusMap[campaign.status] || campaign.status}
                </span>
            </div>
            
            <div class="campaign-content">
                ${campaign.description ? `
                    <div class="campaign-section">
                        <h3>战役描述</h3>
                        <p>${escapeHtml(campaign.description)}</p>
                    </div>
                ` : ''}
                
                ${campaign.gm_notes ? `
                    <div class="campaign-section">
                        <h3>守密人笔记</h3>
                        <div class="gm-notes">
                            <p>${escapeHtml(campaign.gm_notes)}</p>
                        </div>
                    </div>
                ` : ''}
                
                <div class="campaign-section">
                    <h3>战役设置</h3>
                    <div class="settings-display">
                        <div class="setting-item">
                            <span class="setting-name">规则系统:</span>
                            <span class="setting-value">${settings.rule_system || 'COC_7th'}</span>
                        </div>
                        <div class="setting-item">
                            <span class="setting-name">最大玩家数:</span>
                            <span class="setting-value">${settings.max_players || 6}</span>
                        </div>
                        <div class="setting-item">
                            <span class="setting-name">难度等级:</span>
                            <span class="setting-value">${difficultyMap[settings.difficulty] || '普通'}</span>
                        </div>
                        <div class="setting-item">
                            <span class="setting-name">理智损失倍率:</span>
                            <span class="setting-value">${settings.sanity_loss_multiplier || 1.0}x</span>
                        </div>
                        <div class="setting-item">
                            <span class="setting-name">自动成功机制:</span>
                            <span class="setting-value">${settings.auto_success ? '启用' : '关闭'}</span>
                        </div>
                        <div class="setting-item">
                            <span class="setting-name">团队成长系统:</span>
                            <span class="setting-value">${settings.group_advancement ? '启用' : '关闭'}</span>
                        </div>
                    </div>
                </div>
                
                <div class="campaign-section">
                    <h3>统计信息</h3>
                    <div class="stats-display">
                        <div class="stat-item">
                            <span class="stat-name">创建时间:</span>
                            <span class="stat-value">${formatDateTime(campaign.created_at)}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-name">最后更新:</span>
                            <span class="stat-value">${formatDateTime(campaign.updated_at)}</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-name">会话数量:</span>
                            <span class="stat-value">${campaign.session_count || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="campaign-actions">
                <button class="btn-primary" onclick="editCampaign(${campaign.id})">编辑战役</button>
                <button class="btn-secondary" onclick="showCampaignSessions(${campaign.id})">查看会话</button>
                <button class="btn-secondary" onclick="closeModal()">关闭</button>
            </div>
        </div>
    `;
}

/**
 * 生成编辑战役表单HTML
 * @param {object} campaign - 战役数据
 * @returns {string} - HTML字符串
 */
function generateEditCampaignForm(campaign) {
    const settings = campaign.settings || {};
    
    return `
        <form id="edit-campaign-form" onsubmit="handleUpdateCampaign(event, ${campaign.id})">
            <h3>编辑战役: ${escapeHtml(campaign.title)}</h3>
            
            <!-- 基础信息 -->
            ${createFormField({
                name: 'title',
                label: '战役标题',
                type: 'text',
                required: true,
                value: campaign.title
            })}
            
            ${createFormField({
                name: 'description',
                label: '战役描述',
                type: 'textarea',
                value: campaign.description || ''
            })}
            
            ${createFormField({
                name: 'gm_notes',
                label: '守密人笔记',
                type: 'textarea',
                value: campaign.gm_notes || ''
            })}
            
            ${createFormField({
                name: 'status',
                label: '战役状态',
                type: 'select',
                value: campaign.status,
                options: [
                    { value: 'planning', text: '筹备中' },
                    { value: 'running', text: '进行中' },
                    { value: 'completed', text: '已完成' },
                    { value: 'paused', text: '已暂停' }
                ]
            })}
            
            <!-- 设置部分 -->
            <div class="campaign-settings">
                <h4>战役设置</h4>
                
                <div class="form-row">
                    ${createFormField({
                        name: 'rule_system',
                        label: '规则系统',
                        type: 'select',
                        value: settings.rule_system || 'COC_7th',
                        options: [
                            { value: 'COC_7th', text: 'Call of Cthulhu 7th Edition' },
                            { value: 'COC_6th', text: 'Call of Cthulhu 6th Edition' },
                            { value: 'Pulp_Cthulhu', text: 'Pulp Cthulhu' }
                        ]
                    })}
                    
                    ${createFormField({
                        name: 'max_players',
                        label: '最大玩家数',
                        type: 'number',
                        value: settings.max_players || 6,
                        min: '1',
                        max: '8'
                    })}
                </div>
                
                <div class="form-group">
                    <label class="checkbox-label">
                        <input type="checkbox" name="auto_success" 
                               ${settings.auto_success ? 'checked' : ''}>
                        启用自动成功机制
                    </label>
                </div>
            </div>
            
            <div class="form-actions">
                <button type="submit" class="btn-primary">保存修改</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">取消</button>
            </div>
        </form>
    `;
}

/**
 * 处理更新战役表单提交
 * @param {Event} event - 提交事件
 * @param {number} campaignId - 战役ID
 */
async function handleUpdateCampaign(event, campaignId) {
    event.preventDefault();
    
    try {
        const form = event.target;
        const formData = getFormData(form);
        
        // 验证表单数据
        const validationErrors = validateCampaignForm(formData);
        if (validationErrors.length > 0) {
            showMessage(validationErrors.join('\n'), 'error');
            return;
        }
        
        // 构造更新数据
        const updateData = {
            title: formData.title,
            description: formData.description || '',
            gm_notes: formData.gm_notes || '',
            status: formData.status,
            settings: extractCampaignSettings(formData)
        };
        
        const response = await api.updateCampaign(campaignId, updateData);
        
        if (response.status === 'success') {
            showMessage('战役更新成功', 'success');
            closeModal();
            loadCampaigns(); // 重新加载战役列表
        } else {
            throw new Error(response.message || '战役更新失败');
        }
        
    } catch (error) {
        console.error('更新战役失败:', error);
        handleApiError(error, '更新战役');
    }
}

/**
 * 显示战役的会话列表
 * @param {number} campaignId - 战役ID
 */
async function showCampaignSessions(campaignId) {
    try {
        const response = await api.getSessions(campaignId);
        
        if (response.status === 'success') {
            const sessions = response.data;
            
            // 如果没有会话，显示空状态
            if (sessions.length === 0) {
                const emptyHtml = `
                    <div class="campaign-sessions">
                        <h3>会话列表</h3>
                        <div class="empty-state">
                            <p>此战役还没有任何会话</p>
                            <button class="btn-primary" onclick="createSessionForCampaign(${campaignId})">
                                创建第一个会话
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
            
            // 生成会话列表HTML
            const sessionsHtml = sessions.map(session => {
                const statusMap = {
                    'planned': '计划中',
                    'running': '进行中',
                    'completed': '已完成',
                    'cancelled': '已取消'
                };
                
                return `
                    <div class="session-item">
                        <h4>${escapeHtml(session.title)}</h4>
                        <p>状态: ${statusMap[session.status] || session.status}</p>
                        <p>创建时间: ${formatDateTime(session.created_at)}</p>
                        ${session.description ? `<p>${escapeHtml(session.description)}</p>` : ''}
                        <div class="session-actions">
                            <button class="btn-secondary" onclick="viewSession(${session.id})">查看</button>
                            <button class="btn-primary" onclick="editSession(${session.id})">编辑</button>
                        </div>
                    </div>
                `;
            }).join('');
            
            const modalHtml = `
                <div class="campaign-sessions">
                    <h3>战役会话列表</h3>
                    <div class="sessions-container">
                        ${sessionsHtml}
                    </div>
                    <div class="modal-actions">
                        <button class="btn-primary" onclick="createSessionForCampaign(${campaignId})">
                            创建新会话
                        </button>
                        <button class="btn-secondary" onclick="closeModal()">关闭</button>
                    </div>
                </div>
            `;
            
            showModal(modalHtml, 'large');
            
        } else {
            throw new Error('获取会话列表失败');
        }
        
    } catch (error) {
        console.error('获取战役会话失败:', error);
        handleApiError(error, '获取战役会话');
    }
}

/**
 * 为特定战役创建会话
 * @param {number} campaignId - 战役ID
 */
function createSessionForCampaign(campaignId) {
    closeModal();
    showCreateSessionForm(campaignId);
}

/**
 * 删除战役
 * @param {number} campaignId - 战役ID
 */
async function deleteCampaign(campaignId) {
    try {
        // 先获取战役信息用于确认
        const response = await api.getCampaign(campaignId);
        if (response.status !== 'success') {
            throw new Error('获取战役信息失败');
        }
        
        const campaign = response.data;
        const confirmed = await showConfirm(
            `确定要删除战役"${campaign.title}"吗？此操作将同时删除所有相关的会话和日志，且不可撤销。`,
            '删除战役'
        );
        
        if (confirmed) {
            const deleteResponse = await api.deleteCampaign(campaignId);
            
            if (deleteResponse && deleteResponse.status === 'success') {
                showMessage('战役删除成功', 'success');
                loadCampaigns(); // 重新加载战役列表
            } else {
                throw new Error(deleteResponse?.message || '删除失败');
            }
        }
        
    } catch (error) {
        console.error('删除战役失败:', error);
        handleApiError(error, '删除战役');
    }
}