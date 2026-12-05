export async function getOrders(){const r=await fetch('/api/orders');return r.json();}
