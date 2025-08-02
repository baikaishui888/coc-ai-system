# Outlook Graph API 邮件获取 Python 调用文档

## 概述
本文档介绍如何使用已有的 refresh_token 和 client_id 通过 Python 调用 Microsoft Graph API 获取 Outlook 邮件。

## 环境要求
```bash
pip install requests msal
```

## 核心代码

### 1. 基础配置和令牌管理

```python
import requests
import json
from datetime import datetime

class OutlookGraphAPI:
    def __init__(self, client_id, refresh_token):
        """
        初始化Graph API客户端
        Args:
            client_id (str): 应用程序客户端ID
            refresh_token (str): 刷新令牌
        """
        self.client_id = client_id
        self.refresh_token = refresh_token
        self.access_token = None
        self.token_endpoint = "https://login.microsoftonline.com/common/oauth2/v2.0/token"
        self.graph_endpoint = "https://graph.microsoft.com/v1.0"
        
    def get_access_token(self):
        """
        使用refresh_token获取新的access_token
        Returns:
            str: 访问令牌
        """
        headers = {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
        
        data = {
            'client_id': self.client_id,
            'grant_type': 'refresh_token',
            'refresh_token': self.refresh_token
        }
        
        try:
            response = requests.post(self.token_endpoint, headers=headers, data=data)
            response.raise_for_status()
            
            token_data = response.json()
            self.access_token = token_data['access_token']
            
            # 更新refresh_token（如果返回了新的）
            if 'refresh_token' in token_data:
                self.refresh_token = token_data['refresh_token']
                
            return self.access_token
            
        except requests.exceptions.RequestException as e:
            print(f"令牌获取失败: {e}")
            return None
    
    def get_headers(self):
        """
        获取请求头
        Returns:
            dict: 包含授权信息的请求头
        """
        if not self.access_token:
            self.get_access_token()
            
        return {
            'Authorization': f'Bearer {self.access_token}',
            'Content-Type': 'application/json'
        }
```

### 2. 邮件获取功能

```python
    def get_emails(self, folder='inbox', top=10, filter_query=None):
        """
        获取邮件列表
        Args:
            folder (str): 邮件文件夹名称 (inbox, sent, drafts等)
            top (int): 获取邮件数量，最大1000
            filter_query (str): OData过滤查询
        Returns:
            dict: 邮件数据
        """
        url = f"{self.graph_endpoint}/me/mailFolders/{folder}/messages"
        
        params = {
            '$top': top,
            '$orderby': 'receivedDateTime desc'
        }
        
        if filter_query:
            params['$filter'] = filter_query
            
        try:
            response = requests.get(url, headers=self.get_headers(), params=params)
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.RequestException as e:
            print(f"邮件获取失败: {e}")
            if response.status_code == 401:
                # 令牌过期，重新获取
                self.get_access_token()
                response = requests.get(url, headers=self.get_headers(), params=params)
                return response.json() if response.status_code == 200 else None
            return None
    
    def get_email_by_id(self, message_id):
        """
        根据ID获取特定邮件
        Args:
            message_id (str): 邮件ID
        Returns:
            dict: 邮件详细信息
        """
        url = f"{self.graph_endpoint}/me/messages/{message_id}"
        
        try:
            response = requests.get(url, headers=self.get_headers())
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.RequestException as e:
            print(f"邮件获取失败: {e}")
            return None
    
    def get_attachments(self, message_id):
        """
        获取邮件附件
        Args:
            message_id (str): 邮件ID
        Returns:
            dict: 附件信息
        """
        url = f"{self.graph_endpoint}/me/messages/{message_id}/attachments"
        
        try:
            response = requests.get(url, headers=self.get_headers())
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.RequestException as e:
            print(f"附件获取失败: {e}")
            return None
    
    def search_emails(self, search_query, top=10):
        """
        搜索邮件
        Args:
            search_query (str): 搜索关键词
            top (int): 返回结果数量
        Returns:
            dict: 搜索结果
        """
        url = f"{self.graph_endpoint}/me/messages"
        
        params = {
            '$search': f'"{search_query}"',
            '$top': top,
            '$orderby': 'receivedDateTime desc'
        }
        
        try:
            response = requests.get(url, headers=self.get_headers(), params=params)
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.RequestException as e:
            print(f"邮件搜索失败: {e}")
            return None
```

### 3. 使用示例

```python
def main():
    # 您的配置参数
    client_id = "9e5f94bc-e8a4-4e73-b8be-63364c29d753"
    refresh_token = "M.C540_BAY.0.U.-Cif..." # 您的完整refresh_token
    
    # 初始化API客户端
    outlook = OutlookGraphAPI(client_id, refresh_token)
    
    # 获取最新10封邮件
    print("=== 获取收件箱邮件 ===")
    emails = outlook.get_emails(folder='inbox', top=10)
    
    if emails and 'value' in emails:
        for email in emails['value']:
            print(f"主题: {email.get('subject', 'No Subject')}")
            print(f"发件人: {email['from']['emailAddress']['address']}")
            print(f"时间: {email['receivedDateTime']}")
            print(f"ID: {email['id']}")
            print("-" * 50)
    
    # 搜索特定主题的邮件
    print("\n=== 搜索邮件 ===")
    search_results = outlook.search_emails("重要", top=5)
    
    if search_results and 'value' in search_results:
        for email in search_results['value']:
            print(f"搜索结果: {email.get('subject', 'No Subject')}")
    
    # 获取特定邮件的详细信息
    if emails and 'value' in emails and len(emails['value']) > 0:
        first_email_id = emails['value'][0]['id']
        print(f"\n=== 邮件详情 ===")
        email_detail = outlook.get_email_by_id(first_email_id)
        
        if email_detail:
            print(f"详细主题: {email_detail.get('subject')}")
            print(f"正文预览: {email_detail.get('bodyPreview', '')[:100]}...")
            
            # 检查是否有附件
            if email_detail.get('hasAttachments', False):
                print("\n=== 附件信息 ===")
                attachments = outlook.get_attachments(first_email_id)
                if attachments and 'value' in attachments:
                    for attachment in attachments['value']:
                        print(f"附件名: {attachment['name']}")
                        print(f"大小: {attachment['size']} bytes")

if __name__ == "__main__":
    main()
```

## 高级功能

### 1. 邮件过滤查询

```python
# 获取今天的邮件
today = datetime.now().strftime('%Y-%m-%d')
filter_query = f"receivedDateTime ge {today}T00:00:00Z"
today_emails = outlook.get_emails(filter_query=filter_query)

# 获取未读邮件
unread_emails = outlook.get_emails(filter_query="isRead eq false")

# 获取来自特定发件人的邮件
sender_filter = "from/emailAddress/address eq 'example@domain.com'"
sender_emails = outlook.get_emails(filter_query=sender_filter)
```

### 2. 分页获取大量邮件

```python
def get_all_emails(outlook_client, folder='inbox'):
    """
    分页获取所有邮件
    Args:
        outlook_client: OutlookGraphAPI实例
        folder: 文件夹名称
    Returns:
        list: 所有邮件列表
    """
    all_emails = []
    url = f"{outlook_client.graph_endpoint}/me/mailFolders/{folder}/messages"
    
    while url:
        params = {
            '$top': 100,  # 每次获取100封
            '$orderby': 'receivedDateTime desc'
        }
        
        response = requests.get(url, headers=outlook_client.get_headers(), params=params)
        
        if response.status_code == 200:
            data = response.json()
            all_emails.extend(data.get('value', []))
            
            # 获取下一页链接
            url = data.get('@odata.nextLink')
        else:
            break
    
    return all_emails
```

### 3. 错误处理和重试机制

```python
import time
from functools import wraps

def retry_on_failure(max_retries=3, delay=1):
    """
    重试装饰器
    Args:
        max_retries: 最大重试次数
        delay: 重试延迟秒数
    """
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(max_retries + 1):
                try:
                    return func(*args, **kwargs)
                except requests.exceptions.RequestException as e:
                    if attempt == max_retries:
                        print(f"最终失败: {e}")
                        return None
                    print(f"重试 {attempt + 1}/{max_retries}: {e}")
                    time.sleep(delay * (2 ** attempt))  # 指数退避
            return None
        return wrapper
    return decorator
```

## 常见问题和解决方案

### 1. 令牌过期处理
```python
def handle_token_expiration(self, func, *args, **kwargs):
    """
    处理令牌过期的通用方法
    """
    try:
        return func(*args, **kwargs)
    except requests.exceptions.HTTPError as e:
        if e.response.status_code == 401:
            print("令牌过期，正在刷新...")
            if self.get_access_token():
                return func(*args, **kwargs)
        raise e
```

### 2. 常用OData查询参数
```python
# 查询参数示例
QUERY_EXAMPLES = {
    '未读邮件': "isRead eq false",
    '今日邮件': f"receivedDateTime ge {datetime.now().strftime('%Y-%m-%d')}T00:00:00Z",
    '有附件邮件': "hasAttachments eq true",
    '高重要性': "importance eq 'high'",
    '特定发件人': "from/emailAddress/address eq 'sender@example.com'",
    '包含关键词': "contains(subject,'关键词')"
}
```

## 注意事项

1. **令牌安全**: 妥善保管 refresh_token，不要在代码中硬编码
2. **请求频率**: Graph API有速率限制，建议添加适当延迟
3. **权限范围**: 确保应用具有 Mail.Read 权限
4. **错误处理**: 始终检查API响应状态和错误信息
5. **数据分页**: 大量数据需要使用分页机制

## 权限要求

确保您的应用程序注册时包含以下权限：
- `Mail.Read`: 读取用户邮件
- `Mail.ReadWrite`: 读写用户邮件（如需修改邮件状态）
- `User.Read`: 读取基本用户信息

## 测试建议

创建测试脚本验证各功能：
```python
def test_api_functions():
    """测试所有API功能"""
    outlook = OutlookGraphAPI(client_id, refresh_token)
    
    # 测试令牌获取
    assert outlook.get_access_token() is not None
    
    # 测试邮件获取
    emails = outlook.get_emails(top=1)
    assert emails is not None and 'value' in emails
    
    # 测试搜索功能
    search_results = outlook.search_emails("test")
    assert search_results is not None
    
    print("所有测试通过！")
```

这个文档提供了完整的Outlook Graph API邮件获取的Python实现，包含了您提供的参数使用方式和各种实用功能。