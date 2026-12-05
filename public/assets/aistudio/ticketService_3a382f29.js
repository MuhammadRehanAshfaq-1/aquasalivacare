export async function getTickets(){const r=await fetch('/api/tickets');return r.json();}
