// =====================================================
// Initialize Lucide Icons
// =====================================================
lucide.createIcons();


// =====================================================
// NAVBAR SCROLL EFFECT
// =====================================================
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
    if (window.scrollY > 20) {
        navbar.classList.add("bg-[#050505]/90", "backdrop-blur-md", "py-3");
        navbar.classList.remove("bg-transparent", "py-5");
    } else {
        navbar.classList.remove("bg-[#050505]/90", "backdrop-blur-md", "py-3");
        navbar.classList.add("bg-transparent", "py-5");
    }
});


// =====================================================
// MOBILE MENU LOGIC
// =====================================================
const mobileMenu = document.getElementById("mobile-menu");
const menuBtn = document.getElementById("menu-btn");
const closeMenuBtn = document.getElementById("close-menu-btn");

menuBtn?.addEventListener("click", () => {
    mobileMenu.classList.remove("hidden");
});

closeMenuBtn?.addEventListener("click", () => {
    mobileMenu.classList.add("hidden");
});


// =====================================================
// AI MODAL LOGIC
// =====================================================
const aiModal = document.getElementById("ai-modal");
const aiModalContent = document.getElementById("ai-modal-content");

const aiBtns = [
    document.getElementById("ai-btn-desktop"),
    document.getElementById("ai-btn-mobile")
];

const closeModalBtn = document.getElementById("close-modal-btn");
const generateBtn = document.getElementById("generate-btn");

const promptInput = document.getElementById("ai-prompt");
const errorMessage = document.getElementById("error-message");
const aiResults = document.getElementById("ai-results");
const emptyState = document.getElementById("empty-state");

const jsonOutput = document.getElementById("json-output");
const textOutput = document.getElementById("text-output");

// Gemini API Key (Set by environment or server injection)
const apiKey = "";


// Open modal
const openModal = () => {
    aiModal.classList.remove("hidden");

    // Trigger CSS transition
    setTimeout(() => {
        aiModal.classList.remove("opacity-0");
        aiModalContent.classList.remove("scale-95");
        aiModalContent.classList.add("scale-100");
    }, 10);

    // Auto-close mobile menu if open
    mobileMenu?.classList.add("hidden");
};

// Close modal
const closeModal = () => {
    aiModal.classList.add("opacity-0");
    aiModalContent.classList.remove("scale-100");
    aiModalContent.classList.add("scale-95");

    setTimeout(() => {
        aiModal.classList.add("hidden");
    }, 300);
};

aiBtns.forEach((btn) => btn?.addEventListener("click", openModal));
closeModalBtn?.addEventListener("click", closeModal);


// =====================================================
// AI GENERATION LOGIC (Gemini 2.5 Flash)
// =====================================================
generateBtn?.addEventListener("click", async () => {
    const prompt = promptInput.value.trim();
    if (!prompt) return;

    // Reset UI
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<span class="animate-spin">⟳</span> Generating...';

    errorMessage.classList.add("hidden");
    aiResults.classList.add("hidden");
    emptyState.classList.add("hidden");

    const systemPrompt = `
You are the Voile Protocol AI Architect. Voile is a private exit-liquidity layer built on Miden.

User will describe an exit strategy or DeFi intent.

Return STRICT JSON with:
- "note_structure": pseudo-code JSON for a private Miden Note
- "analysis": short paragraph about why Voile is safer than public mempool (MEV, slippage, privacy).

NO markdown or backticks.
`;

    try {
        // Retry-wrapper
        const fetchWithRetry = async (retries = 3, delay = 1000) => {
            try {
                const res = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            contents: [{ parts: [{ text: prompt }] }],
                            systemInstruction: { parts: [{ text: systemPrompt }] },
                            generationConfig: { responseMimeType: "application/json" }
                        })
                    }
                );

                if (!res.ok) throw new Error(res.statusText);
                return await res.json();
            } catch (err) {
                if (retries > 0) {
                    await new Promise((resolve) => setTimeout(resolve, delay));
                    return fetchWithRetry(retries - 1, delay * 2);
                }
                throw err;
            }
        };

        const data = await fetchWithRetry();
        const aiText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (aiText) {
            const parsed = JSON.parse(aiText);

            jsonOutput.textContent = JSON.stringify(parsed.note_structure, null, 2);
            textOutput.textContent = parsed.analysis;

            aiResults.classList.remove("hidden");
        }
    } catch (err) {
        console.error(err);
        errorMessage.textContent = "Architect is offline. Please try again.";
        errorMessage.classList.remove("hidden");
    } finally {
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i data-lucide="sparkles" class="w-3.5 h-3.5"></i> Generate';

        lucide.createIcons(); // repaint icons
    }
});


// =====================================================
// FORM SUBMISSION (Contact / Email Capture)
// =====================================================
const form = document.querySelector('#contact-form');
const emailInput = form.querySelector('input[name="email"]');
const submitBtn = form.querySelector('.submit-btn');
const submitText = submitBtn.querySelector('.submit-text');
const submitIcon = submitBtn.querySelector('.submit-icon');

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address.', 'error');
        emailInput.focus();
        return;
    }

    // Disable button and show loading state
    submitBtn.disabled = true;
    submitText.textContent = 'Sending...';
    submitIcon.innerHTML = '<span class="inline-block animate-spin">↻</span>';

    try {
        const formData = new FormData(form);

        const response = await fetch(form.action, {
            method: 'POST',
            body: formData,
        });

        if (response.ok) {
            const result = await response.json();
            showNotification('✓ Email submitted successfully!', 'success');
            
            // Show success modal after 500ms
            setTimeout(() => {
                showSuccessModal(email);
                emailInput.value = ''; // Clear the input
            }, 500);
        } else {
            const error = await response.json();
            showNotification(error.error || 'Something went wrong. Please try again.', 'error');
            resetSubmitBtn();
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('An error occurred. Please try again.', 'error');
        resetSubmitBtn();
    }
});

// Reset submit button
function resetSubmitBtn() {
    submitBtn.disabled = false;
    submitText.textContent = 'Send';
    submitIcon.innerHTML = '<i data-lucide="arrow-right" class="w-4 h-4"></i>';
    lucide.createIcons();
}

// Show Success Modal
function showSuccessModal(email) {
    const successModal = document.getElementById('success-modal');
    const successModalContent = document.getElementById('success-modal-content');
    const emailDisplay = document.getElementById('success-email-display');

    // Update email display
    emailDisplay.textContent = `We've sent a confirmation to ${email}`;

    // Show modal with animation
    successModal.classList.remove('hidden');
    setTimeout(() => {
        successModal.classList.remove('opacity-0');
        successModalContent.classList.add('modal-bounce-in');
    }, 10);

    lucide.createIcons();
}

// Close Success Modal
function closeSuccessModal() {
    const successModal = document.getElementById('success-modal');
    const successModalContent = document.getElementById('success-modal-content');

    successModalContent.classList.remove('modal-bounce-in');
    successModal.classList.add('opacity-0');
    
    setTimeout(() => {
        successModal.classList.add('hidden');
    }, 300);

    resetSubmitBtn();
}

// Share on Twitter
function shareOnTwitter() {
    const text = "Just joined the early access list for @voileprotocol - private exit liquidity on Miden! 🔐 #DeFi #Privacy";
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`;
    window.open(url, '_blank', 'width=550,height=420');
}

// Notification function
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-4 rounded-xl text-white font-medium z-50 notification backdrop-blur-sm flex items-center gap-3 max-w-sm ${
        type === 'success' ? 'bg-green-500/90 border border-green-400/30' : 'bg-red-500/90 border border-red-400/30'
    }`;
    
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', type === 'success' ? 'check-circle-2' : 'alert-circle');
    icon.className = `w-5 h-5`;
    
    const text = document.createElement('span');
    text.textContent = message;
    
    notification.appendChild(icon);
    notification.appendChild(text);
    document.body.appendChild(notification);

    lucide.createIcons();

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(400px)';
        notification.style.transition = 'all 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Close modal when clicking outside
document.getElementById('success-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'success-modal') {
        closeSuccessModal();
    }
});

// Close modal with ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const successModal = document.getElementById('success-modal');
        if (!successModal.classList.contains('hidden')) {
            closeSuccessModal();
        }
    }
});

// =====================================================
// SMOOTH SCROLL TO FORM HELPER
// =====================================================
function scrollToForm() {
    const formSection = document.querySelector('#contact-form');
    if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
            document.querySelector('input[name="email"]').focus();
        }, 500);
    }
}

// Make it globally available
window.scrollToForm = scrollToForm;
