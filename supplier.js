// Adjust URL, fields and success check to match your VTU provider's API docs.
export async function buyData({ network, planCode, phone, ref }) {
  const res = await fetch(process.env.SUPPLIER_API_URL + '/data', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.SUPPLIER_API_KEY },
    body: JSON.stringify({ network, plan: planCode, phone, request_id: ref }),
  });
  const j = await res.json().catch(() => ({}));
  return res.ok && j.status === 'success';
}
