// translations.js - Multi-language support for Emoji Evolution

export const translations = {
    de: {
        title: "Emoji Evolution",
        subtitle: "Erstelle magische Geschichten mit Emojis!",
        storyArea: "Geschichtenbereich",
        actions: "Aktionen",
        generateStory: "Geschichte generieren",
        reset: "Zurücksetzen",
        generating: "Geschichte wird erstellt...",
        dropHere: "?",
        feedbackTitle: "📖"
    },
    en: {
        title: "Emoji Evolution",
        subtitle: "Create magical stories with emojis!",
        storyArea: "Story Area",
        actions: "Actions",
        generateStory: "Generate Story",
        reset: "Reset",
        generating: "Generating story...",
        dropHere: "?",
        feedbackTitle: "📖"
    },
    es: {
        title: "Evolución Emoji",
        subtitle: "¡Crea historias mágicas con emojis!",
        storyArea: "Área de Historias",
        actions: "Acciones",
        generateStory: "Generar Historia",
        reset: "Reiniciar",
        generating: "Creando historia...",
        dropHere: "?",
        feedbackTitle: "📖"
    },
    fr: {
        title: "Évolution Émoji",
        subtitle: "Créez des histoires magiques avec des émojis !",
        storyArea: "Zone d'Histoire",
        actions: "Actions",
        generateStory: "Générer une Histoire",
        reset: "Réinitialiser",
        generating: "Génération de l'histoire...",
        dropHere: "?",
        feedbackTitle: "📖"
    }
};

export let currentLanguage = 'en'; // Default language

// Function to update all text elements based on current language
export function updateLanguage(lang) {
    currentLanguage = lang;
    const t = translations[lang];
    
    // Update HTML lang attribute
    document.documentElement.lang = lang;
    
    // Update title
    document.title = `${t.title} - ${t.subtitle}`;
    const h1 = document.querySelector('h1');
    if (h1) h1.textContent = t.title;
    
    // Update subtitle
    const p = document.querySelector('p');
    if (p) p.textContent = t.subtitle;
    
    // Update h2
    const h2 = document.querySelector('h2');
    if (h2) h2.textContent = t.storyArea;
    
    // Update buttons
    const submitBtn = document.getElementById('submit-btn');
    if (submitBtn) submitBtn.textContent = t.generateStory;
    
    const resetBtn = document.getElementById('reset-btn');
    if (resetBtn) resetBtn.textContent = t.reset;
    
    // Update feedback title
    const feedback = document.getElementById('feedback');
    if (feedback && feedback.textContent === '' || feedback.textContent.includes('📖')) {
        feedback.setAttribute('data-title', t.feedbackTitle);
    }
    
    // Save language preference
    localStorage.setItem('selectedLanguage', lang);
}

// Load saved language on page load
export function loadSavedLanguage() {
    const saved = localStorage.getItem('selectedLanguage');
    if (saved && translations[saved]) {
        updateLanguage(saved);
        return saved;
    }
    return 'en';
}
