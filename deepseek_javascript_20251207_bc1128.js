// Основные переменные и состояние приложения
class EnhancedCalendar {
    constructor() {
        this.currentDate = new Date();
        this.currentView = 'week';
        this.events = [];
        this.selectedEvent = null;
        this.settings = {
            theme: 'light',
            startWeekDay: 1, // 0 - воскресенье, 1 - понедельник
            timeFormat: '24',
            enableNotifications: true,
            defaultNotification: '30'
        };
        
        this.init();
    }
    
    init() {
        // Загрузка сохраненных данных
        this.loadData();
        
        // Установка обработчиков событий
        this.setupEventListeners();
        
        // Инициализация календаря
        this.renderCalendar();
        this.renderMiniCalendar();
        this.renderUpcomingEvents();
        
        // Применение темы
        this.applyTheme();
    }
    
    loadData() {
        // Загрузка событий из localStorage
        const savedEvents = localStorage.getItem('enhancedCalendarEvents');
        if (savedEvents) {
            this.events = JSON.parse(savedEvents).map(event => ({
                ...event,
                start: new Date(event.start),
                end: new Date(event.end)
            }));
        } else {
            // Создание демо-событий
            this.createDemoEvents();
        }
        
        // Загрузка настроек
        const savedSettings = localStorage.getItem('enhancedCalendarSettings');
        if (savedSettings) {
            this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
        }
    }
    
    saveData() {
        // Сохранение событий в localStorage
        localStorage.setItem('enhancedCalendarEvents', JSON.stringify(this.events));
        localStorage.setItem('enhancedCalendarSettings', JSON.stringify(this.settings));
    }
    
    createDemoEvents() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        this.events = [
            {
                id: '1',
                title: 'Встреча с командой',
                description: 'Еженедельная встреча для обсуждения прогресса проекта',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 11, 30),
                color: '#4285f4',
                category: 'Работа',
                location: 'Конференц-зал A',
                notifications: '30',
                allDay: false
            },
            {
                id: '2',
                title: 'Обед с клиентом',
                description: 'Обсуждение нового контракта',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 13, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 30),
                color: '#34a853',
                category: 'Работа',
                location: 'Ресторан "Времена года"',
                notifications: '60',
                allDay: false
            },
            {
                id: '3',
                title: 'Тренировка в спортзале',
                description: 'Силовая тренировка',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 18, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 19, 30),
                color: '#fbbc04',
                category: 'Спорт',
                location: 'Фитнес-клуб "Атлет"',
                notifications: '10',
                allDay: false
            },
            {
                id: '4',
                title: 'День рождения Марии',
                description: 'Купить подарок и торт',
                start: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 0, 0),
                end: new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate(), 23, 59),
                color: '#ea4335',
                category: 'Личное',
                location: 'Дома',
                notifications: '1440',
                allDay: true
            },
            {
                id: '5',
                title: 'Курсы английского',
                description: 'Урок по грамматике, тема: Present Perfect',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 17, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 18, 30),
                color: '#a142f4',
                category: 'Обучение',
                location: 'Онлайн',
                notifications: '30',
                allDay: false
            }
        ];
        
        this.saveData();
    }
    
    setupEventListeners() {
        // Навигация по датам
        document.getElementById('today-btn').addEventListener('click', () => {
            this.currentDate = new Date();
            this.renderCalendar();
            this.renderMiniCalendar();
        });
        
        document.getElementById('prev-btn').addEventListener('click', () => {
            this.navigate(-1);
        });
        
        document.getElementById('next-btn').addEventListener('click', () => {
            this.navigate(1);
        });
        
        // Переключение видов календаря
        document.getElementById('day-view').addEventListener('click', () => this.changeView('day'));
        document.getElementById('week-view').addEventListener('click', () => this.changeView('week'));
        document.getElementById('month-view').addEventListener('click', () => this.changeView('month'));
        document.getElementById('year-view').addEventListener('click', () => this.changeView('year'));
        
        // Кнопка создания события
        document.getElementById('add-event-btn').addEventListener('click', () => this.openEventModal());
        
        // Кнопка настроек
        document.getElementById('settings-btn').addEventListener('click', () => this.openSettingsModal());
        
        // Поиск событий
        document.getElementById('search-input').addEventListener('input', (e) => this.searchEvents(e.target.value));
        
        // Модальное окно события
        document.getElementById('cancel-event-btn').addEventListener('click', () => this.closeEventModal());
        document.getElementById('save-event-btn').addEventListener('click', () => this.saveEvent());
        document.getElementById('delete-event-btn').addEventListener('click', () => this.deleteEvent());
        
        // Выбор цвета события
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
                e.target.classList.add('selected');
                document.getElementById('event-color').value = e.target.dataset.color;
            });
        });
        
        // Чекбокс "Целый день"
        document.getElementById('event-all-day').addEventListener('change', (e) => {
            const startInput = document.getElementById('event-start-date');
            const endInput = document.getElementById('event-end-date');
            
            if (e.target.checked) {
                startInput.type = 'date';
                endInput.type = 'date';
            } else {
                startInput.type = 'datetime-local';
                endInput.type = 'datetime-local';
            }
        });
        
        // Модальное окно настроек
        document.getElementById('save-settings-btn').addEventListener('click', () => this.saveSettings());
        document.getElementById('export-data-btn').addEventListener('click', () => this.exportData());
        document.getElementById('import-data-btn').addEventListener('click', () => this.importData());
        
        // Закрытие модальных окон
        document.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
            });
        });
        
        // Закрытие модальных окон при клике вне их
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });
        
        // Обработка нажатия клавиши Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal').forEach(modal => modal.classList.remove('active'));
            }
        });
        
        // Перетаскивание событий (базовая реализация)
        this.setupDragAndDrop();
    }
    
    navigate(direction) {
        switch (this.currentView) {
            case 'day':
                this.currentDate.setDate(this.currentDate.getDate() + direction);
                break;
            case 'week':
                this.currentDate.setDate(this.currentDate.getDate() + (direction * 7));
                break;
            case 'month':
                this.currentDate.setMonth(this.currentDate.getMonth() + direction);
                break;
            case 'year':
                this.currentDate.setFullYear(this.currentDate.getFullYear() + direction);
                break;
        }
        
        this.renderCalendar();
        this.renderMiniCalendar();
    }
    
    changeView(view) {
        this.currentView = view;
        
        // Обновление активной кнопки
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${view}-view`).classList.add('active');
        
        this.renderCalendar();
    }
    
    renderCalendar() {
        // Обновление заголовка с текущей датой
        this.updateCurrentDateTitle();
        
        // Очистка календаря
        const daysHeader = document.querySelector('.days-header');
        const daysContainer = document.getElementById('days-container');
        const timeColumn = document.querySelector('.time-column:not(.calendar-header .time-column)');
        
        daysHeader.innerHTML = '';
        daysContainer.innerHTML = '';
        timeColumn.innerHTML = '';
        
        // Генерация календаря в зависимости от выбранного вида
        switch (this.currentView) {
            case 'day':
                this.renderDayView(daysHeader, daysContainer, timeColumn);
                break;
            case 'week':
                this.renderWeekView(daysHeader, daysContainer, timeColumn);
                break;
            case 'month':
                this.renderMonthView(daysHeader, daysContainer);
                break;
            case 'year':
                this.renderYearView(daysContainer);
                break;
        }
        
        // Отображение событий
        this.renderEvents();
    }
    
    renderDayView(daysHeader, daysContainer, timeColumn) {
        // Заголовок дня
        const dayName = this.currentDate.toLocaleDateString('ru-RU', { weekday: 'long' });
        const dayNumber = this.currentDate.getDate();
        const monthName = this.currentDate.toLocaleDateString('ru-RU', { month: 'long' });
        
        const dayHeader = document.createElement('div');
        dayHeader.className = `day-header ${this.isToday(this.currentDate) ? 'today' : ''}`;
        dayHeader.innerHTML = `
            <div>${dayName}</div>
            <div class="date">${dayNumber}</div>
            <div>${monthName}</div>
        `;
        daysHeader.appendChild(dayHeader);
        
        // Колонка дня
        const dayColumn = document.createElement('div');
        dayColumn.className = 'day-column';
        dayColumn.dataset.date = this.formatDate(this.currentDate);
        daysContainer.appendChild(dayColumn);
        
        // Временные метки
        for (let hour = 0; hour < 24; hour++) {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            timeSlot.innerHTML = `<span>${this.formatTime(hour, 0)}</span>`;
            timeColumn.appendChild(timeSlot);
            
            const hourSlot = document.createElement('div');
            hourSlot.className = 'hour-slot';
            hourSlot.dataset.hour = hour;
            dayColumn.appendChild(hourSlot);
        }
    }
    
    renderWeekView(daysHeader, daysContainer, timeColumn) {
        const startOfWeek = this.getStartOfWeek(this.currentDate);
        
        // Заголовки дней недели
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            
            const dayName = day.toLocaleDateString('ru-RU', { weekday: 'short' });
            const dayNumber = day.getDate();
            const monthName = day.toLocaleDateString('ru-RU', { month: 'short' });
            
            const dayHeader = document.createElement('div');
            dayHeader.className = `day-header ${this.isToday(day) ? 'today' : ''}`;
            dayHeader.innerHTML = `
                <div>${dayName}</div>
                <div class="date">${dayNumber}</div>
                <div>${monthName}</div>
            `;
            daysHeader.appendChild(dayHeader);
            
            // Колонка дня
            const dayColumn = document.createElement('div');
            dayColumn.className = 'day-column';
            dayColumn.dataset.date = this.formatDate(day);
            daysContainer.appendChild(dayColumn);
            
            // Часовые слоты
            for (let hour = 0; hour < 24; hour++) {
                const hourSlot = document.createElement('div');
                hourSlot.className = 'hour-slot';
                hourSlot.dataset.hour = hour;
                dayColumn.appendChild(hourSlot);
            }
        }
        
        // Временные метки
        for (let hour = 0; hour < 24; hour++) {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            timeSlot.innerHTML = `<span>${this.formatTime(hour, 0)}</span>`;
            timeColumn.appendChild(timeSlot);
        }
    }
    
    renderMonthView(daysHeader, daysContainer) {
        // Для вида "Месяц" не показываем временные метки
        document.querySelector('.calendar-header .time-label').textContent = '';
        
        // Получаем первый день месяца и день начала недели
        const firstDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        const startOfWeek = this.getStartOfWeek(firstDayOfMonth);
        
        // Заголовки дней недели
        const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        if (this.settings.startWeekDay === 0) {
            dayNames.unshift('Вс');
            dayNames.pop();
        }
        
        dayNames.forEach(dayName => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'day-header';
            dayHeader.innerHTML = `<div>${dayName}</div>`;
            daysHeader.appendChild(dayHeader);
        });
        
        // Создаем контейнер для дней месяца
        daysContainer.classList.add('month-view');
        daysContainer.style.display = 'grid';
        daysContainer.style.gridTemplateColumns = 'repeat(7, 1fr)';
        daysContainer.style.gridAutoRows = 'minmax(100px, auto)';
        
        // Добавляем пустые ячейки для дней предыдущего месяца
        const firstDayWeekday = firstDayOfMonth.getDay();
        const offset = this.settings.startWeekDay === 0 ? firstDayWeekday : (firstDayWeekday === 0 ? 6 : firstDayWeekday - 1);
        
        for (let i = 0; i < offset; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'day-column month-day other-month';
            daysContainer.appendChild(emptyDay);
        }
        
        // Добавляем дни текущего месяца
        const lastDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        const daysInMonth = lastDayOfMonth.getDate();
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dayDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), day);
            const dayColumn = document.createElement('div');
            dayColumn.className = `day-column month-day ${this.isToday(dayDate) ? 'today' : ''}`;
            dayColumn.dataset.date = this.formatDate(dayDate);
            
            // Заголовок дня
            const dayHeader = document.createElement('div');
            dayHeader.className = 'month-day-header';
            dayHeader.textContent = day;
            dayColumn.appendChild(dayHeader);
            
            // Контейнер для событий дня
            const eventsContainer = document.createElement('div');
            eventsContainer.className = 'month-day-events';
            dayColumn.appendChild(eventsContainer);
            
            dayColumn.addEventListener('click', () => {
                this.currentDate = dayDate;
                this.changeView('day');
            });
            
            daysContainer.appendChild(dayColumn);
        }
    }
    
    renderYearView(daysContainer) {
        // Упрощенная версия годового вида
        daysContainer.innerHTML = '<div class="year-view-placeholder"><h3>Годовой вид</h3><p>Здесь будет отображен календарь на весь год с возможностью быстрой навигации по месяцам.</p></div>';
    }
    
    renderEvents() {
        if (this.currentView === 'month') {
            this.renderMonthEvents();
        } else {
            this.renderDayWeekEvents();
        }
    }
    
    renderDayWeekEvents() {
        const dayColumns = document.querySelectorAll('.day-column:not(.month-day)');
        
        // Очищаем существующие события
        document.querySelectorAll('.calendar-event').forEach(event => event.remove());
        
        // Для каждого события определяем, в какие дни и временные слоты оно попадает
        this.events.forEach(event => {
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);
            
            // Для событий на весь день
            if (event.allDay) {
                this.renderAllDayEvent(event);
                return;
            }
            
            // Для обычных событий
            dayColumns.forEach(dayColumn => {
                const columnDateStr = dayColumn.dataset.date;
                const columnDate = this.parseDate(columnDateStr);
                
                // Проверяем, попадает ли событие на этот день
                if (eventStart <= columnDate && eventEnd >= columnDate) {
                    this.renderTimedEvent(event, dayColumn);
                }
            });
        });
    }
    
    renderTimedEvent(event, dayColumn) {
        const eventStart = new Date(event.start);
        const eventEnd = new Date(event.end);
        const columnDate = this.parseDate(dayColumn.dataset.date);
        
        // Вычисляем положение события в колонке дня
        const startHour = eventStart.getHours();
        const startMinute = eventStart.getMinutes();
        const endHour = eventEnd.getHours();
        const endMinute = eventEnd.getMinutes();
        
        // Если событие начинается и заканчивается в один день
        if (eventStart.toDateString() === eventEnd.toDateString()) {
            const top = (startHour * 60 + startMinute) * (60 / 60); // 60px за час
            const height = ((endHour * 60 + endMinute) - (startHour * 60 + startMinute)) * (60 / 60);
            
            if (height > 0) {
                this.createEventElement(event, dayColumn, top, height);
            }
        } else {
            // Событие на несколько дней
            if (eventStart.toDateString() === columnDate.toDateString()) {
                // Первый день события
                const top = (startHour * 60 + startMinute) * (60 / 60);
                const height = (24 * 60 - (startHour * 60 + startMinute)) * (60 / 60);
                this.createEventElement(event, dayColumn, top, height, true);
            } else if (eventEnd.toDateString() === columnDate.toDateString()) {
                // Последний день события
                const height = (endHour * 60 + endMinute) * (60 / 60);
                this.createEventElement(event, dayColumn, 0, height, false, true);
            } else {
                // Промежуточные дни
                this.createEventElement(event, dayColumn, 0, 24 * 60 * (60 / 60), false, false, true);
            }
        }
    }
    
    createEventElement(event, dayColumn, top, height, isFirstDay = false, isLastDay = false, isMiddleDay = false) {
        const eventElement = document.createElement('div');
        eventElement.className = 'calendar-event';
        eventElement.dataset.eventId = event.id;
        
        // Определяем цвет события
        const colorClass = this.getColorClass(event.color);
        eventElement.classList.add(colorClass);
        
        // Настройка внешнего вида в зависимости от позиции
        let title = event.title;
        if (isMiddleDay) {
            title = '• ' + title;
        }
        
        eventElement.innerHTML = `
            <div class="event-title">${title}</div>
            <div class="event-time">${this.formatEventTime(event, isFirstDay, isLastDay)}</div>
        `;
        
        // Позиционирование
        eventElement.style.top = `${top}px`;
        eventElement.style.height = `${height}px`;
        
        // Обработчик клика
        eventElement.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openEventModal(event);
        });
        
        dayColumn.appendChild(eventElement);
    }
    
    renderAllDayEvent(event) {
        // Для событий на весь день
        const eventElement = document.createElement('div');
        eventElement.className = 'calendar-event all-day-event';
        eventElement.dataset.eventId = event.id;
        
        // Определяем цвет события
        const colorClass = this.getColorClass(event.color);
        eventElement.classList.add(colorClass);
        
        eventElement.innerHTML = `
            <div class="event-title">${event.title}</div>
        `;
        
        // Для вида "месяц" события на весь день отображаются внутри дня
        if (this.currentView === 'month') {
            // Находим все дни, на которые приходится событие
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);
            
            const dayColumns = document.querySelectorAll('.day-column.month-day');
            dayColumns.forEach(dayColumn => {
                const columnDate = this.parseDate(dayColumn.dataset.date);
                
                if (eventStart <= columnDate && eventEnd >= columnDate) {
                    const eventsContainer = dayColumn.querySelector('.month-day-events');
                    if (eventsContainer) {
                        const eventClone = eventElement.cloneNode(true);
                        eventClone.classList.add('month-event');
                        eventsContainer.appendChild(eventClone);
                    }
                }
            });
        } else {
            // Для других видов - создаем отдельную строку для событий на весь день
            // (в данной реализации упрощено)
        }
    }
    
    renderMonthEvents() {
        // Для вида "месяц" отображаем только первые несколько событий в каждом дне
        const dayColumns = document.querySelectorAll('.day-column.month-day');
        
        dayColumns.forEach(dayColumn => {
            const columnDateStr = dayColumn.dataset.date;
            if (!columnDateStr) return;
            
            const columnDate = this.parseDate(columnDateStr);
            const eventsContainer = dayColumn.querySelector('.month-day-events');
            if (!eventsContainer) return;
            
            // Очищаем контейнер
            eventsContainer.innerHTML = '';
            
            // Находим события на этот день
            const dayEvents = this.events.filter(event => {
                const eventStart = new Date(event.start);
                const eventEnd = new Date(event.end);
                return eventStart <= columnDate && eventEnd >= columnDate;
            });
            
            // Ограничиваем количество отображаемых событий
            const eventsToShow = dayEvents.slice(0, 3);
            
            eventsToShow.forEach(event => {
                const eventElement = document.createElement('div');
                eventElement.className = 'calendar-event month-event';
                eventElement.dataset.eventId = event.id;
                
                // Определяем цвет события
                const colorClass = this.getColorClass(event.color);
                eventElement.classList.add(colorClass);
                
                eventElement.innerHTML = `
                    <div class="event-title">${event.title}</div>
                `;
                
                eventElement.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.openEventModal(event);
                });
                
                eventsContainer.appendChild(eventElement);
            });
            
            // Показываем количество дополнительных событий
            if (dayEvents.length > 3) {
                const moreEvents = document.createElement('div');
                moreEvents.className = 'more-events';
                moreEvents.textContent = `+${dayEvents.length - 3} еще`;
                moreEvents.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.currentDate = columnDate;
                    this.changeView('day');
                });
                eventsContainer.appendChild(moreEvents);
            }
        });
    }
    
    renderMiniCalendar() {
        const miniCalendar = document.getElementById('mini-calendar');
        miniCalendar.innerHTML = '';
        
        // Заголовок мини-календаря
        const header = document.createElement('div');
        header.className = 'mini-calendar-header';
        const monthYear = this.currentDate.toLocaleDateString('ru-RU', { month: 'short', year: 'numeric' });
        header.innerHTML = `
            <button class="nav-btn mini-prev"><i class="fas fa-chevron-left"></i></button>
            <span>${monthYear}</span>
            <button class="nav-btn mini-next"><i class="fas fa-chevron-right"></i></button>
        `;
        miniCalendar.appendChild(header);
        
        // Дни недели
        const dayNames = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
        if (this.settings.startWeekDay === 0) {
            dayNames.unshift('Вс');
            dayNames.pop();
        }
        
        dayNames.forEach(dayName => {
            const dayNameElement = document.createElement('div');
            dayNameElement.className = 'mini-day-name';
            dayNameElement.textContent = dayName;
            miniCalendar.appendChild(dayNameElement);
        });
        
        // Дни месяца
        const firstDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        const lastDayOfMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        
        const firstDayWeekday = firstDayOfMonth.getDay();
        const offset = this.settings.startWeekDay === 0 ? firstDayWeekday : (firstDayWeekday === 0 ? 6 : firstDayWeekday - 1);
        
        // Дни предыдущего месяца
        const prevMonthLastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 0).getDate();
        for (let i = offset - 1; i >= 0; i--) {
            const dayElement = document.createElement('div');
            dayElement.className = 'mini-day other-month';
            dayElement.textContent = prevMonthLastDay - i;
            miniCalendar.appendChild(dayElement);
        }
        
        // Дни текущего месяца
        for (let day = 1; day <= lastDayOfMonth.getDate(); day++) {
            const dayDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), day);
            const dayElement = document.createElement('div');
            dayElement.className = 'mini-day';
            
            if (this.isToday(dayDate)) {
                dayElement.classList.add('today');
            }
            
            if (dayDate.toDateString() === this.currentDate.toDateString()) {
                dayElement.classList.add('selected');
            }
            
            dayElement.textContent = day;
            dayElement.dataset.date = this.formatDate(dayDate);
            
            dayElement.addEventListener('click', () => {
                this.currentDate = dayDate;
                this.renderCalendar();
                this.renderMiniCalendar();
            });
            
            miniCalendar.appendChild(dayElement);
        }
        
        // Дни следующего месяца
        const totalCells = 42; // 6 недель * 7 дней
        const daysSoFar = offset + lastDayOfMonth.getDate();
        const nextMonthDays = totalCells - daysSoFar;
        
        for (let day = 1; day <= nextMonthDays; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'mini-day other-month';
            dayElement.textContent = day;
            miniCalendar.appendChild(dayElement);
        }
        
        // Обработчики навигации для мини-календаря
        miniCalendar.querySelector('.mini-prev').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
            this.renderMiniCalendar();
        });
        
        miniCalendar.querySelector('.mini-next').addEventListener('click', () => {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
            this.renderMiniCalendar();
        });
    }
    
    renderUpcomingEvents() {
        const upcomingEventsContainer = document.getElementById('upcoming-events');
        upcomingEventsContainer.innerHTML = '';
        
        // Получаем ближайшие события (на 7 дней вперед)
        const today = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        const upcomingEvents = this.events
            .filter(event => {
                const eventStart = new Date(event.start);
                return eventStart >= today && eventStart <= nextWeek;
            })
            .sort((a, b) => new Date(a.start) - new Date(b.start))
            .slice(0, 5); // Ограничиваем 5 событиями
        
        if (upcomingEvents.length === 0) {
            upcomingEventsContainer.innerHTML = '<div class="empty-state">Нет предстоящих событий</div>';
            return;
        }
        
        upcomingEvents.forEach(event => {
            const eventElement = document.createElement('div');
            eventElement.className = 'upcoming-event';
            eventElement.style.borderLeftColor = event.color;
            eventElement.dataset.eventId = event.id;
            
            const eventDate = new Date(event.start);
            const timeString = event.allDay ? 'Весь день' : this.formatTime(eventDate.getHours(), eventDate.getMinutes());
            
            eventElement.innerHTML = `
                <div class="upcoming-event-title">${event.title}</div>
                <div class="upcoming-event-time">${this.formatDate(eventDate, true)} • ${timeString}</div>
            `;
            
            eventElement.addEventListener('click', () => {
                this.openEventModal(event);
            });
            
            upcomingEventsContainer.appendChild(eventElement);
        });
    }
    
    openEventModal(event = null) {
        this.selectedEvent = event;
        const modal = document.getElementById('event-modal');
        const form = document.getElementById('event-form');
        const deleteBtn = document.getElementById('delete-event-btn');
        
        // Сбрасываем форму
        form.reset();
        
        if (event) {
            // Редактирование существующего события
            modal.querySelector('h3').textContent = 'Редактирование события';
            document.getElementById('event-title').value = event.title;
            document.getElementById('event-description').value = event.description || '';
            document.getElementById('event-start-date').value = this.formatDateTimeForInput(event.start);
            document.getElementById('event-end-date').value = this.formatDateTimeForInput(event.end);
            document.getElementById('event-color').value = event.color;
            document.getElementById('event-all-day').checked = event.allDay || false;
            document.getElementById('event-location').value = event.location || '';
            document.getElementById('event-notifications').value = event.notifications || 'none';
            
            // Выбираем соответствующий цвет
            document.querySelectorAll('.color-option').forEach(option => {
                option.classList.toggle('selected', option.dataset.color === event.color);
            });
            
            deleteBtn.style.display = 'block';
        } else {
            // Создание нового события
            modal.querySelector('h3').textContent = 'Новое событие';
            
            // Устанавливаем время по умолчанию (следующий час)
            const now = new Date();
            const defaultStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0);
            const defaultEnd = new Date(defaultStart.getTime() + 60 * 60 * 1000); // +1 час
            
            document.getElementById('event-start-date').value = this.formatDateTimeForInput(defaultStart);
            document.getElementById('event-end-date').value = this.formatDateTimeForInput(defaultEnd);
            
            deleteBtn.style.display = 'none';
        }
        
        // Обновляем тип полей ввода даты в зависимости от чекбокса "Целый день"
        const allDayCheckbox = document.getElementById('event-all-day');
        const startInput = document.getElementById('event-start-date');
        const endInput = document.getElementById('event-end-date');
        
        if (allDayCheckbox.checked) {
            startInput.type = 'date';
            endInput.type = 'date';
        } else {
            startInput.type = 'datetime-local';
            endInput.type = 'datetime-local';
        }
        
        modal.classList.add('active');
    }
    
    closeEventModal() {
        document.getElementById('event-modal').classList.remove('active');
        this.selectedEvent = null;
    }
    
    saveEvent() {
        const form = document.getElementById('event-form');
        const title = document.getElementById('event-title').value.trim();
        const description = document.getElementById('event-description').value.trim();
        const start = document.getElementById('event-start-date').value;
        const end = document.getElementById('event-end-date').value;
        const color = document.getElementById('event-color').value;
        const allDay = document.getElementById('event-all-day').checked;
        const location = document.getElementById('event-location').value.trim();
        const notifications = document.getElementById('event-notifications').value;
        
        if (!title) {
            this.showNotification('Введите название события', 'error');
            return;
        }
        
        if (!start || !end) {
            this.showNotification('Укажите дату начала и окончания', 'error');
            return;
        }
        
        let startDate, endDate;
        
        if (allDay) {
            startDate = new Date(start);
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(end);
            endDate.setHours(23, 59, 59, 999);
        } else {
            startDate = new Date(start);
            endDate = new Date(end);
        }
        
        if (endDate <= startDate) {
            this.showNotification('Дата окончания должна быть позже даты начала', 'error');
            return;
        }
        
        const eventData = {
            id: this.selectedEvent ? this.selectedEvent.id : this.generateId(),
            title,
            description,
            start: startDate,
            end: endDate,
            color,
            category: this.getCategoryByColor(color),
            location,
            notifications,
            allDay
        };
        
        if (this.selectedEvent) {
            // Обновление существующего события
            const index = this.events.findIndex(e => e.id === this.selectedEvent.id);
            if (index !== -1) {
                this.events[index] = eventData;
            }
        } else {
            // Добавление нового события
            this.events.push(eventData);
        }
        
        this.saveData();
        this.renderCalendar();
        this.renderUpcomingEvents();
        this.closeEventModal();
        
        this.showNotification(
            `Событие "${title}" ${this.selectedEvent ? 'обновлено' : 'создано'}`,
            'success'
        );
    }
    
    deleteEvent() {
        if (!this.selectedEvent) return;
        
        if (confirm(`Удалить событие "${this.selectedEvent.title}"?`)) {
            this.events = this.events.filter(e => e.id !== this.selectedEvent.id);
            this.saveData();
            this.renderCalendar();
            this.renderUpcomingEvents();
            this.closeEventModal();
            
            this.showNotification(`Событие "${this.selectedEvent.title}" удалено`, 'success');
        }
    }
    
    openSettingsModal() {
        const modal = document.getElementById('settings-modal');
        
        // Заполняем форму текущими настройками
        document.getElementById('theme-select').value = this.settings.theme;
        document.getElementById('start-week-day').value = this.settings.startWeekDay;
        document.getElementById('time-format').value = this.settings.timeFormat;
        document.getElementById('enable-notifications').checked = this.settings.enableNotifications;
        document.getElementById('default-notification').value = this.settings.defaultNotification;
        
        modal.classList.add('active');
    }
    
    saveSettings() {
        this.settings.theme = document.getElementById('theme-select').value;
        this.settings.startWeekDay = parseInt(document.getElementById('start-week-day').value);
        this.settings.timeFormat = document.getElementById('time-format').value;
        this.settings.enableNotifications = document.getElementById('enable-notifications').checked;
        this.settings.defaultNotification = document.getElementById('default-notification').value;
        
        this.saveData();
        this.applyTheme();
        this.renderCalendar();
        this.renderMiniCalendar();
        
        document.getElementById('settings-modal').classList.remove('active');
        this.showNotification('Настройки сохранены', 'success');
    }
    
    applyTheme() {
        if (this.settings.theme === 'auto') {
            // Автоматическое определение темы на основе системных настроек
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            if (prefersDark) {
                document.body.classList.add('dark-theme');
            } else {
                document.body.classList.remove('dark-theme');
            }
        } else if (this.settings.theme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }
    
    searchEvents(query) {
        if (!query.trim()) {
            this.renderCalendar();
            return;
        }
        
        const searchTerm = query.toLowerCase();
        const filteredEvents = this.events.filter(event => 
            event.title.toLowerCase().includes(searchTerm) ||
            (event.description && event.description.toLowerCase().includes(searchTerm)) ||
            (event.location && event.location.toLowerCase().includes(searchTerm))
        );
        
        // В данной реализации просто подсвечиваем найденные события
        document.querySelectorAll('.calendar-event').forEach(eventElement => {
            const eventId = eventElement.dataset.eventId;
            const event = this.events.find(e => e.id === eventId);
            
            if (event && filteredEvents.some(fe => fe.id === eventId)) {
                eventElement.style.boxShadow = '0 0 0 2px var(--primary-color)';
            } else {
                eventElement.style.boxShadow = '';
            }
        });
    }
    
    exportData() {
        const data = {
            events: this.events,
            settings: this.settings,
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `enhanced-calendar-backup-${new Date().toISOString().slice(0, 10)}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        this.showNotification('Данные экспортированы', 'success');
    }
    
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = e => {
            const file = e.target.files[0];
            const reader = new FileReader();
            
            reader.onload = event => {
                try {
                    const data = JSON.parse(event.target.result);
                    
                    if (data.events && data.settings) {
                        // Восстанавливаем даты
                        data.events = data.events.map(event => ({
                            ...event,
                            start: new Date(event.start),
                            end: new Date(event.end)
                        }));
                        
                        this.events = data.events;
                        this.settings = { ...this.settings, ...data.settings };
                        
                        this.saveData();
                        this.applyTheme();
                        this.renderCalendar();
                        this.renderMiniCalendar();
                        this.renderUpcomingEvents();
                        
                        this.showNotification('Данные импортированы', 'success');
                    } else {
                        this.showNotification('Неверный формат файла', 'error');
                    }
                } catch (error) {
                    this.showNotification('Ошибка при импорте данных', 'error');
                }
            };
            
            reader.readAsText(file);
        };
        
        input.click();
    }
    
    setupDragAndDrop() {
        // Базовая реализация перетаскивания событий
        let draggedEvent = null;
        
        document.addEventListener('mousedown', (e) => {
            const eventElement = e.target.closest('.calendar-event');
            if (eventElement) {
                draggedEvent = {
                    element: eventElement,
                    id: eventElement.dataset.eventId,
                    offsetX: e.clientX - eventElement.getBoundingClientRect().left,
                    offsetY: e.clientY - eventElement.getBoundingClientRect().top
                };
                
                eventElement.style.opacity = '0.7';
                eventElement.style.zIndex = '1000';
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!draggedEvent) return;
            
            e.preventDefault();
            draggedEvent.element.style.position = 'fixed';
            draggedEvent.element.style.left = (e.clientX - draggedEvent.offsetX) + 'px';
            draggedEvent.element.style.top = (e.clientY - draggedEvent.offsetY) + 'px';
        });
        
        document.addEventListener('mouseup', (e) => {
            if (!draggedEvent) return;
            
            // Восстанавливаем стили
            draggedEvent.element.style.opacity = '';
            draggedEvent.element.style.position = '';
            draggedEvent.element.style.left = '';
            draggedEvent.element.style.top = '';
            draggedEvent.element.style.zIndex = '';
            
            // Определяем, куда было перенесено событие
            const dayColumns = document.querySelectorAll('.day-column');
            let targetColumn = null;
            
            for (const column of dayColumns) {
                const rect = column.getBoundingClientRect();
                if (e.clientX >= rect.left && e.clientX <= rect.right &&
                    e.clientY >= rect.top && e.clientY <= rect.bottom) {
                    targetColumn = column;
                    break;
                }
            }
            
            if (targetColumn) {
                const event = this.events.find(e => e.id === draggedEvent.id);
                if (event) {
                    // Простая логика перемещения: сдвигаем событие на новый день
                    const columnDate = this.parseDate(targetColumn.dataset.date);
                    const eventStart = new Date(event.start);
                    const eventEnd = new Date(event.end);
                    
                    const dayDiff = Math.round((columnDate - eventStart) / (1000 * 60 * 60 * 24));
                    
                    eventStart.setDate(eventStart.getDate() + dayDiff);
                    eventEnd.setDate(eventEnd.getDate() + dayDiff);
                    
                    event.start = eventStart;
                    event.end = eventEnd;
                    
                    this.saveData();
                    this.renderCalendar();
                    
                    this.showNotification(`Событие "${event.title}" перемещено`, 'info');
                }
            }
            
            draggedEvent = null;
        });
    }
    
    showNotification(message, type = 'info') {
        const container = document.getElementById('notification-container');
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            info: 'fas fa-info-circle',
            success: 'fas fa-check-circle',
            warning: 'fas fa-exclamation-triangle',
            error: 'fas fa-exclamation-circle'
        };
        
        notification.innerHTML = `
            <i class="${icons[type]}"></i>
            <div class="notification-content">
                <div class="notification-title">${type === 'info' ? 'Информация' : type === 'success' ? 'Успешно' : type === 'warning' ? 'Внимание' : 'Ошибка'}</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        `;
        
        container.appendChild(notification);
        
        // Автоматическое удаление уведомления через 5 секунд
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 5000);
        
        // Закрытие по клику
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        });
    }
    
    // Вспомогательные методы
    updateCurrentDateTitle() {
        const currentDateElement = document.getElementById('current-date');
        let title = '';
        
        switch (this.currentView) {
            case 'day':
                title = this.currentDate.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
                break;
            case 'week':
                const startOfWeek = this.getStartOfWeek(this.currentDate);
                const endOfWeek = new Date(startOfWeek);
                endOfWeek.setDate(endOfWeek.getDate() + 6);
                
                if (startOfWeek.getMonth() === endOfWeek.getMonth()) {
                    title = `${startOfWeek.toLocaleDateString('ru-RU', { month: 'long' })} ${startOfWeek.getDate()} - ${endOfWeek.getDate()}, ${startOfWeek.getFullYear()}`;
                } else {
                    title = `${startOfWeek.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} - ${endOfWeek.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}, ${startOfWeek.getFullYear()}`;
                }
                break;
            case 'month':
                title = this.currentDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
                break;
            case 'year':
                title = this.currentDate.getFullYear();
                break;
        }
        
        currentDateElement.textContent = title;
    }
    
    getStartOfWeek(date) {
        const start = new Date(date);
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : this.settings.startWeekDay);
        start.setDate(diff);
        start.setHours(0, 0, 0, 0);
        return start;
    }
    
    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }
    
    formatDate(date, withWeekday = false) {
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        if (withWeekday) {
            options.weekday = 'short';
        }
        return date.toLocaleDateString('ru-RU', options);
    }
    
    parseDate(dateStr) {
        const parts = dateStr.split('.');
        return new Date(parts[2], parts[1] - 1, parts[0]);
    }
    
    formatTime(hours, minutes) {
        if (this.settings.timeFormat === '12') {
            const period = hours >= 12 ? 'PM' : 'AM';
            const hour12 = hours % 12 || 12;
            return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
        } else {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
    }
    
    formatDateTimeForInput(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const day = d.getDate().toString().padStart(2, '0');
        const hours = d.getHours().toString().padStart(2, '0');
        const minutes = d.getMinutes().toString().padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }
    
    formatEventTime(event, isFirstDay = false, isLastDay = false) {
        const start = new Date(event.start);
        const end = new Date(event.end);
        
        if (event.allDay) {
            return 'Весь день';
        }
        
        if (isFirstDay) {
            return `${this.formatTime(start.getHours(), start.getMinutes())} - ...`;
        } else if (isLastDay) {
            return `... - ${this.formatTime(end.getHours(), end.getMinutes())}`;
        } else {
            return `${this.formatTime(start.getHours(), start.getMinutes())} - ${this.formatTime(end.getHours(), end.getMinutes())}`;
        }
    }
    
    getColorClass(color) {
        const colorMap = {
            '#4285f4': 'event-blue',
            '#ea4335': 'event-red',
            '#34a853': 'event-green',
            '#fbbc04': 'event-yellow',
            '#a142f4': 'event-purple',
            '#ff6d01': 'event-orange'
        };
        
        return colorMap[color] || 'event-blue';
    }
    
    getCategoryByColor(color) {
        const colorMap = {
            '#4285f4': 'Работа',
            '#ea4335': 'Личное',
            '#34a853': 'Здоровье',
            '#fbbc04': 'Спорт',
            '#a142f4': 'Обучение',
            '#ff6d01': 'Другое'
        };
        
        return colorMap[color] || 'Работа';
    }
    
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}

// Инициализация календаря при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.calendar = new EnhancedCalendar();
});