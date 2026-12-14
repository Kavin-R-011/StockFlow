import { useState } from 'react';
import { Plus } from 'lucide-react';
import ListPage from '../components/ListPage';
import Badge from '../components/Badge';
import { FormModal, Modal } from '../components/Modal';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function Users() {
  const toast = useToast();
  const [modal, setModal] = useState(null);
  const [version, setVersion] = useState(0);
  const user = modal?.user;
  const done = (message) => { setVersion((v) => v + 1); toast(message); };

  const save = async (body) => {
    await (user ? api.patch(`/users/${user._id}`, body) : api.post('/users', body));
    done(user ? 'Staff member updated' : 'Staff member added');
  };
  const toggle = async () => {
    await api.patch(`/users/${user._id}/status`, { isActive: !user.isActive });
    done(user.isActive ? 'Account deactivated' : 'Account activated');
  };

  const columns = [
    { title: 'Name', render: (u) => <span className="font-medium">{u.name}</span> },
    { title: 'Email', render: (u) => u.email },
    { title: 'Role', render: (u) => u.role },
    { title: 'Status', render: (u) => <Badge status={u.isActive ? 'ACTIVE' : 'INACTIVE'} /> },
    { title: 'Actions', render: (u) => u.role === 'STAFF' && (
      <div className="flex gap-2">
        <button className="btn-ghost" onClick={() => setModal({ type: 'form', user: u })}>Edit</button>
        <button className="btn-ghost" onClick={() => setModal({ type: 'status', user: u })}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
      </div>
    ) },
  ];

  return (
    <>
      <ListPage url="/users" columns={columns} reloadKey={version} placeholder="Search by name or email..."
        filters={[{ name: 'isActive', label: 'All statuses', options: [['true', 'Active'], ['false', 'Inactive']] }]}
        toolbar={<button className="btn" onClick={() => setModal({ type: 'form' })}><Plus className="size-4" />Add User</button>} />
      {modal?.type === 'form' && (
        <FormModal title={user ? 'Edit staff member' : 'Add staff member'} submitLabel="Save user" initial={user ? { name: user.name, email: user.email } : {}}
          fields={[
            { name: 'name', label: 'Name' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'password', label: user ? 'New password (leave blank to keep)' : 'Password', type: 'password', required: !user, autoComplete: 'new-password' },
          ]}
          onSave={save} onClose={() => setModal(null)} />
      )}
      {modal?.type === 'status' && (
        <Modal title={`${user.isActive ? 'Deactivate' : 'Activate'} ${user.name}?`} submitLabel="Confirm" onSubmit={toggle} onClose={() => setModal(null)}>
          <p className="text-sm text-slate-600">{user.isActive ? 'They will lose access.' : 'They will be able to sign in again.'}</p>
        </Modal>
      )}
    </>
  );
}
