// script.js - Основная логика приложения SocialHub

document.addEventListener("DOMContentLoaded", function () {
  // Инициализация переменных состояния
  let currentUser = getCurrentUser();
  let currentPostId = null; // Для отслеживания поста, к которому добавляются комментарии
  let allTags = new Set(); // Для сбора всех тегов для фильтрации

  // Инициализация приложения
  initApp();

  // Функция инициализации приложения
  function initApp() {
    // Установка обработчиков событий
    setupEventListeners();

    // Проверка авторизации пользователя
    checkAuth();

    // Инициализация навигации
    initNavigation();

    // Загрузка данных
    loadAllTags();
  }

  // Установка обработчиков событий
  function setupEventListeners() {
    // Навигация
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", handleNavigation);
    });

    // Мобильное меню
    document
      .getElementById("mobileMenuBtn")
      .addEventListener("click", toggleMobileMenu);

    // Аутентификация
    document
      .getElementById("loginTab")
      .addEventListener("click", () => switchAuthTab("login"));
    document
      .getElementById("registerTab")
      .addEventListener("click", () => switchAuthTab("register"));
    document.getElementById("loginBtn").addEventListener("click", handleLogin);
    document
      .getElementById("registerBtn")
      .addEventListener("click", handleRegister);

    // Вход по нажатию Enter в формах
    document
      .getElementById("loginPassword")
      .addEventListener("keypress", function (e) {
        if (e.key === "Enter") handleLogin();
      });

    document
      .getElementById("registerConfirmPassword")
      .addEventListener("keypress", function (e) {
        if (e.key === "Enter") handleRegister();
      });

    // Создание поста
    document
      .getElementById("publishPostBtn")
      .addEventListener("click", handleCreatePost);
    document
      .getElementById("previewPostBtn")
      .addEventListener("click", handlePreviewPost);
    document
      .getElementById("postTags")
      .addEventListener("input", updateTagsPreview);

    // Сортировка и фильтрация
    document
      .getElementById("sortPosts")
      .addEventListener("change", handleSortChange);
    document
      .getElementById("searchPublicPosts")
      .addEventListener("input", handleSearchPublicPosts);
    document
      .getElementById("searchUsers")
      .addEventListener("input", handleSearchUsers);

    // Модальные окна
    document
      .getElementById("closeCommentsModal")
      .addEventListener("click", closeCommentsModal);
    document
      .getElementById("closeHiddenPostModal")
      .addEventListener("click", closeHiddenPostModal);
    document
      .getElementById("addCommentBtn")
      .addEventListener("click", handleAddComment);

    // Выход из системы
    document
      .getElementById("logoutBtn")
      .addEventListener("click", handleLogout);

    // Закрытие модальных окон при клике вне их
    window.addEventListener("click", function (event) {
      const commentsModal = document.getElementById("commentsModal");
      const hiddenPostModal = document.getElementById("hiddenPostModal");

      if (event.target === commentsModal) {
        closeCommentsModal();
      }

      if (event.target === hiddenPostModal) {
        closeHiddenPostModal();
      }
    });
  }

  // Проверка авторизации и обновление UI
  function checkAuth() {
    if (currentUser) {
      showAuthenticatedUI();
      // Загружаем данные для авторизованного пользователя
      loadHomeFeed();
      loadPublicPosts();
      loadUsersList();
      loadSubscriptions();
      loadProfileData();
    } else {
      showUnauthenticatedUI();
    }
  }

  // Показать UI для авторизованного пользователя
  function showAuthenticatedUI() {
    // Скрыть форму входа
    document.getElementById("loginSection").classList.remove("active");

    // Показать навигационные ссылки для авторизованных пользователей
    document.getElementById("authLink").style.display = "none";
    document.getElementById("userInfo").style.display = "flex";
    document.getElementById("usernameDisplay").textContent =
      currentUser.username;

    // Активировать главную страницу
    document.querySelector('.nav-link[data-page="home"]').click();
  }

  // Показать UI для неавторизованного пользователя
  function showUnauthenticatedUI() {
    // Показать форму входа
    document.getElementById("loginSection").classList.add("active");

    // Показать ссылку для входа, скрыть информацию о пользователе
    document.getElementById("authLink").style.display = "flex";
    document.getElementById("userInfo").style.display = "none";

    // Скрыть все другие страницы
    document.querySelectorAll(".page-section").forEach((section) => {
      if (section.id !== "loginSection") {
        section.classList.remove("active");
      }
    });

    // Деактивировать все ссылки, кроме входа
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("data-page") === "login") {
        link.classList.add("active");
      }
    });
  }

  // Инициализация навигации
  function initNavigation() {
    // Обработка хэша URL при загрузке страницы
    const hash = window.location.hash.substring(1) || "home";
    const navLink = document.querySelector(`.nav-link[data-page="${hash}"]`);

    if (navLink) {
      // Если пользователь не авторизован, показываем только страницу входа
      if (!currentUser && hash !== "login") {
        document.querySelector('.nav-link[data-page="login"]').click();
      } else {
        navLink.click();
      }
    }
  }

  // Обработка навигации
  function handleNavigation(e) {
    e.preventDefault();

    const page = this.getAttribute("data-page");

    // Если пользователь не авторизован, разрешаем только страницу входа
    if (!currentUser && page !== "login") {
      showMessage(
        "Для доступа к этой странице необходимо войти в систему",
        "error"
      );
      document.querySelector('.nav-link[data-page="login"]').click();
      return;
    }

    // Обновляем активные ссылки
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.remove("active");
    });
    this.classList.add("active");

    // Обновляем URL
    window.location.hash = page;

    // Показываем соответствующую секцию
    document.querySelectorAll(".page-section").forEach((section) => {
      section.classList.remove("active");
    });

    document.getElementById(`${page}Section`).classList.add("active");

    // Закрываем мобильное меню, если оно открыто
    document.getElementById("navMenu").classList.remove("active");

    // Загружаем данные для страницы, если необходимо
    switch (page) {
      case "home":
        loadHomeFeed();
        break;
      case "public":
        loadPublicPosts();
        break;
      case "subscriptions":
        loadUsersList();
        loadSubscriptions();
        break;
      case "profile":
        loadProfileData();
        break;
    }
  }

  // Переключение мобильного меню
  function toggleMobileMenu() {
    document.getElementById("navMenu").classList.toggle("active");
  }

  // Переключение вкладок аутентификации
  function switchAuthTab(tab) {
    document
      .querySelectorAll(".auth-tab")
      .forEach((t) => t.classList.remove("active"));
    document
      .querySelectorAll(".auth-form")
      .forEach((f) => f.classList.remove("active"));

    if (tab === "login") {
      document.getElementById("loginTab").classList.add("active");
      document.getElementById("loginForm").classList.add("active");
    } else {
      document.getElementById("registerTab").classList.add("active");
      document.getElementById("registerForm").classList.add("active");
    }
  }

  // Обработка входа
  function handleLogin() {
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    // Валидация
    let isValid = true;

    if (!username) {
      document.getElementById("loginUsernameError").textContent =
        "Введите имя пользователя";
      isValid = false;
    } else {
      document.getElementById("loginUsernameError").textContent = "";
    }

    if (!password) {
      document.getElementById("loginPasswordError").textContent =
        "Введите пароль";
      isValid = false;
    } else {
      document.getElementById("loginPasswordError").textContent = "";
    }

    if (!isValid) return;

    // Аутентификация
    const result = authenticateUser(username, password);

    if (result.success) {
      currentUser = result.user;
      showMessage("Вход выполнен успешно!", "success");
      setTimeout(() => {
        checkAuth();
      }, 1000);
    } else {
      showMessage(result.message, "error", "loginMessage");
    }
  }

  // Обработка регистрации
  function handleRegister() {
    const username = document.getElementById("registerUsername").value.trim();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById(
      "registerConfirmPassword"
    ).value;

    // Валидация
    let isValid = true;

    if (!username) {
      document.getElementById("registerUsernameError").textContent =
        "Введите имя пользователя";
      isValid = false;
    } else if (username.length < 3) {
      document.getElementById("registerUsernameError").textContent =
        "Имя пользователя должно содержать минимум 3 символа";
      isValid = false;
    } else {
      document.getElementById("registerUsernameError").textContent = "";
    }

    if (!password) {
      document.getElementById("registerPasswordError").textContent =
        "Введите пароль";
      isValid = false;
    } else if (password.length < 6) {
      document.getElementById("registerPasswordError").textContent =
        "Пароль должен содержать минимум 6 символов";
      isValid = false;
    } else {
      document.getElementById("registerPasswordError").textContent = "";
    }

    if (!confirmPassword) {
      document.getElementById("registerConfirmPasswordError").textContent =
        "Подтвердите пароль";
      isValid = false;
    } else if (password !== confirmPassword) {
      document.getElementById("registerConfirmPasswordError").textContent =
        "Пароли не совпадают";
      isValid = false;
    } else {
      document.getElementById("registerConfirmPasswordError").textContent = "";
    }

    if (!isValid) return;

    // Регистрация
    const result = addUser(username, password);

    if (result.success) {
      showMessage(
        "Регистрация прошла успешно! Теперь вы можете войти.",
        "success",
        "registerMessage"
      );
      // Очищаем форму
      document.getElementById("registerUsername").value = "";
      document.getElementById("registerPassword").value = "";
      document.getElementById("registerConfirmPassword").value = "";
      // Переключаемся на вкладку входа
      setTimeout(() => switchAuthTab("login"), 1500);
    } else {
      showMessage(result.message, "error", "registerMessage");
    }
  }

  // Обработка выхода
  function handleLogout() {
    logoutUser();
    currentUser = null;
    showMessage("Вы успешно вышли из системы", "success");
    setTimeout(() => {
      checkAuth();
    }, 1000);
  }

  // Загрузка домашней ленты (посты пользователей, на которых подписаны)
  function loadHomeFeed() {
    if (!currentUser) return;

    const postsContainer = document.getElementById("homePosts");
    const posts = getPosts();
    const users = getUsers();

    // Фильтруем посты: только от пользователей, на которых подписан текущий пользователь
    // Или публичные посты, или приватные (для подписчиков)
    const filteredPosts = posts.filter((post) => {
      // Если пост от текущего пользователя
      if (post.authorId === currentUser.id) return true;

      // Если пользователь подписан на автора
      const isSubscribed =
        currentUser.subscriptions &&
        currentUser.subscriptions.includes(post.authorId);

      // Показываем публичные посты и приватные посты от пользователей, на которых подписаны
      return (
        post.visibility === "public" ||
        (post.visibility === "private" && isSubscribed) ||
        // Скрытые посты не показываем в ленте
        false
      );
    });

    // Сортируем посты
    const sortedPosts = sortPosts(
      filteredPosts,
      document.getElementById("sortPosts").value
    );

    if (sortedPosts.length === 0) {
      postsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-newspaper"></i>
                    <h3>Лента пуста</h3>
                    <p>Подпишитесь на пользователей, чтобы видеть их посты здесь</p>
                    <a href="#subscriptions" class="nav-link" data-page="subscriptions" style="margin-top: 15px; display: inline-block;">
                        <button class="btn-primary">Найти пользователей</button>
                    </a>
                </div>
            `;
      // Добавляем обработчик событий для кнопки
      setTimeout(() => {
        document
          .querySelector('a[data-page="subscriptions"]')
          .addEventListener("click", handleNavigation);
      }, 100);
      return;
    }

    // Отображаем посты
    displayPosts(sortedPosts, postsContainer, true);

    // Загружаем теги для фильтрации
    loadTagFilters("filterTags", sortedPosts);
  }

  // Загрузка публичных постов
  function loadPublicPosts() {
    const postsContainer = document.getElementById("publicPosts");
    const posts = getPosts();

    // Фильтруем только публичные посты
    const publicPosts = posts.filter((post) => post.visibility === "public");

    if (publicPosts.length === 0) {
      postsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-globe"></i>
                    <h3>Публичные посты отсутствуют</h3>
                    <p>Будьте первым, кто создаст публичный пост!</p>
                </div>
            `;
      return;
    }

    // Отображаем посты
    displayPosts(publicPosts, postsContainer, false);

    // Загружаем теги для фильтрации
    loadTagFilters("publicFilterTags", publicPosts);
  }

  // Загрузка всех тегов
  function loadAllTags() {
    const posts = getPosts();
    allTags.clear();

    posts.forEach((post) => {
      if (post.tags && Array.isArray(post.tags)) {
        post.tags.forEach((tag) => {
          if (tag.trim()) {
            allTags.add(tag.trim());
          }
        });
      }
    });
  }

  // Загрузка фильтров по тегам
  function loadTagFilters(containerId, posts) {
    const container = document.getElementById(containerId);
    const tagFilters = container.querySelector('.tag-filter[data-tag="all"]');

    // Очищаем контейнер, кроме кнопки "Все"
    container.innerHTML = "";
    container.appendChild(tagFilters);

    // Собираем теги из переданных постов
    const tags = new Set();
    posts.forEach((post) => {
      if (post.tags && Array.isArray(post.tags)) {
        post.tags.forEach((tag) => {
          if (tag.trim()) {
            tags.add(tag.trim());
          }
        });
      }
    });

    // Добавляем кнопки для каждого тега
    Array.from(tags)
      .sort()
      .forEach((tag) => {
        const button = document.createElement("button");
        button.className = "tag-filter";
        button.setAttribute("data-tag", tag);
        button.textContent = `#${tag}`;
        button.addEventListener("click", handleTagFilter);
        container.appendChild(button);
      });
  }

  // Обработка фильтрации по тегам
  function handleTagFilter() {
    const tag = this.getAttribute("data-tag");
    const container = this.closest(".filter-tags");

    // Обновляем активную кнопку
    container.querySelectorAll(".tag-filter").forEach((btn) => {
      btn.classList.remove("active");
    });
    this.classList.add("active");

    // Определяем, на какой странице мы находимся
    const activeSection = document.querySelector(".page-section.active");

    if (activeSection.id === "homeSection") {
      filterHomePostsByTag(tag);
    } else if (activeSection.id === "publicSection") {
      filterPublicPostsByTag(tag);
    } else if (activeSection.id === "profileSection") {
      filterProfilePostsByTag(tag);
    }
  }

  // Фильтрация постов в домашней ленте по тегу
  function filterHomePostsByTag(tag) {
    const posts = getPosts();
    const filteredPosts = posts.filter((post) => {
      // Та же логика фильтрации, что и в loadHomeFeed
      if (post.authorId === currentUser.id) {
        // Показываем все посты текущего пользователя
        return tag === "all" || (post.tags && post.tags.includes(tag));
      }

      const isSubscribed =
        currentUser.subscriptions &&
        currentUser.subscriptions.includes(post.authorId);
      const isVisible =
        post.visibility === "public" ||
        (post.visibility === "private" && isSubscribed);

      if (!isVisible) return false;

      return tag === "all" || (post.tags && post.tags.includes(tag));
    });

    const sortedPosts = sortPosts(
      filteredPosts,
      document.getElementById("sortPosts").value
    );
    displayPosts(sortedPosts, document.getElementById("homePosts"), true);
  }

  // Фильтрация публичных постов по тегу
  function filterPublicPostsByTag(tag) {
    const posts = getPosts();
    const filteredPosts = posts.filter((post) => {
      if (post.visibility !== "public") return false;
      return tag === "all" || (post.tags && post.tags.includes(tag));
    });

    displayPosts(filteredPosts, document.getElementById("publicPosts"), false);
  }

  // Обработка сортировки
  function handleSortChange() {
    if (document.getElementById("homeSection").classList.contains("active")) {
      loadHomeFeed();
    }
  }

  // Обработка поиска публичных постов
  function handleSearchPublicPosts() {
    const searchTerm = this.value.toLowerCase();
    const posts = getPosts();
    const publicPosts = posts.filter(
      (post) =>
        post.visibility === "public" &&
        post.content.toLowerCase().includes(searchTerm)
    );

    displayPosts(publicPosts, document.getElementById("publicPosts"), false);
  }

  // Отображение постов в контейнере
  function displayPosts(posts, container, showEditControls = false) {
    if (posts.length === 0) {
      container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Посты не найдены</h3>
                    <p>Попробуйте изменить критерии поиска или фильтрации</p>
                </div>
            `;
      return;
    }

    container.innerHTML = "";

    posts.forEach((post) => {
      const postElement = createPostElement(post, showEditControls);
      container.appendChild(postElement);
    });
  }

  // Создание элемента поста
  function createPostElement(post, showEditControls = false) {
    const postElement = document.createElement("div");
    postElement.className = "post";
    postElement.dataset.postId = post.id;

    // Форматирование даты
    const postDate = new Date(post.createdAt);
    const formattedDate = postDate.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    // Определение класса видимости и текста
    let visibilityClass, visibilityText;
    switch (post.visibility) {
      case "public":
        visibilityClass = "visibility-public";
        visibilityText = "Публичный";
        break;
      case "private":
        visibilityClass = "visibility-private";
        visibilityText = "Для подписчиков";
        break;
      case "hidden":
        visibilityClass = "visibility-hidden";
        visibilityText = "Скрытый";
        break;
      default:
        visibilityClass = "visibility-public";
        visibilityText = "Публичный";
    }

    // Проверяем, является ли пост скрытым и доступен ли он текущему пользователю
    const isHidden = post.visibility === "hidden";
    const isAuthor = currentUser && post.authorId === currentUser.id;
    const canViewHidden = isAuthor || (currentUser && currentUser.id === 1); // Админ может видеть все

    // Если пост скрытый и пользователь не может его видеть, показываем ограниченную информацию
    if (isHidden && !canViewHidden) {
      postElement.innerHTML = `
                <div class="post-header">
                    <div class="post-author">
                        <div class="avatar">
                            <i class="fas fa-user-secret"></i>
                        </div>
                        <div class="post-author-info">
                            <h4>Скрытый автор</h4>
                            <div class="post-date">${formattedDate}</div>
                        </div>
                    </div>
                    <div class="post-visibility ${visibilityClass}">${visibilityText}</div>
                </div>
                <div class="post-content">
                    <p>Это скрытый пост. Доступ к нему возможен только по прямой ссылке или с разрешения автора.</p>
                    <button class="btn-secondary request-access-btn" style="margin-top: 10px;" data-post-id="${post.id}">
                        <i class="fas fa-key"></i> Запросить доступ
                    </button>
                </div>
            `;

      // Добавляем обработчик для кнопки запроса доступа
      setTimeout(() => {
        postElement
          .querySelector(".request-access-btn")
          ?.addEventListener("click", function () {
            showMessage(
              "Запрос доступа отправлен автору. Ожидайте ответа.",
              "success"
            );
          });
      }, 100);

      return postElement;
    }

    // Полная версия поста для доступных просмотру
    let editControls = "";
    if (showEditControls && currentUser && post.authorId === currentUser.id) {
      editControls = `
                <div class="post-edit-actions">
                    <button class="btn-edit edit-post-btn" data-post-id="${post.id}">
                        <i class="fas fa-edit"></i> Редактировать
                    </button>
                    <button class="btn-delete delete-post-btn" data-post-id="${post.id}">
                        <i class="fas fa-trash"></i> Удалить
                    </button>
                </div>
            `;
    }

    // Теги поста
    let tagsHtml = "";
    if (post.tags && post.tags.length > 0) {
      tagsHtml = `
                <div class="post-tags">
                    ${post.tags
                      .map((tag) => `<span class="post-tag">#${tag}</span>`)
                      .join("")}
                </div>
            `;
    }

    // Комментарии
    const commentsCount = post.comments ? post.comments.length : 0;

    postElement.innerHTML = `
            <div class="post-header">
                <div class="post-author">
                    <div class="avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="post-author-info">
                        <h4>${post.authorName}</h4>
                        <div class="post-date">${formattedDate}</div>
                    </div>
                </div>
                <div class="post-visibility ${visibilityClass}">${visibilityText}</div>
            </div>
            <div class="post-content">
                ${post.content.replace(/\n/g, "<br>")}
            </div>
            ${tagsHtml}
            <div class="post-actions">
                <div class="post-action-left">
                    <button class="post-action-btn like-post-btn" data-post-id="${
                      post.id
                    }">
                        <i class="fas fa-heart"></i> <span class="like-count">${
                          post.likes || 0
                        }</span>
                    </button>
                    <button class="post-action-btn comment-post-btn" data-post-id="${
                      post.id
                    }">
                        <i class="fas fa-comment"></i> <span class="comment-count">${commentsCount}</span>
                    </button>
                </div>
                ${editControls}
            </div>
        `;

    // Добавляем обработчики событий
    setTimeout(() => {
      // Лайк поста
      postElement
        .querySelector(".like-post-btn")
        ?.addEventListener("click", function () {
          handleLikePost(post.id);
        });

      // Комментарии к посту
      postElement
        .querySelector(".comment-post-btn")
        ?.addEventListener("click", function () {
          openCommentsModal(post.id);
        });

      // Редактирование поста
      postElement
        .querySelector(".edit-post-btn")
        ?.addEventListener("click", function () {
          editPost(post.id);
        });

      // Удаление поста
      postElement
        .querySelector(".delete-post-btn")
        ?.addEventListener("click", function () {
          deletePostHandler(post.id);
        });
    }, 100);

    return postElement;
  }

  // Обработка лайка поста
  function handleLikePost(postId) {
    if (!currentUser) {
      showMessage("Для оценки постов необходимо войти в систему", "error");
      return;
    }

    const result = likePost(postId);
    if (result.success) {
      // Обновляем счетчик лайков в UI
      const likeBtn = document.querySelector(
        `.like-post-btn[data-post-id="${postId}"]`
      );
      if (likeBtn) {
        const likeCount = likeBtn.querySelector(".like-count");
        likeCount.textContent = result.likes;

        // Анимация лайка
        likeBtn.style.transform = "scale(1.2)";
        setTimeout(() => {
          likeBtn.style.transform = "scale(1)";
        }, 300);
      }
    }
  }

  // Открытие модального окна комментариев
  function openCommentsModal(postId) {
    if (!currentUser) {
      showMessage("Для комментирования необходимо войти в систему", "error");
      return;
    }

    currentPostId = postId;
    const posts = getPosts();
    const post = posts.find((p) => p.id === postId);

    if (!post) {
      showMessage("Пост не найден", "error");
      return;
    }

    // Заголовок модального окна
    document.querySelector(
      "#commentsModal h3"
    ).textContent = `Комментарии к посту от ${post.authorName}`;

    // Загружаем комментарии
    loadComments(postId);

    // Показываем модальное окно
    document.getElementById("commentsModal").classList.add("active");
  }

  // Закрытие модального окна комментариев
  function closeCommentsModal() {
    document.getElementById("commentsModal").classList.remove("active");
    document.getElementById("newComment").value = "";
    currentPostId = null;
  }

  // Загрузка комментариев
  function loadComments(postId) {
    const commentsList = document.getElementById("commentsList");
    const posts = getPosts();
    const post = posts.find((p) => p.id === postId);

    if (!post || !post.comments || post.comments.length === 0) {
      commentsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-comments"></i>
                    <p>Пока нет комментариев. Будьте первым!</p>
                </div>
            `;
      return;
    }

    // Сортируем комментарии по дате (сначала новые)
    const sortedComments = [...post.comments].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    commentsList.innerHTML = "";

    sortedComments.forEach((comment) => {
      const commentDate = new Date(comment.createdAt);
      const formattedDate = commentDate.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      });

      const commentElement = document.createElement("div");
      commentElement.className = "comment";
      commentElement.innerHTML = `
                <div class="comment-header">
                    <div class="comment-author">${comment.authorName}</div>
                    <div class="comment-date">${formattedDate}</div>
                </div>
                <div class="comment-content">${comment.content}</div>
            `;

      commentsList.appendChild(commentElement);
    });
  }

  // Добавление комментария
  function handleAddComment() {
    if (!currentUser) {
      showMessage("Для комментирования необходимо войти в систему", "error");
      return;
    }

    const commentContent = document.getElementById("newComment").value.trim();

    if (!commentContent) {
      showMessage("Введите текст комментария", "error");
      return;
    }

    const result = addComment(currentPostId, currentUser.id, commentContent);

    if (result.success) {
      // Очищаем поле ввода
      document.getElementById("newComment").value = "";

      // Обновляем список комментариев
      loadComments(currentPostId);

      // Обновляем счетчик комментариев в посте
      const commentBtn = document.querySelector(
        `.comment-post-btn[data-post-id="${currentPostId}"]`
      );
      if (commentBtn) {
        const commentCount = commentBtn.querySelector(".comment-count");
        const currentCount = parseInt(commentCount.textContent) || 0;
        commentCount.textContent = currentCount + 1;
      }

      showMessage("Комментарий добавлен", "success");
    } else {
      showMessage(result.message, "error");
    }
  }

  // Создание поста
  function handleCreatePost() {
    if (!currentUser) {
      showMessage("Для создания поста необходимо войти в систему", "error");
      return;
    }

    const content = document.getElementById("postContent").value.trim();
    const tagsInput = document.getElementById("postTags").value;
    const visibility = document.querySelector(
      'input[name="visibility"]:checked'
    ).value;

    // Валидация
    if (!content) {
      document.getElementById("postContentError").textContent =
        "Введите содержание поста";
      return;
    } else {
      document.getElementById("postContentError").textContent = "";
    }

    // Создание поста
    const result = addPost(currentUser.id, content, tagsInput, visibility);

    if (result.success) {
      showMessage("Пост успешно опубликован!", "success");

      // Очищаем форму
      document.getElementById("postContent").value = "";
      document.getElementById("postTags").value = "";
      document.getElementById("tagsPreview").innerHTML = "";

      // Обновляем данные
      loadAllTags();

      // Переходим на домашнюю страницу
      document.querySelector('.nav-link[data-page="home"]').click();
    } else {
      showMessage(result.message, "error");
    }
  }

  // Предпросмотр поста
  function handlePreviewPost() {
    const content = document.getElementById("postContent").value.trim();
    const tagsInput = document.getElementById("postTags").value;
    const visibility = document.querySelector(
      'input[name="visibility"]:checked'
    ).value;

    if (!content) {
      showMessage("Введите содержание поста для предпросмотра", "error");
      return;
    }

    const previewContainer = document.getElementById("previewPostContent");
    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag);

    // Определение текста видимости
    let visibilityText;
    switch (visibility) {
      case "public":
        visibilityText = "Публичный";
        break;
      case "private":
        visibilityText = "Для подписчиков";
        break;
      case "hidden":
        visibilityText = "Скрытый";
        break;
      default:
        visibilityText = "Публичный";
    }

    let tagsHtml = "";
    if (tags.length > 0) {
      tagsHtml = `
                <div class="post-tags">
                    ${tags
                      .map((tag) => `<span class="post-tag">#${tag}</span>`)
                      .join("")}
                </div>
            `;
    }

    previewContainer.innerHTML = `
            <div class="post-header">
                <div class="post-author">
                    <div class="avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="post-author-info">
                        <h4>${currentUser ? currentUser.username : "Вы"}</h4>
                        <div class="post-date">Сейчас</div>
                    </div>
                </div>
                <div class="post-visibility visibility-${visibility}">${visibilityText}</div>
            </div>
            <div class="post-content">
                ${content.replace(/\n/g, "<br>")}
            </div>
            ${tagsHtml}
        `;

    // Показываем контейнер предпросмотра
    document.getElementById("postPreview").style.display = "block";
  }

  // Обновление предпросмотра тегов
  function updateTagsPreview() {
    const tagsInput = document.getElementById("postTags").value;
    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag);
    const previewContainer = document.getElementById("tagsPreview");

    previewContainer.innerHTML = "";

    tags.forEach((tag) => {
      const tagElement = document.createElement("span");
      tagElement.className = "tag-preview";
      tagElement.innerHTML = `
                #${tag}
                <i class="fas fa-times remove-tag" data-tag="${tag}"></i>
            `;
      previewContainer.appendChild(tagElement);
    });

    // Добавляем обработчики для удаления тегов
    previewContainer.querySelectorAll(".remove-tag").forEach((icon) => {
      icon.addEventListener("click", function () {
        const tagToRemove = this.getAttribute("data-tag");
        const tagsInput = document.getElementById("postTags");
        const tags = tagsInput.value
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag && tag !== tagToRemove);
        tagsInput.value = tags.join(", ");
        updateTagsPreview();
      });
    });
  }

  // Редактирование поста
  function editPost(postId) {
    const posts = getPosts();
    const post = posts.find((p) => p.id === postId);

    if (!post) {
      showMessage("Пост не найден", "error");
      return;
    }

    // Переходим на страницу создания поста
    document.querySelector('.nav-link[data-page="create"]').click();

    // Заполняем форму данными поста
    setTimeout(() => {
      document.getElementById("postContent").value = post.content;
      document.getElementById("postTags").value = post.tags
        ? post.tags.join(", ")
        : "";

      // Устанавливаем видимость
      const visibilityRadio = document.querySelector(
        `input[name="visibility"][value="${post.visibility}"]`
      );
      if (visibilityRadio) {
        visibilityRadio.checked = true;
      }

      // Обновляем предпросмотр тегов
      updateTagsPreview();

      // Меняем кнопку публикации на кнопку обновления
      const publishBtn = document.getElementById("publishPostBtn");
      publishBtn.innerHTML = '<i class="fas fa-save"></i> Обновить пост';
      publishBtn.dataset.editingPostId = postId;

      // Удаляем старый обработчик и добавляем новый для обновления
      publishBtn.replaceWith(publishBtn.cloneNode(true));
      document
        .getElementById("publishPostBtn")
        .addEventListener("click", handleUpdatePost);

      // Добавляем кнопку отмены
      const formActions = document.querySelector(".form-actions");
      if (!formActions.querySelector("#cancelEditBtn")) {
        const cancelBtn = document.createElement("button");
        cancelBtn.id = "cancelEditBtn";
        cancelBtn.className = "btn-secondary";
        cancelBtn.innerHTML =
          '<i class="fas fa-times"></i> Отменить редактирование';
        cancelBtn.addEventListener("click", cancelEditPost);
        formActions.appendChild(cancelBtn);
      }

      showMessage(
        'Редактирование поста. Внесите изменения и нажмите "Обновить пост".',
        "success"
      );
    }, 100);
  }

  // Обновление поста
  function handleUpdatePost() {
    const postId = parseInt(this.dataset.editingPostId);
    const content = document.getElementById("postContent").value.trim();
    const tagsInput = document.getElementById("postTags").value;
    const visibility = document.querySelector(
      'input[name="visibility"]:checked'
    ).value;

    // Валидация
    if (!content) {
      document.getElementById("postContentError").textContent =
        "Введите содержание поста";
      return;
    } else {
      document.getElementById("postContentError").textContent = "";
    }

    const result = updatePost(postId, content, tagsInput, visibility);

    if (result.success) {
      showMessage("Пост успешно обновлен!", "success");
      cancelEditPost();

      // Обновляем данные
      loadAllTags();

      // Переходим на домашнюю страницу
      document.querySelector('.nav-link[data-page="home"]').click();
    } else {
      showMessage(result.message, "error");
    }
  }

  // Отмена редактирования поста
  function cancelEditPost() {
    // Восстанавливаем оригинальную кнопку публикации
    const publishBtn = document.getElementById("publishPostBtn");
    publishBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Опубликовать';
    delete publishBtn.dataset.editingPostId;

    // Удаляем обработчик обновления и восстанавливаем оригинальный
    publishBtn.replaceWith(publishBtn.cloneNode(true));
    document
      .getElementById("publishPostBtn")
      .addEventListener("click", handleCreatePost);

    // Удаляем кнопку отмены
    const cancelBtn = document.getElementById("cancelEditBtn");
    if (cancelBtn) {
      cancelBtn.remove();
    }

    // Очищаем форму
    document.getElementById("postContent").value = "";
    document.getElementById("postTags").value = "";
    document.getElementById("tagsPreview").innerHTML = "";
    document.querySelector(
      'input[name="visibility"][value="public"]'
    ).checked = true;

    showMessage("Редактирование отменено", "info");
  }

  // Удаление поста
  function deletePostHandler(postId) {
    if (
      confirm(
        "Вы уверены, что хотите удалить этот пост? Это действие нельзя отменить."
      )
    ) {
      const result = deletePost(postId);

      if (result.success) {
        showMessage("Пост успешно удален", "success");

        // Обновляем данные
        loadAllTags();

        // Перезагружаем текущую страницу
        const activeSection = document.querySelector(".page-section.active");
        if (activeSection.id === "homeSection") {
          loadHomeFeed();
        } else if (activeSection.id === "profileSection") {
          loadProfileData();
        } else if (activeSection.id === "publicSection") {
          loadPublicPosts();
        }
      } else {
        showMessage(result.message, "error");
      }
    }
  }

  // Загрузка списка пользователей
  function loadUsersList(searchTerm = "") {
    if (!currentUser) return;

    const usersList = document.getElementById("usersList");
    const users = getUsers();

    // Фильтруем пользователей (исключая текущего и по поисковому запросу)
    let filteredUsers = users.filter(
      (user) =>
        user.id !== currentUser.id &&
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredUsers.length === 0) {
      usersList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>Пользователи не найдены</p>
                </div>
            `;
      return;
    }

    usersList.innerHTML = "";

    filteredUsers.forEach((user) => {
      const userElement = document.createElement("div");
      userElement.className = "user-item";

      // Проверяем, подписан ли текущий пользователь на этого пользователя
      const isSubscribed =
        currentUser.subscriptions &&
        currentUser.subscriptions.includes(user.id);

      userElement.innerHTML = `
                <div class="user-info-small">
                    <div class="avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div>
                        <h4>${user.username}</h4>
                        <p class="user-email">${
                          user.email || "Email не указан"
                        }</p>
                    </div>
                </div>
                <button class="${
                  isSubscribed ? "btn-unsubscribe" : "btn-subscribe"
                }" data-user-id="${user.id}">
                    <i class="fas ${
                      isSubscribed ? "fa-user-minus" : "fa-user-plus"
                    }"></i>
                    ${isSubscribed ? "Отписаться" : "Подписаться"}
                </button>
            `;

      usersList.appendChild(userElement);
    });

    // Добавляем обработчики для кнопок подписки/отписки
    usersList
      .querySelectorAll(".btn-subscribe, .btn-unsubscribe")
      .forEach((btn) => {
        btn.addEventListener("click", function () {
          const targetUserId = parseInt(this.dataset.userId);
          const isSubscribed = this.classList.contains("btn-unsubscribe");

          if (isSubscribed) {
            handleUnsubscribe(targetUserId);
          } else {
            handleSubscribe(targetUserId);
          }
        });
      });
  }

  // Обработка поиска пользователей
  function handleSearchUsers() {
    const searchTerm = this.value;
    loadUsersList(searchTerm);
  }

  // Подписка на пользователя
  function handleSubscribe(targetUserId) {
    if (!currentUser) return;

    const result = subscribeToUser(currentUser.id, targetUserId);

    if (result.success) {
      // Обновляем текущего пользователя
      currentUser = getCurrentUser();

      // Обновляем UI
      loadUsersList(document.getElementById("searchUsers").value);
      loadSubscriptions();
      loadHomeFeed(); // Обновляем ленту, так как могли появиться новые посты
      loadProfileData(); // Обновляем статистику профиля

      showMessage("Подписка оформлена", "success");
    } else {
      showMessage(result.message, "error");
    }
  }

  // Отписка от пользователя
  function handleUnsubscribe(targetUserId) {
    if (!currentUser) return;

    const result = unsubscribeFromUser(currentUser.id, targetUserId);

    if (result.success) {
      // Обновляем текущего пользователя
      currentUser = getCurrentUser();

      // Обновляем UI
      loadUsersList(document.getElementById("searchUsers").value);
      loadSubscriptions();
      loadHomeFeed(); // Обновляем ленту
      loadProfileData(); // Обновляем статистику профиля

      showMessage("Вы отписались от пользователя", "success");
    } else {
      showMessage(result.message, "error");
    }
  }

  // Загрузка подписок текущего пользователя
  function loadSubscriptions() {
    if (!currentUser) return;

    const subscriptionsList = document.getElementById("subscriptionsList");
    const users = getUsers();

    // Получаем пользователей, на которых подписан текущий пользователь
    const subscribedUsers = users.filter(
      (user) =>
        currentUser.subscriptions && currentUser.subscriptions.includes(user.id)
    );

    // Обновляем счетчик
    document.getElementById("subscriptionsCount").textContent =
      subscribedUsers.length;

    if (subscribedUsers.length === 0) {
      subscriptionsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-user-plus"></i>
                    <p>Вы еще ни на кого не подписаны</p>
                </div>
            `;
      return;
    }

    subscriptionsList.innerHTML = "";

    subscribedUsers.forEach((user) => {
      const userElement = document.createElement("div");
      userElement.className = "user-item";

      userElement.innerHTML = `
                <div class="user-info-small">
                    <div class="avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div>
                        <h4>${user.username}</h4>
                        <p class="user-email">${
                          user.email || "Email не указан"
                        }</p>
                    </div>
                </div>
                <button class="btn-unsubscribe" data-user-id="${user.id}">
                    <i class="fas fa-user-minus"></i> Отписаться
                </button>
            `;

      subscriptionsList.appendChild(userElement);
    });

    // Добавляем обработчики для кнопок отписки
    subscriptionsList.querySelectorAll(".btn-unsubscribe").forEach((btn) => {
      btn.addEventListener("click", function () {
        const targetUserId = parseInt(this.dataset.userId);
        handleUnsubscribe(targetUserId);
      });
    });
  }

  // Загрузка данных профиля
  function loadProfileData() {
    if (!currentUser) return;

    // Обновляем имя пользователя
    document.getElementById("profileUsername").textContent =
      currentUser.username;

    // Подсчитываем статистику
    const posts = getPosts();
    const users = getUsers();

    // Количество постов пользователя
    const userPosts = posts.filter((post) => post.authorId === currentUser.id);
    document.getElementById("postsCount").textContent = userPosts.length;

    // Количество подписок
    const subscriptionsCount = currentUser.subscriptions
      ? currentUser.subscriptions.length
      : 0;
    document.getElementById("subscriptionsCountProfile").textContent =
      subscriptionsCount;

    // Количество подписчиков (пользователей, которые подписаны на текущего пользователя)
    const followers = users.filter(
      (user) =>
        user.subscriptions && user.subscriptions.includes(currentUser.id)
    );
    document.getElementById("followersCount").textContent = followers.length;

    // Загружаем посты пользователя
    loadProfilePosts(userPosts);

    // Обработчики для фильтров профиля
    document
      .querySelectorAll(".profile-posts-filters .filter-btn")
      .forEach((btn) => {
        btn.addEventListener("click", function () {
          const filter = this.getAttribute("data-filter");

          // Обновляем активную кнопку
          document
            .querySelectorAll(".profile-posts-filters .filter-btn")
            .forEach((b) => {
              b.classList.remove("active");
            });
          this.classList.add("active");

          // Фильтруем посты
          filterProfilePosts(filter);
        });
      });
  }

  // Загрузка постов профиля
  function loadProfilePosts(posts) {
    const profilePostsContainer = document.getElementById("profilePosts");

    if (posts.length === 0) {
      profilePostsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-pen"></i>
                    <p>У вас еще нет постов</p>
                    <a href="#create" class="nav-link" data-page="create" style="margin-top: 15px; display: inline-block;">
                        <button class="btn-primary">Создать первый пост</button>
                    </a>
                </div>
            `;
      // Добавляем обработчик событий для кнопки
      setTimeout(() => {
        document
          .querySelector('a[data-page="create"]')
          .addEventListener("click", handleNavigation);
      }, 100);
      return;
    }

    // Сортируем посты по дате (сначала новые)
    const sortedPosts = [...posts].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    displayPosts(sortedPosts, profilePostsContainer, true);
  }

  // Фильтрация постов профиля
  function filterProfilePosts(filter) {
    const posts = getPosts();
    const userPosts = posts.filter((post) => post.authorId === currentUser.id);

    let filteredPosts;

    switch (filter) {
      case "public":
        filteredPosts = userPosts.filter(
          (post) => post.visibility === "public"
        );
        break;
      case "private":
        filteredPosts = userPosts.filter(
          (post) => post.visibility === "private"
        );
        break;
      case "hidden":
        filteredPosts = userPosts.filter(
          (post) => post.visibility === "hidden"
        );
        break;
      default:
        filteredPosts = userPosts;
    }

    loadProfilePosts(filteredPosts);
  }

  // Фильтрация постов профиля по тегу
  function filterProfilePostsByTag(tag) {
    const posts = getPosts();
    const userPosts = posts.filter(
      (post) =>
        post.authorId === currentUser.id &&
        (tag === "all" || (post.tags && post.tags.includes(tag)))
    );

    loadProfilePosts(userPosts);
  }

  // Сортировка постов
  function sortPosts(posts, sortBy) {
    const sortedPosts = [...posts];

    switch (sortBy) {
      case "newest":
        sortedPosts.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        break;
      case "oldest":
        sortedPosts.sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
        break;
      case "popular":
        sortedPosts.sort((a, b) => (b.likes || 0) - (a.likes || 0));
        break;
    }

    return sortedPosts;
  }

  // Закрытие модального окна скрытого поста
  function closeHiddenPostModal() {
    document.getElementById("hiddenPostModal").classList.remove("active");
  }

  // Показать сообщение
  function showMessage(text, type = "info", containerId = null) {
    // Создаем элемент сообщения
    const messageElement = document.createElement("div");
    messageElement.className = `auth-message ${type}`;
    messageElement.textContent = text;

    // Если указан контейнер, добавляем туда
    if (containerId) {
      const container = document.getElementById(containerId);
      container.innerHTML = "";
      container.appendChild(messageElement);
    } else {
      // Иначе показываем в верхней части страницы
      const existingMessage = document.querySelector(".global-message");
      if (existingMessage) {
        existingMessage.remove();
      }

      messageElement.classList.add("global-message");
      messageElement.style.cssText = `
                position: fixed;
                top: 80px;
                right: 20px;
                z-index: 9999;
                max-width: 300px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                animation: slideIn 0.3s ease;
            `;

      document.body.appendChild(messageElement);

      // Автоматическое скрытие через 5 секунд
      setTimeout(() => {
        if (messageElement.parentNode) {
          messageElement.style.animation = "slideOut 0.3s ease";
          setTimeout(() => {
            if (messageElement.parentNode) {
              messageElement.remove();
            }
          }, 300);
        }
      }, 5000);
    }

    // Добавляем анимации
    const style = document.createElement("style");
    style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
    document.head.appendChild(style);
  }
});
