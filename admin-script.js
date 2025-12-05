// Инициализация Telegram Web App
let tg = window.Telegram.WebApp;
tg.expand();
tg.ready();

// Данные (в реальном приложении будут загружаться с сервера)
let cars = JSON.parse(localStorage.getItem('cars')) || [
    {
        id: 1,
        brand: "Toyota",
        model: "Camry",
        year: 2020,
        vin: "JTDKBRFU904567890",
        licensePlate: "A123BC",
        image: "https://via.placeholder.com/300x200/4CAF50/FFFFFF?text=Toyota+Camry",
        works: []
    }
];

let availableWorks = JSON.parse(localStorage.getItem('works')) || [
    { id: 1, name: "Замена масла", price: 5000 },
    { id: 2, name: "Замена тормозных колодок", price: 12000 }
];

let users = JSON.parse(localStorage.getItem('users')) || [
    { id: 1, username: "admin", role: "admin", fullName: "Администратор" },
    { id: 2, username: "mechanic1", role: "mechanic", fullName: "Иван Петров" },
    { id: 3, username: "mechanic2", role: "mechanic", fullName: "Алексей Сидоров" }
];

// Инициализация админ-панели
document.addEventListener('DOMContentLoaded', function() {
    // Проверка прав администратора
    if (!checkAdminAccess()) {
        window.location.href = 'index.html';
        return;
    }
    
    loadCarsAdmin();
    loadWorksAdmin();
    loadUsersAdmin();
});

// Проверка прав доступа
function checkAdminAccess() {
    // В реальном приложении проверка должна быть на сервере
    // Здесь для примера просто проверяем наличие данных в localStorage
    const adminAuth = localStorage.getItem('adminAuth');
    return adminAuth === 'true' || tg.initDataUnsafe.user?.username === 'admin';
}

// Переключение разделов
function showSection(sectionId) {
    // Скрываем все разделы
    document.querySelectorAll('.admin-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Показываем выбранный раздел
    document.getElementById(sectionId + 'Section').style.display = 'block';
    
    // Обновляем активную кнопку навигации
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

// Загрузка автомобилей для админки
function loadCarsAdmin() {
    const carsList = document.getElementById('carsListAdmin');
    
    if (cars.length === 0) {
        carsList.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">Нет автомобилей</div>';
        return;
    }
    
    carsList.innerHTML = cars.map(car => `
        <div class="car-item-admin">
            <div class="item-info">
                <div class="item-title">${car.brand} ${car.model} (${car.year})</div>
                <div class="item-details">
                    <span>VIN: ${car.vin}</span>
                    <span>Гос. номер: ${car.licensePlate}</span>
                    <span>Работ: ${car.works?.length || 0}</span>
                </div>
            </div>
            <div class="item-actions">
                <button class="action-btn view-btn" onclick="viewCar(${car.id})" title="Просмотр">
                    👁️
                </button>
                <button class="action-btn edit-btn" onclick="editCar(${car.id})" title="Редактировать">
                    ✏️
                </button>
                <button class="action-btn delete-btn" onclick="deleteCar(${car.id})" title="Удалить">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

// Загрузка работ для админки
function loadWorksAdmin() {
    const worksList = document.getElementById('worksListAdmin');
    
    if (availableWorks.length === 0) {
        worksList.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">Нет работ</div>';
        return;
    }
    
    worksList.innerHTML = availableWorks.map(work => `
        <div class="work-item-admin">
            <div class="item-info">
                <div class="item-title">${work.name}</div>
                <div class="item-details">
                    <span>Стоимость: ${work.price.toLocaleString()} ₽</span>
                    <span>ID: ${work.id}</span>
                </div>
            </div>
            <div class="item-actions">
                <button class="action-btn edit-btn" onclick="editWork(${work.id})" title="Редактировать">
                    ✏️
                </button>
                <button class="action-btn delete-btn" onclick="deleteWork(${work.id})" title="Удалить">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

// Загрузка пользователей для админки
function loadUsersAdmin() {
    const usersList = document.getElementById('usersListAdmin');
    
    if (users.length === 0) {
        usersList.innerHTML = '<div style="text-align: center; padding: 40px; color: #666;">Нет пользователей</div>';
        return;
    }
    
    usersList.innerHTML = users.map(user => `
        <div class="user-item-admin">
            <div class="item-info">
                <div class="item-title">${user.fullName}</div>
                <div class="item-details">
                    <span>Логин: ${user.username}</span>
                    <span>Роль: ${getRoleName(user.role)}</span>
                    <span>ID: ${user.id}</span>
                </div>
            </div>
            <div class="item-actions">
                <button class="action-btn edit-btn" onclick="editUser(${user.id})" title="Редактировать">
                    ✏️
                </button>
                <button class="action-btn delete-btn" onclick="deleteUser(${user.id})" title="Удалить">
                    🗑️
                </button>
            </div>
        </div>
    `).join('');
}

// Получение названия роли
function getRoleName(role) {
    const roles = {
        'admin': 'Администратор',
        'mechanic': 'Механик',
        'viewer': 'Наблюдатель'
    };
    return roles[role] || role;
}

// Модальное окно для добавления автомобиля
function showAddCarModal() {
    const modal = createModal('Добавить автомобиль', `
        <form id="addCarForm" onsubmit="return false;">
            <div class="form-group">
                <label for="carBrand">Марка:</label>
                <input type="text" id="carBrand" required>
            </div>
            <div class="form-group">
                <label for="carModel">Модель:</label>
                <input type="text" id="carModel" required>
            </div>
            <div class="form-group">
                <label for="carYear">Год выпуска:</label>
                <input type="number" id="carYear" min="1900" max="2024" required>
            </div>
            <div class="form-group">
                <label for="carVin">VIN:</label>
                <input type="text" id="carVin" required>
            </div>
            <div class="form-group">
                <label for="carLicensePlate">Гос. номер:</label>
                <input type="text" id="carLicensePlate" required>
            </div>
            <div class="form-group">
                <label for="carImage">URL изображения:</label>
                <input type="url" id="carImage">
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary" onclick="saveCar()">Сохранить</button>
            </div>
        </form>
    `);
    
    document.getElementById('modalContainer').innerHTML = modal;
    showModal();
}

// Сохранение автомобиля
function saveCar() {
    const car = {
        id: Date.now(),
        brand: document.getElementById('carBrand').value,
        model: document.getElementById('carModel').value,
        year: parseInt(document.getElementById('carYear').value),
        vin: document.getElementById('carVin').value,
        licensePlate: document.getElementById('carLicensePlate').value,
        image: document.getElementById('carImage').value || 'https://via.placeholder.com/300x200/CCCCCC/666666?text=No+Image',
        works: []
    };
    
    cars.push(car);
    localStorage.setItem('cars', JSON.stringify(cars));
    loadCarsAdmin();
    closeModal();
    
    tg.showPopup({
        title: 'Успешно!',
        message: 'Автомобиль добавлен',
        buttons: [{ type: 'ok' }]
    });
}

// Модальное окно для добавления работы
function showAddWorkModal() {
    const modal = createModal('Добавить работу', `
        <form id="addWorkForm" onsubmit="return false;">
            <div class="form-group">
                <label for="workName">Название работы:</label>
                <input type="text" id="workName" required>
            </div>
            <div class="form-group">
                <label for="workPrice">Стоимость (₽):</label>
                <input type="number" id="workPrice" min="0" required>
            </div>
            <div class="form-group">
                <label for="workDescription">Описание:</label>
                <textarea id="workDescription"></textarea>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary" onclick="saveWork()">Сохранить</button>
            </div>
        </form>
    `);
    
    document.getElementById('modalContainer').innerHTML = modal;
    showModal();
}

// Сохранение работы
function saveWork() {
    const work = {
        id: Date.now(),
        name: document.getElementById('workName').value,
        price: parseInt(document.getElementById('workPrice').value),
        description: document.getElementById('workDescription').value
    };
    
    availableWorks.push(work);
    localStorage.setItem('works', JSON.stringify(availableWorks));
    loadWorksAdmin();
    closeModal();
    
    tg.showPopup({
        title: 'Успешно!',
        message: 'Работа добавлена',
        buttons: [{ type: 'ok' }]
    });
}

// Модальное окно для добавления пользователя
function showAddUserModal() {
    const modal = createModal('Добавить пользователя', `
        <form id="addUserForm" onsubmit="return false;">
            <div class="form-group">
                <label for="userFullName">Полное имя:</label>
                <input type="text" id="userFullName" required>
            </div>
            <div class="form-group">
                <label for="userUsername">Логин:</label>
                <input type="text" id="userUsername" required>
            </div>
            <div class="form-group">
                <label for="userPassword">Пароль:</label>
                <input type="password" id="userPassword" required>
            </div>
            <div class="form-group">
                <label for="userRole">Роль:</label>
                <select id="userRole" required>
                    <option value="mechanic">Механик</option>
                    <option value="admin">Администратор</option>
                    <option value="viewer">Наблюдатель</option>
                </select>
            </div>
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Отмена</button>
                <button type="submit" class="btn btn-primary" onclick="saveUser()">Сохранить</button>
            </div>
        </form>
    `);
    
    document.getElementById('modalContainer').innerHTML = modal;
    showModal();
}

// Сохранение пользователя
function saveUser() {
    const user = {
        id: Date.now(),
        fullName: document.getElementById('userFullName').value,
        username: document.getElementById('userUsername').value,
        password: document.getElementById('userPassword').value, // В реальном приложении пароль должен хэшироваться
        role: document.getElementById('userRole').value
    };
    
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    loadUsersAdmin();
    closeModal();
    
    tg.showPopup({
        title: 'Успешно!',
        message: 'Пользователь добавлен',
        buttons: [{ type: 'ok' }]
    });
}

// Удаление автомобиля
function deleteCar(carId) {
    if (confirm('Вы уверены, что хотите удалить этот автомобиль?')) {
        cars = cars.filter(c => c.id !== carId);
        localStorage.setItem('cars', JSON.stringify(cars));
        loadCarsAdmin();
        
        tg.showPopup({
            title: 'Удалено',
            message: 'Автомобиль удален',
            buttons: [{ type: 'ok' }]
        });
    }
}

// Удаление работы
function deleteWork(workId) {
    if (confirm('Вы уверены, что хотите удалить эту работу?')) {
        availableWorks = availableWorks.filter(w => w.id !== workId);
        localStorage.setItem('works', JSON.stringify(availableWorks));
        loadWorksAdmin();
        
        tg.showPopup({
            title: 'Удалено',
            message: 'Работа удалена',
            buttons: [{ type: 'ok' }]
        });
    }
}

// Удаление пользователя
function deleteUser(userId) {
    if (confirm('Вы уверены, что хотите удалить этого пользователя?')) {
        users = users.filter(u => u.id !== userId);
        localStorage.setItem('users', JSON.stringify(users));
        loadUsersAdmin();
        
        tg.showPopup({
            title: 'Удалено',
            message: 'Пользователь удален',
            buttons: [{ type: 'ok' }]
        });
    }
}

// Просмотр автомобиля (переход в основное приложение)
function viewCar(carId) {
    // Сохраняем ID автомобиля для просмотра
    localStorage.setItem('viewCarId', carId);
    window.location.href = `index.html?car=${carId}`;
}

// Редактирование автомобиля (пока заглушка)
function editCar(carId) {
    tg.showPopup({
        title: 'Информация',
        message: 'Редактирование в разработке',
        buttons: [{ type: 'ok' }]
    });
}

// Редактирование работы (пока заглушка)
function editWork(workId) {
    tg.showPopup({
        title: 'Информация',
        message: 'Редактирование в разработке',
        buttons: [{ type: 'ok' }]
    });
}

// Редактирование пользователя (пока заглушка)
function editUser(userId) {
    tg.showPopup({
        title: 'Информация',
        message: 'Редактирование в разработке',
        buttons: [{ type: 'ok' }]
    });
}

// Утилиты для работы с модальными окнами
function createModal(title, content) {
    return `
        <div class="modal-overlay" id="modalOverlay">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="close-btn" onclick="closeModal()">×</button>
                </div>
                ${content}
            </div>
        </div>
    `;
}

function showModal() {
    document.getElementById('modalOverlay').style.display = 'flex';
}

function closeModal() {
    const modal = document.getElementById('modalOverlay');
    if (modal) {
        modal.remove();
    }
}

// Обработка нажатия ESC для закрытия модалки
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeModal();
    }
});