// Инициализация Telegram Web App
let tg = window.Telegram.WebApp;
let currentCarId = null;
let selectedWork = null;

// Инициализация приложения
tg.expand();
tg.ready();

// Данные (в реальном приложении будут приходить с сервера)
let cars = [
    {
        id: 1,
        brand: "Toyota",
        model: "Camry",
        year: 2020,
        vin: "JTDKBRFU904567890",
        licensePlate: "A123BC",
        image: "https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=Toyota+Camry",
        works: [
            {
                id: 1,
                name: "Замена масла",
                master: "Иван Петров",
                price: 5000,
                comment: "Использовано синтетическое масло 5W-30",
                date: "2024-01-15"
            },
            {
                id: 2,
                name: "Замена тормозных колодок",
                master: "Алексей Сидоров",
                price: 12000,
                comment: "Установлены оригинальные колодки",
                date: "2024-01-10"
            }
        ]
    },
    {
        id: 2,
        brand: "BMW",
        model: "X5",
        year: 2019,
        vin: "WBAFR9C50BC123456",
        licensePlate: "B789DE",
        image: "https://via.placeholder.com/300x200/2196F3/FFFFFF?text=BMW+X5",
        works: [
            {
                id: 3,
                name: "Диагностика двигателя",
                master: "Сергей Иванов",
                price: 8000,
                comment: "Обнаружена неисправность в системе зажигания",
                date: "2024-01-12"
            }
        ]
    }
];

let availableWorks = [
    { id: 1, name: "Замена масла", price: 5000 },
    { id: 2, name: "Замена тормозных колодок", price: 12000 },
    { id: 3, name: "Диагностика двигателя", price: 8000 },
    { id: 4, name: "Замена фильтров", price: 3000 },
    { id: 5, name: "Ремонт ходовой части", price: 20000 },
    { id: 6, name: "Замена аккумулятора", price: 7000 }
];

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', function() {
    updateUserInfo();
    loadCars();
    
    // Проверяем, если пользователь админ
    if (isAdmin()) {
        showAdminLink();
    }
});

// Обновление информации о пользователе
function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    const user = tg.initDataUnsafe.user;
    
    if (user) {
        userInfo.innerHTML = `
            👤 ${user.first_name || ''} ${user.last_name || ''}
            ${user.username ? `<br><small>@${user.username}</small>` : ''}
        `;
    }
}

// Проверка прав администратора
function isAdmin() {
    // В реальном приложении проверка должна быть на сервере
    // Здесь для примера проверяем по username
    const user = tg.initDataUnsafe.user;
    const adminUsernames = ['admin', 'superuser', 'manager']; // Пример списка администраторов
    return user && adminUsernames.includes(user.username);
}

// Показать ссылку на админ-панель
function showAdminLink() {
    const header = document.querySelector('.header');
    const adminLink = document.createElement('a');
    adminLink.href = 'admin.html';
    adminLink.className = 'admin-link';
    adminLink.innerHTML = '⚙️ Админ';
    adminLink.style.cssText = `
        margin-left: 10px;
        color: var(--tg-theme-button-color);
        text-decoration: none;
        font-size: 14px;
    `;
    header.appendChild(adminLink);
}

// Загрузка списка автомобилей
function loadCars() {
    const carsList = document.getElementById('carsList');
    
    if (cars.length === 0) {
        carsList.innerHTML = '<div class="loading">Нет автомобилей в сервисе</div>';
        return;
    }
    
    carsList.innerHTML = '';
    
    cars.forEach(car => {
        const carElement = document.createElement('div');
        carElement.className = 'car-item';
        carElement.onclick = () => showCarDetails(car.id);
        
        carElement.innerHTML = `
            <img src="${car.image}" alt="${car.brand} ${car.model}" class="car-image" onerror="this.src='https://via.placeholder.com/300x200/CCCCCC/666666?text=No+Image'">
            <div class="car-info">
                <div class="car-model">${car.brand} ${car.model} (${car.year})</div>
                <div class="car-vin">VIN: ${car.vin}</div>
                <div class="car-plate">Гос. номер: ${car.licensePlate}</div>
                <div class="car-works">Работ: ${car.works.length}</div>
            </div>
        `;
        
        carsList.appendChild(carElement);
    });
}

// Показать детали автомобиля
function showCarDetails(carId) {
    const car = cars.find(c => c.id == carId);
    if (!car) return;
    
    currentCarId = carId;
    
    // Скрываем список, показываем детали
    document.querySelector('.cars-section').style.display = 'none';
    document.getElementById('carDetails').style.display = 'block';
    
    // Формируем содержимое карточки
    const detailsContent = document.getElementById('carDetailsContent');
    
    // Рассчитываем общую стоимость работ
    const totalCost = car.works.reduce((sum, work) => sum + work.price, 0);
    
    detailsContent.innerHTML = `
        <div class="car-details-card">
            <div class="detail-header" style="text-align: center; margin-bottom: 20px;">
                <img src="${car.image}" alt="${car.brand} ${car.model}" style="width: 100%; max-height: 200px; object-fit: cover; border-radius: 12px; margin-bottom: 15px;" onerror="this.src='https://via.placeholder.com/300x200/CCCCCC/666666?text=No+Image'">
                <h2 style="margin-bottom: 5px;">${car.brand} ${car.model}</h2>
                <div style="color: var(--tg-theme-hint-color);">${car.year} год</div>
            </div>
            
            <div class="detail-row">
                <div class="detail-label">VIN:</div>
                <div class="detail-value">${car.vin}</div>
            </div>
            
            <div class="detail-row">
                <div class="detail-label">Гос. номер:</div>
                <div class="detail-value">${car.licensePlate}</div>
            </div>
            
            <div class="detail-row">
                <div class="detail-label">Всего работ:</div>
                <div class="detail-value">${car.works.length}</div>
            </div>
            
            <div class="detail-row">
                <div class="detail-label">Общая стоимость:</div>
                <div class="detail-value" style="color: var(--tg-theme-button-color); font-weight: bold;">${totalCost.toLocaleString()} ₽</div>
            </div>
            
            <div class="works-section">
                <div class="works-header">
                    <h3>Выполненные работы</h3>
                    <button class="add-work-btn" onclick="showWorkModal()">+ Добавить работу</button>
                </div>
                
                <div class="works-list" id="worksList">
                    ${car.works.map(work => `
                        <div class="work-item">
                            <div class="work-header">
                                <div class="work-name">${work.name}</div>
                                <div class="work-price">${work.price.toLocaleString()} ₽</div>
                            </div>
                            <div class="work-master">Мастер: ${work.master}</div>
                            <div class="work-date">Дата: ${work.date}</div>
                            ${work.comment ? `<div class="work-comment">${work.comment}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// Вернуться к списку автомобилей
function showCarList() {
    document.querySelector('.cars-section').style.display = 'block';
    document.getElementById('carDetails').style.display = 'none';
    currentCarId = null;
}

// Показать модальное окно выбора работы
function showWorkModal() {
    const modal = document.getElementById('workModal');
    const worksList = document.getElementById('worksListModal');
    
    worksList.innerHTML = availableWorks.map(work => `
        <div class="work-option" onclick="selectWork(${work.id})">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${work.name}</strong>
                    <div style="color: var(--tg-theme-hint-color); font-size: 14px; margin-top: 5px;">
                        Стоимость: ${work.price.toLocaleString()} ₽
                    </div>
                </div>
                <button style="background: var(--tg-theme-button-color); color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer;">
                    Выбрать
                </button>
            </div>
        </div>
    `).join('');
    
    modal.style.display = 'flex';
}

// Выбрать работу
function selectWork(workId) {
    selectedWork = availableWorks.find(w => w.id == workId);
    if (!selectedWork) return;
    
    // Скрываем модалку выбора
    document.getElementById('workModal').style.display = 'none';
    
    // Показываем модалку для добавления комментария
    showCommentModal();
}

// Показать модалку для комментария
function showCommentModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>Добавить работу: ${selectedWork.name}</h3>
            <p style="margin: 10px 0; color: var(--tg-theme-button-color); font-weight: bold;">
                Стоимость: ${selectedWork.price.toLocaleString()} ₽
            </p>
            
            <div style="margin: 20px 0;">
                <label style="display: block; margin-bottom: 8px; color: var(--tg-theme-hint-color);">
                    Мастер:
                </label>
                <input type="text" id="masterInput" class="comment-input" placeholder="Имя мастера" value="Иван Петров">
            </div>
            
            <div style="margin: 20px 0;">
                <label style="display: block; margin-bottom: 8px; color: var(--tg-theme-hint-color);">
                    Комментарий:
                </label>
                <textarea id="commentInput" class="comment-input" placeholder="Опишите выполненную работу..."></textarea>
            </div>
            
            <div class="modal-actions">
                <button class="btn btn-secondary" onclick="closeCommentModal()">Отмена</button>
                <button class="btn btn-primary" onclick="addWork()">Добавить</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.id = 'commentModal';
}

// Закрыть модалку выбора работы
function closeWorkModal() {
    document.getElementById('workModal').style.display = 'none';
}

// Закрыть модалку комментария
function closeCommentModal() {
    const modal = document.getElementById('commentModal');
    if (modal) {
        modal.remove();
    }
    selectedWork = null;
}

// Добавить работу к автомобилю
function addWork() {
    if (!selectedWork || !currentCarId) return;
    
    const masterInput = document.getElementById('masterInput');
    const commentInput = document.getElementById('commentInput');
    
    const newWork = {
        id: Date.now(),
        name: selectedWork.name,
        master: masterInput.value || 'Не указан',
        price: selectedWork.price,
        comment: commentInput.value,
        date: new Date().toISOString().split('T')[0]
    };
    
    // Находим автомобиль и добавляем работу
    const carIndex = cars.findIndex(c => c.id == currentCarId);
    if (carIndex !== -1) {
        cars[carIndex].works.push(newWork);
        
        // Обновляем отображение
        showCarDetails(currentCarId);
        
        // В реальном приложении здесь должен быть запрос к серверу
        console.log('Добавлена работа:', newWork);
        
        // Показываем уведомление
        tg.showPopup({
            title: 'Успешно!',
            message: 'Работа добавлена к автомобилю',
            buttons: [{ type: 'ok' }]
        });
    }
    
    closeCommentModal();
}

// Обработка отправки данных в Telegram
tg.onEvent('viewportChanged', () => {
    tg.expand();
});