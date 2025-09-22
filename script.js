document.addEventListener('DOMContentLoaded', () => {
    // --- 1. GET ALL THE HTML ELEMENTS ---
    const themeToggle = document.getElementById('theme-toggle');
    const moodButtons = document.querySelectorAll('.mood-btn');
    const quoteDisplay = document.getElementById('quote-display');
    const quoteText = document.getElementById('quote-text');
    const quoteAuthor = document.getElementById('quote-author');
    const gratitudeEntry = document.getElementById('gratitude-entry');
    const notesEntry = document.getElementById('notes-entry');
    const saveButton = document.getElementById('save-entry');
    const chartCanvas = document.getElementById('mood-chart');
    const insightText = document.getElementById('insight-text');

    let moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    let selectedMood = null;
    let moodChart = null; // To hold the chart instance

    // --- 2. QUOTES DATABASE ---
    const quotes = {
        Happy: [{
            text: "The purpose of our lives is to be happy.",
            author: "Dalai Lama"
        }],
        Sad: [{
            text: "Tears come from the heart and not from the brain.",
            author: "Leonardo da Vinci"
        }],
        Angry: [{
            text: "For every minute you remain angry, you give up sixty seconds of peace of mind.",
            author: "Ralph Waldo Emerson"
        }],
        Stressed: [{
            text: "The greatest weapon against stress is our ability to choose one thought over another.",
            author: "William James"
        }],
        Neutral: [{
            text: "The best way to predict the future is to create it.",
            author: "Peter Drucker"
        }]
    };

    // --- 3. CORE FUNCTIONS ---

    // Function to handle mood button clicks
    const handleMoodClick = (e) => {
        const button = e.currentTarget;
        selectedMood = button.dataset.mood;

        // Visual feedback for selected mood
        moodButtons.forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');

        // Show a relevant quote
        const moodQuotes = quotes[selectedMood];
        if (moodQuotes) {
            const randomQuote = moodQuotes[Math.floor(Math.random() * moodQuotes.length)];
            quoteText.textContent = `"${randomQuote.text}"`;
            quoteAuthor.textContent = `- ${randomQuote.author}`;
            quoteDisplay.style.display = 'block';
        }
    };

    // Function to save the full day's entry
    const saveEntry = () => {
        if (!selectedMood) {
            alert('Please select a mood first!');
            return;
        }

        const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
        const newEntry = {
            date: today,
            mood: selectedMood,
            gratitude: gratitudeEntry.value.trim(),
            notes: notesEntry.value.trim()
        };

        // Remove any existing entry for today to prevent duplicates
        moodHistory = moodHistory.filter(entry => entry.date !== today);
        moodHistory.push(newEntry);

        // Save to localStorage
        localStorage.setItem('moodHistory', JSON.stringify(moodHistory));

        alert('Your entry for today has been saved!');
        renderChart();
        updateInsights();
    };

    // Function to draw/update the mood chart
    const renderChart = () => {
        const moodCounts = { Happy: 0, Sad: 0, Angry: 0, Stressed: 0, Neutral: 0 };
        moodHistory.forEach(entry => {
            if (moodCounts.hasOwnProperty(entry.mood)) {
                moodCounts[entry.mood]++;
            }
        });

        const chartData = {
            labels: Object.keys(moodCounts),
            datasets: [{
                label: 'Mood Frequency',
                data: Object.values(moodCounts),
                backgroundColor: ['#FFD700', '#6495ED', '#DC143C', '#9932CC', '#D3D3D3'],
            }]
        };

        if (moodChart) {
            moodChart.destroy(); // Destroy old chart before creating a new one
        }

        moodChart = new Chart(chartCanvas, {
            type: 'bar',
            data: chartData,
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: true, ticks: { stepSize: 1 } }
                }
            }
        });
    };
    
    // Function to provide simple insights
    const updateInsights = () => {
        const last7Days = moodHistory.slice(-7);
        const negativeMoods = last7Days.filter(e => e.mood === 'Sad' || e.mood === 'Stressed' || e.mood === 'Angry').length;

        if (negativeMoods >= 3) {
            insightText.textContent = "You've logged several challenging moods recently. Remember to be kind to yourself and consider talking to a friend or mentor.";
        } else if (moodHistory.length > 0) {
            insightText.textContent = "Keep logging to see more patterns. You're doing a great job focusing on your well-being!";
        }
    };

    // Function for theme toggling
    const toggleTheme = () => {
        document.body.classList.toggle('dark-mode');
        // Save theme preference
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    };
    
    // Function to load data and set initial state
    const loadData = () => {
        // Set theme
        if (localStorage.getItem('theme') === 'dark') {
            document.body.classList.add('dark-mode');
        }

        // Check for today's entry and pre-fill form
        const today = new Date().toISOString().split('T')[0];
        const todayEntry = moodHistory.find(entry => entry.date === today);
        if (todayEntry) {
            gratitudeEntry.value = todayEntry.gratitude;
            notesEntry.value = todayEntry.notes;
        }
        
        // Render initial chart and insights
        renderChart();
        updateInsights();
    };


    // --- 4. EVENT LISTENERS ---
    themeToggle.addEventListener('click', toggleTheme);
    moodButtons.forEach(button => button.addEventListener('click', handleMoodClick));
    saveButton.addEventListener('click', saveEntry);

    // --- 5. INITIALIZE THE APP ---
    loadData();
});