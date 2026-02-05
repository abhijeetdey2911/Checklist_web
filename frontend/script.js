(() => {
  const STORAGE_KEY = "checklist-boards-v1";

  const boardTitleInput = document.getElementById("board-title");
  const boardDescriptionInput = document.getElementById("board-description");
  const boardBadge = document.getElementById("board-badge");
  const boardListEl = document.getElementById("board-list");
  const addBoardBtn = document.getElementById("add-board");
  const boardTotalEl = document.getElementById("board-total");

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const list = document.getElementById("task-list");
  const countLabel = document.getElementById("task-count");
  const clearCompletedBtn = document.getElementById("clear-completed");

  /**
   * @typedef {{ id: string; text: string; completed: boolean; createdAt: number }} Task
   * @typedef {{ id: string; name: string; description: string; tasks: Task[]; createdAt: number }} Board
   */

  /** @type {Board[]} */
  let boards = [];
  /** @type {string | null} */
  let currentBoardId = null;

  function loadBoards() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        boards = parsed;
        if (boards.length) {
          currentBoardId = boards[0].id;
        }
      }
    } catch {
      // ignore broken storage
    }
  }

  function saveBoards() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(boards));
    } catch {
      // ignore if storage is unavailable
    }
  }

  function ensureDefaultBoard() {
    if (boards.length === 0) {
      const now = Date.now();
      const id = String(now);
      boards.push({
        id,
        name: "My first work file",
        description: "",
        tasks: [],
        createdAt: now,
      });
      currentBoardId = id;
      saveBoards();
    }
    if (!currentBoardId && boards.length > 0) {
      currentBoardId = boards[0].id;
    }
  }

  function getCurrentBoard() {
    return boards.find((b) => b.id === currentBoardId) || null;
  }

  function updateCount(board) {
    const tasks = board ? board.tasks : [];
    const active = tasks.filter((t) => !t.completed).length;
    const total = tasks.length;
    const label =
      total === 0
        ? "No items yet"
        : active === 0
        ? "All done"
        : `${active} of ${total} left`;
    countLabel.textContent = label;
    clearCompletedBtn.disabled = !tasks.some((t) => t.completed);
  }

  function renderTask(board, task) {
    const li = document.createElement("li");
    li.className = "task-item" + (task.completed ? " completed" : "");
    li.dataset.id = task.id;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "task-toggle";
    toggle.setAttribute("aria-label", "Toggle task");
    toggle.addEventListener("click", () => {
      task.completed = !task.completed;
      li.classList.toggle("completed", task.completed);
      saveBoards();
      updateCount(board);
      renderBoardList();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "task-delete";
    deleteBtn.setAttribute("aria-label", "Delete task");
    deleteBtn.textContent = "×";
    deleteBtn.addEventListener("click", () => {
      board.tasks = board.tasks.filter((t) => t.id !== task.id);
      li.remove();
      saveBoards();
      updateCount(board);
      renderBoardList();
    });

    li.appendChild(toggle);
    li.appendChild(text);
    li.appendChild(deleteBtn);

    return li;
  }

  function renderTasks(board) {
    list.innerHTML = "";
    if (!board) {
      countLabel.textContent = "No work file selected";
      clearCompletedBtn.disabled = true;
      return;
    }
    board.tasks
      .slice()
      .sort((a, b) => a.createdAt - b.createdAt)
      .forEach((task) => {
        list.appendChild(renderTask(board, task));
      });
    updateCount(board);
  }

  function renderBoardDetails() {
    const board = getCurrentBoard();
    if (!board) {
      boardTitleInput.value = "";
      boardDescriptionInput.value = "";
      boardBadge.textContent = "No work file";
      renderTasks(null);
      return;
    }
    boardTitleInput.value = board.name;
    boardDescriptionInput.value = board.description || "";
    const done = board.tasks.filter((t) => t.completed).length;
    boardBadge.textContent =
      board.tasks.length === 0
        ? "No tasks"
        : done === 0
        ? "Tasks pending"
        : `${done}/${board.tasks.length} done`;
    renderTasks(board);
  }

  function renderBoardList() {
    boardListEl.innerHTML = "";
    boardTotalEl.textContent = String(boards.length);
    boards
      .slice()
      .sort((a, b) => a.createdAt - b.createdAt)
      .forEach((board) => {
        const li = document.createElement("li");
        li.className =
          "board-list-item" + (board.id === currentBoardId ? " active" : "");
        li.dataset.id = board.id;

        const mainInfo = document.createElement("div");
        mainInfo.className = "board-list-main";

        const nameSpan = document.createElement("span");
        nameSpan.className = "board-list-name";
        nameSpan.textContent = board.name || "Untitled work file";

        const metaSpan = document.createElement("span");
        metaSpan.className = "board-list-meta";
        const total = board.tasks.length;
        const done = board.tasks.filter((t) => t.completed).length;
        metaSpan.textContent =
          total === 0 ? "0" : done === 0 ? String(total) : `${done}/${total}`;

        mainInfo.appendChild(nameSpan);
        mainInfo.appendChild(metaSpan);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "board-delete-btn";
        deleteBtn.setAttribute("aria-label", "Delete work file");
        deleteBtn.textContent = "×";
        deleteBtn.addEventListener("click", (event) => {
          event.stopPropagation();

          const index = boards.findIndex((b) => b.id === board.id);
          if (index === -1) return;

          boards.splice(index, 1);

          if (currentBoardId === board.id) {
            currentBoardId = boards[index]?.id || boards[index - 1]?.id || null;
          }

          saveBoards();

          if (!boards.length) {
            ensureDefaultBoard();
          }

          renderBoardList();
          renderBoardDetails();
        });

        li.appendChild(mainInfo);
        li.appendChild(deleteBtn);

        li.addEventListener("click", () => {
          if (currentBoardId === board.id) return;
          currentBoardId = board.id;
          renderBoardList();
          renderBoardDetails();
        });

        boardListEl.appendChild(li);
      });
  }

  function createBoard() {
    const now = Date.now();
    const id = String(now);
    const index = boards.length + 1;
    const board = {
      id,
      name: `Work file ${index}`,
      description: "",
      tasks: [],
      createdAt: now,
    };
    boards.push(board);
    currentBoardId = id;
    saveBoards();
    renderBoardList();
    renderBoardDetails();
    boardTitleInput.focus();
    boardTitleInput.select();
  }

  // Events for board metadata
  boardTitleInput.addEventListener("input", () => {
    const board = getCurrentBoard();
    if (!board) return;
    board.name = boardTitleInput.value.trim();
    saveBoards();
    renderBoardList();
  });

  boardDescriptionInput.addEventListener("input", () => {
    const board = getCurrentBoard();
    if (!board) return;
    board.description = boardDescriptionInput.value;
    saveBoards();
  });

  addBoardBtn.addEventListener("click", () => {
    createBoard();
  });

  // Task events
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const board = getCurrentBoard();
    if (!board) return;

    const raw = input.value.trim();
    if (!raw) return;

    // Support comma-separated tasks while keeping single-task input working
    const pieces = raw
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    if (pieces.length === 0) return;

    const now = Date.now();
    const createdTasks = pieces.map((text, index) => {
      const task = {
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : String(now + index),
        text,
        completed: false,
        createdAt: now + index,
      };
      board.tasks.push(task);
      return task;
    });

    saveBoards();

    createdTasks.forEach((task) => {
      const node = renderTask(board, task);
      list.appendChild(node);
    });

    updateCount(board);
    renderBoardList();
    input.value = "";
    input.focus();
  });

  clearCompletedBtn.addEventListener("click", () => {
    const board = getCurrentBoard();
    if (!board) return;
    const hasCompleted = board.tasks.some((t) => t.completed);
    if (!hasCompleted) return;
    board.tasks = board.tasks.filter((t) => !t.completed);
    saveBoards();
    renderTasks(board);
    renderBoardList();
  });

  // Initialize
  loadBoards();
  ensureDefaultBoard();
  renderBoardList();
  renderBoardDetails();
})();



function saveWorkFile() {
  const data = {
    name: "Algorithms",
    description: "DSA checklist",
    tasks: [
      { title: "Linear Search", completed: false },
      { title: "Binary Search", completed: false }
    ]
  };

  fetch("http://localhost:5000/api/workfiles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  })
  .then(res => res.json())
  .then(result => {
    console.log("Saved:", result);
  });
}

saveWorkFile();
