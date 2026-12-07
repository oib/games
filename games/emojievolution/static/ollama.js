// ollama.js – Secure backend proxy calls

export async function checkWithOllama(sequence, language = 'en') {
    try {
        // Use our secure backend proxy instead of direct API calls
        const response = await fetch("/api/llm-check", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sequence: sequence,
                language: language
            })
        });
        
        if (!response.ok) {
            console.error("Backend Error:", response.status, response.statusText);
            return `(Fehler ${response.status}: ${response.statusText})`;
        }

        const data = await response.json();
        return data.result || "(keine Antwort vom Backend)";

    } catch (error) {
        console.error("Backend-Request fehlgeschlagen:", error);
        return `(Verbindungsfehler: ${error.message})`;
    }
}

