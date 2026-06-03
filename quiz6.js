document.addEventListener('DOMContentLoaded', () => {

    const quizContainer = document.getElementById('quiz-container');
    const questionInput = document.getElementById('question-input');
    const answerInput = document.getElementById('answer-input');
    const addCardBtn = document.getElementById('add-card-btn');
    const cardList = document.getElementById('card-list');
    const playBtn = document.getElementById('play-btn');
    const stopBtn = document.getElementById('stop-btn');
    const timerInput = document.getElementById('timer-input');
    const timerDisplay = document.getElementById('timer-display');
    const saveBtn = document.getElementById('save-btn');
    const loadBtn = document.getElementById('load-btn');
    const fileInput = document.getElementById('file-input');
    const hamburger = document.getElementById('hamburger-btn');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('overlay');

    let cardsData = [];
    let currentIndex = 0;
    let timerInterval = null;

    function renderCards() {
        quizContainer.innerHTML = "";
        cardList.innerHTML = "";

        cardsData.forEach((c, i) => {
            // Create Card Element
            const card = document.createElement('div');
            card.className = 'card';
            card.style.display = (i === currentIndex) ? "block" : "none";

            const inner = document.createElement('div');
            inner.className = 'card-inner';

            const front = document.createElement('div');
            front.className = 'card-front';
            front.textContent = c.question;

            const back = document.createElement('div');
            back.className = 'card-back';

            const container = document.createElement('div');
            container.className = 'stack-container';

            // Handle both legacy "answer" and new "answers" keys
            let answers = c.answers || c.answer;
            if (!Array.isArray(answers)) answers = [answers];

            answers.forEach((ans, index) => {
                const div = document.createElement('div');
                div.className = 'stack-item';
                div.style.animationDelay = (index * 0.15) + "s";
                div.textContent = ans; // Removed bullet point for cleaner centering
                container.appendChild(div);
            });

            back.appendChild(container);
            inner.appendChild(front);
            inner.appendChild(back);
            card.appendChild(inner);

            card.addEventListener('click', () => card.classList.toggle('flipped'));
            quizContainer.appendChild(card);

            // Sidebar List - Display only "Card X"
            const li = document.createElement('li');
            li.textContent = `Card ${i + 1}`;
            li.onclick = () => {
                currentIndex = i;
                updateDisplay();
                if (window.innerWidth <= 768) {
                    sidebar.classList.remove('active');
                    overlay.classList.remove('active');
                }
            };
            cardList.appendChild(li);
        });
    }

    function updateDisplay() {
        const cards = document.querySelectorAll('.card');
        cards.forEach((c, i) => {
            c.style.display = (i === currentIndex) ? "block" : "none";
            c.classList.remove('flipped');
        });
    }

    // Add Card
    addCardBtn.onclick = () => {
        const q = questionInput.value.trim();
        const a = answerInput.value.trim();
        if (!q || !a) return alert("Enter both fields");

        const lines = a.split('\n').map(l => l.trim()).filter(l => l);
        cardsData.push({ question: q, answers: lines });
        
        questionInput.value = "";
        answerInput.value = "";
        
        renderCards();
        currentIndex = cardsData.length - 1;
        updateDisplay();
    };

    // Auto Play
    playBtn.onclick = () => {
        if (cardsData.length === 0) return;
        playBtn.style.display = "none";
        stopBtn.style.display = "inline-block";

        const seconds = parseInt(timerInput.value) || 5;
        let timeLeft = seconds;
        timerDisplay.textContent = `Next card in: ${timeLeft}s`;

        timerInterval = setInterval(() => {
            timeLeft--;
            timerDisplay.textContent = `Next card in: ${timeLeft}s`;
            if (timeLeft <= 0) {
                currentIndex = (currentIndex + 1) % cardsData.length;
                updateDisplay();
                timeLeft = seconds;
            }
        }, 1000);
    };

    stopBtn.onclick = () => {
        clearInterval(timerInterval);
        timerDisplay.textContent = "";
        playBtn.style.display = "inline-block";
        stopBtn.style.display = "none";
    };

    // Save with Prompt
    saveBtn.onclick = () => {
        if (cardsData.length === 0) return alert("No cards to save.");
        let fileName = prompt("Name your quiz file:", "Quiz");
        if (fileName === null) return;
        if (!fileName.toLowerCase().endsWith(".json")) fileName += ".json";

        const blob = new Blob([JSON.stringify({ quiz: cardsData }, null, 2)], { type: "application/json" });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
    };

    // Load
    loadBtn.onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            const data = JSON.parse(event.target.result);
            cardsData = data.quiz || Object.values(data)[0];
            currentIndex = 0;
            renderCards();
        };
        reader.readAsText(file);
    };

    // UI/UX
    hamburger.onclick = () => {
        sidebar.classList.toggle('active');
        overlay.classList.toggle('active');
    };
    overlay.onclick = () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    };
});