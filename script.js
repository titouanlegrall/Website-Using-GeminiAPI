document.getElementById("submit-btn").addEventListener("click", async function() {
    const promptInput = document.getElementById("prompt-input").value;

    // Vérifier si le champ du prompt est vide
    if (!promptInput.trim()) {
        alert("Veuillez entrer un prompt.");
        return;
    }

    // URL de l'API Gemini
    const apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
    const apiKey = "AIzaSyAUt4iapHw0G6svJ-cfsUf7VPYTUDVeca4";  // Remplace par ta clé API

    // Récupérer l'historique des messages depuis le localStorage
    let chatHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];

    // Ajouter le message de l'utilisateur à l'historique
    chatHistory.push({ sender: "user", message: promptInput });

    // Mettre à jour l'affichage des messages
    updateChatBox();

    // Ajouter l'animation de saisie de l'IA
    const chatBox = document.getElementById("chat-box");
    const typingIndicator = document.createElement("div");
    typingIndicator.classList.add("typing-indicator");
    typingIndicator.innerHTML = `<span>.</span><span>.</span><span>.</span>`;
    chatBox.appendChild(typingIndicator);

    // Données à envoyer à l'API
    const data = {
        "contents": [
            {
                "parts": [
                    {
                        "text": chatHistory.map(item => item.message).join("\n")
                    }
                ]
            }
        ]
    };

    // Configurer les options de la requête fetch
    const options = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-goog-api-key": apiKey
        },
        body: JSON.stringify(data)
    };

    try {
        const response = await fetch(apiUrl, options);
        const responseData = await response.json();

        if (response.ok) {
            // Extraire la réponse générée par le modèle
            const modelResponse = responseData.candidates[0].content.parts[0].text;

            // Ajouter la réponse du modèle à l'historique
            chatHistory.push({ sender: "model", message: modelResponse });

            // Sauvegarder l'historique dans le localStorage
            localStorage.setItem("chatHistory", JSON.stringify(chatHistory));

            // Retirer l'animation de saisie et mettre à jour l'affichage des messages
            typingIndicator.remove();
            updateChatBox();
        } else {
            throw new Error(responseData.error.message || "Une erreur est survenue");
        }
    } catch (error) {
        alert("Erreur : " + error.message);
        typingIndicator.remove();  // Retirer l'animation même en cas d'erreur
    }

    // Vider le champ de saisie après l'envoi
    document.getElementById("prompt-input").value = '';
});

// Fonction pour convertir le texte markdown (ex: **gras**, *italique*) en HTML
function parseMarkdown(text) {
    // Conversion du gras (**) en <strong>
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Conversion de l'italique (*) en <em>
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Conversion des listes (ex: - item)
    text = text.replace(/^-\s+(.*)$/gm, '<ul><li>$1</li></ul>');

    // Conversion des retours à la ligne (\n) en <br> pour les sauts de ligne
    text = text.replace(/\n/g, '<br>');

    return text;
}

// Fonction pour mettre à jour le chat avec l'historique
function updateChatBox() {
    const chatBox = document.getElementById("chat-box");
    chatBox.innerHTML = '';  // Réinitialiser la boîte de discussion

    // Récupérer l'historique des messages depuis le localStorage
    const chatHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];

    // Afficher chaque message
    chatHistory.forEach(message => {
        const messageDiv = document.createElement("div");
        messageDiv.classList.add(message.sender === "user" ? "user-message" : "model-message");

        // Appliquer le parsing Markdown avant d'afficher
        messageDiv.innerHTML = parseMarkdown(message.message);

        chatBox.appendChild(messageDiv);
    });

    // Scroller jusqu'en bas pour voir le dernier message
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Afficher l'historique des messages au chargement de la page
window.onload = updateChatBox;