document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    // Check for saved theme preference or default to light mode
    const currentTheme = localStorage.getItem('theme') || 'light';
    if (currentTheme === 'dark') {
        body.classList.add('dark-mode');
    }

    // Toggle theme on button click
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');

        // Save theme preference to localStorage
        const theme = body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('theme', theme);
    });

    // Chat functionality
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    chatForm.addEventListener('submit', async(e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (userMessage === '') {
            return;
        }

        // Add user message with animation
        addMessageToUI(userMessage, 'user');
        userInput.value = '';

        // Disable input while processing
        userInput.disabled = true;
        const sendBtn = chatForm.querySelector('.send-btn');
        sendBtn.disabled = true;
        sendBtn.style.opacity = '0.6';

        // Add typing indicator
        const typingElement = addTypingIndicator();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userMessage }],
                }),
            });

            // Remove typing indicator
            typingElement.remove();

            if (response.ok) {
                const data = await response.json();
                if (data && data.result) {
                    // Simulate typing delay for smooth transition
                    await new Promise(resolve => setTimeout(resolve, 300));
                    addMessageToUI(formatBotResponse(data.result), 'bot');
                } else {
                    addMessageToUI('Sorry, no response received.', 'bot');
                }
            } else {
                addMessageToUI('Failed to get response from server.', 'bot');
            }
        } catch (error) {
            console.error('Error:', error);
            typingElement.remove();
            addMessageToUI('Failed to get response from server.', 'bot');
        }

        // Re-enable input
        userInput.disabled = false;
        sendBtn.disabled = false;
        sendBtn.style.opacity = '1';
        userInput.focus();

        chatBox.scrollTop = chatBox.scrollHeight;
    });

    function addTypingIndicator() {
        const wrapper = document.createElement('div');
        wrapper.classList.add('message-wrapper', 'bot');

        const avatar = createBotAvatar();
        avatar.classList.add('thinking');

        const typingDiv = document.createElement('div');
        typingDiv.classList.add('message', 'bot-message', 'typing-indicator');

        for (let i = 0; i < 3; i++) {
            const dot = document.createElement('div');
            dot.classList.add('typing-dot');
            typingDiv.appendChild(dot);
        }

        wrapper.appendChild(avatar);
        wrapper.appendChild(typingDiv);
        chatBox.appendChild(wrapper);
        chatBox.scrollTop = chatBox.scrollHeight;

        return wrapper;
    }

    function createBotAvatar() {
        const avatar = document.createElement('div');
        avatar.classList.add('bot-avatar');
        avatar.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z"></path>
                <circle cx="9" cy="13" r="1"></circle>
                <circle cx="15" cy="13" r="1"></circle>
            </svg>
        `;
        return avatar;
    }

    function formatBotResponse(text) {
        // Convert **bold** to <strong>bold</strong>
        let formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Convert newlines to <br> tags
        formattedText = formattedText.replace(/\n/g, '<br>');
        return formattedText;
    }

    function addMessageToUI(message, sender) {
        const wrapper = document.createElement('div');
        wrapper.classList.add('message-wrapper', sender);

        if (sender === 'bot') {
            const avatar = createBotAvatar();
            wrapper.appendChild(avatar);
        }

        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${sender}-message`);

        if (sender === 'user') {
            messageElement.textContent = message;
        } else {
            // Use innerHTML for bot messages to render formatting
            messageElement.innerHTML = message;
        }

        wrapper.appendChild(messageElement);
        chatBox.appendChild(wrapper);

        // Smooth scroll with delay for animation
        setTimeout(() => {
            chatBox.scrollTop = chatBox.scrollHeight;
        }, 100);

        return messageElement;
    }
});