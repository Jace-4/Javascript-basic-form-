let contacts = JSON.parse(localStorage.getItem('contacts') || '[]');
let editIndex = -1;
let dragSrcIndex = null;

// Save contacts to localStorage
function save() {
  localStorage.setItem('contacts', JSON.stringify(contacts));
}


function validate() {
  const name  = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();

  const showError = (id, condition) => {
    document.getElementById(id).style.display = condition ? 'block' : 'none';
  };

  showError('err-name',  !name);
  showError('err-email', !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  showError('err-phone', !phone);

  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone) {
    return false;
  }
  return true;
}

// Handle Add or Save edit 
function handleSubmit() {
  if (!validate()) return;

  const name  = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();

  if (editIndex === -1) {
    // Add new contact
    contacts.push({ name, email, phone });
  } else {
    // Update existing contact
    contacts[editIndex] = { name, email, phone };
    editIndex = -1;
    document.getElementById('form-title').textContent = 'Add New Contact';
    document.getElementById('submit-btn').textContent = 'Add Contact';
    document.getElementById('cancel-btn').style.display = 'none';
  }

  save();
  clearForm();
  renderList();
}

//clear form & error message
function clearForm() {
  ['name', 'email', 'phone'].forEach(id => {
    document.getElementById(id).value = '';
  });
  ['err-name', 'err-email', 'err-phone'].forEach(id => {
    document.getElementById(id).style.display = 'none';
  });
}


function cancelEdit() {
  editIndex = -1;
  clearForm();
  document.getElementById('form-title').textContent = 'Add New Contact';
  document.getElementById('submit-btn').textContent = 'Add Contact';
  document.getElementById('cancel-btn').style.display = 'none';
}

// to delete contact
function deleteContact(i) {
  contacts.splice(i, 1);
  save();
  renderList();
}

// contact into the form for editing
function editContact(i) {
  editIndex = i;
  const c = contacts[i];
  document.getElementById('name').value  = c.name;
  document.getElementById('email').value = c.email;
  document.getElementById('phone').value = c.phone;
  document.getElementById('form-title').textContent = 'Edit Contact';
  document.getElementById('submit-btn').textContent = 'Save Changes';
  document.getElementById('cancel-btn').style.display = 'inline-block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderList() {
  const query = document.getElementById('search').value.toLowerCase();
  const list  = document.getElementById('contacts-list');

  // Filter contacts based on search query
  const filtered = contacts
    .map((c, i) => ({ ...c, realIndex: i }))
    .filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query)
    );


  if (filtered.length === 0) {
    const msg = contacts.length === 0
      ? 'No contacts yet. Add one above!'
      : 'No contacts match your search.';
    list.innerHTML = `<div class="empty-state"><p>${msg}</p></div>`;
    return;
  }

  list.innerHTML = '';

  filtered.forEach(c => {
    const card = document.createElement('div');
    card.className = 'contact-card';
    card.draggable = true;
    card.dataset.index = c.realIndex;

    card.innerHTML = `
      <div class="contact-info">
        <div class="contact-name">${escHtml(c.name)}</div>
        <div class="contact-detail">${escHtml(c.email)}</div>
        <div class="contact-detail">${escHtml(c.phone)}</div>
      </div>
      <div class="card-actions">
        <button class="btn-edit" onclick="editContact(${c.realIndex})">Edit</button>
        <button class="btn-delete" onclick="deleteContact(${c.realIndex})">Delete</button>
      </div>
    `;

//drag and drop 
    card.addEventListener('dragstart', () => {
      dragSrcIndex = c.realIndex;
      card.classList.add('dragging');
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
    });

    card.addEventListener('dragover', e => {
      e.preventDefault();
      card.classList.add('drag-over');
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
    });

    card.addEventListener('drop', () => {
      card.classList.remove('drag-over');
      if (dragSrcIndex === null || dragSrcIndex === c.realIndex) return;
      const moved = contacts.splice(dragSrcIndex, 1)[0];
      contacts.splice(c.realIndex, 0, moved);
      dragSrcIndex = null;
      save();
      renderList();
    });

    list.appendChild(card);
  });
}


renderList();
