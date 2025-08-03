// COC跑团AI系统 - 角色管理模块
// 创建时间: 2025-08-03
// 功能: 处理角色相关的所有操作

// ==================== 角色数据管理 ====================

/**
 * 加载角色列表
 */
async function loadCharacters() {
    const container = document.getElementById('characters-list');
    
    try {
        // 显示加载状态
        container.innerHTML = '<div class="loading-container"><div class="loading"></div><span>加载角色列表...</span></div>';
        
        const response = await api.getCharacters();
        
        if (response.status === 'success' && response.data) {
            if (response.data.length === 0) {
                container.innerHTML = renderEmptyState(
                    '还没有创建任何角色，点击按钮创建您的第一个角色',
                    '创建角色',
                    'showCreateCharacterForm()'
                );
            } else {
                renderCharactersList(response.data);
            }
        } else {
            throw new Error('获取角色列表失败');
        }
        
    } catch (error) {
        console.error('加载角色失败:', error);
        container.innerHTML = '<div class="error-state">加载角色列表失败，请稍后重试</div>';
        handleApiError(error, '加载角色列表');
    }
}

/**
 * 渲染角色列表
 * @param {Array} characters - 角色数据数组
 */
function renderCharactersList(characters) {
    const container = document.getElementById('characters-list');
    
    const charactersHtml = characters.map(character => {
        const attributes = character.attributes || {};
        const skills = character.skills || {};
        
        // 计算主要属性
        const mainAttributes = [
            { label: '力量', value: attributes.STR || 0 },
            { label: '敏捷', value: attributes.DEX || 0 },
            { label: '智力', value: attributes.INT || 0 },
            { label: '体质', value: attributes.CON || 0 }
        ];
        
        // 获取主要技能
        const mainSkills = Object.entries(skills)
            .slice(0, 3)
            .map(([skill, value]) => `${skill}: ${value}`);
        
        return renderItemCard(character, {
            title: character.name,
            subtitle: `${character.age}岁 ${character.occupation}`,
            description: character.background ? 
                (character.background.length > 100 ? 
                    character.background.substring(0, 100) + '...' : 
                    character.background) : 
                '暂无背景描述',
            metadata: [
                { label: '创建时间', value: formatDateTime(character.created_at) },
                { label: '生命值', value: attributes.HP || 0 },
                { label: '理智值', value: attributes.SAN || 0 }
            ],
            actions: [
                { label: '查看', type: 'secondary', onClick: `viewCharacter(${character.id})` },
                { label: '编辑', type: 'primary', onClick: `editCharacter(${character.id})` },
                { label: '删除', type: 'danger', onClick: `deleteCharacter(${character.id})` }
            ]
        });
    }).join('');
    
    container.innerHTML = charactersHtml;
}

// ==================== 角色操作函数 ====================

/**
 * 显示创建角色表单
 */
function showCreateCharacterForm() {
    const formHtml = `
        <form id="character-form" onsubmit="handleCreateCharacter(event)">
            <h3>创建新角色</h3>
            
            <div class="form-row">
                ${createFormField({
                    name: 'name',
                    label: '角色姓名',
                    type: 'text',
                    required: true,
                    placeholder: '请输入角色姓名'
                })}
                
                ${createFormField({
                    name: 'occupation',
                    label: '职业',
                    type: 'select',
                    required: true,
                    options: getOccupationOptions()
                })}
            </div>
            
            <div class="form-row">
                ${createFormField({
                    name: 'age',
                    label: '年龄',
                    type: 'number',
                    required: true,
                    value: '25'
                })}
            </div>
            
            ${createFormField({
                name: 'background',
                label: '背景故事',
                type: 'textarea',
                placeholder: '描述角色的背景、经历和个性...'
            })}
            
            <div class="attributes-section">
                <h4>角色属性</h4>
                <div class="attributes-grid">
                    ${createAttributesFields()}
                </div>
            </div>
            
            <div class="skills-section">
                <h4>主要技能</h4>
                <div class="skills-grid" id="skills-container">
                    ${createSkillsFields()}
                </div>
                <button type="button" class="btn-secondary" onclick="addSkillField()">添加技能</button>
            </div>
            
            <div class="form-actions">
                <button type="submit" class="btn-primary">创建角色</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">取消</button>
            </div>
        </form>
    `;
    
    showModal(formHtml, 'large');
}

/**
 * 获取职业选项
 */
function getOccupationOptions() {
    return [
        { value: '私家侦探', text: '私家侦探' },
        { value: '警察', text: '警察' },
        { value: '记者', text: '记者' },
        { value: '医生', text: '医生' },
        { value: '教授', text: '教授' },
        { value: '考古学家', text: '考古学家' },
        { value: '律师', text: '律师' },
        { value: '艺术家', text: '艺术家' },
        { value: '军人', text: '军人' },
        { value: '商人', text: '商人' },
        { value: '学生', text: '学生' },
        { value: '其他', text: '其他' }
    ];
}

/**
 * 创建属性输入字段
 */
function createAttributesFields() {
    const attributes = [
        { name: 'STR', label: '力量', default: 50 },
        { name: 'DEX', label: '敏捷', default: 50 },
        { name: 'INT', label: '智力', default: 50 },
        { name: 'CON', label: '体质', default: 50 },
        { name: 'APP', label: '外貌', default: 50 },
        { name: 'POW', label: '意志力', default: 50 },
        { name: 'SIZ', label: '体型', default: 50 },
        { name: 'EDU', label: '教育', default: 50 }
    ];
    
    return attributes.map(attr => `
        <div class="form-group">
            <label for="attr_${attr.name}">${attr.label}</label>
            <input 
                type="number" 
                name="attr_${attr.name}" 
                id="attr_${attr.name}" 
                class="form-control"
                value="${attr.default}" 
                min="1" 
                max="100"
                onchange="calculateDerivedAttributes()"
            />
        </div>
    `).join('');
}

/**
 * 创建技能输入字段
 */
function createSkillsFields() {
    const commonSkills = [
        '侦查', '聆听', '图书馆使用', '心理学', '医学', '格斗', 
        '手枪', '闪避', '攀爬', '驾驶', '电脑使用', '外语'
    ];
    
    return commonSkills.slice(0, 6).map(skill => `
        <div class="form-group skill-field">
            <label>技能名称</label>
            <input type="text" name="skill_name[]" class="form-control" value="${skill}">
            <label>技能点数</label>
            <input type="number" name="skill_value[]" class="form-control" value="20" min="0" max="100">
            <button type="button" class="btn-danger skill-remove" onclick="removeSkillField(this)">删除</button>
        </div>
    `).join('');
}

/**
 * 添加技能字段
 */
function addSkillField() {
    const container = document.getElementById('skills-container');
    const skillHtml = `
        <div class="form-group skill-field">
            <label>技能名称</label>
            <input type="text" name="skill_name[]" class="form-control" placeholder="请输入技能名称">
            <label>技能点数</label>
            <input type="number" name="skill_value[]" class="form-control" value="20" min="0" max="100">
            <button type="button" class="btn-danger skill-remove" onclick="removeSkillField(this)">删除</button>
        </div>
    `;
    
    container.insertAdjacentHTML('beforeend', skillHtml);
}

/**
 * 删除技能字段
 * @param {HTMLElement} button - 删除按钮
 */
function removeSkillField(button) {
    button.closest('.skill-field').remove();
}

/**
 * 计算衍生属性
 */
function calculateDerivedAttributes() {
    const str = parseInt(document.getElementById('attr_STR')?.value || 0);
    const con = parseInt(document.getElementById('attr_CON')?.value || 0);
    const siz = parseInt(document.getElementById('attr_SIZ')?.value || 0);
    const pow = parseInt(document.getElementById('attr_POW')?.value || 0);
    
    // 计算生命值
    const hp = Math.floor((con + siz) / 10);
    
    // 计算魔法值
    const mp = Math.floor(pow / 5);
    
    // 如果存在HP和MP字段，更新它们
    const hpField = document.getElementById('attr_HP');
    const mpField = document.getElementById('attr_MP');
    const sanField = document.getElementById('attr_SAN');
    
    if (hpField) hpField.value = hp;
    if (mpField) mpField.value = mp;
    if (sanField) sanField.value = pow;
}

/**
 * 处理创建角色表单提交
 * @param {Event} event - 提交事件
 */
async function handleCreateCharacter(event) {
    event.preventDefault();
    
    try {
        const form = event.target;
        const formData = getFormData(form);
        
        // 验证表单数据
        const validationErrors = validateCharacterForm(formData);
        if (validationErrors.length > 0) {
            showMessage(validationErrors.join('\n'), 'error');
            return;
        }
        
        // 构造角色数据
        const characterData = {
            name: formData.name,
            occupation: formData.occupation,
            age: parseInt(formData.age),
            background: formData.background || '',
            attributes: extractAttributes(formData),
            skills: extractSkills(formData),
            equipment: [] // 初始为空，后续可编辑
        };
        
        const response = await api.createCharacter(characterData);
        
        if (response.status === 'success') {
            showMessage('角色创建成功', 'success');
            closeModal();
            loadCharacters(); // 重新加载角色列表
        } else {
            throw new Error(response.message || '角色创建失败');
        }
        
    } catch (error) {
        console.error('创建角色失败:', error);
        handleApiError(error, '创建角色');
    }
}

/**
 * 验证角色表单
 * @param {object} formData - 表单数据
 * @returns {Array} - 验证错误数组
 */
function validateCharacterForm(formData) {
    const errors = [];
    
    if (!formData.name || formData.name.trim().length < 2) {
        errors.push('角色姓名至少需要2个字符');
    }
    
    if (!formData.occupation) {
        errors.push('请选择角色职业');
    }
    
    const age = parseInt(formData.age);
    if (isNaN(age) || age < 15 || age > 100) {
        errors.push('角色年龄必须在15-100之间');
    }
    
    return errors;
}

/**
 * 从表单数据中提取属性
 * @param {object} formData - 表单数据
 * @returns {object} - 属性对象
 */
function extractAttributes(formData) {
    const attributes = {};
    
    for (const [key, value] of Object.entries(formData)) {
        if (key.startsWith('attr_')) {
            const attrName = key.replace('attr_', '');
            attributes[attrName] = parseInt(value) || 0;
        }
    }
    
    // 计算衍生属性
    const str = attributes.STR || 0;
    const con = attributes.CON || 0;
    const siz = attributes.SIZ || 0;
    const pow = attributes.POW || 0;
    
    attributes.HP = Math.floor((con + siz) / 10);
    attributes.MP = Math.floor(pow / 5);
    attributes.SAN = pow;
    
    return attributes;
}

/**
 * 从表单数据中提取技能
 * @param {object} formData - 表单数据
 * @returns {object} - 技能对象
 */
function extractSkills(formData) {
    const skills = {};
    const form = document.getElementById('character-form');
    const skillNames = form.querySelectorAll('input[name="skill_name[]"]');
    const skillValues = form.querySelectorAll('input[name="skill_value[]"]');
    
    for (let i = 0; i < skillNames.length; i++) {
        const name = skillNames[i].value.trim();
        const value = parseInt(skillValues[i].value) || 0;
        
        if (name && value > 0) {
            skills[name] = value;
        }
    }
    
    return skills;
}

/**
 * 查看角色详情
 * @param {number} characterId - 角色ID
 */
async function viewCharacter(characterId) {
    try {
        const response = await api.getCharacter(characterId);
        
        if (response.status === 'success') {
            const character = response.data;
            showCharacterDetails(character, false); // false表示只读模式
        } else {
            throw new Error('获取角色详情失败');
        }
        
    } catch (error) {
        console.error('查看角色失败:', error);
        handleApiError(error, '查看角色');
    }
}

/**
 * 编辑角色
 * @param {number} characterId - 角色ID
 */
async function editCharacter(characterId) {
    try {
        const response = await api.getCharacter(characterId);
        
        if (response.status === 'success') {
            const character = response.data;
            showCharacterDetails(character, true); // true表示编辑模式
        } else {
            throw new Error('获取角色详情失败');
        }
        
    } catch (error) {
        console.error('编辑角色失败:', error);
        handleApiError(error, '获取角色信息');
    }
}

/**
 * 显示角色详情
 * @param {object} character - 角色数据
 * @param {boolean} editMode - 是否为编辑模式
 */
function showCharacterDetails(character, editMode = false) {
    const attributes = character.attributes || {};
    const skills = character.skills || {};
    const equipment = character.equipment || [];
    
    const detailsHtml = editMode ? 
        generateEditCharacterForm(character) : 
        generateViewCharacterDetails(character);
    
    showModal(detailsHtml, 'large');
}

/**
 * 生成查看角色详情HTML
 * @param {object} character - 角色数据
 * @returns {string} - HTML字符串
 */
function generateViewCharacterDetails(character) {
    const attributes = character.attributes || {};
    const skills = character.skills || {};
    const equipment = character.equipment || [];
    
    return `
        <div class="character-details">
            <div class="character-header">
                <h2>${escapeHtml(character.name)}</h2>
                <p>${character.age}岁 ${escapeHtml(character.occupation)}</p>
            </div>
            
            <div class="character-content">
                ${character.background ? `
                    <div class="character-section">
                        <h3>背景故事</h3>
                        <p>${escapeHtml(character.background)}</p>
                    </div>
                ` : ''}
                
                <div class="character-section">
                    <h3>角色属性</h3>
                    <div class="attributes-display">
                        ${Object.entries(attributes).map(([key, value]) => 
                            `<div class="attribute-item">
                                <span class="attribute-name">${getAttributeName(key)}</span>
                                <span class="attribute-value">${value}</span>
                            </div>`
                        ).join('')}
                    </div>
                </div>
                
                <div class="character-section">
                    <h3>技能列表</h3>
                    <div class="skills-display">
                        ${Object.entries(skills).map(([skill, value]) => 
                            `<div class="skill-item">
                                <span class="skill-name">${escapeHtml(skill)}</span>
                                <span class="skill-value">${value}%</span>
                            </div>`
                        ).join('')}
                    </div>
                </div>
                
                ${equipment.length > 0 ? `
                    <div class="character-section">
                        <h3>装备列表</h3>
                        <ul class="equipment-list">
                            ${equipment.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
            
            <div class="character-actions">
                <button class="btn-primary" onclick="editCharacter(${character.id})">编辑角色</button>
                <button class="btn-secondary" onclick="closeModal()">关闭</button>
            </div>
        </div>
    `;
}

/**
 * 生成编辑角色表单HTML
 * @param {object} character - 角色数据
 * @returns {string} - HTML字符串
 */
function generateEditCharacterForm(character) {
    // 这里可以生成编辑表单，复用创建表单的逻辑
    return `
        <form id="edit-character-form" onsubmit="handleUpdateCharacter(event, ${character.id})">
            <h3>编辑角色: ${escapeHtml(character.name)}</h3>
            <!-- 这里放置编辑表单字段 -->
            <p>编辑功能开发中...</p>
            <div class="form-actions">
                <button type="submit" class="btn-primary">保存修改</button>
                <button type="button" class="btn-secondary" onclick="closeModal()">取消</button>
            </div>
        </form>
    `;
}

/**
 * 获取属性中文名称
 * @param {string} key - 属性键
 * @returns {string} - 中文名称
 */
function getAttributeName(key) {
    const names = {
        'STR': '力量', 'DEX': '敏捷', 'INT': '智力', 'CON': '体质',
        'APP': '外貌', 'POW': '意志力', 'SIZ': '体型', 'EDU': '教育',
        'HP': '生命值', 'MP': '魔法值', 'SAN': '理智值'
    };
    return names[key] || key;
}

/**
 * 删除角色
 * @param {number} characterId - 角色ID
 */
async function deleteCharacter(characterId) {
    try {
        // 先获取角色信息用于确认
        const response = await api.getCharacter(characterId);
        if (response.status !== 'success') {
            throw new Error('获取角色信息失败');
        }
        
        const character = response.data;
        const confirmed = await showConfirm(
            `确定要删除角色"${character.name}"吗？此操作不可撤销。`,
            '删除角色'
        );
        
        if (confirmed) {
            const deleteResponse = await api.deleteCharacter(characterId);
            
            if (deleteResponse.status === 'success') {
                showMessage('角色删除成功', 'success');
                loadCharacters(); // 重新加载角色列表
            } else {
                throw new Error(deleteResponse.message || '删除失败');
            }
        }
        
    } catch (error) {
        console.error('删除角色失败:', error);
        handleApiError(error, '删除角色');
    }
}