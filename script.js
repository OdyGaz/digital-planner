document.addEventListener('DOMContentLoaded', function() {

    // --- DOM Element Selections ---
    const plannerContainer = document.getElementById('planner-container');
    const habitTrackerContainer = document.getElementById('habit-tracker-container');
    const notesPageContainer = document.getElementById('notes-page-container');
    const allContainers = [plannerContainer, habitTrackerContainer, notesPageContainer];

    // Controls
    const viewPlannerBtn = document.getElementById('view-planner-btn');
    const viewTrackerBtn = document.getElementById('view-tracker-btn');
    const viewNotesBtn = document.getElementById('view-notes-btn');
    const allViewBtns = [viewPlannerBtn, viewTrackerBtn, viewNotesBtn];
    const exportBtn = document.getElementById('export-png-btn');
    const clearBtn = document.getElementById('clear-btn');

    // --- Daily Planner Selections ---
    const datePicker = document.getElementById('date-picker');
    const prevDayBtn = document.getElementById('prev-day-btn');
    const nextDayBtn = document.getElementById('next-day-btn');
    const sleepSlider = document.getElementById('sleep-slider');
    const sleepHoursDisplay = document.getElementById('sleep-hours-display');
    const scheduleGrid = plannerContainer.querySelector('.schedule-grid');
    const todoListContainer = plannerContainer.querySelector('#todo-list-container');
    const shoppingListContainer = plannerContainer.querySelector('#shopping-list-container');
    const waterContainer = plannerContainer.querySelector('#water-tracker-container');
    const monthSpans = plannerContainer.querySelectorAll('.months-list span');
    const daySelectorSpans = plannerContainer.querySelectorAll('.day-selector span');

    // --- Habit Tracker Selections ---
    const habitTrackerBody = document.getElementById('habit-tracker-body');
    const habitMonthInput = document.getElementById('habit-month-input');
    const habitStatsContainer = document.getElementById('habit-stats-container');
    
    // --- Notes Page Selections ---
    const notesTitle = document.getElementById('notes-title');
    const notesArea = document.getElementById('notes-page-area');
    const notesDayInput = document.getElementById('notes-day-input');
    const notesMonthInput = document.getElementById('notes-month-input');
    const notesDaySelectorSpans = notesPageContainer.querySelectorAll('.notes-day-selector span');

    // --- State Management ---
    let appData = {};

    // --- Initialization ---
    function initialize() {
        generateTimeSlots();
        generateListItems(todoListContainer, 8);
        generateListItems(shoppingListContainer, 5);
        generateWaterTracker(24);
        generateHabitTracker();
        
        loadData();
        setCurrentDate();
        
        loadPlannerStateForDate(datePicker.value);
        loadHabitState();
        loadNotesPageState();

        setupEventListeners();
    }

    // --- Data Persistence (localStorage) ---
    function loadData() {
        const savedData = localStorage.getItem('plannerAppData');
        appData = savedData ? JSON.parse(savedData) : { planner: {}, tracker: {}, notes: {} };
    }

    function saveData() {
        localStorage.setItem('plannerAppData', JSON.stringify(appData));
    }

    // --- View Switching ---
    function changeView(viewToShow) {
        allContainers.forEach(container => container.classList.add('hidden'));
        viewToShow.classList.remove('hidden');

        allViewBtns.forEach(btn => btn.classList.remove('active'));
        if (viewToShow === plannerContainer) viewPlannerBtn.classList.add('active');
        else if (viewToShow === habitTrackerContainer) viewTrackerBtn.classList.add('active');
        else if (viewToShow === notesPageContainer) viewNotesBtn.classList.add('active');
    }

    // --- Dynamic Generation ---
    function generateTimeSlots() { for (let h = 6; h <= 22; h++) scheduleGrid.innerHTML += `<div class="time-slot"><div class="time-label">${h}:00 - ${h + 1}:00</div><textarea class="schedule-input" data-hour="${h}"></textarea></div>`; }
    function generateListItems(c, n) { for (let i = 0; i < n; i++) c.innerHTML += `<div class="list-item"><div class="list-circle"></div><input type="text" class="list-input"></div>`; }
    function generateWaterTracker(n) { const svg = `<svg viewBox="0 0 24 24"><path d="M12,22c3.87,0,7-3.13,7-7c0-3.87-7-15-7-15s-7,11.13-7,15C5,18.87,8.13,22,12,22z"></path></svg>`; for (let i = 0; i < n; i++) waterContainer.innerHTML += `<div class="water-unit">${svg}</div>`; }
    function generateHabitTracker() {
        const weeks = ['One', 'Two', 'Three', 'Four'];
        let html = '';
        weeks.forEach((week, weekIndex) => {
            html += `<div class="week-section" data-week-index="${weekIndex}"><div class="week-grid">`;
            html += `<h4 class="week-title">Week ${week}</h4>`;
            for (let i = 1; i <= 7; i++) { html += `<span class="day-number">${i}</span>`; }
            for (let i = 1; i <= 4; i++) {
                html += `<div class="habit-name"><span>0${i} /</span><input type="text" placeholder="New Habit..." data-habit-index="${i-1}"></div>`;
                for (let j = 1; j <= 7; j++) { html += `<div class="habit-circle" data-day-index="${j-1}"></div>`; }
            }
            html += `</div></div>`;
        });
        habitTrackerBody.innerHTML = html;
    }
    
    // --- State Loading and Saving ---

    function saveCurrentViewState() {
        if (!plannerContainer.classList.contains('hidden')) {
            savePlannerState();
        } else if (!habitTrackerContainer.classList.contains('hidden')) {
            saveHabitState();
        } else if (!notesPageContainer.classList.contains('hidden')) {
            saveNotesPageState();
        }
    }

    function savePlannerState() {
        const date = datePicker.value;
        if (!appData.planner[date]) appData.planner[date] = {};
        
        const state = {
            mood: document.querySelector('.mood.selected')?.textContent || '',
            weather: document.querySelector('.weather.selected')?.textContent || '',
            sleep: sleepSlider.value,
            notes: document.getElementById('notes-area').value,
            schedule: Array.from(document.querySelectorAll('.schedule-input')).map(el => el.value),
            todo: Array.from(todoListContainer.querySelectorAll('.list-item')).map(item => ({ text: item.querySelector('.list-input').value, done: item.querySelector('.list-circle').classList.contains('filled') })),
            shopping: Array.from(shoppingListContainer.querySelectorAll('.list-item')).map(item => ({ text: item.querySelector('.list-input').value, done: item.querySelector('.list-circle').classList.contains('filled') })),
            nutrition: Array.from(document.querySelectorAll('.nutrition-item input')).map(el => el.value),
            water: Array.from(document.querySelectorAll('.water-unit')).map(el => el.classList.contains('filled')),
            // FIX: Save the index of the highlighted month and day
            selectedMonthIndex: Array.from(monthSpans).findIndex(span => span.classList.contains('highlight')),
            selectedDayIndex: Array.from(daySelectorSpans).findIndex(span => span.classList.contains('highlight'))
        };

        appData.planner[date] = state;
        saveData();
    }

    function loadPlannerStateForDate(date) {
        clearDailyPlannerContent();
        const state = appData.planner?.[date];
        if (!state) return;

        document.getElementById('notes-area').value = state.notes || '';
        sleepSlider.value = state.sleep || 8;
        sleepHoursDisplay.textContent = sleepSlider.value;
        
        // Remove old selections before applying new ones
        plannerContainer.querySelectorAll('.mood.selected, .weather.selected').forEach(el => el.classList.remove('selected'));

        if(state.mood) {
            const moodEl = Array.from(plannerContainer.querySelectorAll('.mood')).find(el => el.textContent === state.mood);
            if(moodEl) moodEl.classList.add('selected');
        }
        if(state.weather) {
            const weatherEl = Array.from(plannerContainer.querySelectorAll('.weather')).find(el => el.textContent === state.weather);
            if(weatherEl) weatherEl.classList.add('selected');
        }
        
        state.schedule?.forEach((val, i) => { if(document.querySelectorAll('.schedule-input')[i]) document.querySelectorAll('.schedule-input')[i].value = val; });
        state.nutrition?.forEach((val, i) => { if(document.querySelectorAll('.nutrition-item input')[i]) document.querySelectorAll('.nutrition-item input')[i].value = val; });
        state.water?.forEach((val, i) => { if(val && document.querySelectorAll('.water-unit')[i]) document.querySelectorAll('.water-unit')[i].classList.add('filled'); });
        
        // FIX: Load highlighted month and day
        if (state.selectedMonthIndex > -1 && monthSpans[state.selectedMonthIndex]) {
            monthSpans[state.selectedMonthIndex].classList.add('highlight');
        }
        if (state.selectedDayIndex > -1 && daySelectorSpans[state.selectedDayIndex]) {
            daySelectorSpans[state.selectedDayIndex].classList.add('highlight');
        }

        loadList(todoListContainer, state.todo);
        loadList(shoppingListContainer, state.shopping);
    }

    function loadList(container, data) {
        if (!data) return;
        const items = container.querySelectorAll('.list-item');
        items.forEach((item, i) => {
            if (data[i]) {
                const input = item.querySelector('.list-input');
                const circle = item.querySelector('.list-circle');
                input.value = data[i].text || '';
                circle.classList.remove('filled');
                input.classList.remove('strikethrough');
                if (data[i].done) {
                    circle.classList.add('filled');
                    input.classList.add('strikethrough');
                }
            }
        });
    }

    function saveHabitState() {
        const month = habitMonthInput.value.trim() || 'default';
        const state = { habits: [] };
        
        document.querySelectorAll('.week-section').forEach((week, weekIndex) => {
            state.habits[weekIndex] = { names: [], circles: [] };
            week.querySelectorAll('.habit-name input').forEach(input => state.habits[weekIndex].names.push(input.value));
            const weekCircles = [];
            week.querySelectorAll('.habit-circle').forEach(circle => weekCircles.push(circle.classList.contains('filled')));
            state.habits[weekIndex].circles = weekCircles;
        });
        
        if (!appData.tracker) appData.tracker = {};
        appData.tracker[month] = state;
        
        // FIX: Save the currently active month name
        appData.tracker.activeMonth = habitMonthInput.value.trim();

        saveData();
    }

    function loadHabitState() {
        // FIX: Load the active month name into the input field first
        const activeMonth = appData.tracker?.activeMonth || '';
        habitMonthInput.value = activeMonth;

        const month = activeMonth || 'default';
        const state = appData.tracker?.[month];
        
        clearHabitTracker();
        
        // Restore habit names and circles if state exists
        if (state && state.habits) {
            state.habits.forEach((weekData, weekIndex) => {
                const weekEl = document.querySelector(`.week-section[data-week-index='${weekIndex}']`);
                if (weekEl) {
                    weekData.names?.forEach((name, nameIndex) => {
                        const inputEl = weekEl.querySelector(`input[data-habit-index='${nameIndex}']`);
                        if(inputEl) inputEl.value = name;
                    });
                    weekData.circles?.forEach((isFilled, circleIndex) => {
                        const circleEl = weekEl.querySelectorAll('.habit-circle')[circleIndex];
                        if(isFilled && circleEl) circleEl.classList.add('filled');
                    });
                }
            });
        }
        updateHabitStats();
    }

    function saveNotesPageState() {
        const selectedDaySpan = notesPageContainer.querySelector('.notes-day-selector span.highlight');
        const selectedDayIndex = selectedDaySpan ? Array.from(notesDaySelectorSpans).indexOf(selectedDaySpan) : -1;

        if (!appData.notes) appData.notes = {};
        
        appData.notes = {
            title: notesTitle.value,
            content: notesArea.value,
            day: notesDayInput.value,
            month: notesMonthInput.value,
            selectedDayIndex: selectedDayIndex
        };
        saveData();
    }
    
    function loadNotesPageState() {
        const state = appData.notes;
        if (!state) return;

        notesTitle.value = state.title || '';
        notesArea.value = state.content || '';
        notesDayInput.value = state.day || '';
        notesMonthInput.value = state.month || '';

        notesDaySelectorSpans.forEach(span => span.classList.remove('highlight'));
        if (typeof state.selectedDayIndex === 'number' && state.selectedDayIndex > -1) {
            if (notesDaySelectorSpans[state.selectedDayIndex]) {
                notesDaySelectorSpans[state.selectedDayIndex].classList.add('highlight');
            }
        }
        
        autoResizeTextarea.call(notesArea);
    }

    // --- Event Listeners Setup ---
    function setupEventListeners() {
        viewPlannerBtn.addEventListener('click', () => { saveCurrentViewState(); changeView(plannerContainer); });
        viewTrackerBtn.addEventListener('click', () => { saveCurrentViewState(); changeView(habitTrackerContainer); });
        viewNotesBtn.addEventListener('click', () => { saveCurrentViewState(); changeView(notesPageContainer); });

        exportBtn.addEventListener('click', () => { saveCurrentViewState(); exportAsPNG(); });
        clearBtn.addEventListener('click', clearCurrentView);
        
        // Daily Planner Listeners
        plannerContainer.addEventListener('input', savePlannerState);
        plannerContainer.addEventListener('click', e => {
            if (e.target.closest('.list-circle') || e.target.closest('.water-unit') || e.target.closest('.mood') || e.target.closest('.weather') || e.target.closest('.months-list span') || e.target.closest('.day-selector span')) {
                savePlannerState();
            }
        });
        datePicker.addEventListener('change', () => {
            saveCurrentViewState();
            loadPlannerStateForDate(datePicker.value);
        });
        prevDayBtn.addEventListener('click', () => navigateDays(-1));
        nextDayBtn.addEventListener('click', () => navigateDays(1));
        monthSpans.forEach(span => span.addEventListener('click', () => handleHighlight(monthSpans, span)));
        daySelectorSpans.forEach(span => span.addEventListener('click', () => handleHighlight(daySelectorSpans, span)));
        plannerContainer.querySelectorAll('.mood').forEach(i => i.addEventListener('click', e => handleSelection(plannerContainer.querySelectorAll('.mood'), e.currentTarget)));
        plannerContainer.querySelectorAll('.weather').forEach(i => i.addEventListener('click', e => handleSelection(plannerContainer.querySelectorAll('.weather'), e.currentTarget)));
        plannerContainer.addEventListener('click', e => {
            if (e.target.closest('.list-circle')) handleListClick(e);
            if (e.target.closest('.water-unit')) handleWaterClick(e);
        });
        sleepSlider.addEventListener('input', () => sleepHoursDisplay.textContent = sleepSlider.value);
        
        // Habit Tracker Listeners
        habitTrackerContainer.addEventListener('input', () => { saveHabitState(); updateHabitStats(); });
        habitTrackerContainer.addEventListener('click', e => { if (e.target.matches('.habit-circle')) { e.target.classList.toggle('filled'); saveHabitState(); updateHabitStats(); } });
        habitMonthInput.addEventListener('change', () => {
             // Load data for the new month when user clicks away or presses Enter
             loadHabitState();
        });
        
        // Notes Page Listeners
        notesTitle.addEventListener('input', saveNotesPageState);
        notesArea.addEventListener('input', () => { 
            autoResizeTextarea.call(notesArea); 
            saveNotesPageState();
        });
        notesDayInput.addEventListener('input', saveNotesPageState);
        notesMonthInput.addEventListener('input', saveNotesPageState);
        notesDaySelectorSpans.forEach(span => {
            span.addEventListener('click', () => {
                handleHighlight(notesDaySelectorSpans, span);
                saveNotesPageState();
            });
        });
    }

    // --- Event Handlers & Helpers ---
    function autoResizeTextarea() {
        this.style.height = 'auto'; 
        this.style.height = this.scrollHeight + 'px';
    }

    function handleHighlight(items, clicked) { items.forEach(i => i.classList.remove('highlight')); clicked.classList.add('highlight'); }
    function handleSelection(items, clicked) { items.forEach(i => i.classList.remove('selected')); clicked.classList.add('selected'); }
    function handleListClick(e) { const circle = e.target.closest('.list-circle'); circle.classList.toggle('filled'); circle.nextElementSibling.classList.toggle('strikethrough'); }
    function handleWaterClick(e) { e.target.closest('.water-unit').classList.toggle('filled'); }
    function setCurrentDate() { datePicker.value = new Date().toISOString().substring(0, 10); }
    function navigateDays(direction) {
        saveCurrentViewState();
        const currentDate = new Date(datePicker.value);
        currentDate.setDate(currentDate.getDate() + direction);
        datePicker.value = currentDate.toISOString().substring(0, 10);
        datePicker.dispatchEvent(new Event('change', { bubbles: true }));
    }
    
    // --- Clear Functions ---
    function clearDailyPlannerContent() {
        plannerContainer.querySelectorAll('input[type="text"], textarea').forEach(el => el.value = '');
        plannerContainer.querySelectorAll('.highlight, .selected, .strikethrough').forEach(el => el.classList.remove('highlight', 'selected', 'strikethrough'));
        plannerContainer.querySelectorAll('.filled').forEach(el => el.classList.remove('filled'));
        sleepSlider.value = 8;
        sleepHoursDisplay.textContent = '8';
    }
    function clearHabitTracker() {
        habitTrackerContainer.querySelectorAll('.habit-name input').forEach(el => el.value = '');
        habitTrackerContainer.querySelectorAll('.filled').forEach(el => el.classList.remove('filled'));
    }
    function clearNotesPage() {
        notesTitle.value = '';
        notesArea.value = '';
        notesDayInput.value = '';
        notesMonthInput.value = '';
        notesDaySelectorSpans.forEach(span => span.classList.remove('highlight'));
        autoResizeTextarea.call(notesArea);
    }
    function clearCurrentView() {
        if (!plannerContainer.classList.contains('hidden')) {
            if (confirm('Are you sure you want to clear the Daily Planner?')) {
                const date = datePicker.value;
                if (appData.planner && appData.planner[date]) {
                    delete appData.planner[date];
                    saveData();
                }
                clearDailyPlannerContent();
            }
        } else if (!habitTrackerContainer.classList.contains('hidden')) {
            if (confirm('Are you sure you want to clear the Habit Tracker?')) {
                const month = habitMonthInput.value.trim() || 'default';
                if (appData.tracker && appData.tracker[month]) {
                    delete appData.tracker[month];
                    // Also clear the active month if it's the one being deleted
                    if (appData.tracker.activeMonth === month || appData.tracker.activeMonth === habitMonthInput.value.trim()) {
                        appData.tracker.activeMonth = '';
                        habitMonthInput.value = '';
                    }
                    saveData();
                }
                clearHabitTracker();
                updateHabitStats();
            }
        } else if (!notesPageContainer.classList.contains('hidden')) {
            if (confirm('Are you sure you want to clear the Notes Page?')) {
                appData.notes = {};
                saveData();
                clearNotesPage();
            }
        }
    }

    // --- Habit Stats Calculation ---
    function updateHabitStats() {
        let statsHtml = '<h3>Weekly Statistics</h3><div class="habit-stats-grid">';
        const weeks = habitTrackerContainer.querySelectorAll('.week-section');
        weeks.forEach((week, weekIndex) => {
            const habitInputs = week.querySelectorAll('.habit-name input');
            const circles = Array.from(week.querySelectorAll('.habit-circle'));
            habitInputs.forEach((input, habitIndex) => {
                if (input.value.trim() !== '') {
                    const habitName = input.value;
                    const habitCircles = circles.slice(habitIndex * 7, (habitIndex + 1) * 7);
                    const filledCount = habitCircles.filter(c => c.classList.contains('filled')).length;
                    const percentage = Math.round((filledCount / 7) * 100);
                    statsHtml += `<div class="habit-stat-item"><p class="stat-name">${habitName} (Week ${weekIndex + 1})</p><p class="stat-progress">${filledCount} / 7 days (${percentage}%)</p></div>`;
                }
            });
        });
        statsHtml += '</div>';
        if(habitStatsContainer) habitStatsContainer.innerHTML = statsHtml;
    }

    // --- Export Function ---
    function exportAsPNG() {
        let elementToExport; let filename = 'export.png';
        if (!plannerContainer.classList.contains('hidden')) { elementToExport = plannerContainer; filename = `daily-planner-${datePicker.value}.png`; } 
        else if (!habitTrackerContainer.classList.contains('hidden')) { elementToExport = habitTrackerContainer; filename = `habit-tracker-${habitMonthInput.value || 'export'}.png`; } 
        else { elementToExport = notesPageContainer; filename = 'notes-page.png'; }
        alert("Preparing PNG export...");
        html2canvas(elementToExport, {
            scale: 2.5, backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--planner-bg').trim(),
            onclone: (clonedDocument) => {
                clonedDocument.querySelectorAll('input[type="text"], textarea').forEach(input => {
                    const type = input.tagName.toLowerCase();
                    if (type === 'textarea' && input.id === 'notes-page-area') {
                         const div = clonedDocument.createElement('div');
                         div.innerText = input.value;
                         div.style.whiteSpace = 'pre-wrap';
                         div.style.height = '100%';
                         div.style.width = '100%';
                         input.parentNode.replaceChild(div, input);
                    } else if (input.classList.contains('list-input') || input.id === 'habit-month-input' || input.id === 'notes-title' || input.classList.contains('nutrition-item')) {
                        const div = clonedDocument.createElement('div'); 
                        div.innerText = input.value; 
                        div.className = input.className;
                        div.style.padding = input.style.padding;
                        div.style.minHeight = '18px'; // Ensure it has some height
                        input.parentNode.replaceChild(div, input);
                    }
                });
                const slider = clonedDocument.querySelector('#sleep-slider');
                if (slider) {
                    const percentage = (slider.value / slider.max) * 100; const replacementBar = clonedDocument.createElement('div'); replacementBar.className = 'slider-replacement'; const fillBar = clonedDocument.createElement('div'); fillBar.className = 'slider-fill'; fillBar.style.width = `${percentage}%`; replacementBar.appendChild(fillBar); slider.parentNode.replaceChild(replacementBar, slider);
                }
            }
        }).then(canvas => {
            const link = document.createElement('a'); link.download = filename; link.href = canvas.toDataURL('image/png'); link.click();
        });
    }

    // --- Run ---
    initialize();
});