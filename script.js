// Sample initial members data
let members = [
    { id: 1, number: "1.", firstName: "Muhammad", lastName: "ROZAQTA", email: "rozaqta@gmail.com" },
    { id: 2, number: "2.", firstName: "Front", lastName: "Name", email: "nama@gmail.com" },
    { id: 3, number: "3.", firstName: "Front", lastName: "Name", email: "nama@gmail.com" },
    { id: 4, number: "4.", firstName: "Front", lastName: "Name", email: "nama@gmail.com" }
];

let isEditing = false;
let currentEditId = null;

// DOM Elements
const memberForm = document.getElementById('memberForm');
const membersGrid = document.getElementById('membersGrid');
const createBtn = document.getElementById('createBtn');
const cancelBtn = document.getElementById('cancelBtn');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const closeModal = document.getElementById('closeModal');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderMembers();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Form submission
    memberForm.addEventListener('submit', handleFormSubmit);
    
    // Cancel button
    cancelBtn.addEventListener('click', cancelEdit);
    
    // Modal close
    closeModal.addEventListener('click', () => {
        editModal.classList.remove('active');
    });
    
    // Close modal on outside click
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            editModal.classList.remove('active');
        }
    });
    
    // Edit form submission
    editForm.addEventListener('submit', handleEditSubmit);
}

// Render members to the grid
function renderMembers() {
    membersGrid.innerHTML = '';
    
    if (members.length === 0) {
        membersGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>No members yet. Add your first member!</p>
            </div>
        `;
        return;
    }
    
    members.forEach(member => {
        const memberCard = createMemberCard(member);
        membersGrid.appendChild(memberCard);
    });
}

// Create member card element
function createMemberCard(member) {
    const card = document.createElement('div');
    card.className = 'member-card';
    card.dataset.id = member.id;
    
    card.innerHTML = `
        <div class="member-number">${member.number}</div>
        <div class="member-name">${member.firstName} ${member.lastName}</div>
        <div class="member-email">${member.email}</div>
        <div class="card-actions">
            <button class="btn-edit" data-id="${member.id}">
                EDIT
            </button>
            <button class="btn-delete" data-id="${member.id}">
                DELETE
            </button>
        </div>
    `;
    
    // Add event listeners to buttons
    const editBtn = card.querySelector('.btn-edit');
    const deleteBtn = card.querySelector('.btn-delete');
    
    editBtn.addEventListener('click', () => openEditModal(member.id));
    deleteBtn.addEventListener('click', () => deleteMember(member.id));
    
    return card;
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    
    // Validation
    if (!firstName || !lastName || !email) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    if (isEditing && currentEditId) {
        // Update existing member
        updateMember(currentEditId, firstName, lastName, email);
        cancelEdit();
    } else {
        // Create new member
        const newMember = {
            id: members.length > 0 ? Math.max(...members.map(m => m.id)) + 1 : 1,
            number: `${members.length + 1}.`,
            firstName,
            lastName,
            email
        };
        
        members.push(newMember);
        renderMembers();
        showToast('Member created successfully!', 'success');
    }
    
    memberForm.reset();
}

// Open edit modal
function openEditModal(id) {
    const member = members.find(m => m.id === id);
    if (!member) return;
    
    document.getElementById('editId').value = member.id;
    document.getElementById('editFirstName').value = member.firstName;
    document.getElementById('editLastName').value = member.lastName;
    document.getElementById('editEmail').value = member.email;
    
    editModal.classList.add('active');
}

// Handle edit form submission
function handleEditSubmit(e) {
    e.preventDefault();
    
    const id = parseInt(document.getElementById('editId').value);
    const firstName = document.getElementById('editFirstName').value.trim();
    const lastName = document.getElementById('editLastName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    
    if (!firstName || !lastName || !email) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    updateMember(id, firstName, lastName, email);
    editModal.classList.remove('active');
    showToast('Member updated successfully!', 'success');
}

// Update member
function updateMember(id, firstName, lastName, email) {
    const index = members.findIndex(m => m.id === id);
    if (index !== -1) {
        members[index] = {
            ...members[index],
            firstName,
            lastName,
            email
        };
        renderMembers();
    }
}

// Delete member
function deleteMember(id) {
    if (confirm('Are you sure you want to delete this member?')) {
        members = members.filter(member => member.id !== id);
        
        // Renumber remaining members
        members.forEach((member, index) => {
            member.number = `${index + 1}.`;
        });
        
        renderMembers();
        showToast('Member deleted successfully!', 'success');
        
        // If we were editing this member, cancel edit mode
        if (isEditing && currentEditId === id) {
            cancelEdit();
        }
    }
}

// Cancel edit mode
function cancelEdit() {
    isEditing = false;
    currentEditId = null;
    memberForm.reset();
    createBtn.querySelector('.btn-text').textContent = 'CREATE';
    cancelBtn.style.display = 'none';
    
    // Change form title
    document.querySelector('.form-section .section-title').textContent = 'Create.';
}

// Show toast notification
function showToast(message, type = 'success') {
    // Remove existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Email validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape key closes modal
    if (e.key === 'Escape' && editModal.classList.contains('active')) {
        editModal.classList.remove('active');
    }
    
    // Enter key submits form if focus is in form
    if (e.key === 'Enter' && e.target.classList.contains('form-input')) {
        if (!e.shiftKey) {
            e.preventDefault();
            if (editModal.classList.contains('active')) {
                editForm.requestSubmit();
            } else {
                memberForm.requestSubmit();
            }
        }
    }
});