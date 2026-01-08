// data.js - Инициализация данных и мок-данные для приложения

// Инициализация данных в localStorage, если их нет
function initializeData() {
  // Проверяем, есть ли данные в localStorage
  if (!localStorage.getItem("socialhub_initialized")) {
    console.log("Инициализация данных SocialHub...");

    // Инициализируем пользователей
    const users = [
      {
        id: 1,
        username: "admin",
        password: "admin123", // В реальном приложении пароли должны быть хешированы!
        email: "admin@socialhub.com",
        registeredAt: new Date("2023-01-15").toISOString(),
        subscriptions: [2, 3],
      },
      {
        id: 2,
        username: "alex_developer",
        password: "alex123",
        email: "alex@example.com",
        registeredAt: new Date("2023-02-20").toISOString(),
        subscriptions: [1, 3],
      },
      {
        id: 3,
        username: "mary_designer",
        password: "mary123",
        email: "mary@example.com",
        registeredAt: new Date("2023-03-10").toISOString(),
        subscriptions: [1],
      },
      {
        id: 4,
        username: "john_traveler",
        password: "john123",
        email: "john@example.com",
        registeredAt: new Date("2023-04-05").toISOString(),
        subscriptions: [1, 2],
      },
    ];

    // Инициализируем посты
    const posts = [
      {
        id: 1,
        authorId: 1,
        authorName: "admin",
        content:
          "Добро пожаловать в SocialHub! Это демонстрационный пост. Вы можете создавать свои посты, подписываться на других пользователей и комментировать их посты.",
        tags: ["приветствие", "новости"],
        visibility: "public",
        createdAt: new Date("2023-05-01T10:30:00").toISOString(),
        likes: 5,
        comments: [
          {
            id: 1,
            authorId: 2,
            authorName: "alex_developer",
            content: "Отличная платформа! Уже пробовал создавать посты.",
            createdAt: new Date("2023-05-01T12:15:00").toISOString(),
          },
          {
            id: 2,
            authorId: 3,
            authorName: "mary_designer",
            content: "Нравится дизайн! Хорошая работа.",
            createdAt: new Date("2023-05-01T14:45:00").toISOString(),
          },
        ],
      },
      {
        id: 2,
        authorId: 2,
        authorName: "alex_developer",
        content:
          "Сегодня изучал новые возможности JavaScript ES2023. Особенно понравились новые методы работы с массивами. Кто еще изучает современный JS?",
        tags: ["программирование", "javascript", "обучение"],
        visibility: "public",
        createdAt: new Date("2023-05-10T15:20:00").toISOString(),
        likes: 3,
        comments: [
          {
            id: 3,
            authorId: 1,
            authorName: "admin",
            content:
              "Я тоже слежу за обновлениями! Особенно жду новые возможности в TypeScript 5.0.",
            createdAt: new Date("2023-05-10T16:30:00").toISOString(),
          },
        ],
      },
      {
        id: 3,
        authorId: 3,
        authorName: "mary_designer",
        content:
          "Завершила новый проект по дизайну интерфейса для мобильного приложения. Использовала Figma и новые принципы дизайна Material You.",
        tags: ["дизайн", "figma", "ui/ux"],
        visibility: "private",
        createdAt: new Date("2023-05-12T09:45:00").toISOString(),
        likes: 4,
        comments: [],
      },
      {
        id: 4,
        authorId: 4,
        authorName: "john_traveler",
        content:
          "Только что вернулся из поездки в Японию. Невероятная страна! Особенно понравился Киото с его древними храмами.",
        tags: ["путешествия", "япония", "отдых"],
        visibility: "public",
        createdAt: new Date("2023-05-15T18:10:00").toISOString(),
        likes: 7,
        comments: [
          {
            id: 4,
            authorId: 3,
            authorName: "mary_designer",
            content:
              "Обожаю Японию! Обязательно посетите Нару, там олени ходят прямо по городу.",
            createdAt: new Date("2023-05-15T20:05:00").toISOString(),
          },
        ],
      },
      {
        id: 5,
        authorId: 1,
        authorName: "admin",
        content:
          "Это скрытый пост. Его могут видеть только те, у кого есть прямая ссылка или те, кому я специально разрешил доступ.",
        tags: ["секретно", "личное"],
        visibility: "hidden",
        createdAt: new Date("2023-05-18T11:20:00").toISOString(),
        likes: 1,
        comments: [],
      },
    ];

    // Сохраняем данные в localStorage
    localStorage.setItem("socialhub_users", JSON.stringify(users));
    localStorage.setItem("socialhub_posts", JSON.stringify(posts));
    localStorage.setItem("socialhub_nextUserId", "5");
    localStorage.setItem("socialhub_nextPostId", "6");
    localStorage.setItem("socialhub_nextCommentId", "5");
    localStorage.setItem("socialhub_initialized", "true");

    console.log("Данные инициализированы!");
  }
}

// Получение данных из localStorage
function getData(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
}

// Сохранение данных в localStorage
function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Получение всех пользователей
function getUsers() {
  return getData("socialhub_users") || [];
}

// Получение всех постов
function getPosts() {
  return getData("socialhub_posts") || [];
}

// Получение текущего пользователя
function getCurrentUser() {
  return getData("socialhub_currentUser") || null;
}

// Установка текущего пользователя
function setCurrentUser(user) {
  if (user) {
    saveData("socialhub_currentUser", user);
  } else {
    localStorage.removeItem("socialhub_currentUser");
  }
}

// Получение следующего ID пользователя
function getNextUserId() {
  return parseInt(localStorage.getItem("socialhub_nextUserId") || "1");
}

// Получение следующего ID поста
function getNextPostId() {
  return parseInt(localStorage.getItem("socialhub_nextPostId") || "1");
}

// Получение следующего ID комментария
function getNextCommentId() {
  return parseInt(localStorage.getItem("socialhub_nextCommentId") || "1");
}

// Увеличение счетчиков ID
function incrementNextUserId() {
  const nextId = getNextUserId() + 1;
  localStorage.setItem("socialhub_nextUserId", nextId.toString());
  return nextId - 1;
}

function incrementNextPostId() {
  const nextId = getNextPostId() + 1;
  localStorage.setItem("socialhub_nextPostId", nextId.toString());
  return nextId - 1;
}

function incrementNextCommentId() {
  const nextId = getNextCommentId() + 1;
  localStorage.setItem("socialhub_nextCommentId", nextId.toString());
  return nextId - 1;
}

// Добавление нового пользователя
function addUser(username, password, email = "") {
  const users = getUsers();

  // Проверяем, существует ли пользователь с таким именем
  if (users.find((user) => user.username === username)) {
    return {
      success: false,
      message: "Пользователь с таким именем уже существует",
    };
  }

  const newUser = {
    id: incrementNextUserId(),
    username,
    password, // В реальном приложении пароль должен быть хеширован!
    email,
    registeredAt: new Date().toISOString(),
    subscriptions: [],
  };

  users.push(newUser);
  saveData("socialhub_users", users);

  return { success: true, user: newUser };
}

// Аутентификация пользователя
function authenticateUser(username, password) {
  const users = getUsers();
  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (user) {
    // Создаем копию без пароля для безопасности
    const { password, ...userWithoutPassword } = user;
    setCurrentUser(userWithoutPassword);
    return { success: true, user: userWithoutPassword };
  }

  return { success: false, message: "Неверное имя пользователя или пароль" };
}

// Выход пользователя
function logoutUser() {
  setCurrentUser(null);
  return { success: true };
}

// Добавление нового поста
function addPost(authorId, content, tags = [], visibility = "public") {
  const posts = getPosts();
  const users = getUsers();
  const author = users.find((user) => user.id === authorId);

  if (!author) {
    return { success: false, message: "Пользователь не найден" };
  }

  const newPost = {
    id: incrementNextPostId(),
    authorId,
    authorName: author.username,
    content,
    tags: Array.isArray(tags)
      ? tags
      : tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag),
    visibility,
    createdAt: new Date().toISOString(),
    likes: 0,
    comments: [],
  };

  posts.push(newPost);
  saveData("socialhub_posts", posts);

  return { success: true, post: newPost };
}

// Редактирование поста
function updatePost(postId, content, tags = [], visibility = null) {
  const posts = getPosts();
  const postIndex = posts.findIndex((post) => post.id === postId);

  if (postIndex === -1) {
    return { success: false, message: "Пост не найден" };
  }

  posts[postIndex].content = content || posts[postIndex].content;

  if (tags) {
    posts[postIndex].tags = Array.isArray(tags)
      ? tags
      : tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag);
  }

  if (visibility) {
    posts[postIndex].visibility = visibility;
  }

  saveData("socialhub_posts", posts);

  return { success: true, post: posts[postIndex] };
}

// Удаление поста
function deletePost(postId) {
  const posts = getPosts();
  const updatedPosts = posts.filter((post) => post.id !== postId);

  if (updatedPosts.length === posts.length) {
    return { success: false, message: "Пост не найден" };
  }

  saveData("socialhub_posts", updatedPosts);

  return { success: true };
}

// Подписка на пользователя
function subscribeToUser(currentUserId, targetUserId) {
  const users = getUsers();
  const currentUserIndex = users.findIndex((user) => user.id === currentUserId);

  if (currentUserIndex === -1) {
    return { success: false, message: "Пользователь не найден" };
  }

  if (!users[currentUserIndex].subscriptions.includes(targetUserId)) {
    users[currentUserIndex].subscriptions.push(targetUserId);
    saveData("socialhub_users", users);

    // Обновляем текущего пользователя в localStorage
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === currentUserId) {
      currentUser.subscriptions = users[currentUserIndex].subscriptions;
      setCurrentUser(currentUser);
    }
  }

  return { success: true };
}

// Отписка от пользователя
function unsubscribeFromUser(currentUserId, targetUserId) {
  const users = getUsers();
  const currentUserIndex = users.findIndex((user) => user.id === currentUserId);

  if (currentUserIndex === -1) {
    return { success: false, message: "Пользователь не найден" };
  }

  users[currentUserIndex].subscriptions = users[
    currentUserIndex
  ].subscriptions.filter((id) => id !== targetUserId);
  saveData("socialhub_users", users);

  // Обновляем текущего пользователя в localStorage
  const currentUser = getCurrentUser();
  if (currentUser && currentUser.id === currentUserId) {
    currentUser.subscriptions = users[currentUserIndex].subscriptions;
    setCurrentUser(currentUser);
  }

  return { success: true };
}

// Добавление комментария
function addComment(postId, authorId, content) {
  const posts = getPosts();
  const users = getUsers();
  const postIndex = posts.findIndex((post) => post.id === postId);

  if (postIndex === -1) {
    return { success: false, message: "Пост не найден" };
  }

  const author = users.find((user) => user.id === authorId);

  if (!author) {
    return { success: false, message: "Пользователь не найден" };
  }

  const newComment = {
    id: incrementNextCommentId(),
    authorId,
    authorName: author.username,
    content,
    createdAt: new Date().toISOString(),
  };

  posts[postIndex].comments.push(newComment);
  saveData("socialhub_posts", posts);

  return { success: true, comment: newComment };
}

// Лайк поста
function likePost(postId) {
  const posts = getPosts();
  const postIndex = posts.findIndex((post) => post.id === postId);

  if (postIndex === -1) {
    return { success: false, message: "Пост не найден" };
  }

  posts[postIndex].likes = (posts[postIndex].likes || 0) + 1;
  saveData("socialhub_posts", posts);

  return { success: true, likes: posts[postIndex].likes };
}

// Инициализируем данные при загрузке скрипта
initializeData();
