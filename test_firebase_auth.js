/**
 * Firebase Authentication Runtime Test
 * Tests the authentication flow using API calls
 */

const API_BASE_URL = 'http://localhost:3001/api';

// Test results tracking
const testResults = [];

function logTest(testName, status, details = '') {
  const result = { testName, status, details, timestamp: new Date().toISOString() };
  testResults.push(result);
  console.log(`[${status}] ${testName}: ${details}`);
}

async function testHealthCheck() {
  try {
    const response = await fetch('http://localhost:3001/health');
    const data = await response.json();
    logTest('Backend Health Check', response.ok ? 'PASS' : 'FAIL', 
           `Status: ${response.status}, Message: ${data.message}`);
    return response.ok;
  } catch (error) {
    logTest('Backend Health Check', 'FAIL', error.message);
    return false;
  }
}

async function testProtectedEndpointWithoutAuth() {
  try {
    const response = await fetch(`${API_BASE_URL}/speaking/v2/profile`);
    logTest('Protected Endpoint Without Auth', 
           response.status === 401 ? 'PASS' : 'FAIL',
           `Expected 401, got ${response.status}`);
    return response.status === 401;
  } catch (error) {
    logTest('Protected Endpoint Without Auth', 'FAIL', error.message);
    return false;
  }
}

async function testProtectedEndpointWithInvalidToken() {
  try {
    const response = await fetch(`${API_BASE_URL}/speaking/v2/profile`, {
      headers: {
        'Authorization': 'Bearer invalid_token_12345'
      }
    });
    logTest('Protected Endpoint With Invalid Token',
           response.status === 401 ? 'PASS' : 'FAIL',
           `Expected 401, got ${response.status}`);
    return response.status === 401;
  } catch (error) {
    logTest('Protected Endpoint With Invalid Token', 'FAIL', error.message);
    return false;
  }
}

async function testProtectedEndpointWithMalformedHeader() {
  try {
    const response = await fetch(`${API_BASE_URL}/speaking/v2/profile`, {
      headers: {
        'Authorization': 'InvalidFormat token123'
      }
    });
    logTest('Protected Endpoint With Malformed Header',
           response.status === 401 ? 'PASS' : 'FAIL',
           `Expected 401, got ${response.status}`);
    return response.status === 401;
  } catch (error) {
    logTest('Protected Endpoint With Malformed Header', 'FAIL', error.message);
    return false;
  }
}

// Note: Firebase ID token tests require a real Firebase user session
// These would need to be run in a browser environment or with Firebase Admin SDK
async function printTestSummary() {
  console.log('\n=== AUTHENTICATION TEST SUMMARY ===');
  console.log('Total Tests:', testResults.length);
  console.log('Passed:', testResults.filter(r => r.status === 'PASS').length);
  console.log('Failed:', testResults.filter(r => r.status === 'FAIL').length);
  console.log('\nDetailed Results:');
  testResults.forEach(result => {
    console.log(`[${result.status}] ${result.testName}`);
    if (result.details) console.log(`  Details: ${result.details}`);
  });
}

async function runTests() {
  console.log('=== Starting Firebase Authentication Runtime Tests ===\n');
  
  await testHealthCheck();
  await testProtectedEndpointWithoutAuth();
  await testProtectedEndpointWithInvalidToken();
  await testProtectedEndpointWithMalformedHeader();
  
  await printTestSummary();
  
  console.log('\n=== MANUAL TESTING REQUIRED ===');
  console.log('The following tests require manual browser interaction:');
  console.log('1. Login with real Firebase account');
  console.log('2. Verify Firebase Authentication succeeds');
  console.log('3. Verify getIdToken() returns valid Firebase ID token');
  console.log('4. Test GET /api/speaking/v2/profile returns HTTP 200');
  console.log('5. Test POST /api/speaking/v2/session/start returns HTTP 200');
  console.log('6. Test browser refresh - user remains authenticated');
  console.log('7. Test automatic token refresh with expired token');
  console.log('8. Test logout - verify 401 on protected endpoints');
  console.log('9. Login again without backend restart');
  console.log('\nOpen browser at http://localhost:5174 to perform manual tests');
}

runTests().catch(console.error);
