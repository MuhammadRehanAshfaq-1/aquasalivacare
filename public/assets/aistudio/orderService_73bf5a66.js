export const getOrders=()=>fetch('/api/orders').then(r=>r.json());
