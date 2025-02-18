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

const NB_TEXTE = 3;

let textesJSON = [];
let currentText = 0;

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('textes.json');
        textesJSON = await response.json();

        text.style.display = 'none';
        startButton.style.display = 'none';

        quiz.style.display = 'none';

        animeTexte(instructionsText);
    } catch (error) {
        console.error('Erreur lors du chargement des textes:', error);
    }
    console.log(textesJSON);
});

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
        }, index * 20);
    });
}

const start = () => {
    instructions.style.display = 'none';
    text.style.display = 'contents';
    textTitle.textContent = `Texte ${currentText + 1}`;
    textContent.textContent = textesJSON[currentText].texte;
    if (currentText > textesJSON.length - 1) {
        nextButton.style.display = 'none';
    }
}

const nextText = () => {
    currentText++;
    textTitle.textContent = `Texte ${currentText + 1}`;
    textContent.textContent = textesJSON[currentText].texte;
}

startButton.addEventListener('click', start);
nextButton.addEventListener('click', nextText);