// In-memory data store. Project 3 will replace this with a real database,
// so all data access is isolated here and routes never touch the array directly.
let users = [];
let nextId = 1;

const seed = () => {
  users = [
    { id: 1, name: 'Ada Lovelace', email: 'ada@example.com', age: 36 },
    { id: 2, name: 'Alan Turing', email: 'alan@example.com', age: 41 }
  ];
  nextId = 3;
};
seed();

module.exports = {
  all: () => users.slice(),
  findById: (id) => users.find((u) => u.id === id),
  findByEmail: (email) => users.find((u) => u.email === email.toLowerCase()),
  create: (data) => {
    const user = { id: nextId++, ...data };
    users.push(user);
    return user;
  },
  replace: (id, data) => {
    const i = users.findIndex((u) => u.id === id);
    if (i === -1) return undefined;
    users[i] = { id, ...data };
    return users[i];
  },
  remove: (id) => {
    const i = users.findIndex((u) => u.id === id);
    if (i === -1) return false;
    users.splice(i, 1);
    return true;
  },
  reset: seed
};
