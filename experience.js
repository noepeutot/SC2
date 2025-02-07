const instructions = document.getElementById('instructions');
const instructionsText = document.getElementById('instructions-text');
const text = document.getElementById('text');
const textContent = document.getElementById('text-content');
const startButton = document.getElementById('start-button');

document.addEventListener('DOMContentLoaded', () => {
    text.style.display = 'none';
    startButton.style.display = 'none';
    animeTexte(instructionsText);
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
}

startButton.addEventListener('click', start);