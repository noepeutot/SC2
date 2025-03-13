/**
 * Sélection des éléments DOM
 */
const elements = {
    instructions: document.getElementById('instructions'),
    text: document.getElementById('text'),
    textTitle: document.getElementById('text-title'),
    textContent: document.getElementById('text-content'),
    quiz: document.getElementById('quiz'),
    form: document.getElementById('quiz-form'),
    pagination: document.getElementById('pagination'),
    buttons: {
        start: document.getElementById('start-button'),
        next: document.getElementById('next-button'),
        submit: document.getElementById('submit-quiz'),
        finish: document.getElementById('finish-button')
    }
};

const fonts = {
    "arial": "Arial, sans-serif",
    "priestacy": "Priestacy",
}

const sizes = {
    "small": "1.4em",
    "large": "2em",
}

/**
 * Variables d'état
 */
let textesJSON = [];
let currentText = 0;
let currentPage = 0;
let currentQuestion = 0;
let userResults = {
    textes: {}
};
let startTime;
let timerInterval;
let fontSizeCombinations = [];

/**
 * Chargement des textes et donner les instructions
 */
document.addEventListener('DOMContentLoaded', async () => {
    try {
        textesJSON = await (await fetch('textes.json')).json();
        const queryParams = new URLSearchParams(window.location.search);
        userResults.age = queryParams.get('age');
        userResults.genre = queryParams.get('genre');        
        generateFontSizeCombinations();
    } catch (error) {
        console.error('Erreur:', error);
    }
});

/**
 * Génère et mélange toutes les combinaisons possibles de polices et tailles
 */
const generateFontSizeCombinations = () => {
    const fontKeys = Object.keys(fonts);
    const sizeKeys = Object.keys(sizes);
    
    // Créer toutes les combinaisons possibles
    for (const font of fontKeys) {
        for (const size of sizeKeys) {
            fontSizeCombinations.push({ font, size });
        }
    }
    
    // Mélanger les combinaisons
    shuffleArray(fontSizeCombinations);
    
    console.log("Combinaisons générées:", fontSizeCombinations);
};

/**
 * Mélange aléatoirement un tableau (algorithme de Fisher-Yates)
 */
const shuffleArray = (array) => {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
};

/**
 * Affichage du texte
 */
const displayText = () => {
    elements.textTitle.textContent = `Texte ${currentText + 1}`;
    
    // Appliquer la combinaison de police et taille pour ce texte
    const combination = fontSizeCombinations[currentText % fontSizeCombinations.length];
    elements.textContent.style.fontFamily = fonts[combination.font];
    elements.textContent.style.fontSize = sizes[combination.size];
    
    // Enregistrer la combinaison utilisée dans les résultats
    if (!userResults.textes[`texte${currentText + 1}`]) {
        userResults.textes[`texte${currentText + 1}`] = { score: 0 };
    }
    userResults.textes[`texte${currentText + 1}`].font = combination.font;
    userResults.textes[`texte${currentText + 1}`].size = combination.size;
    
    elements.textContent.innerHTML = textesJSON[currentText].texte[currentPage].text
        .split('\n\n')
        .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
        .join('');
    updatePagination();
    
    if (currentPage === 0) {
        startTime = Date.now();
    }
};

/**
 * Mise à jour de la pagination
 */
const updatePagination = () => {
    const totalPages = textesJSON[currentText].texte.length;
    elements.pagination.textContent = `Page ${currentPage + 1} sur ${totalPages}`;
    elements.buttons.next.textContent = 
        currentPage === totalPages - 1 ? "Questionnaire" : "Suivant";
};

/**
 * Fonction pour naviguer vers le prochain texte ou la prochaine page
 */
const nextText = () => {
    const currentTexte = textesJSON[currentText].texte;
    if (currentPage < currentTexte.length - 1) {
        currentPage++;
        displayText();
    } else {
        showQuiz();
    }
};

/**
 * Fonction pour afficher le quiz
 */
const showQuiz = () => {
    const timeSpent = Date.now() - startTime;
    if (!userResults.textes[`texte${currentText + 1}`]) {
        userResults.textes[`texte${currentText + 1}`] = { score: 0 };
    }
    userResults.textes[`texte${currentText + 1}`].temps = timeSpent;

    elements.text.style.display = 'none';
    elements.quiz.style.display = 'inline-block';
    elements.buttons.next.style.display = 'none';
    elements.buttons.submit.style.display = 'block';
    showQuestion();
};

/**
 * Fonction pour afficher la question
 */
const showQuestion = () => {
    const q = textesJSON[currentText].questions[currentQuestion];
    if (!q) return;

    elements.form.innerHTML = `
        <p class="quiz-question"><strong>Question ${currentQuestion + 1}:</strong> ${q.question}</p>
        ${q.reponses.map((rep, i) => `
            <div>
                <input type="radio" 
                    id="q${currentText}_${currentQuestion}_r${i}" 
                    name="question${currentText}_${currentQuestion}" 
                    value="${i}" 
                    ${rep.correct ? 'data-correct="true"' : ''} 
                    required>
                <label for="q${currentText}_${currentQuestion}_r${i}">${rep.reponse}</label>
            </div>
        `).join('')}
    `;
};

/**
 * Gestion des réponses
 */
const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(elements.form);
    const selected = formData.get(`question${currentText}_${currentQuestion}`);

    if (!selected) {
        alert("Veuillez sélectionner une réponse.");
        return;
    }

    /**
     * Gestion du score
     */
    if (!userResults.textes[`texte${currentText + 1}`]) {
        userResults.textes[`texte${currentText + 1}`] = { score: 0 };
    }
    if (textesJSON[currentText].questions[currentQuestion].reponses[selected].correct) {
        userResults.textes[`texte${currentText + 1}`].score++;
    }

    /**
     * Navigation
     */
    currentQuestion++;
    if (currentQuestion < textesJSON[currentText].questions.length) {
        showQuestion();
    } else {
        // Calculer le pourcentage du score à la fin du questionnaire
        const totalQuestions = textesJSON[currentText].questions.length;
        const score = userResults.textes[`texte${currentText + 1}`].score;
        const scorePercentage = Math.round((score / totalQuestions) * 100);
        userResults.textes[`texte${currentText + 1}`].score = scorePercentage;
        
        if (currentText < textesJSON.length - 1) {
            currentText++;
            currentPage = 0;
            currentQuestion = 0;
            elements.quiz.style.display = 'none';
            elements.text.style.display = 'contents';
            elements.buttons.submit.style.display = 'none';
            elements.buttons.next.style.display = 'block';
            displayText();
        } else {
            elements.buttons.submit.style.display = 'none';
            elements.buttons.finish.style.display = 'block';
        }
    }
};

/**
 * Fonction qui finit l'experience
 * @param {Data} data
 */
const finish = (data) => {
    // Attendre que la sauvegarde soit terminée avant la redirection
    savedata(data).then(() => {
        // Rediriger vers une page de fin
        window.location.href = "end.html";
    });
}

/**
 * Fonction de sauvegarde des données
 * @param data
 */
const savedata = (data) => {
    return new Promise((resolve, reject) => {
        // Creating a XHR object
        let xhr = new XMLHttpRequest();
        let url = "savedata.php";

        // open a connection
        xhr.open("POST", url, true);

        // Set the request header
        xhr.setRequestHeader("Content-Type", "application/json");

        // Gérer la fin de la requête
        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve();
            } else {
                reject(new Error(`Erreur HTTP: ${xhr.status}`));
            }
        };

        xhr.onerror = () => reject(new Error('Erreur réseau'));

        // Sending data with the request
        xhr.send(JSON.stringify(data));
    });
}

/**
 * Événements
 */
elements.buttons.start.addEventListener('click', () => {
    elements.instructions.style.display = 'none';
    elements.text.style.display = 'contents';
    elements.buttons.next.style.display = 'block';
    displayText();
});
elements.buttons.next.addEventListener('click', nextText);
elements.buttons.submit.addEventListener('click', handleSubmit);
elements.buttons.finish.addEventListener('click', () => {
    finish(userResults);
});