document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const clearBtn = document.getElementById('clear-btn');
    const welcomeHint = document.getElementById('welcome-hint');
    const loader = document.getElementById('loading');
    
    // Deletion Modal Elements
    const confirmModal = document.getElementById('confirm-modal');
    const cancelClear = document.getElementById('cancel-clear');
    const confirmClear = document.getElementById('confirm-clear');
    
    // Toast Elements
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');

    // Load History
    fetchHistory();

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const message = userInput.value.trim();
        if (!message) return;

        // Clear input and hint
        userInput.value = '';
        if (welcomeHint) welcomeHint.remove();

        // Add user message to UI
        appendMessage('user', message);
        scrollToBottom();

        // Show loading
        loader.classList.remove('hidden');
        
        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });

            const data = await response.json();
            
            if (data.status === 'success') {
                appendMessage('assistant', data.reply);
            } else {
                showToast(data.error || '发送失败，请稍后重试');
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('网络请求异常，请检查服务器连接');
        } finally {
            loader.classList.add('hidden');
            scrollToBottom();
        }
    });

    // Clear History Logic
    clearBtn.addEventListener('click', () => {
        confirmModal.classList.add('active');
    });

    cancelClear.addEventListener('click', () => {
        confirmModal.classList.remove('active');
    });

    confirmClear.addEventListener('click', async () => {
        try {
            const response = await fetch('/api/clear', { method: 'POST' });
            const data = await response.json();
            if (data.status === 'success') {
                chatBox.innerHTML = '';
                showToast('已清空所有对话');
                // Re-add welcome hint
                if (welcomeHint) chatBox.appendChild(welcomeHint);
            }
        } catch (error) {
            showToast('清空失败');
        } finally {
            confirmModal.classList.remove('active');
        }
    });

    function appendMessage(role, content) {
        if (!content) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `flex flex-col ${role === 'user' ? 'items-end' : 'items-start'}`;
        
        const bubble = document.createElement('div');
        bubble.className = `message ${role === 'user' ? 'message-user' : 'message-bot'}`;
        
        // Simple Markdown-like formatting for line breaks
        bubble.innerHTML = content.replace(/\n/g, '<br>');
        
        const time = document.createElement('div');
        time.className = 'message-time';
        time.innerText = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        messageDiv.appendChild(bubble);
        messageDiv.appendChild(time);
        chatBox.appendChild(messageDiv);
        
        if (welcomeHint && chatBox.contains(welcomeHint)) {
            welcomeHint.remove();
        }
    }

    async function fetchHistory() {
        try {
            const response = await fetch('/api/history');
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
                if (welcomeHint) welcomeHint.remove();
                data.forEach(msg => appendMessage(msg.role, msg.content));
                scrollToBottom();
            }
        } catch (error) {
            console.error('Failed to fetch history:', error);
        }
    }

    function scrollToBottom() {
        chatBox.scrollTo({
            top: chatBox.scrollHeight,
            behavior: 'smooth'
        });
    }

    function showToast(message) {
        toastMsg.innerText = message;
        toast.classList.add('active');
        toast.classList.remove('hidden');
        
        setTimeout(() => {
            toast.classList.remove('active');
            setTimeout(() => toast.classList.add('hidden'), 300);
        }, 3000);
    }
});
