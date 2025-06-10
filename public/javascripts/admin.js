document.addEventListener('DOMContentLoaded', () => {
    fetchUsers();

    // The event listener for the delete button is delegated to the table body
    // to handle dynamically added rows.
    const userTableBody = document.getElementById('user-table-body');
    if (userTableBody) {
        userTableBody.addEventListener('click', async (event) => {
            if (event.target.classList.contains('delete-user-btn')) {
                const userId = event.target.dataset.userId;
                if (confirm(`Are you sure you want to delete user ${userId}?`)) {
                    try {
                        const response = await fetch(`/admin/users/${userId}`, {
                            method: 'DELETE',
                        });

                        if (!response.ok) {
                            throw new Error('Failed to delete user');
                        }

                        // Refresh the user list
                        fetchUsers();

                    } catch (error) {
                        console.error('Error deleting user:', error);
                        alert('Could not delete user.');
                    }
                }
            }
        });
    }
});

async function fetchUsers() {
    try {
        const response = await fetch('/admin/users');
        if (!response.ok) {
            throw new Error('Failed to fetch users');
        }
        const users = await response.json();
        renderUserTable(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        const userTableBody = document.getElementById('user-table-body');
        if(userTableBody) {
            userTableBody.innerHTML = '<tr><td colspan="5">Failed to load users.</td></tr>';
        }
    }
}

function renderUserTable(users) {
    const userTableBody = document.getElementById('user-table-body');
    if (!userTableBody) return;

    userTableBody.innerHTML = ''; // Clear existing rows

    if (users.length === 0) {
        userTableBody.innerHTML = '<tr><td colspan="5">No users found.</td></tr>';
        return;
    }

    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.user_id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${new Date(user.created_at).toLocaleString()}</td>
            <td>
                <button class="btn-danger delete-user-btn" data-user-id="${user.user_id}">
                    <i class="fas fa-trash-alt"></i> Delete
                </button>
            </td>
        `;
        userTableBody.appendChild(row);
    });
}
