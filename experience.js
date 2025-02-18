const instructions = document.getElementById('instructions');
const instructionsText = document.getElementById('instructions-text');
const text = document.getElementById('text');
const textTitle = document.getElementById('text-title');
const textContent = document.getElementById('text-content');
const quiz = document.getElementById('quiz');
const question = document.getElementById('question');
const answers = document.getElementById('answers');
const startButton = document.getElementById('start-button');
const nextButton = document.getElementById('next-button');
const prevButton = document.getElementById('prev-button');
const finishButton = document.getElementById('finish-button');
const submitButton = document.getElementById('submit-quiz');

let textesJSON = [];
let currentText = 0;
let currentPage = 0;

/**
 * Chargement des textes et donner les instructions
 */
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('textes.json');
        textesJSON = await response.json();
        animeTexte(instructionsText);
    } catch (error) {
        console.error('Erreur lors du chargement des textes:', error);
    }
});

/**
 * Initialisation de l'expérience
 */
const start = () => {
    nextButton.textContent = "Suivant";
    nextButton.style.display = 'block';
    prevButton.style.display = 'none';
    instructions.style.display = 'none';
    text.style.display = 'contents';
    textTitle.textContent = `Texte ${currentText + 1}`;
    textContent.innerHTML = textesJSON[currentText].texte[currentPage].text
        .split('\n\n')
        .map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
        .join('');
    updatePagination();
};

// ================================================
//      Texte et Navigation entre les pages
// ================================================

/**
 * Fonction pour naviguer vers le prochain texte ou la prochaine page
 */
const nextText = () => {
    const currentTexte = textesJSON[currentText].texte;

    if (currentPage < currentTexte.length - 1) {
        // Passer à la page suivante dans le texte actuel
        currentPage++;
        textTitle.textContent = `Texte ${currentText + 1}`;
        // Afficher le texte de la page actuelle en ajoutant des balises <br> pour les retours à la ligne ainsi que les paragraphes
        textContent.innerHTML = currentTexte[currentPage].text
            .split('\n\n')
            .map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
            .join('');
        updatePagination();

    } else if (currentText < textesJSON.length - 1) {
        // Passer au texte suivant
        currentText++;
        currentPage = 0; // Réinitialiser à la première page du nouveau texte
        textTitle.textContent = `Texte ${currentText + 1}`;
        // Afficher le texte de la page actuelle en ajoutant des balises <br> pour les retours à la ligne ainsi que les paragraphes
        textContent.innerHTML = textesJSON[currentText].texte[currentPage].text
            .split('\n\n')
            .map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
            .join('');
        updatePagination();

    }
    handleLastPage(); // Vérifier si c'est la dernière page pour afficher/masquer les boutons
};

/**
 * Fonction pour naviguer vers la page précédente
 */
const prevText = () => {
    if (currentPage > 0) {
        currentPage--;
        textTitle.textContent = `Texte ${currentText + 1}`;
        textContent.innerHTML = textesJSON[currentText].texte[currentPage].text
            .split('\n\n')
            .map(paragraph => `<p>${paragraph.replace(/\n/g, '<br>')}</p>`)
            .join('');
        updatePagination();
        
        if(currentPage < textesJSON[currentText].texte.length - 1) {
            nextButton.textContent = "Suivant";
        }
    }
};

/**
 * Fonction pour mettre à jour l'affichage de la pagination
 */
const updatePagination = () => {
    const pagination = document.getElementById('pagination');
    const totalPages = textesJSON[currentText].texte.length;
    pagination.textContent = `Page ${currentPage + 1} sur ${totalPages}`;
    prevButton.style.display = currentPage > 0 ? 'block' : 'none';
    handleLastPage(); // Toujours vérifier la visibilité des boutons après la mise à jour de la pagination
};

/**
 * Fonction pour gérer la dernière page (afficher/masquer les boutons de fin et de suivant)
 */
const handleLastPage = () => {
    if (currentText === textesJSON.length - 1 &&
        currentPage === textesJSON[currentText].texte.length - 1) {
        nextButton.style.display = 'none';
        finishButton.style.display = 'block';
    } else {
        nextButton.style.display = 'block';
        finishButton.style.display = 'none';
    }
};

// ================================================
//          Quiz
// ================================================

/**
 * Fonction pour afficher le quiz
 */
const showQuiz = () => {
    text.style.display = 'none';
    quiz.style.display = 'contents';
    const form = document.getElementById('quiz-form');
    form.innerHTML = ''; // Nettoyer les questions précédentes, important!

    textesJSON.forEach((texte, textIndex) => {
        // Créer un fieldset pour chaque texte
        const textFieldset = document.createElement('fieldset');
        const textLegend = document.createElement('legend');
        textLegend.textContent = `Texte ${textIndex + 1}`;
        textFieldset.appendChild(textLegend);

        texte.questions.forEach((q, index) => {
            const fieldset = document.createElement('fieldset');
            const legend = document.createElement('legend');
            legend.textContent = `Question ${index + 1}: ${q.question}`;
            fieldset.appendChild(legend);

            q.reponses.forEach((rep, repIndex) => {
                const div = document.createElement('div');
                div.className = 'answer-option';

                const input = document.createElement('input');
                input.type = 'radio';
                input.id = `q${textIndex}_${index}_r${repIndex}`;
                input.name = `question${textIndex}_${index}`;
                input.value = repIndex;
                if (rep.correct) input.dataset.correct = 'true';

                const label = document.createElement('label');
                label.htmlFor = input.id;
                label.textContent = rep.reponse;

                div.appendChild(input);
                div.appendChild(label);
                fieldset.appendChild(div);
            });

            // Ajouter le fieldset de la question au fieldset du texte
            textFieldset.appendChild(fieldset);
        });

        // Ajouter le fieldset du texte au formulaire
        form.appendChild(textFieldset);
    });
};

/**
 * Fonction pour gérer la soumission du quiz
 */
const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(document.getElementById('quiz-form'));
    let score = 0;
    let totalQuestions = 0; // Compter le nombre total de questions

    textesJSON.forEach((texte, textIndex) => {
        texte.questions.forEach((q, index) => {
            totalQuestions++; // Incrémenter pour chaque question
            const selected = formData.get(`question${textIndex}_${index}`);
            if (selected !== null && q.reponses[selected].correct) score++;
        });
    });

    document.getElementById('results').innerHTML = `
        <h3>Résultat : ${score}/${totalQuestions}</h3>
        <button onclick="location.reload()">Recommencer</button>
    `;
};

// ================================================
//                  Animation du texte
// ================================================

/**
 * Fonction pour animer le texte des instructions
 */
const animeTexte = (element) => {
    const texte = element.textContent.trim();
    element.textContent = '';
    let compteur = 0;

    [...texte].forEach((lettre, index) => {
        setTimeout(() => {
            element.textContent += lettre;
            compteur++;

            if (compteur === texte.length) {
                startButton.style.display = 'block';
            }
        }, index * 1); // TODO: Changer pour 10 pour la version finale
    });
};

// ================================================
//          Configuration des événements
// ================================================

startButton.addEventListener('click', start);
nextButton.addEventListener('click', nextText);
prevButton.addEventListener('click', prevText);
finishButton.addEventListener('click', () => {
    showQuiz();
    finishButton.style.display = 'none';
});
submitButton.addEventListener('click', handleSubmit);
