// Получаем элементы со страницы
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const newsContainer = document.getElementById("newsContainer");
const savedContainer = document.getElementById("savedContainer");

// Функция для получения сохраненных новостей
function getSavedNews() {
  const saved = localStorage.getItem("savedNews");
  return saved ? JSON.parse(saved) : [];
}

// Функция для сохранения новостей
function saveNews(article) {
  // Получаем сохраненные новости
  const saved = getSavedNews();

  // Добавляем к сохраненным новую новость
  saved.push(article);

  // Сохраняем в local storage
  localStorage.setItem("savedNews", JSON.stringify(saved));

  // Отображаем сохраненные новости
  renderSavedNews();
}

// Функция для удаления всех новостей
function deleteAllSavedNews() {
  // Очищаем local storage
  localStorage.removeItem("savedNews");
  
  // Перерисовываем список сохраненных новостей
  renderSavedNews();
}

// Функция для удаления конкретной новости
function deleteNews(index) {
  const saved = getSavedNews();
  saved.splice(index, 1);
  localStorage.setItem("savedNews", JSON.stringify(saved));
  renderSavedNews();
}

// Отображение сохраненных новостей
function renderSavedNews() {
  // Получаем сохраненные новости
  const saved = getSavedNews();

  // Кладем в saved container новости в виде html
  if (saved.length === 0) {
    savedContainer.innerHTML = '<p>Нет сохраненных новостей</p>';
  } else {
    savedContainer.innerHTML = saved
      .map(
        (article, index) => `
        <div class="article">
          <h3>${article.title}</h3>
          <p>${article.description || ""}</p>
          <div class="button-group">
            <button class="delete-btn" onclick='deleteNews(${index})'>Удалить</button>
          </div>
        </div>
      `
      )
      .join("");
  }
}

// Обработка нажатия на кнопку поиска
searchBtn.addEventListener("click", async () => {
  // Получаем текст из поля ввода
  const query = searchInput.value;

  if (!query.trim()) {
    alert("Введите текст для поиска");
    return;
  }

  // Отправляем запрос, получаем ответ
  try {
    const res = await fetch(`/api/news?q=${query}`);
    
    // Из всего ответа нам нужен только json
    const articles = await res.json();

    // Отображаем новости в news container
    if (articles.length === 0) {
      newsContainer.innerHTML = '<p>Новости не найдены</p>';
    } else {
      newsContainer.innerHTML = articles
        .map(
          (article) => `
          <div class="article">
            <h3>${article.title}</h3>
            <p>${article.description || ""}</p>
            <div class="button-group">
              <button class="save-btn" onclick='saveNews(${JSON.stringify(article).replace(/'/g, "&#39;")})'>Сохранить</button>
            </div>
          </div>
        `
        )
        .join("");
    }
  } catch (error) {
    newsContainer.innerHTML = '<p>Ошибка при загрузке новостей</p>';
  }
});

// Создаем кнопку удаления всех новостей
const deleteAllBtn = document.createElement("button");
deleteAllBtn.textContent = "Удалить все сохраненные";
deleteAllBtn.className = "delete-all-btn";
deleteAllBtn.onclick = deleteAllSavedNews;

// Добавляем кнопку после заголовка "Saved"
const savedTitle = document.querySelector("#savedContainer").previousElementSibling;
savedTitle.appendChild(deleteAllBtn);

// Загружаем сохраненные новости при старте
renderSavedNews();