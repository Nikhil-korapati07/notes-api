/**
 * Simple test script to verify all API endpoints
 * Run this after starting the server: node test-api.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

function makeRequest(options, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ status: res.statusCode, data: json });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function test(name, fn) {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`TEST: ${name}`);
  console.log('='.repeat(50));
  try {
    const result = await fn();
    console.log('✅ PASSED');
    console.log('Response:', JSON.stringify(result, null, 2));
    return true;
  } catch (error) {
    console.log('❌ FAILED');
    console.log('Error:', error.message);
    if (error.response) {
      console.log('Response:', JSON.stringify(error.response, null, 2));
    }
    return false;
  }
}

async function runTests() {
  const results = [];

  // Test 1: Create note with valid data
  results.push(
    await test('1. Create note with valid data', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      };
      return await makeRequest(options, {
        title: 'Meeting Notes',
        content: 'Discussed hiring plan and deadlines'
      });
    })
  );

  // Test 2: Create note with spaces (should trim)
  results.push(
    await test('2. Create note with spaces (should trim)', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      };
      const result = await makeRequest(options, {
        title: '  Trimmed Title  ',
        content: '  Trimmed Content  '
      });
      if (result.data.data.title !== 'Trimmed Title') {
        throw new Error('Title was not trimmed');
      }
      return result;
    })
  );

  // Test 3: Try create with empty title (should fail)
  results.push(
    await test('3. Create note with empty title (should fail)', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      };
      const result = await makeRequest(options, {
        title: '   ',
        content: 'Valid content'
      });
      if (result.status === 200) {
        throw new Error('Should have failed with empty title');
      }
      return result;
    })
  );

  // Test 4: Get all notes
  results.push(
    await test('4. Get all notes', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes',
        method: 'GET'
      };
      return await makeRequest(options);
    })
  );

  // Test 5: Update note (partial)
  results.push(
    await test('5. Update note (partial update)', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes/1',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      };
      return await makeRequest(options, { title: 'Updated Title' });
    })
  );

  // Test 6: Update note with no change
  results.push(
    await test('6. Update note with no change (should return message)', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes/1',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      };
      const result = await makeRequest(options, { title: 'Updated Title' });
      if (!result.data.message || !result.data.message.includes('No changes')) {
        throw new Error('Should return "No changes detected" message');
      }
      return result;
    })
  );

  // Test 7: Search notes
  results.push(
    await test('7. Search notes', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes/search?q=meeting',
        method: 'GET'
      };
      return await makeRequest(options);
    })
  );

  // Test 8: Search with empty query (should fail)
  results.push(
    await test('8. Search with empty query (should fail)', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes/search?q=   ',
        method: 'GET'
      };
      const result = await makeRequest(options);
      if (result.status === 200) {
        throw new Error('Should have failed with empty query');
      }
      return result;
    })
  );

  // Test 9: Update non-existent note
  results.push(
    await test('9. Update non-existent note (should return 404)', async () => {
      const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/notes/99999',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      };
      const result = await makeRequest(options, { title: 'Test' });
      if (result.status !== 404) {
        throw new Error('Should return 404 for non-existent note');
      }
      return result;
    })
  );

  // Summary
  console.log(`\n${'='.repeat(50)}`);
  console.log('TEST SUMMARY');
  console.log('='.repeat(50));
  const passed = results.filter((r) => r).length;
  const total = results.length;
  console.log(`Passed: ${passed}/${total}`);
  if (passed === total) {
    console.log('🎉 All tests passed!');
  } else {
    console.log('⚠️  Some tests failed');
  }
}

// Run tests
runTests().catch(console.error);
