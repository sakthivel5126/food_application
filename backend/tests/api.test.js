const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const TEST_PORT = 5432;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
let tempDir;
let proc;

async function waitForHealth() {
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(`${BASE_URL}/api/health`);
      if (r.ok) return;
    } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error('Backend did not start in time');
}

describe('FoodHub Backend API tests', () => {
  before(async () => {
    tempDir = mkdtempSync(join(tmpdir(), 'foodhub-test-'));
    proc = spawn(process.execPath, ['server.js'], {
      cwd: join(__dirname, '..'),
      env: {
        ...process.env,
        PORT: String(TEST_PORT),
        LOCAL_DB_PATH: join(tempDir, 'db.json'),
        ADMIN_EMAIL: 'admin@foodhub.local',
        ADMIN_PASSWORD: 'AdminPassword123'
      },
      stdio: 'ignore'
    });
    await waitForHealth();
  });

  after(async () => {
    if (proc) {
      await new Promise(r => { proc.once('exit', r); proc.kill(); setTimeout(r, 1000); });
    }
    if (tempDir) {
      try { rmSync(tempDir, { recursive: true, force: true }); } catch {}
    }
  });

  it('supports user auth, addresses, favourites, food CRUD, checkout, and admin order status', async () => {
    // 1. Register customer
    const reg = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Sakthi', email: 'sakthi@example.com', password: 'Password123' })
    });
    assert.equal(reg.status, 201);
    const { token } = await reg.json();

    // 2. Add address & toggle favourite
    const addrRes = await fetch(`${BASE_URL}/api/user/addresses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ label: 'Home', line1: '12 Main St', city: 'Erode', pincode: '638001', phone: '9876543210' })
    });
    assert.equal(addrRes.status, 201);

    const favRes = await fetch(`${BASE_URL}/api/user/favourites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ itemId: '120582088' })
    });
    assert.equal(favRes.status, 200);
    assert.deepEqual((await favRes.json()).favourites, ['120582088']);

    // 3. List foods with veg filter
    const foodsRes = await fetch(`${BASE_URL}/api/foods?veg=veg`);
    assert.equal(foodsRes.status, 200);
    const foodsData = await foodsRes.json();
    assert.ok(foodsData.foods.length > 0);
    assert.ok(foodsData.foods.every(f => f.isVeg === true));

    // 4. Place simulated order
    const ordRes = await fetch(`${BASE_URL}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        items: [{ id: '120582088', name: 'La Mushroom Pizza', price: 125, quantity: 2 }],
        deliveryAddress: { label: 'Home', line1: '12 Main St', city: 'Erode', pincode: '638001', phone: '9876543210' },
        paymentMethod: 'SIMULATED_UPI'
      })
    });
    assert.equal(ordRes.status, 201);
    const { order } = await ordRes.json();
    assert.equal(order.totalAmount, 250);
    assert.equal(order.paymentStatus, 'Simulated Paid');

    // 5. Admin login, food CRUD, and order status update
    const adminLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@foodhub.local', password: 'AdminPassword123' })
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = (await adminLogin.json()).token;

    const addFood = await fetch(`${BASE_URL}/api/foods`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ name: 'Paneer Tikka', category: 'Starters', price: 180, isVeg: true })
    });
    assert.equal(addFood.status, 201);
    const foodId = (await addFood.json()).food._id;

    const delFood = await fetch(`${BASE_URL}/api/foods/${foodId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(delFood.status, 200);

    const statusRes = await fetch(`${BASE_URL}/api/orders/${order._id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'Preparing' })
    });
    assert.equal(statusRes.status, 200);
    assert.equal((await statusRes.json()).order.status, 'Preparing');
  });
});
