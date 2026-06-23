let currentUser = null;

async function checkAuth() {
    try {
        const res = await fetch('api/check-auth.php');
        const data = await res.json();
        
        if (data.logged_in) {
            currentUser = data.user;
            updateUserInterface();
        } else {
            currentUser = null;
            updateUserInterface();
        }
        
        return data;
    } catch (error) {
        console.error('Ошибка проверки авторизации:', error);
        return { logged_in: false };
    }
}

function updateUserInterface() {
    const userBtn = document.getElementById('user-btn');
    if (!userBtn) return;
    
    if (currentUser) {
        userBtn.onclick = () => {
            window.location.href = 'profile.html';
        };
        userBtn.style.cursor = 'pointer';
    } else {
        userBtn.onclick = () => {
            openModal('auth-modal');
        };
    }
}

function handleUserClick() {
    if (currentUser) {
        window.location.href = 'profile.html';
    } else {
        openModal('auth-modal');
    }
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.getElementById('auth-error').textContent = '';
}

function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(tab + '-tab').classList.add('active');
    
    if (tab === 'register') {
        document.getElementById('register-form').style.display = 'block';
        document.getElementById('login-form').style.display = 'none';
    } else {
        document.getElementById('register-form').style.display = 'none';
        document.getElementById('login-form').style.display = 'block';
    }
}

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

document.addEventListener('submit', async (e) => {
    if (e.target.id === 'login-form') {
        e.preventDefault();
        
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const errorEl = document.getElementById('auth-error');
        
        errorEl.textContent = '';
        
        try {
            const res = await fetch('api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            
            const data = await res.json();
            
            if (data.success) {
                closeModal('auth-modal');
                currentUser = data.user;
                updateUserInterface();
                alert('Добро пожаловать!');
                window.location.reload();
            } else {
                errorEl.textContent = data.error;
            }
        } catch (error) {
            errorEl.textContent = 'Ошибка соединения';
        }
    }
    
    if (e.target.id === 'register-form') {
        e.preventDefault();
        
        const full_name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const phone = document.getElementById('register-phone').value;
        const password = document.getElementById('register-password').value;
        const errorEl = document.getElementById('auth-error');
        
        errorEl.textContent = '';
        
        try {
            const res = await fetch('api/register.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ full_name, email, phone, password })
            });
            
            const data = await res.json();
            
            if (data.success) {
                closeModal('auth-modal');
                currentUser = data.user;
                updateUserInterface();
                alert('Регистрация успешна!');
                window.location.href = 'profile.html';
            } else {
                errorEl.textContent = data.error;
            }
        } catch (error) {
            errorEl.textContent = 'Ошибка соединения';
        }
    }
});

async function logout() {
    if (!confirm('Выйти из аккаунта?')) return;
    
    try {
        await fetch('api/logout.php');
        currentUser = null;
        updateUserInterface();
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Ошибка выхода:', error);
    }
}

document.addEventListener('DOMContentLoaded', checkAuth);