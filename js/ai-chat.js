/**
 * TechStore - AI Tech Virtual Assistant Chatbot Module
 * Sinh vien: Nguyen Lu Kham (MSSV: 1250080079) - DH Tai Nguyen & Moi Truong TP.HCM
 */

const aiChat = {
  isOpen: false,

  toggleChat() {
    this.isOpen = !this.isOpen;
    const win = document.getElementById('aiChatWindow');
    if (win) {
      if (this.isOpen) {
        win.classList.add('active');
        document.getElementById('aiChatInput').focus();
      } else {
        win.classList.remove('active');
      }
    }
  },

  async sendMessage() {
    const input = document.getElementById('aiChatInput');
    const msg = input.value.trim();
    if (!msg) return;

    input.value = '';
    const container = document.getElementById('aiChatMessages');

    // Append user bubble
    container.innerHTML += `
      <div class="chat-bubble user">${this.escapeHtml(msg)}</div>
    `;
    container.scrollTop = container.scrollHeight;

    // Loading indicator
    const loadingId = 'loading-' + Date.now();
    container.innerHTML += `
      <div id="${loadingId}" class="chat-bubble bot" style="color: #94a3b8;">
        <i class="fa-solid fa-spinner fa-spin"></i> AI đang suy nghĩ...
      </div>
    `;
    container.scrollTop = container.scrollHeight;

    try {
      const res = await fetch('/api/pc-builder/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg })
      });
      const data = await res.json();

      const loadEl = document.getElementById(loadingId);
      if (loadEl) loadEl.remove();

      // Format markdown bold & linebreaks
      const formatted = this.formatMarkdown(data.reply);

      container.innerHTML += `
        <div class="chat-bubble bot">${formatted}</div>
      `;
      container.scrollTop = container.scrollHeight;

    } catch (e) {
      const loadEl = document.getElementById(loadingId);
      if (loadEl) loadEl.remove();
      container.innerHTML += `
        <div class="chat-bubble bot" style="color: #ef4444;">
          Xin lỗi, đã xảy ra lỗi kết nối với máy chủ AI. Vui lòng thử lại sau!
        </div>
      `;
      container.scrollTop = container.scrollHeight;
    }
  },

  formatMarkdown(text) {
    if (!text) return '';
    let res = this.escapeHtml(text);
    // Bold **text**
    res = res.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Line breaks
    res = res.replace(/\n/g, '<br>');
    return res;
  },

  escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
};

window.aiChat = aiChat;
